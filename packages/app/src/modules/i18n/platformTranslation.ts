import { createTranslationRef } from '@backstage/frontend-plugin-api';

/*
 * The portal's own text — home widgets and the sidebar — in English, the default
 * language. Portuguese lives in ./pt-BR/platform.ts. Plugins' own text is
 * translated by the resources in ./index.ts.
 */
export const platformTranslationRef = createTranslationRef({
  id: 'platform',
  messages: {
    nav: {
      menu: 'Menu',
      search: 'Search',
      home: 'Home',
      catalog: 'Catalog',
      create: 'Create',
      platform: 'Platform',
      scorecards: 'Scorecards',
      kiali: 'Service mesh',
      costs: 'Costs',
      apis: 'APIs',
      docs: 'Docs',
      tools: 'Tools',
      settings: 'Settings',
      language: 'Language',
    },
    greeting: {
      morning: 'Good morning, {{name}}',
      afternoon: 'Good afternoon, {{name}}',
      evening: 'Good evening, {{name}}',
      subtitle:
        'The developer portal of the EKS platform: services, deploys, mesh and docs in one place.',
    },
    quickActions: {
      title: 'Quick actions',
      newService: 'New service',
      newServiceDescription:
        'Repository, pipeline, deploy and route, end to end',
      resources: 'Adjust resources',
      resourcesDescription: 'CPU, memory and autoscaling of a service',
      secret: 'Add a secret',
      secretDescription: 'Expose a Secrets Manager value to a service',
      allTemplates: 'All templates',
    },
    tools: {
      title: 'Platform tools',
      hint: 'Reached through a port-forward: run the command first, then open the link.',
      argocd: 'Argo CD — deploys and sync',
      grafana: 'Grafana — dashboards',
      kiali: 'Kiali — service mesh',
      prometheus: 'Prometheus — metrics',
      copy: 'Copy command',
      copied: 'Copied',
    },
    repositories: {
      title: 'Platform repositories',
      'eks-terraform': 'The cluster and its AWS plumbing (Terraform)',
      'platform-gitops': 'Everything that extends the cluster, and the tenants',
      'app-gitops': 'How every application runs',
      'ci-templates': 'Shared CI: Terraform setup and service releases',
      backstage: 'This portal',
      catalog: 'Catalog',
      github: 'GitHub',
    },
    docs: {
      title: 'Documentation',
      readme: 'Platform overview',
      architecture: 'Architecture and trade-offs',
      upgrading: 'Upgrading EKS',
      platformGitops: 'Components and onboarding',
      appGitops: 'The service chart',
      allDocs: 'All documentation',
    },
    health: {
      title: 'Platform health',
      healthy:
        '{{healthy}} of {{total}} Argo CD applications Synced and Healthy',
      allGood: 'Everything is Synced and Healthy.',
      problems: 'Needs attention',
      unavailable: 'Could not reach Argo CD. Is the cluster up?',
      open: 'Open in Argo CD',
    },
    starred: {
      title: 'Your favorites',
      empty: 'Star a service in the catalog to keep it here.',
    },
    recent: {
      title: 'Recently visited',
      empty: 'Pages you visit will appear here.',
    },
  },
});
