import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'yaml';
import {
  AuthorizeResult,
  createPermission,
  Permission,
} from '@backstage/plugin-permission-common';
import {
  createConditionAuthorizer,
  PolicyQueryUser,
} from '@backstage/plugin-permission-node';
import { permissionRules } from '@backstage/plugin-catalog-backend/alpha';
import {
  catalogEntityDeletePermission,
  catalogEntityReadPermission,
  catalogEntityRefreshPermission,
  catalogLocationCreatePermission,
  catalogLocationDeletePermission,
} from '@backstage/plugin-catalog-common/alpha';
import {
  actionExecutePermission,
  taskCancelPermission,
  taskCreatePermission,
  taskReadPermission,
  templateDryRunPermission,
  templateManagementPermission,
} from '@backstage/plugin-scaffolder-common/alpha';
import {
  PlatformPermissionPolicy,
  ADMIN_GROUPS,
  ADMIN_ONLY_TEMPLATES,
  SELF_SERVICE_WORKFLOWS,
} from './permissionPolicy';

const user = { credentials: {} } as PolicyQueryUser;
const policyFor = (...groups: string[]) =>
  new PlatformPermissionPolicy({
    getUserInfo: async () => ({
      userEntityRef: 'user:default/dev',
      ownershipEntityRefs: ['user:default/dev', ...groups],
    }),
  });
const developer = policyFor('group:default/developers');
const platform = policyFor('group:default/platform');

const result = async (p: PlatformPermissionPolicy, permission: Permission) =>
  (await p.handle({ permission }, user)).result;

type Conditions = { conditions: any };
const conditionsOf = async (permission: Permission) => {
  const decision = await developer.handle({ permission }, user);
  expect(decision.result).toBe(AuthorizeResult.CONDITIONAL);
  return (decision as unknown as Conditions).conditions;
};

// The scaffolder does not export its rules: these repeat what HAS_ACTION_ID,
// HAS_STRING_PROPERTY and IS_TASK_OWNER do, for the values used here.
const holds = (c: any, r: any): boolean => {
  if (c.allOf) return c.allOf.every((x: any) => holds(x, r));
  if (c.anyOf) return c.anyOf.some((x: any) => holds(x, r));
  if (c.not) return !holds(c.not, r);
  switch (c.rule) {
    case 'HAS_ACTION_ID':
      return r.action === c.params.actionId;
    case 'HAS_STRING_PROPERTY':
      return r.input[c.params.key] === c.params.value;
    case 'IS_TASK_OWNER':
      return c.params.createdBy.includes(r.createdBy);
    default:
      throw new Error(`Unexpected rule ${c.rule}`);
  }
};
const mayRun = async (action: string, input: object = {}) =>
  holds(await conditionsOf(actionExecutePermission), { action, input });

const TEMPLATES = resolve(__dirname, '../../../../templates');
const templates = readdirSync(TEMPLATES).map(dir =>
  parse(readFileSync(join(TEMPLATES, dir, 'template.yaml'), 'utf8')),
);

describe('PlatformPermissionPolicy', () => {
  it('denies a request with no user', async () => {
    const decision = await platform.handle({
      permission: catalogEntityReadPermission,
    });
    expect(decision.result).toBe(AuthorizeResult.DENY);
  });

  it('has the platform group as its only administrator', () => {
    expect(ADMIN_GROUPS).toEqual(['group:default/platform']);
  });

  it('gives a member of two groups the higher role', async () => {
    const both = policyFor(
      'group:default/developers',
      'group:default/platform',
    );
    expect(await result(both, catalogEntityDeletePermission)).toBe(
      AuthorizeResult.ALLOW,
    );
  });

  it.each([
    actionExecutePermission,
    catalogEntityReadPermission,
    catalogEntityDeletePermission,
    catalogLocationDeletePermission,
    templateManagementPermission,
  ])('allows the platform group: $name', async permission => {
    expect(await result(platform, permission)).toBe(AuthorizeResult.ALLOW);
  });

  it.each([
    taskCreatePermission,
    taskReadPermission,
    catalogEntityRefreshPermission,
    createPermission({ name: 'kubernetes.proxy', attributes: {} }),
  ])('allows any user: $name', async permission => {
    expect(await result(developer, permission)).toBe(AuthorizeResult.ALLOW);
  });

  it.each([
    catalogEntityDeletePermission,
    catalogLocationCreatePermission,
    catalogLocationDeletePermission,
    templateManagementPermission,
    templateDryRunPermission,
    createPermission({
      name: 'some-new-plugin.thing.update',
      attributes: { action: 'update' },
    }),
    createPermission({ name: 'some-new-plugin.other', attributes: {} }),
  ])('denies users outside the group: $name', async permission => {
    expect(await result(developer, permission)).toBe(AuthorizeResult.DENY);
  });

  it('lets a user cancel only their own tasks', async () => {
    const c = await conditionsOf(taskCancelPermission);
    expect(holds(c, { createdBy: 'user:default/dev' })).toBe(true);
    expect(holds(c, { createdBy: 'user:default/other' })).toBe(false);
  });

  it('hides only the platform templates from other users', async () => {
    const decision = await developer.handle(
      { permission: catalogEntityReadPermission },
      user,
    );
    const visible = createConditionAuthorizer(Object.values(permissionRules));
    const entity = (kind: string, name: string) => ({
      apiVersion: 'x/v1',
      kind,
      metadata: { name },
    });
    expect(visible(decision, entity('Template', 'remover-servico'))).toBe(
      false,
    );
    expect(visible(decision, entity('Template', 'novo-servico'))).toBe(true);
    expect(visible(decision, entity('Component', 'remover-servico'))).toBe(
      true,
    );
  });

  it('refuses other users every action but the two the templates use', async () => {
    expect(await mayRun('platform:argocd:wait')).toBe(true);
    expect(await mayRun('github:actions:dispatch')).toBe(false);
    expect(await mayRun('publish:github')).toBe(false);
  });

  it('refuses other users the removal workflow, and other repositories', async () => {
    const run = (input: object) =>
      mayRun('platform:github:dispatch-and-wait', {
        owner: 'gulinux86',
        repo: 'platform-gitops',
        workflowId: 'onboard-app.yml',
        ...input,
      });
    expect(await run({})).toBe(true);
    expect(await run({ workflowId: 'offboard-app.yml' })).toBe(false);
    expect(await run({ workflowId: undefined })).toBe(false);
    expect(await run({ repo: 'eks-terraform' })).toBe(false);
    expect(await run({ owner: 'someone-else' })).toBe(false);
  });

  // The lists above and templates/ must not drift apart: a new template is either
  // self-service or reserved, and says so here.
  it('matches the templates in this repository', async () => {
    const used = new Set<string>();
    for (const template of templates) {
      const reserved = ADMIN_ONLY_TEMPLATES.includes(template.metadata.name);
      const allowed = await Promise.all(
        template.spec.steps.map((s: any) => mayRun(s.action, s.input)),
      );
      expect([template.metadata.name, allowed.every(Boolean)]).toEqual([
        template.metadata.name,
        !reserved,
      ]);
      if (!reserved) {
        template.spec.steps
          .filter((s: any) => s.input.workflowId)
          .forEach((s: any) => used.add(s.input.workflowId));
      }
    }
    expect([...used].sort()).toEqual([...SELF_SERVICE_WORKFLOWS].sort());
  });
});
