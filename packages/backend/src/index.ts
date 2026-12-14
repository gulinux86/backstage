/*
 * Hi!
 *
 * Note that this is an EXAMPLE Backstage backend. Please check the README.
 *
 * Happy hacking!
 */

import { createBackend } from '@backstage/backend-defaults';
import { argocdServiceFactory } from '@roadiehq/backstage-plugin-argo-cd-backend';

const backend = createBackend();

backend.add(import('@backstage/plugin-app-backend'));
backend.add(import('@backstage/plugin-proxy-backend'));

// scaffolder plugin
backend.add(import('@backstage/plugin-scaffolder-backend'));
backend.add(import('@backstage/plugin-scaffolder-backend-module-github'));
backend.add(
  import('@backstage/plugin-scaffolder-backend-module-notifications'),
);
// platform:github:dispatch-and-wait, for the templates that run platform workflows.
backend.add(import('./modules/dispatchAndWait'));
// Current chart values of a service, for the templates' "Valores atuais" box.
backend.add(import('./modules/appValues'));

// techdocs plugin
backend.add(import('@backstage/plugin-techdocs-backend'));

// auth plugin
backend.add(import('@backstage/plugin-auth-backend'));
// See https://backstage.io/docs/backend-system/building-backends/migrating#the-auth-plugin
backend.add(import('@backstage/plugin-auth-backend-module-guest-provider'));
// See https://backstage.io/docs/auth/guest/provider
backend.add(import('@backstage/plugin-auth-backend-module-github-provider'));

// catalog plugin
backend.add(import('@backstage/plugin-catalog-backend'));
backend.add(
  import('@backstage/plugin-catalog-backend-module-scaffolder-entity-model'),
);

// See https://backstage.io/docs/features/software-catalog/configuration#subscribing-to-catalog-errors
backend.add(import('@backstage/plugin-catalog-backend-module-logs'));

// Discovers catalog-info.yaml in the owner's repositories (catalog.providers.github):
// a service onboard-app creates appears in the catalog without registering it.
backend.add(import('@backstage/plugin-catalog-backend-module-github'));

// permission plugin
backend.add(import('@backstage/plugin-permission-backend'));
// See https://backstage.io/docs/permissions/getting-started for how to create your own permission policy
backend.add(
  import('@backstage/plugin-permission-backend-module-allow-all-policy'),
);

// search plugin
backend.add(import('@backstage/plugin-search-backend'));

// search engine
// See https://backstage.io/docs/features/search/search-engines
backend.add(import('@backstage/plugin-search-backend-module-pg'));

// search collators
backend.add(import('@backstage/plugin-search-backend-module-catalog'));
backend.add(import('@backstage/plugin-search-backend-module-techdocs'));

// kubernetes plugin
backend.add(import('@backstage/plugin-kubernetes-backend'));

// Argo CD (Roadie): sync status and deploy history on a service's page, read with
// a read-only Argo CD account (argocd.* in app-config.production.yaml).
backend.add(argocdServiceFactory);
backend.add(import('@roadiehq/backstage-plugin-argo-cd-backend'));

// Kiali: the mesh graph of a service's namespace (kiali.* in
// app-config.production.yaml; entities opt in with kiali.io/namespace).
backend.add(import('@backstage-community/plugin-kiali-backend'));

// Tech Insights: facts about each entity and the checks scored from them
// (techInsights.* in app-config.yaml). jsonfc evaluates the checks;
// platformFacts adds the platform's own facts (./modules/platformFacts).
backend.add(import('@backstage-community/plugin-tech-insights-backend'));
backend.add(
  import('@backstage-community/plugin-tech-insights-backend-module-jsonfc'),
);
backend.add(import('./modules/platformFacts'));

// user settings plugin
backend.add(import('@backstage/plugin-user-settings-backend'));

// notifications and signals plugins
backend.add(import('@backstage/plugin-notifications-backend'));
backend.add(import('@backstage/plugin-signals-backend'));

// mcp actions plugin
backend.add(import('@backstage/plugin-mcp-actions-backend'));

backend.start();
