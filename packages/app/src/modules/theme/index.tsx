import {
  createUnifiedTheme,
  genPageTheme,
  palettes,
  themes as backstageThemes,
  UnifiedTheme,
  UnifiedThemeProvider,
} from '@backstage/theme';
import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { ThemeBlueprint } from '@backstage/plugin-app-react';
import LightIcon from '@material-ui/icons/WbSunny';
import DarkIcon from '@material-ui/icons/Brightness2';
import { ReactNode } from 'react';

/*
 * The portal's themes, picked in Settings → Appearance and kept per browser.
 *
 *   Indigo   the default: it replaces the stock `light` and `dark` themes, so
 *            "Auto" (and anyone who never chose) gets it, and the Settings toggle
 *            names it through the user-settings translation (i18n/).
 *   Teal, Ocean   alternatives, light and dark.
 *   Backstage     the stock look, kept for whoever prefers it.
 *
 * One recipe for all of them (`portalTheme`): a dark sidebar in the palette's
 * colour, a gradient page header without the stock "waves", rounded cards and the
 * system font stack (no web font is fetched).
 */

type Palette = {
  primary: string;
  secondary: string;
  sidebar: string;
  sidebarHover: string;
  indicator: string;
  header: [string, string];
  backgroundLight: string;
  backgroundDark: string;
  paperDark: string;
};

const PALETTES: Record<'indigo' | 'teal' | 'ocean', Palette> = {
  indigo: {
    primary: '#6366F1',
    secondary: '#8B5CF6',
    sidebar: '#0F172A',
    sidebarHover: '#1E293B',
    indicator: '#818CF8',
    header: ['#4F46E5', '#7C3AED'],
    backgroundLight: '#F8FAFC',
    backgroundDark: '#0B1120',
    paperDark: '#111827',
  },
  teal: {
    primary: '#0D9488',
    secondary: '#0891B2',
    sidebar: '#0B1F2A',
    sidebarHover: '#123241',
    indicator: '#2DD4BF',
    header: ['#0F766E', '#0891B2'],
    backgroundLight: '#F6FAF9',
    backgroundDark: '#071318',
    paperDark: '#0E1F26',
  },
  ocean: {
    primary: '#2563EB',
    secondary: '#0EA5E9',
    sidebar: '#0B2545',
    sidebarHover: '#13315C',
    indicator: '#60A5FA',
    header: ['#1D4ED8', '#0EA5E9'],
    backgroundLight: '#F7F9FC',
    backgroundDark: '#0A1628',
    paperDark: '#0F1E36',
  },
};

const FONT =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const PAGE_KINDS = [
  'home',
  'documentation',
  'tool',
  'service',
  'website',
  'library',
  'other',
  'app',
  'apis',
  'card',
];

const portalTheme = (p: Palette, mode: 'light' | 'dark'): UnifiedTheme => {
  const base = mode === 'light' ? palettes.light : palettes.dark;
  // 'none' as the shape: the plain gradient, no stock wave image over it.
  const header = genPageTheme({ colors: p.header, shape: 'none' });
  return createUnifiedTheme({
    fontFamily: FONT,
    defaultPageTheme: 'home',
    pageTheme: Object.fromEntries(PAGE_KINDS.map(k => [k, header])),
    palette: {
      ...base,
      primary: { main: p.primary },
      secondary: { main: p.secondary },
      background:
        mode === 'light'
          ? { default: p.backgroundLight, paper: '#FFFFFF' }
          : { default: p.backgroundDark, paper: p.paperDark },
      link: mode === 'light' ? p.primary : p.indicator,
      navigation: {
        background: p.sidebar,
        indicator: p.indicator,
        color: '#CBD5E1',
        selectedColor: '#FFFFFF',
        navItem: { hoverBackground: p.sidebarHover },
        submenu: { background: p.sidebarHover },
      },
      tabbar: { indicator: p.primary },
    },
    components: {
      MuiPaper: {
        styleOverrides: { rounded: { borderRadius: 12 } },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            boxShadow:
              mode === 'light'
                ? '0 1px 2px rgba(15, 23, 42, 0.06), 0 4px 12px rgba(15, 23, 42, 0.06)'
                : '0 1px 2px rgba(0, 0, 0, 0.4)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 8, textTransform: 'none', fontWeight: 600 },
        },
      },
      MuiChip: { styleOverrides: { root: { borderRadius: 8 } } },
      BackstageHeader: {
        styleOverrides: {
          header: { boxShadow: 'none', borderBottom: 'none' },
          title: { fontWeight: 700, letterSpacing: '-0.01em' },
        },
      },
    },
  });
};

const provider =
  (theme: UnifiedTheme) =>
  ({ children }: { children: ReactNode }) =>
    <UnifiedThemeProvider theme={theme}>{children}</UnifiedThemeProvider>;

/*
 * Settings lists a theme by its title, translating only the ids `light` and `dark`.
 * The other titles follow the language through this getter, read on each render of
 * the toggle (the language API keeps the choice under localStorage `language`).
 */
const bilingual = (en: string, pt: string) => ({
  get title() {
    const language =
      typeof window !== 'undefined'
        ? window.localStorage.getItem('language')
        : null;
    return language?.startsWith('pt') ? pt : en;
  },
});

const theme = (
  name: string,
  id: string,
  titles: { title: string },
  variant: 'light' | 'dark',
  ui: UnifiedTheme,
) =>
  ThemeBlueprint.make({
    name,
    params: {
      theme: Object.defineProperties(
        {
          id,
          variant,
          icon: variant === 'light' ? <LightIcon /> : <DarkIcon />,
          Provider: provider(ui),
        },
        Object.getOwnPropertyDescriptors(titles),
      ) as {
        id: string;
        title: string;
        variant: 'light' | 'dark';
        icon: JSX.Element;
        Provider: (props: { children: ReactNode }) => JSX.Element;
      },
    },
  });

export const themeModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    // Same extension names as the stock themes, so these replace them.
    theme(
      'light',
      'light',
      bilingual('Indigo — light', 'Índigo — claro'),
      'light',
      portalTheme(PALETTES.indigo, 'light'),
    ),
    theme(
      'dark',
      'dark',
      bilingual('Indigo — dark', 'Índigo — escuro'),
      'dark',
      portalTheme(PALETTES.indigo, 'dark'),
    ),
    theme(
      'teal-light',
      'teal-light',
      bilingual('Teal — light', 'Petróleo — claro'),
      'light',
      portalTheme(PALETTES.teal, 'light'),
    ),
    theme(
      'teal-dark',
      'teal-dark',
      bilingual('Teal — dark', 'Petróleo — escuro'),
      'dark',
      portalTheme(PALETTES.teal, 'dark'),
    ),
    theme(
      'ocean-light',
      'ocean-light',
      bilingual('Ocean — light', 'Oceano — claro'),
      'light',
      portalTheme(PALETTES.ocean, 'light'),
    ),
    theme(
      'ocean-dark',
      'ocean-dark',
      bilingual('Ocean — dark', 'Oceano — escuro'),
      'dark',
      portalTheme(PALETTES.ocean, 'dark'),
    ),
    theme(
      'backstage-light',
      'backstage-light',
      bilingual('Backstage — light', 'Backstage — claro'),
      'light',
      backstageThemes.light,
    ),
    theme(
      'backstage-dark',
      'backstage-dark',
      bilingual('Backstage — dark', 'Backstage — escuro'),
      'dark',
      backstageThemes.dark,
    ),
  ],
});
