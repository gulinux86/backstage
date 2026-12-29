# backstage

[Português](README.pt.md) · English

The platform's developer portal, on EKS (hml): a home page with the platform's
shortcuts and health, the software catalog, the self-service templates (**Novo
serviço**, **Ajustar recursos**, **Adicionar segredo**, **Variável de ambiente**,
**Voltar versão**, **Rotas e health checks**, **Remover serviço**), and each service's deploys
(Argo CD), pods (Kubernetes), mesh (Kiali), scorecard and pull requests. English by
default, Portuguese one click away.

```
Novo serviço (form) ─▶ github:actions:dispatch ─▶ platform-gitops onboard-app
                                                  repo, first build, app-gitops + tenant PRs, deploy
catalog ◀── GitHub discovery: every gulinux86 repository with a catalog-info.yaml (5 min)
```

Created with `@backstage/create-app` 0.9.4 (new frontend system), then:

| Change | Where |
|---|---|
| Sign in with GitHub only; a login must be a User in `catalog/org.yaml` | `packages/app/src/modules/signIn/`, backend `auth-backend-module-github-provider` |
| GitHub discovery of `catalog-info.yaml`, on each repository's **default branch** (no `filters.branch`: ci-templates and eks-terraform are on `master`) | backend `catalog-backend-module-github`, `catalog.providers.github` |
| Kubernetes view of the cluster it runs in (read-only ServiceAccount) | `kubernetes:` in `app-config.production.yaml` |
| The **Novo serviço** template | `templates/novo-servico/template.yaml` |
| Teams and users | `catalog/org.yaml` |
| Permissions by role: administrators (`ADMIN_GROUPS`, only `platform` today) may do everything; every other group's users read, run the self-service templates and cancel their own tasks. **Remover serviço**, unregistering entities and registering locations are the administrators'. Denied unless listed, so a new template's workflow must be added to the policy (a test fails until it is) | `packages/backend/src/modules/permissionPolicy.ts` |
| Type-check, lint and unit tests on every pull request | `.github/workflows/ci.yml`; `packages/backend/src/modules/*.test.ts` |
| Image built entirely in Docker | `Dockerfile` (root); `packages/backend/Dockerfile` is create-app's host-build variant, unused |
| Templates **Ajustar recursos**, **Adicionar segredo**, **Variável de ambiente**, **Voltar versão**, **Rotas e health checks** and **Remover serviço** | `templates/`; they run platform-gitops' `app-resources`, `app-secret`, `app-env`, `app-rollback`, `app-route` and `offboard-app`. Each is listed under `catalog.locations` in `app-config.production.yaml` |
| "Valores atuais" box in the templates: the selected service's values in app-gitops (`main`), with chart defaults marked, so a developer sees what they are changing. Git is the desired state, so this is the service's real configuration | field `CurrentValues` in `packages/app/src/modules/scaffolder`; read through `GET /api/app-values/:name` (`packages/backend/src/modules/appValues.ts`), which reads only `apps/<name>/values.yaml` and the chart's defaults, with the GitHub contents API (not raw.githubusercontent.com, whose CDN serves a file up to five minutes old) |
| `platform:github:dispatch-and-wait`: dispatches a workflow and follows its run, so a template shows the run's steps, the pull requests it opens (each check, the merge) and its jobs' notices, warnings and errors, and fails when the run fails | `packages/backend/src/modules/dispatchAndWait.ts` |
| `platform:argocd:wait`: the templates' "Aplicando no cluster" step — refreshes an Argo CD Application and waits until it runs the merged commit (Synced, Healthy), logging the rollout, or until it is gone (`absent`); uses the Argo CD plugin's read-only account | `packages/backend/src/modules/argocdWait.ts` |
| Argo CD on a service's page (Roadie), through a read-only account eks-terraform creates. Tab and cards only where `argocd/app-name` or `argocd/app-selector` is set (platform-gitops and app-gitops select their Applications by the `platform/repo` label) | `argocd:` in `app-config.production.yaml`; credentials from `platform/argocd/backstage`; filters under `app.extensions` in `app-config.yaml` |
| GitHub Actions tab (runs of the service's repository) | `@backstage-community/plugin-github-actions` |
| HTTPRoutes on the Kubernetes tab | `kubernetes.customResources` |
| TechDocs: each repository's markdown, built on first view (MkDocs in the image, `mkdocs.yml` with `same-dir`) | `techdocs:`; `Dockerfile` |
| TechDocs in the portal's language: a page's translation is `X.pt.md` beside `X.md`, out of the nav (`not_in_nav` in each `mkdocs.yml`), the two linked at the top (`[Português](README.pt.md) · English`). An addon opens the counterpart that matches the PT\|EN toggle; a page with no translation stays in English. MkDocs' own strings (contents, footer) stay English: mkdocs-static-i18n would translate them, but it cannot run with techdocs-core | `packages/app/src/modules/techdocs/` |
| Mermaid diagrams in TechDocs (`backstage-plugin-techdocs-addon-mermaid`). A repository opts in with a `pymdownx.superfences` custom fence named `mermaid` in its `mkdocs.yml`, which turns ```` ```mermaid ```` into `<pre class="mermaid">`; without it the block is highlighted as text. Used by platform-gitops' `PIPELINES.md` | `packages/app/src/App.tsx` |
| Systems `platform` and `services` | `catalog/systems.yaml` |
| **Kiali** tab: the mesh graph of a service's namespace, from the in-cluster Kiali (anonymous, view-only), on entities with `kiali.io/provider` + `kiali.io/namespace` | `kiali:` in `app-config*.yaml`; backend `plugin-kiali-backend` |
| A `yarn patch` on the Kiali plugin: 1.54.0 has no badge for ReferenceGrant, GRPCRoute, TCPRoute, TLSRoute or GatewayClass, and its Istio Config tab crashed on one. Re-check it on every Kiali plugin upgrade | `.yarn/patches/` |
| **Tech Insights** — the Scorecard tab and card, on services only: group owner, description, TechDocs, plus the platform's own facts (Argo CD, Kubernetes, Kiali, system) | `techInsights:` in `app-config.yaml`; `packages/backend/src/modules/platformFacts.ts` |
| **GitHub pull requests** tab and stats card | `@roadiehq/backstage-plugin-github-pull-requests` |
| Home page at `/` (the catalog is at `/catalog`): greeting, search, quick actions, favourites, platform health (Argo CD Applications, read through the Argo CD backend), tools with their port-forward commands, docs, recently visited, repositories. Users who rearranged it keep their layout until *Restore defaults* | `packages/app/src/modules/home/`; layout in `page:home` in `app-config.yaml` |
| **English / Portuguese**: English by default, a toggle in the sidebar (and Settings → Appearance), kept per browser. pt-BR covers our own text and the official plugins' screens; community plugins (Kiali, Argo CD, Tech Insights, GitHub) have no translation refs and stay English | `api:app/app-language` in `app-config.yaml`; `packages/app/src/modules/i18n/` |
| Sidebar: home, catalog, create · scorecards, mesh, APIs, docs · the platform UIs · language | `packages/app/src/modules/nav/Sidebar.tsx` |
| Branding | `packages/app/src/modules/nav/` |

The org and the template are read from GitHub (`main`), not baked into the image: a
change to either is a commit here, picked up on the next catalog refresh.

## On the cluster

Deployed by platform-gitops (`components/backstage/`, wave 12): Backstage, a Postgres
StatefulSet, and an ExternalSecret over `platform/backstage` in Secrets Manager
(store `aws-platform`).

```bash
kubectl -n backstage port-forward svc/backstage 7007:7007   # http://localhost:7007
```

### Port-forwards the service links assume

```bash
kubectl -n backstage     port-forward svc/backstage 7007:7007                      # portal
kubectl -n argocd        port-forward svc/argocd-server 8080:80                    # Argo CD (http)
kubectl -n observability port-forward svc/kube-prometheus-stack-grafana 3000:80    # Grafana
kubectl -n observability port-forward svc/kiali 20001:20001                        # Kiali
kubectl -n observability port-forward svc/kube-prometheus-stack-prometheus 9090:9090  # Prometheus
```

A port-forward follows the pod it started on: after Backstage rolls out, restart the
7007 one, or the browser asks the old pod for the new build's chunks
(`ChunkLoadError`).

### One-time setup

1. **OAuth App** (sign-in): GitHub → Settings → Developer settings → OAuth Apps → New.
   Homepage `http://localhost:7007`, callback
   `http://localhost:7007/api/auth/github/handler/frame`.
2. **Token** (catalog + dispatch): fine-grained, Contents read on all repositories,
   Actions read and write on platform-gitops.
3. `./scripts/put-platform-secret.sh` — asks for both, generates the Postgres
   password, writes `platform/backstage`.

## Releasing

`.github/workflows/release.yml`. A pull request only builds and scans; a push to
`main` (a merge) releases:

```
merge ─▶ release (ci-templates service-release, pinned by SHA)
           names    ECR repository apps/backstage, tag = the commit (12 chars)
           build    docker build, linux/amd64
           scan     Trivy: fails on a HIGH/CRITICAL with a fix — before anything is pushed
           push     OIDC role, immutable tag; output <registry>/apps/backstage:<tag>@<digest>
           promote  looks for apps/backstage/values.yaml in app-gitops: none (Backstage is
                    platform, not an application), so a warning and nothing else
       ─▶ promote (this repository)
           token    the platform-release App, on platform-gitops only, for an hour
           pin      the one `image: …/apps/backstage:…` line in
                    components/backstage/backstage.yaml (fails unless exactly one)
           PR       "fix: roll Backstage to <sha>", branch release/backstage/<tag>;
                    older open release/backstage/* pull requests are closed
       ─▶ you review and merge it ─▶ Argo CD rolls the pod
```

The pull request is opened by the App, not `GITHUB_TOKEN`, because only then does
platform-gitops' CI run on it. It is never auto-merged: each portal image is merged by
hand. The App (`gulinux86-platform-release`) is installed on platform-gitops
only, and its key (`PLATFORM_APP_CLIENT_ID`, `PLATFORM_APP_PRIVATE_KEY`) is in the
`platform-release` environment, deployable from `main` only. It is not the
service-release App, whose key every service repository holds.

## Locally

Node 24 (`engines`: `^24.15.0 || ^26.13.0`) and the Yarn the repository pins
(`corepack enable`).

```bash
yarn install
yarn start        # http://localhost:3000, example data, guest sign-in disabled in the UI
yarn tsc && yarn lint:all && yarn build:backend
```

`.yarnrc.yml` sets `npmMinimalAgeGate: 3d`: a package published less than three days
ago is refused ("quarantined"), except `@backstage/*`. That is supply-chain protection,
not a nuisance — when it bites, take the previous release (Tech Insights sits on its
September versions for that reason) rather than lowering the gate.
