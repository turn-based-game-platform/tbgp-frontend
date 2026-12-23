# tbgp-frontend — AI Agent Instructions

## What this is
The web apps of the Turn-Based Game Platform in one pnpm workspace: the player app now, the admin app later. The browser
only draws: every rule, right and check is the server's. English only in code, comments and docs; the messages' catalogs
hold the other languages.

## Structure
```
apps/user/            # the player app: Vite, React, its unit tests (tests/) and its tests in a real browser (e2e/)
packages/ui/          # the design tokens, the one place a colour or a size is written
packages/i18n/        # the messages by language; a language that misses one does not compile
SCREENS.md            # every control: what it does, the scenario's step, the gateway's operation, the errors it shows
```

## Rules
- **`SCREENS.md` first:** a control's row is written before its code; `screens.test.tsx` holds the table to the screens,
  both ways. Whatever a person can press carries `data-control`.
- **The page before the code:** the app is rendered once as it is built (`src/prerender.tsx`, `scripts/prerender.mjs`)
  and hydrated in the browser, so nothing it draws first may depend on the browser: a value of the browser's own comes
  through `choices.ts`, which starts from the value of the build.
- **No inline script and no inline style sheet:** the content security policy allows the app's own files alone; what must
  run before the first paint is `public/start.js`.
- **A person's choice** (theme, language) lives in the attribute of `<html>`; `choices.ts` alone writes it and keeps it.
- **A component names a token, never a value;** both themes and a phone's width come with every screen, never after.
- **Text** comes from the catalog, never from the markup.
- **TypeScript is strict** and the linters run at their strictest typed sets, accessibility among them; a rule is turned
  off at its line, with the reason. TypeScript and ESLint stay at the versions the linters support.
- **Dependencies:** a package must be at least three days old (`pnpm-workspace.yaml`); no analytics, no tracker, no font
  or script from another host.

## Commands
```bash
pnpm install
pnpm dev                                   # http://localhost:5473
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
pnpm build && pnpm e2e                     # the built page in a real browser (Edge here, Chromium in the pipeline)
```

## Commits
`type(scope): description`, one line, no body, no co-author. Scope: `landing`, `shell`, `ui`, `i18n`, `screens`,
`workspace`, `workflows`, `docker`, `deps`, `release`; a document — `readme`, `claude`, `changelog`. Work goes by
`feature/mvp` and a pull request to `develop`, which names its task.
