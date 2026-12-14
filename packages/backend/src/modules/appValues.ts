import {
  coreServices,
  createBackendPlugin,
} from '@backstage/backend-plugin-api';
import { ScmIntegrations } from '@backstage/integration';
import express from 'express';
import { parse } from 'yaml';

/*
 * GET /api/app-values/:name — a service's chart values as app-gitops holds them on
 * main, for the "Valores atuais" box in the self-service templates
 * (packages/app/src/modules/scaffolder).
 *
 *   { values:   apps/<name>/values.yaml        what the service sets
 *     defaults: charts/service/values.yaml     what it gets when it sets nothing }
 *
 * Git is the desired state: what this returns is the service's real configuration
 * the moment a template's pull request merges, whatever the cluster is still
 * converging to.
 *
 * A route of its own rather than a proxy entry: the name is checked against the
 * platform's naming rule and only these two files are read, so the backend's
 * GitHub token is never a general-purpose path to GitHub. The contents API rather
 * than raw.githubusercontent.com, whose CDN serves a file up to five minutes old —
 * the box would show the value from before a merge the user just watched.
 *
 * Behind the backend's default auth policy: a signed-in user only.
 */

const REPO = 'gulinux86/app-gitops';
const NAME = /^[a-z][a-z0-9-]{0,38}[a-z0-9]$/;

export default createBackendPlugin({
  pluginId: 'app-values',
  register(env) {
    env.registerInit({
      deps: {
        config: coreServices.rootConfig,
        httpRouter: coreServices.httpRouter,
        logger: coreServices.logger,
      },
      async init({ config, httpRouter, logger }) {
        const token =
          ScmIntegrations.fromConfig(config).github.byHost('github.com')?.config
            .token;

        const read = async (path: string): Promise<unknown | undefined> => {
          const res = await fetch(
            `https://api.github.com/repos/${REPO}/contents/${path}?ref=main`,
            {
              headers: {
                Accept: 'application/vnd.github.raw+json',
                'X-GitHub-Api-Version': '2022-11-28',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
            },
          );
          if (res.status === 404) return undefined;
          if (!res.ok) {
            throw new Error(`GitHub ${res.status} reading ${REPO}/${path}`);
          }
          return parse(await res.text()) ?? {};
        };

        const router = express.Router();
        router.get('/:name', async (req, res) => {
          const { name } = req.params;
          if (!NAME.test(name)) {
            res.status(400).json({ error: `invalid service name '${name}'` });
            return;
          }
          try {
            const [values, defaults] = await Promise.all([
              read(`apps/${name}/values.yaml`),
              read('charts/service/values.yaml'),
            ]);
            if (values === undefined) {
              res.status(404).json({
                error: `apps/${name}/values.yaml not found in ${REPO}`,
              });
              return;
            }
            res.set('Cache-Control', 'no-store');
            res.json({ name, values, defaults: defaults ?? {} });
          } catch (e) {
            logger.warn(`app-values ${name}: ${e}`);
            res.status(502).json({ error: String(e) });
          }
        });
        httpRouter.use(router);
      },
    });
  },
});
