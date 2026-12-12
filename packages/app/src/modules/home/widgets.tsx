import { ReactNode, useEffect, useState } from 'react';
import {
  configApiRef,
  discoveryApiRef,
  fetchApiRef,
  identityApiRef,
  useApi,
  useTranslationRef,
} from '@backstage/frontend-plugin-api';
import { CopyTextButton, Link, Progress } from '@backstage/core-components';
import {
  EntityRefLink,
  useStarredEntities,
} from '@backstage/plugin-catalog-react';
import { visitsApiRef, Visit } from '@backstage/plugin-home';
import {
  Box,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@material-ui/core';
import AddCircleOutlineIcon from '@material-ui/icons/AddCircleOutline';
import TuneIcon from '@material-ui/icons/Tune';
import VpnKeyIcon from '@material-ui/icons/VpnKey';
import AppsIcon from '@material-ui/icons/Apps';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import ErrorIcon from '@material-ui/icons/Error';
import DescriptionIcon from '@material-ui/icons/Description';
import GitHubIcon from '@material-ui/icons/GitHub';
import { platformTranslationRef } from '../i18n/platformTranslation';

/*
 * The home page's widgets. None of them sets a widget title (the card would show
 * it untranslated): each draws its own heading through platformTranslationRef, so
 * the page follows the language picked in the sidebar.
 */

const useT = () => useTranslationRef(platformTranslationRef).t;

const Heading = ({ children }: { children: ReactNode }) => (
  <Typography variant="h6" gutterBottom>
    {children}
  </Typography>
);

// --- Greeting --------------------------------------------------------------

export const Greeting = () => {
  const t = useT();
  const identityApi = useApi(identityApiRef);
  const [name, setName] = useState('');
  useEffect(() => {
    identityApi
      .getProfileInfo()
      .then(p => setName((p.displayName ?? '').split(' ')[0]))
      .catch(() => setName(''));
  }, [identityApi]);
  const hour = new Date().getHours();
  let key: 'greeting.morning' | 'greeting.afternoon' | 'greeting.evening' =
    'greeting.evening';
  if (hour < 12) key = 'greeting.morning';
  else if (hour < 18) key = 'greeting.afternoon';
  return (
    <Box>
      <Typography variant="h4">{t(key, { name })}</Typography>
      <Typography variant="body1" color="textSecondary">
        {t('greeting.subtitle')}
      </Typography>
    </Box>
  );
};

// --- Quick actions: the self-service templates --------------------------------

const TEMPLATES = '/create/templates/default';

export const QuickActions = () => {
  const t = useT();
  const actions = [
    {
      to: `${TEMPLATES}/novo-servico`,
      icon: <AddCircleOutlineIcon color="primary" />,
      title: t('quickActions.newService'),
      description: t('quickActions.newServiceDescription'),
    },
    {
      to: `${TEMPLATES}/ajustar-recursos`,
      icon: <TuneIcon color="primary" />,
      title: t('quickActions.resources'),
      description: t('quickActions.resourcesDescription'),
    },
    {
      to: `${TEMPLATES}/adicionar-segredo`,
      icon: <VpnKeyIcon color="primary" />,
      title: t('quickActions.secret'),
      description: t('quickActions.secretDescription'),
    },
  ];
  return (
    <>
      <Heading>{t('quickActions.title')}</Heading>
      <List dense disablePadding>
        {actions.map(a => (
          <ListItem key={a.to} button component={Link} to={a.to}>
            <ListItemIcon>{a.icon}</ListItemIcon>
            <ListItemText primary={a.title} secondary={a.description} />
          </ListItem>
        ))}
      </List>
      <Link to="/create">{t('quickActions.allTemplates')}</Link>
    </>
  );
};

// --- Platform health: Argo CD's Applications ---------------------------------

type ArgoApp = {
  metadata: { name: string };
  status?: { sync?: { status?: string }; health?: { status?: string } };
};

export const PlatformHealth = () => {
  const t = useT();
  const discoveryApi = useApi(discoveryApiRef);
  const fetchApi = useApi(fetchApiRef);
  const configApi = useApi(configApiRef);
  const argoUrl =
    configApi.getOptionalString('argocd.baseUrl') ?? 'http://localhost:8080';
  const [apps, setApps] = useState<ArgoApp[] | undefined>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // The Roadie Argo CD backend lists every Application of an instance, with the
    // read-only account it already uses for the Argo CD tab.
    (async () => {
      const base = await discoveryApi.getBaseUrl('argocd');
      const res = await fetchApi.fetch(`${base}/allArgoApps/in-cluster`);
      if (!res.ok) throw new Error(String(res.status));
      const body = await res.json();
      setApps(body.items ?? []);
    })().catch(() => setFailed(true));
  }, [discoveryApi, fetchApi]);

  if (failed) {
    return (
      <>
        <Heading>{t('health.title')}</Heading>
        <Typography color="textSecondary">{t('health.unavailable')}</Typography>
      </>
    );
  }
  if (!apps) return <Progress />;

  const ok = (a: ArgoApp) =>
    a.status?.sync?.status === 'Synced' &&
    a.status?.health?.status === 'Healthy';
  const problems = apps.filter(a => !ok(a));
  return (
    <>
      <Heading>{t('health.title')}</Heading>
      <Box display="flex" alignItems="center" mb={1}>
        {problems.length === 0 ? (
          <CheckCircleIcon style={{ color: '#2e7d32', marginRight: 8 }} />
        ) : (
          <ErrorIcon color="error" style={{ marginRight: 8 }} />
        )}
        <Typography>
          {t('health.healthy', {
            healthy: String(apps.length - problems.length),
            total: String(apps.length),
          })}
        </Typography>
      </Box>
      {problems.length === 0 ? (
        <Typography color="textSecondary">{t('health.allGood')}</Typography>
      ) : (
        <>
          <Typography variant="subtitle2">{t('health.problems')}</Typography>
          <List dense disablePadding>
            {problems.map(a => (
              <ListItem
                key={a.metadata.name}
                button
                component={Link}
                to={`${argoUrl}/applications/argocd/${a.metadata.name}`}
              >
                <ListItemText
                  primary={a.metadata.name}
                  secondary={`${a.status?.sync?.status ?? '?'} · ${
                    a.status?.health?.status ?? '?'
                  }`}
                />
              </ListItem>
            ))}
          </List>
        </>
      )}
      <Link to={argoUrl}>{t('health.open')}</Link>
    </>
  );
};

