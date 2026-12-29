# backstage

Português · [English](README.md)

O portal do desenvolvedor da plataforma, no EKS (hml): uma home com os atalhos e a
saúde da plataforma, o catálogo de software, os templates de autoatendimento (**Novo
serviço**, **Ajustar recursos**, **Adicionar segredo**, **Variável de ambiente**,
**Voltar versão**, **Rotas e health checks**, **Remover serviço**) e, de cada serviço,
os deploys (Argo CD), os pods (Kubernetes), o mesh (Kiali), o scorecard e os pull
requests. Inglês por padrão, português a um clique.

```
Novo serviço (formulário) ─▶ github:actions:dispatch ─▶ platform-gitops onboard-app
                                                        repo, primeiro build, PRs no app-gitops + tenant, deploy
catálogo ◀── descoberta no GitHub: todo repositório gulinux86 com catalog-info.yaml (5 min)
```

Criado com o `@backstage/create-app` 0.9.4 (novo sistema de frontend), e depois:

| Mudança | Onde |
|---|---|
| Login só com GitHub; o login precisa ser um User em `catalog/org.yaml` | `packages/app/src/modules/signIn/`, backend `auth-backend-module-github-provider` |
| Descoberta de `catalog-info.yaml` no GitHub, no **branch padrão** de cada repositório (sem `filters.branch`: ci-templates e eks-terraform estão em `master`) | backend `catalog-backend-module-github`, `catalog.providers.github` |
| Visão Kubernetes do cluster onde ele roda (ServiceAccount somente leitura) | `kubernetes:` em `app-config.production.yaml` |
| O template **Novo serviço** | `templates/novo-servico/template.yaml` |
| Times e usuários | `catalog/org.yaml` |
| Permissões por papel: administradores (`ADMIN_GROUPS`, hoje só o `platform`) podem tudo; os usuários de qualquer outro grupo leem, rodam os templates de autosserviço e cancelam as próprias tarefas. **Remover serviço**, apagar entidades do catálogo e registrar locations são dos administradores. O que não está listado é negado, então o workflow de um template novo precisa entrar na política (um teste falha até lá) | `packages/backend/src/modules/permissionPolicy.ts` |
| Checagem de tipos, lint e testes unitários em todo pull request | `.github/workflows/ci.yml`; `packages/backend/src/modules/*.test.ts` |
| Imagem construída inteiramente no Docker | `Dockerfile` (raiz); `packages/backend/Dockerfile` é a variante de build no host do create-app, sem uso |
| Templates **Ajustar recursos**, **Adicionar segredo**, **Variável de ambiente**, **Voltar versão**, **Rotas e health checks** e **Remover serviço** | `templates/`; eles rodam `app-resources`, `app-secret`, `app-env`, `app-rollback`, `app-route` e `offboard-app` do platform-gitops. Cada um está listado em `catalog.locations` no `app-config.production.yaml` |
| Quadro "Valores atuais" nos templates: os valores do serviço escolhido no app-gitops (`main`), com os padrões do chart marcados, para o desenvolvedor ver o que está mudando. O Git é o estado desejado, então essa é a configuração real do serviço | campo `CurrentValues` em `packages/app/src/modules/scaffolder`; lido por `GET /api/app-values/:name` (`packages/backend/src/modules/appValues.ts`), que lê só `apps/<name>/values.yaml` e os padrões do chart, pela API de contents do GitHub (não pelo raw.githubusercontent.com, cujo CDN serve um arquivo com até cinco minutos de atraso) |
| `platform:github:dispatch-and-wait`: dispara um workflow e acompanha a execução, para o template mostrar os passos, os pull requests que ela abre (cada check, o merge) e os avisos, alertas e erros dos jobs, e falhar quando a execução falha | `packages/backend/src/modules/dispatchAndWait.ts` |
| `platform:argocd:wait`: o passo "Aplicando no cluster" dos templates — faz refresh de uma Application do Argo CD e espera até ela rodar o commit mergeado (Synced, Healthy), registrando o rollout, ou até ela sumir (`absent`); usa a conta somente leitura do plugin do Argo CD | `packages/backend/src/modules/argocdWait.ts` |
| Argo CD na página de um serviço (Roadie), por uma conta somente leitura que o eks-terraform cria. Aba e cards só onde `argocd/app-name` ou `argocd/app-selector` está definido (platform-gitops e app-gitops selecionam as Applications pelo label `platform/repo`) | `argocd:` em `app-config.production.yaml`; credenciais de `platform/argocd/backstage`; filtros em `app.extensions` no `app-config.yaml` |
| Aba GitHub Actions (execuções do repositório do serviço) | `@backstage-community/plugin-github-actions` |
| HTTPRoutes na aba Kubernetes | `kubernetes.customResources` |
| TechDocs: o markdown de cada repositório, gerado na primeira visualização (MkDocs na imagem, `mkdocs.yml` com `same-dir`) | `techdocs:`; `Dockerfile` |
| TechDocs no idioma do portal: a tradução de uma página é `X.pt.md` ao lado de `X.md`, fora do menu (`not_in_nav` em cada `mkdocs.yml`), as duas ligadas no topo (`[Português](README.pt.md) · English`). Um addon abre a versão que corresponde ao seletor PT\|EN; uma página sem tradução fica em inglês. Os textos do próprio MkDocs (sumário, rodapé) ficam em inglês: o mkdocs-static-i18n os traduziria, mas não roda junto com o techdocs-core | `packages/app/src/modules/techdocs/` |
| Diagramas Mermaid no TechDocs (`backstage-plugin-techdocs-addon-mermaid`). Um repositório adere com um custom fence `mermaid` do `pymdownx.superfences` no seu `mkdocs.yml`, que transforma ```` ```mermaid ```` em `<pre class="mermaid">`; sem ele o bloco aparece como texto. Usado pelo `PIPELINES.md` do platform-gitops | `packages/app/src/App.tsx` |
| Systems `platform` e `services` | `catalog/systems.yaml` |
| Aba **Kiali**: o grafo do mesh no namespace de um serviço, do Kiali do cluster (anônimo, só visualização), nas entidades com `kiali.io/provider` + `kiali.io/namespace` | `kiali:` em `app-config*.yaml`; backend `plugin-kiali-backend` |
| Um `yarn patch` no plugin do Kiali: a 1.54.0 não tem badge para ReferenceGrant, GRPCRoute, TCPRoute, TLSRoute ou GatewayClass, e a aba Istio Config quebrava com um deles. Reconfira a cada upgrade do plugin do Kiali | `.yarn/patches/` |
| **Tech Insights** — a aba e o card de Scorecard, só em serviços: time dono, descrição, TechDocs, mais os fatos próprios da plataforma (Argo CD, Kubernetes, Kiali, system) | `techInsights:` em `app-config.yaml`; `packages/backend/src/modules/platformFacts.ts` |
| Aba e card de estatísticas de **pull requests do GitHub** | `@roadiehq/backstage-plugin-github-pull-requests` |
| Home em `/` (o catálogo fica em `/catalog`): saudação, busca, ações rápidas, favoritos, saúde da plataforma (Applications do Argo CD, lidas pelo backend do Argo CD), ferramentas com os comandos de port-forward, docs, visitados recentemente, repositórios. Quem reorganizou a home mantém o layout até *Restaurar padrões* | `packages/app/src/modules/home/`; layout em `page:home` no `app-config.yaml` |
| **Inglês / Português**: inglês por padrão, um seletor na barra lateral (e em Configurações → Aparência), guardado por navegador. O pt-BR cobre o nosso texto e as telas dos plugins oficiais; plugins da comunidade (Kiali, Argo CD, Tech Insights, GitHub) não têm translation refs e ficam em inglês | `api:app/app-language` em `app-config.yaml`; `packages/app/src/modules/i18n/` |
| Barra lateral: home, catálogo, criar · scorecards, mesh, APIs, docs · as UIs da plataforma · idioma | `packages/app/src/modules/nav/Sidebar.tsx` |
| Identidade visual | `packages/app/src/modules/nav/` |

A org e os templates são lidos do GitHub (`main`), não ficam embutidos na imagem: uma
mudança em qualquer um deles é um commit aqui, que entra no próximo refresh do catálogo.

## No cluster

Implantado pelo platform-gitops (`components/backstage/`, wave 12): o Backstage, um
StatefulSet do Postgres e um ExternalSecret sobre `platform/backstage` no Secrets
Manager (store `aws-platform`).

```bash
kubectl -n backstage port-forward svc/backstage 7007:7007   # http://localhost:7007
```

### Port-forwards que os links dos serviços pressupõem

```bash
kubectl -n backstage     port-forward svc/backstage 7007:7007                      # portal
kubectl -n argocd        port-forward svc/argocd-server 8080:80                    # Argo CD (http)
kubectl -n observability port-forward svc/kube-prometheus-stack-grafana 3000:80    # Grafana
kubectl -n observability port-forward svc/kiali 20001:20001                        # Kiali
kubectl -n observability port-forward svc/kube-prometheus-stack-prometheus 9090:9090  # Prometheus
```

Um port-forward segue o pod em que começou: depois de um rollout do Backstage, reinicie
o da 7007, ou o navegador pede ao pod antigo os chunks do build novo
(`ChunkLoadError`).

### Configuração inicial (uma vez)

1. **OAuth App** (login): GitHub → Settings → Developer settings → OAuth Apps → New.
   Homepage `http://localhost:7007`, callback
   `http://localhost:7007/api/auth/github/handler/frame`.
