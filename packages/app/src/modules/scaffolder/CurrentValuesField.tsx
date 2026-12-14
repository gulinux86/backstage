import { useEffect, useState } from 'react';
import {
  discoveryApiRef,
  fetchApiRef,
  useApi,
} from '@backstage/frontend-plugin-api';
import type { FieldExtensionComponentProps } from '@backstage/plugin-scaffolder-react';
import Box from '@material-ui/core/Box';
import Chip from '@material-ui/core/Chip';
import CircularProgress from '@material-ui/core/CircularProgress';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableRow from '@material-ui/core/TableRow';
import Typography from '@material-ui/core/Typography';

/*
 * "Valores atuais": what the selected service has now, read from app-gitops' main
 * through the backend's /api/app-values/:name (packages/backend/src/modules/
 * appValues.ts). Git is the desired state, so this is the service's real
 * configuration; once a template's pull request merges, it is the new value.
 *
 * Read-only and valueless: it never calls onChange, and templates hide it from the
 * review step. `ui:options.show` picks the section: resources, env, secrets,
 * route or image. `ui:options.serviceField` names the field holding the service
 * (default `service`), an entity ref such as component:default/orders-api.
 *
 * A value the service does not set comes from charts/service/values.yaml and is
 * marked "padrão · default".
 */

type Show = 'resources' | 'env' | 'secrets' | 'route' | 'image';
type Values = Record<string, any>;
type Row = { label: string; value: string; isDefault?: boolean };

const get = (obj: Values | undefined, path: string): any =>
  path
    .split('.')
    .reduce<any>(
      (o, k) => (o === null || o === undefined ? undefined : o[k]),
      obj,
    );

function display(value: unknown): string {
  if (value === undefined || value === null || value === '') return '—';
  if (Array.isArray(value)) return value.join(', ') || '—';
  return String(value);
}

function envValue(value: string | undefined): string {
  if (value === undefined) return '(valueFrom)';
  if (value === '') return '""';
  return value;
}

function effective(
  values: Values,
  defaults: Values,
  path: string,
  label: string,
): Row {
  const own = get(values, path);
  const value = own !== undefined ? own : get(defaults, path);
  return {
    label,
    value: display(value),
    isDefault: own === undefined && value !== undefined,
  };
}

function rows(show: Show, values: Values, defaults: Values): Row[] {
  const e = (path: string, label: string) =>
    effective(values, defaults, path, label);
  switch (show) {
    case 'resources': {
      const autoscaling =
        get(values, 'autoscaling.enabled') ??
        get(defaults, 'autoscaling.enabled');
      return [
        e('resources.requests.cpu', 'CPU (request)'),
        e('resources.requests.memory', 'Memória · Memory'),
        ...(autoscaling === false
          ? [e('replicas', 'Réplicas · Replicas (autoscaling off)')]
          : [
              e(
                'autoscaling.minReplicas',
                'Réplicas mínimas · Minimum replicas',
              ),
              e(
                'autoscaling.maxReplicas',
                'Réplicas máximas · Maximum replicas',
              ),
              e(
                'autoscaling.targetCPUUtilizationPercentage',
                'Alvo de CPU · CPU target (%)',
              ),
            ]),
      ];
    }
    case 'env': {
      const env: { name: string; value?: string }[] = get(values, 'env') ?? [];
      const secrets: { env: string }[] = get(values, 'secrets') ?? [];
      return [
        ...env.map(v => ({
          label: v.name,
          value: envValue(v.value),
        })),
        ...secrets.map(s => ({ label: s.env, value: '🔒 segredo · secret' })),
      ];
    }
    case 'secrets': {
      const secrets: { env: string; key: string; property?: string }[] =
        get(values, 'secrets') ?? [];
      return secrets.map(s => ({
        label: s.env,
        value: s.property ? `${s.key} → ${s.property}` : s.key,
      }));
    }
    case 'route':
      return [
        e('route.path', 'Rota principal · Main route'),
        e('route.additionalPaths', 'Rotas adicionais · Additional routes'),
        e('port', 'Porta · Port'),
        e('readiness.path', 'Readiness — caminho · path'),
        e(
          'readiness.initialDelaySeconds',
          'Readiness — espera inicial · initial delay (s)',
        ),
        e('liveness.path', 'Liveness — caminho · path'),
      ];
    case 'image': {
      const image: string = get(values, 'image') ?? '';
      const ref = image.split('@')[0];
      const tag = ref.includes(':') ? ref.slice(ref.lastIndexOf(':') + 1) : '—';
      const digest = image.includes('@')
        ? image.split('@')[1].slice(0, 19)
        : '—';
      return [
        { label: 'Versão · Version (tag)', value: tag },
        { label: 'Digest', value: digest },
      ];
    }
    default:
      return [];
  }
}