// --- Tools: the UIs reached through a port-forward ----------------------------

export const Tools = () => {
  const t = useT();
  const tools = [
    {
      label: t('tools.argocd'),
      url: 'http://localhost:8080',
      command: 'kubectl -n argocd port-forward svc/argocd-server 8080:80',
    },
    {
      label: t('tools.grafana'),
      url: 'http://localhost:3000',
      command:
        'kubectl -n observability port-forward svc/kube-prometheus-stack-grafana 3000:80',
    },
    {
      label: t('tools.kiali'),
      url: 'http://localhost:20001',
      command: 'kubectl -n observability port-forward svc/kiali 20001:20001',
    },
    {
      label: t('tools.prometheus'),
      url: 'http://localhost:9090',
      command:
        'kubectl -n observability port-forward svc/kube-prometheus-stack-prometheus 9090:9090',
    },
  ];
  return (
    <>
      <Heading>{t('tools.title')}</Heading>
      <Typography variant="body2" color="textSecondary">
        {t('tools.hint')}
      </Typography>
      <List dense disablePadding>
        {tools.map(tool => (
          <ListItem key={tool.url} disableGutters>
            <ListItemText primary={<Link to={tool.url}>{tool.label}</Link>} />
            <CopyTextButton
              text={tool.command}
              tooltipText={t('tools.copied')}
              aria-label={t('tools.copy')}
            />
          </ListItem>
        ))}
      </List>
    </>
  );
};

