import {
  createBackendModule,
  coreServices,
} from '@backstage/backend-plugin-api';
import {
  createTemplateAction,
  scaffolderActionsExtensionPoint,
} from '@backstage/plugin-scaffolder-node';
import { Config } from '@backstage/config';
import { randomUUID } from 'node:crypto';
import { githubApi } from './github';
import { createArgocdWaitAction } from './argocdWait';

/*
 * platform:github:dispatch-and-wait — dispatches a GitHub Actions workflow and
 * follows the run until it ends, so the template's log shows the onboarding's (or
 * change's) progress and the task fails when the run fails. The built-in
 * github:actions:dispatch only fires and forgets.
 *
 * A dispatch returns no run id: the action sends a `request_id` input, and the
 * platform's workflows put it in their run-name, which is how the run is found.
 *
 * Besides the run's steps, the log follows what the run does elsewhere: the pull
 * requests it opens (scripts/workflows/propose.sh puts the run's URL in their body),
 * each required check and the merge, and, as each job ends, the notices, warnings
 * and errors in its log (::notice:: and friends).
 */

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

type Run = {
  id: number;
  html_url: string;
  display_title: string;
  status: string;
  conclusion: string | null;
};
type Job = {
  id: number;
  name: string;
  status: string;
  steps?: { name: string; status: string; conclusion: string | null }[];
};
type Pull = {
  number: number;
  title: string;
  html_url: string;
  body: string | null;
  created_at: string;
  merged_at: string | null;
  state: string;
  head: { sha: string };
};
type CheckRun = { name: string; status: string; conclusion: string | null };
type Followed = {
  repo: string;
  title: string;
  done: boolean;
  checks: Map<string, string>;
};

// "2026-12-14T19:04:15.1234567Z ##[notice]sim on the gateway: /sim" -> kind, text
const ANNOTATION = /##\[(notice|warning|error)\](.*)$/;
const LABEL: Record<string, string> = {
  notice: 'Aviso · Notice',
  warning: 'Atenção · Warning',
  error: 'Erro · Error',
};

