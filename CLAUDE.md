# tbgp-frontend — AI Agent Instructions

## What this is
The web apps of the Turn-Based Game Platform in one pnpm workspace: the player app now, the admin app later. The browser
only draws: every rule, right and check is the server's. English only in code, comments and docs; the messages' catalogs
hold the other languages.

## Structure
```
apps/user/            # the player app: Vite, React, its unit tests (tests/) and its tests in real browsers (e2e/)
packages/ui/          # the design tokens, the one place a colour or a size is written
packages/i18n/        # the messages by language; a language that misses one does not compile
SCREENS.md            # every control: what it does, the scenario's step, the gateway's operation, the errors it shows
```

## Rules
- **`SCREENS.md` first:** a control's row is written before its code; `screens.test.tsx` holds the table to the screens,
  both ways, and refuses a line that does not read as a row. Whatever a person can press carries `data-control`.
- **The page before the code:** the app is rendered once as it is built (`src/prerender.tsx`, `scripts/prerender.ts`)
  and hydrated in the browser, so nothing it draws first may depend on the browser: a value of the browser's own comes
  through `choices.ts`, which starts from the value of the build.
- **A person's choice** (theme, language) lives in `choices.ts`, which checks what the browser kept against the values
  the app knows. Never read one back from the document: a browser's translator rewrites the attributes of `<html>`. The
  root's `lang` follows the text (`App.tsx`), its `data-theme` is there for the styles alone.
- **A page loads its own address and `/assets/` alone,** every file there under a name of its content, so a browser keeps
  it for good; a test holds it. An icon or a picture goes into `src/`, not `public/`.
- **No inline script and no inline style sheet:** the content security policy (`apps/user/nginx.conf`) allows the app's
  own files alone; what must run before the first paint is `public/start.js`, which the build moves among the assets.
- **The image is what is tested:** `apps/user/Dockerfile` builds the app and puts its files behind nginx's unprivileged
  image; the browser tests serve that image as the release runs it (read-only, no privilege — `e2e/serve.ts`), so the
  policy, the caching and the 404s are held where they are made (`served.spec.ts`). `SITE_URL` points the same tests at an
  app served already — the platform's release check runs them through its edge, so no test here asks for an address the
  edge gives the gateway (`/login`, `/api`). nginx answers the page's address and `/assets/` alone; an address of a new
  screen is added there.
- **`/health`, `/ready` and `/version`** are the platform's own, in the form every process gives them, for the network the
  image runs on: a server's deploy asks each image of the platform for the last two. The edge keeps them inside.
- **A component names a token, never a value;** a colour is one token with a light and a dark value (`light-dark()`).
  Both themes, a phone's width down to 320 pixels, the keyboard alone and accessibility come with every screen, never
  after: the browser tests hold them.
- **Text** comes from the catalog, never from the markup.
- **TypeScript is strict** and the linters run at their strictest typed sets, accessibility among them; a rule is turned
  off at its line, with the reason. What runs in the browser compiles without Node.js's types (`tsconfig.app.json`), the
  scripts, the configuration and the tests with them (`tsconfig.node.json`). TypeScript and ESLint stay at the versions
  the linters support (`.github/dependabot.yml` says which and why).
- **Dependencies:** a package must be at least three days old (`pnpm-workspace.yaml`); no analytics, no tracker, no font
  or script from another host.

## Commands
```bash
pnpm install
pnpm dev                                   # http://localhost:5473
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm audit
pnpm image && pnpm e2e                     # the image's page in a real browser: Edge here, three engines in the pipeline
```
The version is `package.json`'s at the root, one for the workspace.

## The pull request's checks
`.github/workflows/pr-pipeline.yml`, on a pull request to `develop` or `main`, each a job of its own, side by side:
`secrets` (gitleaks over the pull request's commits with the platform's text rules), `workflows` (actionlint with
shellcheck), and the app's own (`checks.yml`): `format`, `linters`, `types`, `unit tests`, `vulnerable packages` (any
severity, the tools' packages too), `image`, `browser (chromium | firefox | webkit)` on that image — a failed one leaves
its report as the run's artifact; to `main`, `version` too — the version its merge would release, as the release checks
it. The branches' ruleset asks for `checks` alone, which passes only when every other did, so a new check is required
once it is among its `needs`. CodeQL reads the code beside them. Every action is pinned by its commit, every image by
its digest; Dependabot moves the actions, the packages and nginx's image; Node.js moves by hand, `.node-version` and the
`Dockerfile` together.

## A release
Every merge to `main` releases the app (`.github/workflows/main-pipeline.yml`): the version checked, `checks.yml` run
again with a token that only reads, then the image `tbgp-user-web-app` pushed to GHCR (tags: the version and
`sha-<commit>`; the admin app's will be `tbgp-admin-web-app`) with the attestation of its build (`gh attestation verify oci://<image>@<digest> --owner
turn-based-game-platform`), the merge commit tagged `vX.Y.Z` — the tag's message names the image by digest — and the
version's page made of its `CHANGELOG.md` section. The version's check and the release are the organization's own, one
for everything the platform ships as an image: `release-version.yml` and `image-release.yml` of its `.github`, called by
their commit. A version tagged on another commit, one not above the last, one without its section or one whose section
before is not the last release stops it before anything is published — so every merge to `main` raises the root
`package.json`'s version, a package's bump included; a run again on its own commit finishes a release cut short. Merges
to `develop` are not tagged; changes gather under `## [Unreleased]`.

## Commits
`type(scope): description`, one line, no body, no co-author. Scope: `landing`, `shell`, `ui`, `i18n`, `screens`,
`workspace`, `workflows`, `docker`, `deps`, `release`; a document — `readme`, `claude`, `changelog`. Work goes by
`feature/mvp` and a pull request to `develop`, which names its task.
