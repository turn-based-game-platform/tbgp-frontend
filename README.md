<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/mark-dark.svg">
    <img alt="" src=".github/assets/mark-light.svg" width="96" height="96">
  </picture>
</p>

# The web apps

The web apps of the [Turn-Based Game Platform](https://github.com/turn-based-game-platform): board games for two, played
turn by turn in the browser. The player app begins here with its welcome page; the admin app will stand beside it.

## How it is built

- **React and TypeScript on Vite,** one pnpm workspace: the apps in `apps/`, what they share in `packages/`.
- **The server owns every rule:** the app draws what it is sent, keeps no token, and never sees a password.
- **The page before the code:** the welcome page is rendered as the app is built, so it is seen at once.
- **Two themes and four languages from the first page on** — English, German, French and Russian; a new one is a file,
  and one that misses a message does not compile.
- **[`SCREENS.md`](SCREENS.md)** ties every control to what it does and to the operation that serves it; a test holds it
  to the screens.

## Run it

Node.js of the version in `.node-version` and pnpm:

```bash
pnpm install
pnpm dev        # http://localhost:5473
```

Or a released version, with Docker alone ([the versions](https://github.com/turn-based-game-platform/tbgp-frontend/releases)):

```bash
docker run --rm -p 8080:8080 ghcr.io/turn-based-game-platform/tbgp-user-web-app:<version>   # http://localhost:8080
```

## Check it

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm audit
pnpm image && pnpm e2e        # the app's image, its page in a real browser on a desktop's and a phone's screen
```

The second line needs Docker. A pull request runs the same, each check a job of its own, the page in Chromium, Firefox
and WebKit.

## License

GNU AGPL v3, as every repository of the platform.
