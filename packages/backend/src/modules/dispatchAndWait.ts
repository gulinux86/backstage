import { createBackendModule, coreServices } from '@backstage/backend-plugin-api';
import {
  createTemplateAction,
  scaffolderActionsExtensionPoint,
} from '@backstage/plugin-scaffolder-node';
import { ScmIntegrations } from '@backstage/integration';
import { Config } from '@backstage/config';
import { randomUUID } from 'node:crypto';

/*
 * platform:github:dispatch-and-wait — dispatches a GitHub Actions workflow and
 * follows the run until it ends, so the template's log shows the onboarding's (or
 * change's) progress and the task fails when the run fails. The built-in
 * github:actions:dispatch only fires and forgets.
 *
 * A dispatch returns no run id: the action sends a `request_id` input, and the
 * platform's workflows put it in their run-name, which is how the run is found.
 */

const API = 'https://api.github.com';
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

type Run = { id: number; html_url: string; display_title: string; status: string; conclusion: string | null };
type Job = { name: string; status: string; steps?: { name: string; status: string; conclusion: string | null }[] };

function createDispatchAndWaitAction(config: Config) {
  const integrations = ScmIntegrations.fromConfig(config);

  return createTemplateAction({
    id: 'platform:github:dispatch-and-wait',
    description:
      'Dispatches a GitHub Actions workflow and waits for its run, logging its steps.',
    schema: {
      input: {
        owner: z => z.string().describe('Repository owner'),
        repo: z => z.string().describe('Repository name'),
        workflowId: z => z.string().describe('Workflow file name, e.g. onboard-app.yml'),
        ref: z => z.string().default('main').describe('Branch or tag to run on'),
        inputs: z =>
          z.record(z.string(), z.string()).default({}).describe('workflow_dispatch inputs'),
        timeoutMinutes: z => z.number().default(30).describe('Give up after this long'),
      },
      output: {
        runUrl: z => z.string(),
        conclusion: z => z.string(),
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
      const token = integrations.github.byHost('github.com')?.config.token;
      if (!token) throw new Error('No GitHub token in integrations.github');

      const gh = async <T>(path: string, init?: RequestInit): Promise<T> => {
        const res = await fetch(`${API}${path}`, {
          ...init,
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
          },
        });
        if (!res.ok) throw new Error(`GitHub ${init?.method ?? 'GET'} ${path}: ${res.status} ${await res.text()}`);
        return (res.status === 204 ? undefined : await res.json()) as T;
      };

      const requestId = randomUUID();
      const wf = `/repos/${owner}/${repo}/actions/workflows/${encodeURIComponent(workflowId)}`;
      await gh(`${wf}/dispatches`, {
        method: 'POST',
        body: JSON.stringify({ ref, inputs: { ...inputs, request_id: requestId } }),
      });
      ctx.logger.info(`Dispatched ${owner}/${repo} ${workflowId} (request ${requestId})`);

      const deadline = Date.now() + timeoutMinutes * 60_000;
      let run: Run | undefined;
      while (!run) {
        if (Date.now() > deadline) throw new Error('The workflow run never appeared');
        await sleep(5_000);
        const { workflow_runs } = await gh<{ workflow_runs: Run[] }>(
          `${wf}/runs?event=workflow_dispatch&per_page=20`,
        );
        run = workflow_runs.find(r => r.display_title.includes(requestId));
      }
      ctx.logger.info(`Run: ${run.html_url}`);

      const seen = new Set<string>();
      while (run.status !== 'completed') {
        if (Date.now() > deadline) throw new Error(`Timed out waiting for ${run.html_url}`);
        await sleep(10_000);
        run = await gh<Run>(`/repos/${owner}/${repo}/actions/runs/${run.id}`);
        const { jobs } = await gh<{ jobs: Job[] }>(`/repos/${owner}/${repo}/actions/runs/${run.id}/jobs`);
        for (const job of jobs) {
          for (const step of job.steps ?? []) {
            const key = `${job.name}/${step.name}/${step.status}/${step.conclusion}`;
            if (step.status === 'queued' || seen.has(key)) continue;
            seen.add(key);
            const state = step.status === 'completed' ? step.conclusion : step.status;
            ctx.logger.info(`${step.name}: ${state}`);
          }
        }
      }

      ctx.output('runUrl', run.html_url);
      ctx.output('conclusion', run.conclusion ?? 'unknown');
      if (run.conclusion !== 'success') {
        throw new Error(`The run ended ${run.conclusion}: ${run.html_url}`);
      }
      ctx.logger.info(`Done: ${run.html_url}`);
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
        scaffolder.addActions(createDispatchAndWaitAction(config));
      },
    });
  },
});
