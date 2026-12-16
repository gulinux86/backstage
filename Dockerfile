# Backstage, built entirely inside Docker so ci-templates' service-release can build it
# with a plain `docker build` (packages/backend/Dockerfile is create-app's host-build
# variant: it expects `yarn build:backend` to have run outside first).
#
#   packages  only the package.json files, so dependency layers survive source edits
#   build     yarn install, type-check, bundle the backend (and the frontend into it)
#   deps      production dependencies, with the toolchain native modules need
#   runtime   node and the app; no toolchain, no npm/yarn, numeric non-root user
#
# The official node image comes through ECR Public's mirror of Docker Hub's library,
# same digest: Docker Hub refused the GitHub runners' pulls on 2026-12-16 (401, then
# 429 "too many failed login attempts"), and the mirror has no pull limit.

FROM public.ecr.aws/docker/library/node:24-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143 AS packages
WORKDIR /app
COPY backstage.json package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn
COPY packages packages
COPY plugins plugins
RUN find packages plugins -mindepth 2 -maxdepth 2 \! -name package.json -exec rm -rf {} +

FROM public.ecr.aws/docker/library/node:24-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143 AS build
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 g++ build-essential libsqlite3-dev \
 && rm -rf /var/lib/apt/lists/*
USER node
WORKDIR /app
COPY --from=packages --chown=node:node /app .
RUN yarn install --immutable
COPY --chown=node:node . .
RUN yarn tsc \
 && yarn build:backend \
 && mkdir packages/backend/dist/skeleton packages/backend/dist/bundle \
 && tar xzf packages/backend/dist/skeleton.tar.gz -C packages/backend/dist/skeleton \
 && tar xzf packages/backend/dist/bundle.tar.gz -C packages/backend/dist/bundle

FROM public.ecr.aws/docker/library/node:24-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143 AS deps
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 g++ build-essential libsqlite3-dev \
 && rm -rf /var/lib/apt/lists/*
USER node
WORKDIR /app
COPY --from=build --chown=node:node /app/.yarn ./.yarn
COPY --from=build --chown=node:node /app/.yarnrc.yml /app/backstage.json /app/yarn.lock /app/package.json ./
COPY --from=build --chown=node:node /app/packages/backend/dist/skeleton/ ./
RUN yarn workspaces focus --all --production && rm -rf "$(yarn cache clean)" .yarn

FROM public.ecr.aws/docker/library/node:24-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143
# OS fixes published since the base image was built; Python for TechDocs (MkDocs
# builds each service's docs on first view, techdocs.generator.runIn: local). Then
# remove what the app never runs: npm and corepack, and pip once the venv is filled —
# each carries its own dependency tree the scan would report.
RUN apt-get update && apt-get upgrade -y \
 && apt-get install -y --no-install-recommends python3 python3-venv \
 && rm -rf /var/lib/apt/lists/* \
 && python3 -m venv /opt/mkdocs \
 && /opt/mkdocs/bin/pip install --no-cache-dir mkdocs-techdocs-core==2.0.0 mkdocs-same-dir==0.1.5 \
 && /opt/mkdocs/bin/pip uninstall -y pip setuptools \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
      /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
      /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
WORKDIR /app
COPY --from=deps --chown=1000:1000 /app ./
COPY --from=build --chown=1000:1000 /app/packages/backend/dist/bundle/ ./
COPY --chown=1000:1000 app-config.yaml app-config.production.yaml ./
ENV NODE_ENV=production
ENV PATH=/opt/mkdocs/bin:$PATH
# Numeric: the platform runs pods with runAsNonRoot, which cannot verify a name.
USER 1000:1000
EXPOSE 7007
CMD ["node", "packages/backend", "--config", "app-config.yaml", "--config", "app-config.production.yaml"]
