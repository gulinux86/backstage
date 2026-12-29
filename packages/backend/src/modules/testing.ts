import { ConfigReader } from '@backstage/config';

/* Shared by the action tests: a config, a context that records, and a fake fetch. */

export const config = new ConfigReader({
  integrations: { github: [{ host: 'github.com', token: 'gh-token' }] },
  argocd: {
    username: 'backstage',
    password: 'pw',
    baseUrl: 'http://argo.ui',
    appLocatorMethods: [
      { type: 'config', instances: [{ name: 'c', url: 'http://argo' }] },
    ],
  },
});

export function fakeContext(input: object) {
  const logs: string[] = [];
  const output: Record<string, unknown> = {};
  const log = (line: string) => logs.push(line);
  return {
    logs,
    output,
    ctx: {
      input,
      logger: { info: log, warn: log, error: log, debug: log },
      output: (key: string, value: unknown) => {
        output[key] = value;
      },
    } as any,
  };
}

export type Call = { url: string; init?: RequestInit };

/** Answers each request from `answer`: a body for 200, a Response, or undefined for 404. */
export function fakeFetch(answer: (call: Call) => unknown) {
  const calls: Call[] = [];
  jest.spyOn(global, 'fetch').mockImplementation(async (url, init) => {
    const call = { url: String(url), init };
    calls.push(call);
    const body = answer(call);
    if (body instanceof Response) return body;
    if (body === undefined) return new Response('not found', { status: 404 });
    return new Response(typeof body === 'string' ? body : JSON.stringify(body));
  });
  return calls;
}

/** Runs an action that sleeps, moving the fake clock until it settles. */
export async function settle(run: Promise<unknown>) {
  let done = false;
  const outcome = run.then(
    () => undefined,
    (e: Error) => e,
  );
  outcome.then(() => {
    done = true;
  });
  for (let i = 0; i < 2000 && !done; i++) {
    await jest.advanceTimersByTimeAsync(5_000);
  }
  if (!done) throw new Error('The action never ended');
  return outcome;
}
