import { ScmIntegrations } from '@backstage/integration';
import { Config } from '@backstage/config';

/*
 * The GitHub REST API with the integration's token (integrations.github), shared by
 * the platform's scaffolder actions. Not a plugin or module: no backend.add.
 */

export const GITHUB_API = 'https://api.github.com';

export type GitHub = {
  <T>(path: string, init?: RequestInit): Promise<T>;
  /** A job's plain-text log. GitHub redirects to a signed URL that takes no token. */
  jobLog(owner: string, repo: string, jobId: number): Promise<string>;
};

export function githubApi(config: Config): GitHub {
  const token =
    ScmIntegrations.fromConfig(config).github.byHost('github.com')?.config
      .token;
  if (!token) throw new Error('No GitHub token in integrations.github');
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const gh = (async <T>(path: string, init?: RequestInit): Promise<T> => {
    const res = await fetch(`${GITHUB_API}${path}`, {
      ...init,
      headers: {
        ...headers,
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!res.ok) {
      throw new Error(
        `GitHub ${init?.method ?? 'GET'} ${path}: ${
          res.status
        } ${await res.text()}`,
      );
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }) as GitHub;

  gh.jobLog = async (owner, repo, jobId) => {
    const path = `/repos/${owner}/${repo}/actions/jobs/${jobId}/logs`;
    const res = await fetch(`${GITHUB_API}${path}`, {
      headers,
      redirect: 'manual',
    });
    const location = res.headers.get('location');
    const log = location ? await fetch(location) : res;
    if (!log.ok) throw new Error(`GitHub GET ${path}: ${log.status}`);
    return log.text();
  };

  return gh;
}
