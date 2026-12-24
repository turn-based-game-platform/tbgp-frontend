# The player app's image: its built files and nginx to serve them, nothing else. Built in the Node.js image, run on
# nginx's unprivileged slim one: no Node.js, no package manager, a non-root user, and nothing written but to /tmp. Both
# base images are pinned by digest. Built from the workspace's root:
#   docker build -f apps/user/Dockerfile -t tbgp-local/user-app .

FROM node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build
WORKDIR /src
ENV CI=true
# Node.js of the version .node-version names, another is refused; pnpm of the one package.json does.
COPY .node-version package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN node -e "const named = 'v' + fs.readFileSync('.node-version', 'utf8').trim(); \
      if (process.version !== named) throw new Error('.node-version names ' + named + ', the image is ' + process.version)" \
 && npm install --global "$(node -p "require('./package.json').packageManager")"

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

FROM nginxinc/nginx-unprivileged:1.31.7-alpine-slim@sha256:a8cb0f33d51fa107c96fd2bd3a71aaf564ec131e9d2bdf8700944f0ed8b170d7
COPY apps/user/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /src/apps/user/dist /srv/app
EXPOSE 8080
# Docker learns that nginx answers, not only started: every 5 s while it starts, every 30 s after.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --start-interval=5s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8081/health"]
# nginx itself, past the base image's entry point: that one fills templates into a folder this image keeps read-only.
ENTRYPOINT ["nginx", "-g", "daemon off;"]
