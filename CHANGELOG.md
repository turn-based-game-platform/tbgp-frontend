# Changelog

All notable changes to the web apps are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **The player app begins:** a pnpm workspace with the app, the design tokens and the messages in English, German,
  French and Russian, and its first page — what the platform is and which games it has. The page is rendered as the app is built, so it is
  seen before the app's code has loaded; a light and a dark theme that follow the system until a person chooses, both
  choices kept by the browser.
- **Every control has its row in `SCREENS.md`** — what it does and which operation serves it — and a test holds the
  table to the screens, both ways.
