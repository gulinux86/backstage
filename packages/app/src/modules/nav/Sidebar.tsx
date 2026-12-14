import { useEffect, useState } from 'react';
import {
  Sidebar,
  SidebarDivider,
  SidebarGroup,
  SidebarItem,
  SidebarScrollWrapper,
  SidebarSpace,
} from '@backstage/core-components';
import {
  appLanguageApiRef,
  useApi,
  useTranslationRef,
} from '@backstage/frontend-plugin-api';
import {
  NavContentBlueprint,
  NavContentComponentProps,
} from '@backstage/plugin-app-react';
import { SidebarLogo } from './SidebarLogo';
import MenuIcon from '@material-ui/icons/Menu';
import SearchIcon from '@material-ui/icons/Search';
import TranslateIcon from '@material-ui/icons/Translate';
import CloudSyncIcon from '@material-ui/icons/CloudQueue';
import TimelineIcon from '@material-ui/icons/Timeline';
import ShowChartIcon from '@material-ui/icons/ShowChart';
import { SidebarSearchModal } from '@backstage/plugin-search';
import { UserSettingsSignInAvatar } from '@backstage/plugin-user-settings';
import { NotificationsSidebarItem } from '@backstage/plugin-notifications';
import { platformTranslationRef } from '../i18n/platformTranslation';

/*
 * Plugins title their pages in English; the sidebar labels the ones it places
 * itself through platformTranslationRef, so they follow the chosen language.
 */
type NavKey =
  | 'nav.home'
  | 'nav.catalog'
  | 'nav.create'
  | 'nav.scorecards'
  | 'nav.kiali'
  | 'nav.costs'
  | 'nav.apis'
  | 'nav.docs'
  | 'nav.settings';
const TITLES: Record<string, NavKey | undefined> = {
  'page:home': 'nav.home',
  'page:catalog': 'nav.catalog',
  'page:scaffolder': 'nav.create',
  'page:tech-insights': 'nav.scorecards',
  'page:kiali': 'nav.kiali',
  'page:opencost': 'nav.costs',
  'page:api-docs': 'nav.apis',
  'page:techdocs': 'nav.docs',
  'page:user-settings': 'nav.settings',
};

/** PT | EN, switching the app language (offered in app-config: api:app/app-language). */
const LanguageToggle = () => {
  const { t } = useTranslationRef(platformTranslationRef);
  const languageApi = useApi(appLanguageApiRef);
  const [language, setLanguage] = useState(languageApi.getLanguage().language);
  useEffect(() => {
    const sub = languageApi
      .language$()
      .subscribe(({ language: l }) => setLanguage(l));
    return () => sub.unsubscribe();
  }, [languageApi]);
  const isPt = language.startsWith('pt');
  return (
    <SidebarItem
      icon={TranslateIcon}
      text={`${t('nav.language')}: ${isPt ? 'PT' : 'EN'} → ${
        isPt ? 'EN' : 'PT'
      }`}
      onClick={() => languageApi.setLanguage(isPt ? 'en' : 'pt-BR')}
    />
  );
};

/* The platform UIs, through the usual port-forwards (see the home page's Tools). */
const TOOLS = [
  { text: 'Argo CD', to: 'http://localhost:8080', icon: CloudSyncIcon },
  { text: 'Grafana', to: 'http://localhost:3000', icon: ShowChartIcon },
  { text: 'Kiali', to: 'http://localhost:20001', icon: TimelineIcon },
  { text: 'Prometheus', to: 'http://localhost:9090', icon: ShowChartIcon },
];

const SidebarComponent = ({ navItems }: NavContentComponentProps) => {
  const { t } = useTranslationRef(platformTranslationRef);
  const nav = navItems.withComponent(item => {
    const key = TITLES[item.node.spec.id];
    return (
      <SidebarItem
        icon={() => item.icon}
        to={item.href}
        text={key ? t(key) : item.title}
      />
    );
  });

  // Skipped items
  nav.take('page:search'); // Using search modal instead
  nav.take('page:notifications'); // Using NotificationsSidebarItem manually instead

  return (
    <Sidebar>
      <SidebarLogo />
      <SidebarGroup label={t('nav.search')} icon={<SearchIcon />} to="/search">
        <SidebarSearchModal />
      </SidebarGroup>
      {/* At the top, right under search: the first thing a reader may need. */}
      <LanguageToggle />
      <SidebarDivider />
      <SidebarGroup label={t('nav.menu')} icon={<MenuIcon />}>
        {nav.take('page:home')}
        {nav.take('page:catalog')}
        {nav.take('page:scaffolder')}
        <SidebarDivider />
        {nav.take('page:tech-insights')}
        {nav.take('page:kiali')}
        {nav.take('page:opencost')}
        {nav.take('page:api-docs')}
        {nav.take('page:techdocs')}
        <SidebarDivider />
        {TOOLS.map(tool => (
          <SidebarItem
            key={tool.to}
            icon={tool.icon}
            to={tool.to}
            text={tool.text}
          />
        ))}
        <SidebarDivider />
        <SidebarScrollWrapper>
          {nav.rest({ sortBy: 'title' })}
        </SidebarScrollWrapper>
      </SidebarGroup>
      <SidebarSpace />
      <SidebarDivider />
      <NotificationsSidebarItem />
      <SidebarDivider />
      <SidebarGroup
        label={t('nav.settings')}
        icon={<UserSettingsSignInAvatar />}
        to="/settings"
      >
        {nav.take('page:app-visualizer')}
        {nav.take('page:user-settings')}
      </SidebarGroup>
    </Sidebar>
  );
};

export const SidebarContent = NavContentBlueprint.make({
  params: { component: SidebarComponent },
});
