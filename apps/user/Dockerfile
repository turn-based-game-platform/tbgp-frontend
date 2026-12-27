# The player app's image: its built files and nginx to serve them, nothing else. Built in the Node.js image, run on
# nginx's unprivileged slim one: no Node.js, no package manager, a non-root user, and nothing written but to /tmp. Both
# base images are pinned by digest. Built from the workspace's root:
#   docker build -f apps/user/Dockerfile [--build-arg SOURCE_REVISION=<commit>] -t tbgp-local/user-web-app .

FROM node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build
WORKDIR /src
ENV CI=true
# Node.js of the version .node-version names, another is refused; pnpm of the one package.json does.
COPY .node-version package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN node -e "const named = 'v' + fs.readFileSync('.node-version', 'utf8').trim(); \
      if (process.version !== named) throw new Error('.node-version names ' + named + ', the image is ' + process.version)" \
 && npm install --global --allow-scripts=pnpm "$(node -p "require('./package.json').packageManager")"

# The packages from their manifests alone: the layer is reused while no dependency changes.
COPY apps/user/package.json apps/user/
COPY packages/i18n/package.json packages/i18n/
COPY packages/ui/package.json packages/ui/
RUN pnpm install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages/ packages/
COPY apps/user/ apps/user/
# Every text file compressed once, as hard as it goes: nginx sends the compressed one as it is.
RUN pnpm build \
 && find apps/user/dist -type f -regex '.*\.\(html\|js\|css\|svg\)' -exec gzip -9 -k {} +

# Which build this is, as every process of the platform says it at /version: a release names its commit.
ARG SOURCE_REVISION=
RUN node -p "JSON.stringify({ service: 'user-web-app', version: require('./package.json').version, \
      commit: process.env.SOURCE_REVISION || null, buildTimeUtc: new Date(), environment: 'Production' })" > version.json

FROM nginxinc/nginx-unprivileged:1.30.6-alpine-slim@sha256:5d8bb9437d74a600ec5dbf90c035451c724dc33eac8d3a71078f6f8612c345f6
COPY apps/user/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /src/apps/user/dist /srv/app
COPY --from=build /src/version.json /srv/version.json
EXPOSE 8080
# Docker learns that nginx answers, not only started: every 5 s while it starts, every 30 s after.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --start-interval=5s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/ready"]
# nginx itself, past the base image's entry point: that one fills templates into a folder this image keeps read-only.
ENTRYPOINT ["nginx", "-g", "daemon off;"]