export function createDispatchAndWaitAction(config: Config) {
  return createTemplateAction({
    id: 'platform:github:dispatch-and-wait',
    description:
      'Dispatches a GitHub Actions workflow and waits for its run, logging its steps, pull requests and notices.',
    schema: {
      input: {
        owner: z => z.string().describe('Repository owner'),
        repo: z => z.string().describe('Repository name'),
        workflowId: z =>
          z.string().describe('Workflow file name, e.g. onboard-app.yml'),
        ref: z =>
          z.string().default('main').describe('Branch or tag to run on'),
        inputs: z =>
          z
            .record(z.string(), z.string())
            .default({})
            .describe('workflow_dispatch inputs'),
        timeoutMinutes: z =>
          z.number().default(30).describe('Give up after this long'),
        pullRequestRepos: z =>
          z
            .array(z.string())
            .default(['app-gitops', 'platform-gitops'])
            .describe(
              "Repositories (of owner) where the run's pull requests are followed",
            ),
      },
      output: {
        runUrl: z => z.string(),
        conclusion: z => z.string(),
        pullRequests: z => z.array(z.string()),
        pullRequestsText: z => z.string(),
      },
    },
    async handler(ctx) {
      // The schema's .default()s are documentation only: the scaffolder validates
      // the input against the schema but hands the handler the raw values, so an
      // omitted ref reached GitHub as no ref at all (422 "ref wasn't supplied").
      const { owner, repo, workflowId } = ctx.input;
      const ref = ctx.input.ref ?? 'main';
      const inputs = ctx.input.inputs ?? {};
      const timeoutMinutes = ctx.input.timeoutMinutes ?? 30;
      const prRepos = ctx.input.pullRequestRepos ?? [
        'app-gitops',
        'platform-gitops',
      ];
      const gh = githubApi(config);

      const requestId = randomUUID();
      const dispatchedAt = Date.now();
      const wf = `/repos/${owner}/${repo}/actions/workflows/${encodeURIComponent(
        workflowId,
      )}`;
      await gh(`${wf}/dispatches`, {
        method: 'POST',
        body: JSON.stringify({
          ref,
          inputs: { ...inputs, request_id: requestId },
        }),
      });
      ctx.logger.info(
        `Dispatched ${owner}/${repo} ${workflowId} (request ${requestId})`,
      );

      const deadline = Date.now() + timeoutMinutes * 60_000;
      let run: Run | undefined;
      while (!run) {
        if (Date.now() > deadline)
          throw new Error('The workflow run never appeared');
        await sleep(5_000);
        const { workflow_runs } = await gh<{ workflow_runs: Run[] }>(
          `${wf}/runs?event=workflow_dispatch&per_page=20`,
        );
        run = workflow_runs.find(r => r.display_title.includes(requestId));
      }
      ctx.logger.info(`Run: ${run.html_url}`);
      const runUrl = run.html_url;

      // Pull requests this run opened: created after the dispatch, with the run's URL
      // in the body. Logged when opened, at each check's change, and when merged.
      const pulls = new Map<string, Followed>();
      const followPullRequests = async () => {
        for (const prRepo of prRepos) {
          const list = await gh<Pull[]>(
            `/repos/${owner}/${prRepo}/pulls?state=all&sort=created&direction=desc&per_page=10`,
          );
          for (const pr of list) {
            if (Date.parse(pr.created_at) < dispatchedAt - 60_000) continue;
            if (!pr.body?.includes(runUrl)) continue;
            let f = pulls.get(pr.html_url);
            if (!f) {
              f = {
                repo: prRepo,
                title: pr.title,
                done: false,
                checks: new Map(),
              };
              pulls.set(pr.html_url, f);
              ctx.logger.info(
                `Pull request aberto · opened: ${pr.title} — ${pr.html_url}`,
              );
            }
            if (f.done) continue;
            const { check_runs } = await gh<{ check_runs: CheckRun[] }>(
              `/repos/${owner}/${prRepo}/commits/${pr.head.sha}/check-runs?per_page=50`,
            );
            for (const c of check_runs) {
              const state =
                c.status === 'completed'
                  ? c.conclusion ?? 'completed'
                  : c.status;
              if (state === 'queued' || f.checks.get(c.name) === state)
                continue;
              f.checks.set(c.name, state);
              ctx.logger.info(
                `  ${prRepo}#${pr.number} check ${c.name}: ${state}`,
              );
            }
            if (pr.merged_at) {
              f.done = true;
              ctx.logger.info(
                `Pull request mergeado · merged: ${prRepo}#${pr.number}`,
              );
            } else if (pr.state === 'closed') {
              f.done = true;
              ctx.logger.warn(
                `Pull request fechado sem merge · closed unmerged: ${pr.html_url}`,
              );
            }
          }
        }
      };

      // A job's log is complete only once the job ends: its annotations are read then.
      const jobsRead = new Set<number>();
      const logAnnotations = async (job: Job) => {
        try {
          const log = await gh.jobLog(owner, repo, job.id);
          for (const line of log.split('\n')) {
            const m = ANNOTATION.exec(line);
            if (!m) continue;
            const text = `${LABEL[m[1]]}: ${m[2].trim()}`;
            if (m[1] === 'notice') ctx.logger.info(text);
            else ctx.logger.warn(text);
          }
        } catch (e) {
          ctx.logger.warn(
            `Log of job ${job.name} not read: ${(e as Error).message}`,
          );
        }
      };

      const seen = new Set<string>();
      for (;;) {
        if (Date.now() > deadline)
          throw new Error(`Timed out waiting for ${runUrl}`);
        await sleep(10_000);
        run = await gh<Run>(`/repos/${owner}/${repo}/actions/runs/${run.id}`);
        const { jobs } = await gh<{ jobs: Job[] }>(
          `/repos/${owner}/${repo}/actions/runs/${run.id}/jobs`,
        );
        for (const job of jobs) {
          for (const step of job.steps ?? []) {
            const key = `${job.name}/${step.name}/${step.status}/${step.conclusion}`;
            if (step.status === 'queued' || seen.has(key)) continue;
            seen.add(key);
            const state =
              step.status === 'completed' ? step.conclusion : step.status;
            ctx.logger.info(`${step.name}: ${state}`);
          }
        }
        try {
          await followPullRequests();
        } catch (e) {
          ctx.logger.warn(`Pull requests not read: ${(e as Error).message}`);
        }
        for (const job of jobs) {
          if (job.status !== 'completed' || jobsRead.has(job.id)) continue;
          jobsRead.add(job.id);
          await logAnnotations(job);
        }
        if (run.status === 'completed') break;
      }

      const urls = [...pulls.keys()];
      ctx.output('runUrl', runUrl);
      ctx.output('conclusion', run.conclusion ?? 'unknown');
      ctx.output('pullRequests', urls);
      ctx.output(
        'pullRequestsText',
        urls.length
          ? urls.map(u => `- [${pulls.get(u)!.title}](${u})`).join('\n')
          : 'Nenhuma: nada a mudar · None: nothing to change',
      );
      if (run.conclusion !== 'success') {
        throw new Error(`The run ended ${run.conclusion}: ${runUrl}`);
      }
      ctx.logger.info(`Done: ${runUrl}`);
    },
  });
}

export default createBackendModule({
  pluginId: 'scaffolder',
  moduleId: 'platform-actions',
  register(env) {
    env.registerInit({
      deps: {
        scaffolder: scaffolderActionsExtensionPoint,
        config: coreServices.rootConfig,
      },
      async init({ scaffolder, config }) {
        scaffolder.addActions(
          createDispatchAndWaitAction(config),
          createArgocdWaitAction(config),
        );
      },
    });
  },
});
