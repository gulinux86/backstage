import {
  coreServices,
  createBackendModule,
  UserInfoService,
} from '@backstage/backend-plugin-api';
import {
  catalogConditions,
  createCatalogConditionalDecision,
} from '@backstage/plugin-catalog-backend/alpha';
import {
  catalogEntityReadPermission,
  catalogEntityRefreshPermission,
} from '@backstage/plugin-catalog-common/alpha';
import {
  AuthorizeResult,
  isPermission,
  PolicyDecision,
} from '@backstage/plugin-permission-common';
import {
  PermissionPolicy,
  PolicyQuery,
  PolicyQueryUser,
} from '@backstage/plugin-permission-node';
import { policyExtensionPoint } from '@backstage/plugin-permission-node/alpha';
import {
  createScaffolderActionConditionalDecision,
  createScaffolderTaskConditionalDecision,
  scaffolderActionConditions,
  scaffolderTaskConditions,
} from '@backstage/plugin-scaffolder-backend/alpha';
import {
  actionExecutePermission,
  taskCancelPermission,
  taskCreatePermission,
} from '@backstage/plugin-scaffolder-common/alpha';

/*
 * Who may do what in the portal, by role. A group is given a role here; people get
 * theirs from the groups they are in (catalog/org.yaml), never one by one:
 *
 *   administrator    everything (ADMIN_GROUPS)
 *   user             read; run the self-service templates; cancel their own tasks.
 *                    Every other group, so a new team needs no change here
 *   nobody signed in nothing
 *
 * Denied unless listed: a plugin added later has its write permissions refused to
 * users until they are allowed here.
 *
 * What a template does is decided at scaffolder.action.execute, on the rendered
 * input: hiding a template from the catalog hides its card, but the action is where
 * the backend's GitHub token is used. Backend plugins calling each other do not come
 * through here (the framework allows service credentials).
 */

/**
 * Groups with the administrator role. In code, not in org.yaml: creating a group must
 * never grant it.
 */
export const ADMIN_GROUPS = ['group:default/platform'];

/** Templates only administrators see. */
export const ADMIN_ONLY_TEMPLATES = ['remover-servico'];

/** platform-gitops workflows any signed-in user may run, through a template. */
export const SELF_SERVICE_WORKFLOWS = [
  'onboard-app.yml',
  'app-resources.yml',
  'app-secret.yml',
  'app-env.yml',
  'app-rollback.yml',
  'app-route.yml',
];

/**
 * Permissions that only read but do not declare it, or whose write is harmless.
 * kubernetes.proxy is how the Kubernetes tab reads pod logs; the cluster holds
 * Backstage's ServiceAccount to a read-only ClusterRole.
 */
const ALSO_ALLOWED = new Set([
  taskCreatePermission.name,
  catalogEntityRefreshPermission.name,
  'kubernetes.proxy',
  'tech-insights.check.run',
]);

const ALLOW: PolicyDecision = { result: AuthorizeResult.ALLOW };
const DENY: PolicyDecision = { result: AuthorizeResult.DENY };

const { hasActionId, hasStringProperty } = scaffolderActionConditions;
const { isEntityKind, hasMetadata } = catalogConditions;

export class PlatformPermissionPolicy implements PermissionPolicy {
  constructor(private readonly userInfo: UserInfoService) {}

  async handle(
    { permission }: PolicyQuery,
    user?: PolicyQueryUser,
  ): Promise<PolicyDecision> {
    if (!user) return DENY;
    const { userEntityRef, ownershipEntityRefs } =
      await this.userInfo.getUserInfo(user.credentials);
    if (ownershipEntityRefs.some(ref => ADMIN_GROUPS.includes(ref)))
      return ALLOW;

    if (isPermission(permission, actionExecutePermission)) {
      return createScaffolderActionConditionalDecision(permission, {
        anyOf: [
          hasActionId({ actionId: 'platform:argocd:wait' }),
          {
            allOf: [
              hasActionId({ actionId: 'platform:github:dispatch-and-wait' }),
              hasStringProperty({ key: 'owner', value: 'gulinux86' }),
              hasStringProperty({ key: 'repo', value: 'platform-gitops' }),
              {
                anyOf: [
                  hasStringProperty({
                    key: 'workflowId',
                    value: SELF_SERVICE_WORKFLOWS[0],
                  }),
                  ...SELF_SERVICE_WORKFLOWS.slice(1).map(value =>
                    hasStringProperty({ key: 'workflowId', value }),
                  ),
                ],
              },
            ],
          },
        ],
      });
    }

    if (isPermission(permission, taskCancelPermission)) {
      return createScaffolderTaskConditionalDecision(
        permission,
        scaffolderTaskConditions.isTaskOwner({ createdBy: [userEntityRef] }),
      );
    }

    if (isPermission(permission, catalogEntityReadPermission)) {
      const [first, ...rest] = ADMIN_ONLY_TEMPLATES.map(value =>
        hasMetadata({ key: 'name', value }),
      );
      return createCatalogConditionalDecision(permission, {
        not: {
          allOf: [
            isEntityKind({ kinds: ['Template'] }),
            { anyOf: [first, ...rest] },
          ],
        },
      });
    }

    if (
      permission.attributes.action === 'read' ||
      ALSO_ALLOWED.has(permission.name)
    ) {
      return ALLOW;
    }
    return DENY;
  }
}

export default createBackendModule({
  pluginId: 'permission',
  moduleId: 'platform-policy',
  register(env) {
    env.registerInit({
      deps: {
        policy: policyExtensionPoint,
        userInfo: coreServices.userInfo,
      },
      async init({ policy, userInfo }) {
        policy.setPolicy(new PlatformPermissionPolicy(userInfo));
      },
    });
  },
});