const EMPTY: Record<Show, string> = {
  resources: '',
  env: 'Nenhuma variável · No variables',
  secrets: 'Nenhum segredo · No secrets',
  route: '',
  image: '',
};

export const CurrentValuesField = (
  props: FieldExtensionComponentProps<
    string,
    { show?: Show; serviceField?: string }
  >,
) => {
  const discoveryApi = useApi(discoveryApiRef);
  const fetchApi = useApi(fetchApiRef);
  const options = props.uiSchema['ui:options'] ?? {};
  const show: Show = options.show ?? 'resources';
  const formData: Values =
    (props.formContext as Values | undefined)?.formData ??
    (props.registry?.formContext as Values | undefined)?.formData ??
    {};
  const ref: unknown = formData[options.serviceField ?? 'service'];
  const name =
    typeof ref === 'string' && ref ? ref.slice(ref.lastIndexOf('/') + 1) : '';

  const [state, setState] = useState<
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'done'; values: Values; defaults: Values }
  >({ status: 'idle' });

  useEffect(() => {
    if (!name) {
      setState({ status: 'idle' });
      return undefined;
    }
    let cancelled = false;
    setState({ status: 'loading' });
    (async () => {
      try {
        const base = await discoveryApi.getBaseUrl('app-values');
        const res = await fetchApi.fetch(`${base}/${encodeURIComponent(name)}`);
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setState({
            status: 'error',
            message: body?.error ?? `HTTP ${res.status}`,
          });
        } else {
          setState({
            status: 'done',
            values: body.values ?? {},
            defaults: body.defaults ?? {},
          });
        }
      } catch (err) {
        if (!cancelled) setState({ status: 'error', message: String(err) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [name, discoveryApi, fetchApi]);

  if (state.status === 'idle') return null;

  return (
    <Box mt={1} mb={2} p={2} border={1} borderColor="divider" borderRadius={4}>
      <Typography variant="subtitle2" gutterBottom>
        Valores atuais de · Current values of <code>{name}</code>
      </Typography>
      <Typography variant="caption" color="textSecondary" component="p">
        Do app-gitops (main) — o estado desejado; após o merge, o novo valor
        passa a ser este. · From app-gitops (main) — the desired state; after
        the merge, the new value takes its place.
      </Typography>
      {state.status === 'loading' && (
        <Box mt={1}>
          <CircularProgress size={20} />
        </Box>
      )}
      {state.status === 'error' && (
        <Typography variant="body2" color="error" style={{ marginTop: 8 }}>
          Não foi possível ler os valores · Could not read the values:{' '}
          {state.message}
        </Typography>
      )}
      {state.status === 'done' &&
        (() => {
          const list = rows(show, state.values, state.defaults);
          if (list.length === 0) {
            return (
              <Typography variant="body2" style={{ marginTop: 8 }}>
                {EMPTY[show]}
              </Typography>
            );
          }
          return (
            <Table size="small">
              <TableBody>
                {list.map(r => (
                  <TableRow key={r.label}>
                    <TableCell
                      component="th"
                      scope="row"
                      style={{ width: '45%' }}
                    >
                      {r.label}
                    </TableCell>
                    <TableCell>
                      <code>{r.value}</code>
                      {r.isDefault && (
                        <Chip
                          size="small"
                          label="padrão · default"
                          variant="outlined"
                          style={{ marginLeft: 8 }}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          );
        })()}
    </Box>
  );
};
