import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  appLanguageApiRef,
  createFrontendModule,
  useApi,
} from '@backstage/frontend-plugin-api';
import { AddonBlueprint } from '@backstage/plugin-techdocs-react/alpha';
import { useShadowRootElements } from '@backstage/plugin-techdocs-react';

/*
 * TechDocs in the portal's language. A translated page sits next to its original,
 * with .pt before the extension (README.pt.md beside README.md, ARCHITECTURE.pt.md
 * beside ARCHITECTURE.md), kept out of the nav by mkdocs.yml's not_in_nav, and the
 * two link to each other with plain markdown links:
 *
 *   [Português](README.pt.md) · English       at the top of README.md
 *   Português · [English](README.md)          at the top of README.pt.md
 *
 * This addon follows the PT|EN toggle: when the page links to its own counterpart
 * in the portal's language, it opens that page instead. A page with no translation
 * has no such link and stays as it is. The links also work by hand, on GitHub too.
 *
 * Pages are directories once built: README.md is the docs root, README.pt.md is
 * README.pt/, X.md is X/ and X.pt.md is X.pt/.
 *
 * mkdocs-static-i18n would build per-language sites, but it cannot run with
 * techdocs-core: its second build re-enters the first one without end.
 */

const slash = (path: string) => (path.endsWith('/') ? path : `${path}/`);

/** Where this page's counterpart in `language` would be, or none. */
function counterparts(path: string, language: 'pt' | 'en'): string[] {
  const here = slash(path);
  const page = here.slice(0, -1).split('/').pop() ?? '';
  const parent = here.slice(0, here.length - page.length - 1);
  const isPt = page.endsWith('.pt');
  if (language === 'pt') {
    // The docs root (README.md) or a page X/.
    return isPt ? [] : [`${here}README.pt/`, `${parent}${page}.pt/`];
  }
  if (!isPt) return [];
  const name = page.slice(0, -'.pt'.length);
  return [name === 'README' ? parent : `${parent}${name}/`];
}

function FollowPortalLanguage() {
  const languageApi = useApi(appLanguageApiRef);
  const [portal, setPortal] = useState(
    () => languageApi.getLanguage().language,
  );
  useEffect(() => {
    const sub = languageApi.language$().subscribe(l => setPortal(l.language));
    return () => sub.unsubscribe();
  }, [languageApi]);
  const language = portal.toLowerCase().startsWith('pt') ? 'pt' : 'en';

  const { pathname } = useLocation();
  const links = useShadowRootElements<HTMLAnchorElement>(['a[href]']);
  const wanted = counterparts(pathname, language);
  const target = links
    .map(a => new URL(a.href, window.location.href))
    .find(
      url =>
        url.origin === window.location.origin &&
        wanted.includes(slash(url.pathname)),
    )?.pathname;

  const navigate = useNavigate();
  useEffect(() => {
    if (target) navigate(target, { replace: true });
  }, [target, navigate]);

  return null;
}

export const techdocsModule = createFrontendModule({
  pluginId: 'techdocs',
  extensions: [
    AddonBlueprint.make({
      name: 'follow-portal-language',
      params: {
        name: 'FollowPortalLanguage',
        location: 'Content',
        component: FollowPortalLanguage,
      },
    }),
  ],
});
