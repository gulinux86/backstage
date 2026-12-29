import { createDispatchAndWaitAction } from './dispatchAndWait';
import { Call, config, fakeContext, fakeFetch, settle } from './testing';

const API = 'https://api.github.com/repos/o';
const RUN_URL = 'https://github.com/o/r/actions/runs/7';
const input = {
  owner: 'o',
  repo: 'r',
  workflowId: 'w.yml',
  inputs: { name: 'svc' },
};

/** GitHub with one run that ends `conclusion` and one pull request it merged. */
const github = (conclusion: string) => {
  let requestId = '';
  return ({ url, init }: Call) => {
    if (url.endsWith('/dispatches')) {
      requestId = JSON.parse(String(init?.body)).inputs.request_id;
      return new Response(null, { status: 204 });
    }
    if (url.includes('/workflows/w.yml/runs')) {
      const run = (id: number, title: string) => ({
        id,
        display_title: title,
        html_url: `https://github.com/o/r/actions/runs/${id}`,
      });
      return { workflow_runs: [run(6, 'other'), run(7, `w ${requestId}`)] };
    }
    if (url === `${API}/r/actions/runs/7`) {
      return { id: 7, html_url: RUN_URL, status: 'completed', conclusion };
    }
    if (url.endsWith('/runs/7/jobs')) {
      const steps = [{ name: 'Render', status: 'completed', conclusion }];
      return { jobs: [{ id: 1, name: 'j', status: 'completed', steps }] };
    }
    if (url.endsWith('/jobs/1/logs')) {
      return '2026-12-14T19:04:15.1Z ##[notice]on the gateway: /svc\nnoise';
    }
    if (url.includes('/app-gitops/pulls')) {
      const pull = (number: number, body: string) => ({
        number,
        body,
        title: `PR ${number}`,
        html_url: `https://github.com/o/app-gitops/pull/${number}`,
        created_at: new Date().toISOString(),
        merged_at: 'now',
        state: 'closed',
        head: { sha: 'abc' },
      });
      return [pull(1, `From ${RUN_URL}`), pull(2, 'someone else')];
    }
    if (url.includes('/platform-gitops/pulls')) return [];
    if (url.includes('/check-runs')) {
      return {
        check_runs: [
          { name: 'validate', status: 'completed', conclusion: 'success' },
        ],
      };
    }
    return undefined;
  };
};

describe('platform:github:dispatch-and-wait', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('follows its own run, with its pull request and notices', async () => {
    const calls = fakeFetch(github('success'));
    const { ctx, logs, output } = fakeContext(input);

    const error = await settle(
      createDispatchAndWaitAction(config).handler(ctx),
    );

    expect(error).toBeUndefined();
    // main when the template gives no ref: GitHub refuses a dispatch without one.
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      ref: 'main',
      inputs: { name: 'svc' },
    });
    expect(output).toMatchObject({
      runUrl: RUN_URL,
      conclusion: 'success',
      pullRequests: ['https://github.com/o/app-gitops/pull/1'],
    });
    const text = logs.join('\n');
    expect(text).toContain('Render: success');
    expect(text).toContain('app-gitops#1 check validate: success');
    expect(text).toContain('merged: app-gitops#1');
    expect(text).toContain('Notice: on the gateway: /svc');
  });

  it('fails the task when the run fails', async () => {
    fakeFetch(github('failure'));
    const { ctx, output } = fakeContext(input);

    const error = await settle(
      createDispatchAndWaitAction(config).handler(ctx),
    );

    expect(error?.message).toBe(`The run ended failure: ${RUN_URL}`);
    expect(output.conclusion).toBe('failure');
  });

  it('gives up when the run never appears', async () => {
    fakeFetch(({ url }) =>
      url.endsWith('/dispatches')
        ? new Response(null, { status: 204 })
        : { workflow_runs: [] },
    );
    const { ctx } = fakeContext({ ...input, timeoutMinutes: 1 });

    const error = await settle(
      createDispatchAndWaitAction(config).handler(ctx),
    );

    expect(error?.message).toBe('The workflow run never appeared');
  });

  it('fails when GitHub refuses the dispatch', async () => {
    fakeFetch(() => new Response('no permission', { status: 403 }));
    const { ctx } = fakeContext(input);

    const error = await settle(
      createDispatchAndWaitAction(config).handler(ctx),
    );

    expect(error?.message).toContain('403');
  });
});
