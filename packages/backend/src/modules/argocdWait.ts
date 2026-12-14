import { createTemplateAction } from '@backstage/plugin-scaffolder-node';
import { Config } from '@backstage/config';
import { githubApi } from './github';

/*
 * platform:argocd:wait — follows an Argo CD Application until the change a template
 * just merged runs in the cluster: synced to (at least) the commit now at the head of
 * each of its GitHub sources, Healthy, no sync running. With `absent`, until the
 * Application is gone (a removed service: its resources finalizer deletes the
 * workloads first).
 *
 * Refreshes the Application (and `refresh`, e.g. tenants, which renders the apps'
 * Applications) every 30 s, so nothing waits for Argo CD's 3-minute poll. A refresh
 * is a GET with ?refresh=normal: the read-only account Backstage already uses for the
 * Argo CD plugin (argocd.username/password) is enough.
 *
 * Logs the sync and health states, the sync operation and every resource that is
 * not Healthy with its message ("Waiting for rollout to finish: 1 of 3 ...").
 */

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

type Source = { repoURL: string; targetRevision?: string };
type Resource = {
  kind: string;
  name: string;
  health?: { status?: string; message?: string };
};
type Application = {
  metadata: { deletionTimestamp?: string };
  spec: { source?: Source; sources?: Source[] };
  status?: {
    sync?: { status?: string; revision?: string; revisions?: string[] };
    health?: { status?: string; message?: string };
    operationState?: { phase?: string; message?: string };
    resources?: Resource[];
  };
};

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+?)(\.git)?\/?$/;
const FOLLOWS_HEAD = new Set(['', 'HEAD', 'main', 'master']);

