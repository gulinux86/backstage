# backstage

The platform's developer portal, on EKS (hml): software catalog, the **Novo serviço**
template, and each service's Kubernetes view.

```
Novo serviço (form) ─▶ github:actions:dispatch ─▶ platform-gitops onboard-app
                                                  repo, first build, app-gitops + tenant PRs, deploy
catalog ◀── GitHub discovery: every gulinux86 repository with a catalog-info.yaml (5 min)
```

Created with `@backstage/create-app` 0.9.4 (new frontend system), then:

| Change | Where |
|---|---|
| Sign in with GitHub only; a login must be a User in `catalog/org.yaml` | `packages/app/src/modules/signIn/`, backend `auth-backend-module-github-provider` |
| GitHub discovery of `catalog-info.yaml` | backend `catalog-backend-module-github`, `catalog.providers.github` |
| Kubernetes view of the cluster it runs in (read-only ServiceAccount) | `kubernetes:` in `app-config.production.yaml` |
| The **Novo serviço** template | `templates/novo-servico/template.yaml` |
| Teams and users | `catalog/org.yaml` |
| Image built entirely in Docker | `Dockerfile` (root); `packages/backend/Dockerfile` is create-app's host-build variant, unused |
| Templates **Ajustar recursos** and **Adicionar segredo** | `templates/`; they run platform-gitops' `app-resources` and `app-secret` |
| `platform:github:dispatch-and-wait`: dispatches a workflow and follows its run, so a template shows the run's steps and fails when it fails | `packages/backend/src/modules/dispatchAndWait.ts` |
| Argo CD on a service's page (Roadie), through a read-only account eks-terraform creates | `argocd:` in `app-config.production.yaml`; credentials from `platform/argocd/backstage` |
| GitHub Actions tab (runs of the service's repository) | `@backstage-community/plugin-github-actions` |
| HTTPRoutes on the Kubernetes tab | `kubernetes.customResources` |
| TechDocs: each repository's markdown, built on first view (MkDocs in the image, `mkdocs.yml` with `same-dir`) | `techdocs:`; `Dockerfile` |
| Systems `platform` and `services` | `catalog/systems.yaml` |
| Branding, home page (favourites, recently visited, platform links) | `packages/app/src/modules/` |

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
```

### One-time setup

1. **OAuth App** (sign-in): GitHub → Settings → Developer settings → OAuth Apps → New.
   Homepage `http://localhost:7007`, callback
   `http://localhost:7007/api/auth/github/handler/frame`.
2. **Token** (catalog + dispatch): fine-grained, Contents read on all repositories,
   Actions read and write on platform-gitops.
3. `./scripts/put-platform-secret.sh` — asks for both, generates the Postgres
   password, writes `platform/backstage`.

## Releasing

A push to `main` runs ci-templates' `service-release`: build, scan, push to ECR
`apps/backstage`. Backstage is not an app-gitops application, so there is no release
pull request: pin the new digest in platform-gitops `components/backstage/backstage.yaml`.

## Locally

```bash
yarn install
yarn start        # http://localhost:3000, example data, guest sign-in disabled in the UI
yarn tsc && yarn build:backend
```
