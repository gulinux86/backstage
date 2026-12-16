import { createApp } from '@backstage/frontend-defaults';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { navModule } from './modules/nav';
import { homeModule } from './modules/home';
import { signInModule } from './modules/signIn';
import { translationsModule } from './modules/i18n';
import { themeModule } from './modules/theme';
import { scaffolderModule } from './modules/scaffolder';
import { techdocsModule } from './modules/techdocs';
// Draws ```mermaid blocks in TechDocs pages (platform-gitops PIPELINES.md).
import { techDocsMermaidAddonModule } from 'backstage-plugin-techdocs-addon-mermaid/alpha';

export default createApp({
  features: [
    catalogPlugin,
    navModule,
    homeModule,
    signInModule,
    translationsModule,
    themeModule,
    scaffolderModule,
    techdocsModule,
    techDocsMermaidAddonModule,
  ],
});