export function createArgocdWaitAction(config: Config) {
  return createTemplateAction({
    id: 'platform:argocd:wait',
    description:
      'Waits until an Argo CD Application runs the merged change (synced, Healthy), or is gone.',
    schema: {
      input: {
        application: z =>
          z.string().describe('Application name in the argocd namespace'),
        absent: z =>
          z
            .boolean()
            .optional()
            .describe('Wait for the Application to be deleted instead'),
        refresh: z =>
          z
            .array(z.string())
            .optional()
            .describe(
              'Applications to refresh first, e.g. tenants, which renders it',
            ),
        timeoutMinutes: z =>
          z.number().optional().describe('Give up after this long (10)'),
      },
      output: {
        url: z => z.string(),
      },
    },
    async handler(ctx) {
      const { application } = ctx.input;
      const absent = ctx.input.absent ?? false;
      const parents = ctx.input.refresh ?? [];
      const deadline = Date.now() + (ctx.input.timeoutMinutes ?? 10) * 60_000;

      const server = config
        .getOptionalConfigArray('argocd.appLocatorMethods')?.[0]
        ?.getOptionalConfigArray('instances')?.[0]
        ?.getString('url');
      const username = config.getOptionalString('argocd.username');
      const password = config.getOptionalString('argocd.password');
      if (!server || !username || !password) {
        throw new Error(
          'argocd.appLocatorMethods[0].instances[0].url, username and password are required',
        );
      }
      const uiBase = config.getOptionalString('argocd.baseUrl') ?? server;
      ctx.output('url', `${uiBase}/applications/argocd/${application}`);

      const session = await fetch(`${server}/api/v1/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!session.ok) throw new Error(`Argo CD login: ${session.status}`);
      const { token } = (await session.json()) as { token: string };
      const argo = (path: string) =>
        fetch(`${server}/api/v1/applications/${path}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

      // Log a line only when what it says about `key` changes.
      const last = new Map<string, string>();
      const note = (key: string, text: string, warn = false) => {
        if (last.get(key) === text) return;
        last.set(key, text);
        if (warn) ctx.logger.warn(text);
        else ctx.logger.info(text);
      };

      // The commit each GitHub source must reach: its head now, after the merge.
      const gh = githubApi(config);
      const heads = new Map<string, string>();
      const sourcesOf = (app: Application) =>
        app.spec.sources ?? (app.spec.source ? [app.spec.source] : []);
      const revisionsOf = (app: Application) =>
        app.status?.sync?.revisions ??
        (app.status?.sync?.revision ? [app.status.sync.revision] : []);
      const compared = new Map<string, boolean>();
      const reached = async (app: Application) => {
        const revisions = revisionsOf(app);
        const sources = sourcesOf(app);
        for (const [i, source] of sources.entries()) {
          const m = GITHUB_REPO.exec(source.repoURL);
          if (!m || !FOLLOWS_HEAD.has(source.targetRevision ?? '')) continue;
          const repo = `${m[1]}/${m[2]}`;
          if (!heads.has(repo)) {
            const { sha } = await gh<{ sha: string }>(
              `/repos/${repo}/commits/HEAD`,
            );
            heads.set(repo, sha);
          }
          const head = heads.get(repo)!;
          const rev = revisions[i];
          if (!rev) return false;
          if (rev === head) continue;
          // Someone else's later merge also counts: the head is an ancestor of rev.
          const key = `${repo}@${head}...${rev}`;
          if (!compared.has(key)) {
            const { status } = await gh<{ status: string }>(
              `/repos/${repo}/compare/${head}...${rev}`,
            );
            compared.set(key, status === 'identical' || status === 'ahead');
          }
          if (!compared.get(key)) return false;
        }
        return true;
      };

      ctx.logger.info(
        absent
          ? `Aguardando o Argo CD remover ${application} · Waiting for Argo CD to remove it`
          : `Aguardando o Argo CD aplicar em ${application} · Waiting for Argo CD to apply it`,
      );
      let lastRefresh = 0;
      let summary = 'no answer from Argo CD yet';
      for (;;) {
        if (Date.now() > deadline) {
          throw new Error(`Timed out on ${application}: ${summary}`);
        }
        const refresh = Date.now() - lastRefresh > 30_000;
        if (refresh) {
          for (const parent of parents) await argo(`${parent}?refresh=normal`);
          lastRefresh = Date.now();
        }
        const res = await argo(
          `${application}${refresh ? '?refresh=normal' : ''}`,
        );

        // Argo CD answers 403, not 404, for an Application that does not exist.
        if (res.status === 403 || res.status === 404) {
          if (absent) {
            ctx.logger.info(
              `${application} removida do cluster · removed from the cluster`,
            );
            return;
          }
          summary = 'the Application does not exist yet';
          note(
            'exists',
            `Aguardando a Application aparecer · Waiting for the Application to appear`,
          );
          await sleep(5_000);
          continue;
        }
        if (!res.ok)
          throw new Error(`Argo CD GET ${application}: ${res.status}`);
        const app = (await res.json()) as Application;

        if (absent) {
          const left = app.status?.resources?.length ?? 0;
          summary = `still present, ${left} resources`;
          note(
            'absent',
            app.metadata.deletionTimestamp
              ? `Sendo apagada · Being deleted: ${left} recursos · resources`
              : `Ainda existe · Still present (${left} recursos · resources)`,
          );
          await sleep(5_000);
          continue;
        }

        const sync = app.status?.sync?.status ?? 'Unknown';
        const health = app.status?.health?.status ?? 'Unknown';
        const op = app.status?.operationState;
        note('sync', `Sync: ${sync}`);
        note('health', `Saúde · Health: ${health}`, health === 'Degraded');
        if (op?.phase) {
          note(
            'op',
            `Sync operation: ${op.phase}${
              op.message ? ` — ${op.message}` : ''
            }`,
          );
        }
        for (const r of app.status?.resources ?? []) {
          const status = r.health?.status;
          if (!status) continue;
          const key = `res:${r.kind}/${r.name}`;
          // Healthy from the start says nothing; Healthy after a message closes it.
          if (status === 'Healthy' && !last.has(key)) continue;
          note(
            key,
            `${r.kind}/${r.name}: ${status}${
              r.health?.message ? ` — ${r.health.message}` : ''
            }`,
          );
        }

        const atHead = await reached(app);
        if (!atHead)
          note(
            'rev',
            'Aguardando o Argo CD ler o commit · Waiting for Argo CD to read the commit',
          );
        summary = `sync ${sync}, health ${health}${
          atHead ? '' : ', the merged commit not read yet'
        }`;
        if (
          atHead &&
          sync === 'Synced' &&
          health === 'Healthy' &&
          op?.phase !== 'Running'
        ) {
          ctx.logger.info(`${application}: Synced e · and Healthy`);
          return;
        }
        await sleep(5_000);
      }
    },
  });
}
