import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { userSettingsTranslationRef } from '@backstage/plugin-user-settings/alpha';

/* English overrides: the default themes (ids `light`, `dark`) are the Indigo palette. */
export default createTranslationMessages({
  ref: userSettingsTranslationRef,
  messages: {
    'themeToggle.names.light': 'Indigo — light',
    'themeToggle.names.dark': 'Indigo — dark',
  },
});
