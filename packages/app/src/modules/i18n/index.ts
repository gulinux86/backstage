import {
  createFrontendModule,
  createTranslationResource,
  TranslationResource,
} from '@backstage/frontend-plugin-api';
import { TranslationBlueprint } from '@backstage/plugin-app-react';
import { coreComponentsTranslationRef } from '@backstage/core-components/alpha';
import { catalogTranslationRef } from '@backstage/plugin-catalog/alpha';
import { catalogReactTranslationRef } from '@backstage/plugin-catalog-react/alpha';
import { scaffolderTranslationRef } from '@backstage/plugin-scaffolder/alpha';
import { scaffolderReactTranslationRef } from '@backstage/plugin-scaffolder-react/alpha';
import { homeTranslationRef } from '@backstage/plugin-home/alpha';
import { homeReactTranslationRef } from '@backstage/plugin-home-react/alpha';
import { searchTranslationRef } from '@backstage/plugin-search/alpha';
import { searchReactTranslationRef } from '@backstage/plugin-search-react/alpha';
import { userSettingsTranslationRef } from '@backstage/plugin-user-settings/alpha';
import { techdocsTranslationRef } from '@backstage/plugin-techdocs/alpha';
import { orgTranslationRef } from '@backstage/plugin-org/alpha';
import { catalogGraphTranslationRef } from '@backstage/plugin-catalog-graph/alpha';
import { apiDocsTranslationRef } from '@backstage/plugin-api-docs/alpha';
import { platformTranslationRef } from './platformTranslation';

/*
 * Portuguese (pt-BR) for the portal: our own text (platformTranslationRef) and
 * the official plugins' screens. English is the default and needs nothing here —
 * it is each translation ref's own messages. Languages offered are set in
 * app-config.yaml (api:app/app-language); the sidebar toggle switches them.
 *
 * Each language file loads only when Portuguese is chosen. Community plugins
 * (Kiali, Argo CD, Tech Insights, GitHub) have no translation refs and stay in
 * English.
 */

const ptBR = (name: string, resource: TranslationResource) =>
  TranslationBlueprint.make({ name: `pt-br-${name}`, params: { resource } });

export const translationsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ptBR(
      'platform',
      createTranslationResource({
        ref: platformTranslationRef,
        translations: { 'pt-BR': () => import('./pt-BR/platform') },
      }),
    ),
    ptBR(
      'core-components',
      createTranslationResource({
        ref: coreComponentsTranslationRef,
        translations: { 'pt-BR': () => import('./pt-BR/coreComponents') },
      }),
    ),
    ptBR(
      'catalog',
      createTranslationResource({
        ref: catalogTranslationRef,
        translations: { 'pt-BR': () => import('./pt-BR/catalog') },
      }),
    ),
    ptBR(
      'catalog-react',
      createTranslationResource({
        ref: catalogReactTranslationRef,
        translations: { 'pt-BR': () => import('./pt-BR/catalogReact') },
      }),
    ),
    ptBR(
      'scaffolder',
      createTranslationResource({
        ref: scaffolderTranslationRef,
        translations: { 'pt-BR': () => import('./pt-BR/scaffolder') },
      }),
    ),
    ptBR(
      'scaffolder-react',
      createTranslationResource({
        ref: scaffolderReactTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/scaffolderReact'),
        },
      }),
    ),
    ptBR(
      'home',
      createTranslationResource({
        ref: homeTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/home'),
        },
      }),
    ),
    ptBR(
      'home-react',
      createTranslationResource({
        ref: homeReactTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/homeReact'),
        },
      }),
    ),
    ptBR(
      'search',
      createTranslationResource({
        ref: searchTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/search'),
        },
      }),
    ),
    ptBR(
      'search-react',
      createTranslationResource({
        ref: searchReactTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/searchReact'),
        },
      }),
    ),
    ptBR(
      'user-settings',
      createTranslationResource({
        ref: userSettingsTranslationRef,
        translations: {
          // English too: the stock theme names, "Light"/"Dark", now mean Indigo.
          en: () => import('./en/userSettings'),
          'pt-BR': () => import('./pt-BR/userSettings'),
        },
      }),
    ),
    ptBR(
      'techdocs',
      createTranslationResource({
        ref: techdocsTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/techdocs'),
        },
      }),
    ),
    ptBR(
      'org',
      createTranslationResource({
        ref: orgTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/org'),
        },
      }),
    ),
    ptBR(
      'catalog-graph',
      createTranslationResource({
        ref: catalogGraphTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/catalogGraph'),
        },
      }),
    ),
    ptBR(
      'api-docs',
      createTranslationResource({
        ref: apiDocsTranslationRef,
        translations: {
          'pt-BR': () => import('./pt-BR/apiDocs'),
        },
      }),
    ),
  ],
});