// --- Repositories ------------------------------------------------------------

const REPOS = [
  'eks-terraform',
  'platform-gitops',
  'app-gitops',
  'ci-templates',
  'backstage',
] as const;

export const Repositories = () => {
  const t = useT();
  return (
    <>
      <Heading>{t('repositories.title')}</Heading>
      <Box display="flex" flexWrap="wrap" style={{ gap: 16 }}>
        {REPOS.map(repo => (
          <Box key={repo} flex="1 1 200px">
            <Typography variant="subtitle1">
              <Link to={`/catalog/default/component/${repo}`}>{repo}</Link>
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {t(`repositories.${repo}`)}
            </Typography>
            <Link to={`https://github.com/gulinux86/${repo}`}>
              <Chip
                size="small"
                icon={<GitHubIcon />}
                label={t('repositories.github')}
                clickable
              />
            </Link>
          </Box>
        ))}
      </Box>
    </>
  );
};

// --- Documentation: TechDocs pages -------------------------------------------

const DOCS = '/docs/default/component';

export const Docs = () => {
  const t = useT();
  const docs = [
    { to: `${DOCS}/eks-terraform`, label: t('docs.readme') },
    {
      to: `${DOCS}/eks-terraform/ARCHITECTURE/`,
      label: t('docs.architecture'),
    },
    { to: `${DOCS}/eks-terraform/UPGRADING/`, label: t('docs.upgrading') },
    { to: `${DOCS}/platform-gitops`, label: t('docs.platformGitops') },
    { to: `${DOCS}/app-gitops`, label: t('docs.appGitops') },
  ];
  return (
    <>
      <Heading>{t('docs.title')}</Heading>
      <List dense disablePadding>
        {docs.map(d => (
          <ListItem key={d.to} button component={Link} to={d.to}>
            <ListItemIcon>
              <DescriptionIcon />
            </ListItemIcon>
            <ListItemText primary={d.label} />
          </ListItem>
        ))}
      </List>
      <Link to="/docs">{t('docs.allDocs')}</Link>
    </>
  );
};

// --- Favorites -----------------------------------------------------------------

export const Starred = () => {
  const t = useT();
  const { starredEntities } = useStarredEntities();
  const refs = [...starredEntities].sort();
  return (
    <>
      <Heading>{t('starred.title')}</Heading>
      {refs.length === 0 ? (
        <Typography color="textSecondary">{t('starred.empty')}</Typography>
      ) : (
        <List dense disablePadding>
          {refs.map(ref => (
            <ListItem key={ref} disableGutters>
              <ListItemIcon>
                <AppsIcon />
              </ListItemIcon>
              <ListItemText primary={<EntityRefLink entityRef={ref} />} />
            </ListItem>
          ))}
        </List>
      )}
    </>
  );
};

// --- Recently visited ----------------------------------------------------------

export const Recent = () => {
  const t = useT();
  const visitsApi = useApi(visitsApiRef);
  const [visits, setVisits] = useState<Visit[] | undefined>();
  useEffect(() => {
    visitsApi
      .list({ limit: 8, orderBy: [{ field: 'timestamp', direction: 'desc' }] })
      .then(setVisits)
      .catch(() => setVisits([]));
  }, [visitsApi]);
  if (!visits) return <Progress />;
  return (
    <>
      <Heading>{t('recent.title')}</Heading>
      {visits.length === 0 ? (
        <Typography color="textSecondary">{t('recent.empty')}</Typography>
      ) : (
        <List dense disablePadding>
          {visits.map(v => (
            <ListItem key={v.id} button component={Link} to={v.pathname}>
              <ListItemText primary={v.name} secondary={v.pathname} />
            </ListItem>
          ))}
        </List>
      )}
    </>
  );
};
