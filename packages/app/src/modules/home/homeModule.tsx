import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { HomePageWidgetBlueprint } from '@backstage/plugin-home-react/alpha';

/*
 * The home page's own widgets (./widgets.tsx). The layout they appear in by
 * default is page:home's defaultConfig in app-config.yaml; a user who rearranged
 * the page keeps their layout until "Restore defaults".
 *
 * No `title` on purpose: the card would print it as a fixed English heading.
 * Each widget renders its heading translated. `description` only shows in the
 * "Add widget" dialog.
 */

const widget = (
  name: string,
  description: string,
  load: () => Promise<{ Content: () => JSX.Element }>,
) =>
  HomePageWidgetBlueprint.make({
    name: name.toLowerCase(),
    params: { name, description, components: load },
  });

const w = () => import('./widgets');

export const homeModule = createFrontendModule({
  pluginId: 'home',
  extensions: [
    widget('Greeting', 'Greeting and what the portal is for', () =>
      w().then(m => ({ Content: m.Greeting })),
    ),
    widget('QuickActions', 'The self-service templates', () =>
      w().then(m => ({ Content: m.QuickActions })),
    ),
    widget('PlatformHealth', "Argo CD Applications' sync and health", () =>
      w().then(m => ({ Content: m.PlatformHealth })),
    ),
    widget('Tools', 'Argo CD, Grafana, Kiali and Prometheus', () =>
      w().then(m => ({ Content: m.Tools })),
    ),
    widget('Repositories', "The platform's repositories", () =>
      w().then(m => ({ Content: m.Repositories })),
    ),
    widget('Docs', "The platform's documentation", () =>
      w().then(m => ({ Content: m.Docs })),
    ),
    widget('Starred', 'Your starred catalog entities', () =>
      w().then(m => ({ Content: m.Starred })),
    ),
    widget('Recent', 'Pages you visited recently', () =>
      w().then(m => ({ Content: m.Recent })),
    ),
  ],
});
