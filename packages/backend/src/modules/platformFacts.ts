import { createBackendModule } from '@backstage/backend-plugin-api';
import { CatalogClient } from '@backstage/catalog-client';
import {
  FactRetriever,
  techInsightsFactRetrieversExtensionPoint,
} from '@backstage-community/plugin-tech-insights-node';

/*
 * platformFactRetriever — what the platform expects of a service, read from its
 * catalog-info.yaml. The Tech Insights checks in app-config.yaml turn these facts
 * into the "Plataforma" scorecard.
 *
 * It sees annotations only: whether a service is wired into Argo CD, the Kubernetes
 * view, Kiali and TechDocs. Runtime rules (replicas, PDB, probes) live in
 * app-gitops' charts/service and are enforced by its CI, not checked here.
 *
 * Scheduled only while techInsights.factRetrievers.platformFactRetriever is
 * configured: a retriever the config does not name never runs.
 */

const has = (annotations: Record<string, string> | undefined, key: string) =>
  Boolean(annotations?.[key]);

export const platformFactRetriever: FactRetriever = {
  id: 'platformFactRetriever',
  version: '0.1.0',
  title: 'Plataforma',
  description: 'Integrações que a plataforma espera de cada serviço',
  entityFilter: [{ kind: 'component', 'spec.type': 'service' }],
  schema: {
    hasArgocdApp: {
      type: 'boolean',
      description: 'Names its Argo CD Application (argocd/app-name)',
    },
    hasKubernetesView: {
      type: 'boolean',
      description:
        'Has the Kubernetes tab wired (backstage.io/kubernetes-label-selector)',
    },
    hasKialiView: {
      type: 'boolean',
      description: 'Has the Kiali tab wired (kiali.io/namespace)',
    },
    hasTechDocs: {
      type: 'boolean',
      description: 'Publishes TechDocs (backstage.io/techdocs-ref)',
    },
    hasSystem: {
      type: 'boolean',
      description: 'Belongs to a system (spec.system)',
    },
    isProduction: {
      type: 'boolean',
      description: 'Declares lifecycle production',
    },
  },
  handler: async ({ discovery, entityFilter, auth }) => {
    const { token } = await auth.getPluginRequestToken({
      onBehalfOf: await auth.getOwnServiceCredentials(),
      targetPluginId: 'catalog',
    });
    const catalog = new CatalogClient({ discoveryApi: discovery });
    const { items } = await catalog.getEntities(
      { filter: entityFilter },
      { token },
    );

    return items.map(entity => {
      const annotations = entity.metadata.annotations;
      const spec = (entity.spec ?? {}) as { system?: string; lifecycle?: string };
      return {
        entity: {
          namespace: entity.metadata.namespace ?? 'default',
          kind: entity.kind,
          name: entity.metadata.name,
        },
        facts: {
          hasArgocdApp: has(annotations, 'argocd/app-name'),
          hasKubernetesView: has(
            annotations,
            'backstage.io/kubernetes-label-selector',
          ),
          hasKialiView: has(annotations, 'kiali.io/namespace'),
          hasTechDocs: has(annotations, 'backstage.io/techdocs-ref'),
          hasSystem: Boolean(spec.system),
          isProduction: spec.lifecycle === 'production',
        },
      };
    });
  },
};

export default createBackendModule({
  pluginId: 'tech-insights',
  moduleId: 'platform-facts',
  register(env) {
    env.registerInit({
      deps: { providers: techInsightsFactRetrieversExtensionPoint },
      async init({ providers }) {
        providers.addFactRetrievers({ platformFactRetriever });
      },
    });
  },
});
