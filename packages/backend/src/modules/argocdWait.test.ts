import { createArgocdWaitAction } from './argocdWait';
import { config, fakeContext, fakeFetch, settle } from './testing';

const app = (revision: string, sync = 'Synced', health = 'Healthy') => ({
  metadata: {},
  spec: {
    source: { repoURL: 'https://github.com/o/r', targetRevision: 'main' },
  },
  status: { sync: { status: sync, revision }, health: { status: health } },
});

/** Argo CD answering `states` in turn (the last one repeats); GitHub's head is `new`. */
const world = (states: unknown[]) => {
  const left = [...states];
  return fakeFetch(({ url }) => {
    if (url.endsWith('/api/v1/session')) return { token: 't' };
    if (url.endsWith('/repos/o/r/commits/HEAD')) return { sha: 'new' };
    if (url.includes('/compare/new...later')) return { status: 'ahead' };
    if (url.includes('/compare/')) return { status: 'behind' };
    if (url.includes('/applications/tenants')) return {};
    return left.length > 1 ? left.shift() : left[0];
  });
};
const forbidden = () => new Response('', { status: 403 });

const run = async (input: object) => {
  const { ctx, logs, output } = fakeContext({ application: 'app-x', ...input });
  const error = await settle(createArgocdWaitAction(config).handler(ctx));
  return { error, logs: logs.join('\n'), output };
};

describe('platform:argocd:wait', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('waits for the merged commit, not just for Healthy', async () => {
    const calls = world([
      app('old'),
      app('new', 'Synced', 'Progressing'),
      app('new'),
    ]);

    const { error, logs, output } = await run({ refresh: ['tenants'] });

    expect(error).toBeUndefined();
    expect(logs).toContain('Waiting for Argo CD to read the commit');
    expect(logs).toContain('Health: Progressing');
    expect(output.url).toBe('http://argo.ui/applications/argocd/app-x');
    expect(calls.filter(c => c.url.includes('/app-x')).length).toBe(3);
    expect(calls.some(c => c.url.includes('tenants?refresh=normal'))).toBe(
      true,
    );
  });

  it("accepts someone else's later commit", async () => {
    world([app('later')]);
    expect((await run({})).error).toBeUndefined();
  });

  it('waits for an Application that does not exist yet', async () => {
    world([forbidden(), app('new')]);
    const { error, logs } = await run({});
    expect(error).toBeUndefined();
    expect(logs).toContain('Waiting for the Application to appear');
  });

  it('with absent, ends when the Application is gone', async () => {
    world([app('new'), forbidden()]);
    const { error, logs } = await run({ absent: true });
    expect(error).toBeUndefined();
    expect(logs).toContain('removed from the cluster');
  });

  it('times out saying what it was waiting for', async () => {
    world([app('new', 'OutOfSync', 'Degraded')]);
    const { error } = await run({ timeoutMinutes: 1 });
    expect(error?.message).toBe(
      'Timed out on app-x: sync OutOfSync, health Degraded',
    );
  });
});
