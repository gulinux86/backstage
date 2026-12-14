import { createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  FormFieldBlueprint,
  createFormField,
} from '@backstage/plugin-scaffolder-react/alpha';

/*
 * Custom fields for the self-service templates (templates/ in this repository).
 *
 *   CurrentValues  read-only box with the selected service's values in app-gitops,
 *                  so a developer sees what they are about to change
 *                  (./CurrentValuesField.tsx)
 */
const currentValuesField = FormFieldBlueprint.make({
  name: 'current-values',
  params: {
    field: () =>
      import('./CurrentValuesField').then(m =>
        createFormField({
          name: 'CurrentValues',
          component: m.CurrentValuesField,
        }),
      ),
  },
});

export const scaffolderModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [currentValuesField],
});
