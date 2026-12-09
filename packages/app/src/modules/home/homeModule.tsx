import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { HomePageWidgetBlueprint } from '@backstage/plugin-home-react/alpha';
import { MarkdownContent } from '@backstage/core-components';

const content = `
## Platform Portal

The developer portal of the EKS platform (hml).

- **Novo serviço** — [Create](/create): repository, pipeline, deploy and route,
  end to end, in about three minutes
- **Catalog** — [every service](/catalog) with a \`catalog-info.yaml\`; open one for
  its Kubernetes tab
- **How a service runs** — its \`apps/<name>/values.yaml\` in
  [app-gitops](https://github.com/gulinux86/app-gitops)
- **What it may do** — its \`tenants/registry/<name>.yaml\` in
  [platform-gitops](https://github.com/gulinux86/platform-gitops)
`;

const gettingStartedWidget = HomePageWidgetBlueprint.make({
  name: 'getting-started',
  params: {
    name: 'GettingStarted',
    title: 'Platform Portal',
    description: 'Where to start on the platform',
    components: async () => ({
      Content: () => <MarkdownContent content={content} />,
    }),
  },
});

export const homeModule = createFrontendModule({
  pluginId: 'home',
  extensions: [gettingStartedWidget],
});