2. **Token** (catálogo + dispatch): fine-grained, Contents read em todos os
   repositórios, Actions read and write no platform-gitops.
3. `./scripts/put-platform-secret.sh` — pede os dois, gera a senha do Postgres e
   grava `platform/backstage`.

## Release

`.github/workflows/release.yml`. Um pull request só faz build e scan; um push na
`main` (um merge) publica:

```
merge ─▶ release (ci-templates service-release, fixado por SHA)
           nomes    repositório ECR apps/backstage, tag = o commit (12 caracteres)
           build    docker build, linux/amd64
           scan     Trivy: falha num HIGH/CRITICAL com correção — antes de qualquer push
           push     role OIDC, tag imutável; output <registry>/apps/backstage:<tag>@<digest>
           promote  procura apps/backstage/values.yaml no app-gitops: não há (o Backstage é
                    plataforma, não aplicação), então só um aviso
       ─▶ promote (este repositório)
           token    o App platform-release, só no platform-gitops, por uma hora
           pin      a única linha `image: …/apps/backstage:…` em
                    components/backstage/backstage.yaml (falha se não for exatamente uma)
           PR       "fix: roll Backstage to <sha>", branch release/backstage/<tag>;
                    pull requests release/backstage/* abertos mais antigos são fechados
       ─▶ você revisa e faz o merge ─▶ o Argo CD troca o pod
```

O pull request é aberto pelo App, não pelo `GITHUB_TOKEN`, porque só assim a CI do
platform-gitops roda nele. Nunca tem merge automático: cada imagem do portal é mergeada
à mão. O App (`gulinux86-platform-release`) é instalado só no platform-gitops, e a
chave dele (`PLATFORM_APP_CLIENT_ID`, `PLATFORM_APP_PRIVATE_KEY`) fica no environment
`platform-release`, que só aceita a `main`. Não é o App service-release, cuja chave
está em todo repositório de serviço.

## Localmente

Node 24 (`engines`: `^24.15.0 || ^26.13.0`) e o Yarn que o repositório fixa
(`corepack enable`).

```bash
yarn install
yarn start        # http://localhost:3000, dados de exemplo, login guest desativado na UI
yarn tsc && yarn lint:all && yarn build:backend
```

O `.yarnrc.yml` define `npmMinimalAgeGate: 3d`: um pacote publicado há menos de três
dias é recusado ("quarantined"), exceto `@backstage/*`. É proteção da cadeia de
suprimentos, não um incômodo — quando atrapalhar, use o release anterior (o Tech
Insights está nas versões de setembro por isso) em vez de baixar a trava.
