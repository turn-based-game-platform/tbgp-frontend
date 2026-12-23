# Screens

Every control a person can use, what it does and which operation of the app's gateway serves it. A row is written before
the screen's code, so a gap shows early: an action with no control, a control with no operation, an error nobody shows.

| Column | What it holds |
|---|---|
| Screen | The component that draws it |
| Control | Its `data-control` in the markup |
| Action | What the person does |
| Scenario | The step of the platform host's `SCENARIOS.md` it carries out; `—` for what stays in the browser |
| Operation | `METHOD /path` as the gateway's API document writes it, or the live update it listens to; `—` for none |
| Errors | The error codes it shows by a message of its own; `—` for none |

`apps/user/tests/screens.test.tsx` holds the table to the screens, both ways: a control without a row fails, and a row
without its control. The operations and the error codes are checked against the gateway's description once the first
screen calls one.

| Screen | Control | Action | Scenario | Operation | Errors |
|---|---|---|---|---|---|
| Header | `language` | Switch between English and Russian; the browser keeps it | — | — | — |
| Header | `theme` | Switch between the light and the dark theme; the browser keeps it | — | — | — |
