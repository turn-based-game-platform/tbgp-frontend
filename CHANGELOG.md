# Changelog

All notable changes to the web apps are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-26

### Added

- **The app answers its network as every process of the platform does:** `/health`, `/ready` and `/version` — the version,
  the commit and the time it was built —, so a deployment checks it like the services. The platform's edge keeps the
  three inside.

### Changed

- **The image is `tbgp-user-web-app`,** beside the admin's web app and any mobile one to come; `tbgp-user-app`, which
  0.1.0 was released as, is gone.

### Fixed

- The app's files are sent compressed to a proxy that names itself too: nginx sent it the plain ones.

## [0.1.0] - 2026-12-24

### Added

- **The player app begins:** a pnpm workspace with the app, the design tokens and the messages in English, German,
  French and Russian, and its first page — what the platform is and which games it has. The page is rendered as the app
  is built, so it is seen before the app's code has loaded, in the system's theme from the start; it follows the system
  until a person chooses a theme, and the browser keeps that choice and the language's.
- **The page is held in real browsers** — Chromium, Firefox and WebKit, on a desktop's and a phone's screen: both themes,
  every language down to a width of 320 pixels, the keyboard alone, accessibility, a browser's own translator, no error
  and no request outside the page's own files.
- **The app is an image** of its built files behind nginx: compressed as it is built, each file kept by a browser for
  good under a name of its content, the page asked for anew at each visit; a content security policy that lets the page
  run its own files alone; no privilege, a read-only file system. The browser tests run on that image.
- **Every control has its row in `SCREENS.md`** — what it does and which operation serves it — and a test holds the
  table to the screens, both ways.
- **A merge to `main` releases the app** as the platform's services are released: its checks again, the image in GHCR
  with the attestation of its build, the version's tag naming it by digest, the version's page; a pull request to `main`
  checks the version first.
