---
name: browser-check
description: Check a UI change in the real running app with an agent browser and a saved login, and explore complex screens with a short Bombadil run. Use after any visible change, when reproducing a UI bug, or when a PR needs a screenshot. Not for writing permanent E2E specs.
---

# Browser check

Look at the change in the running app before calling it done. No test file, no
E2E accounts: open the page, try the change, read the screenshot.

| When | Check |
| --- | --- |
| Every visible change | Open the app, use the change, take a screenshot |
| Screens with many states (tables, uploads, navigation) | Add a short Bombadil run |
| A flow that must never break | Propose a permanent spec; the user decides |

`<skill>` below is this skill's folder.

## Once per machine

```bash
npm i -g --prefix ~/.local @playwright/cli
node ~/.local/lib/node_modules/@playwright/cli/node_modules/playwright-core/cli.js install chromium
```

`save-login.mjs` reads an Infisical machine identity from `~/.config/stand-login.env`
(mode 600; `STAND_LOGIN_IDENTITY` overrides the path) with `INFISICAL_CLIENT_ID`,
`INFISICAL_CLIENT_SECRET`, `INFISICAL_PROJECT_ID`, `INFISICAL_ENV` and
`INFISICAL_PATH`. That folder holds `STAND_LOGIN_EMAIL` and `STAND_LOGIN_PASSWORD`.
If the file is missing, ask the user for it; never ask for the password in chat.

## Look at the change

1. Start this worktree's app with the project's own commands. In a repo with
   `dev:up`, use `VITE_PACKAGES_ISLAND=0 bun run dev:up`: with the package bundler
   on, the login page can fail on a bad import. `vite` alone takes about 1.7 GB, so
   check `free -m` first and stop the app when done.
2. Sign in once per stand. The state file is a live session: keep it out of the repo.

   ```bash
   node <skill>/scripts/save-login.mjs http://localhost:<port> ~/.cache/stand-login/<port>.json
   ```

3. Work from a folder outside the repo, because the CLI writes snapshots to its
   current folder. Give every stand its own session name.

   ```bash
   mkdir -p /tmp/look/<port> && cd /tmp/look/<port>
   playwright-cli -s=<port> open --browser=chromium
   playwright-cli -s=<port> state-load ~/.cache/stand-login/<port>.json
   playwright-cli -s=<port> resize 1440 800
   playwright-cli -s=<port> goto http://localhost:<port>/<page>
   playwright-cli -s=<port> run-code "async page => { await page.getByText('<text on the page>').first().waitFor({ timeout: 90000 }); }"
   playwright-cli -s=<port> screenshot --filename=page.png
   ```

   `goto` returns before the app has drawn anything. Without the wait the
   screenshot is blank and the command still succeeds, so always open the image.
4. Use the change itself: `find "<text>"` gives element refs, then `click`, `fill`,
   `upload`, `press`. If a target matches several elements, the error suggests exact ones.
   For several steps, put a function in a file and use `run-code --filename=steps.js`.
5. Check what the picture hides: `console error` and `requests`.
6. Check the states the change can reach: empty, error, narrow window (700 px), dark
   (`set-color-scheme dark`).
7. `playwright-cli -s=<port> close`, then stop the app if this task started it.

Never type credentials with `playwright-cli fill`: it prints the code it runs,
including the value.

## Explore with Bombadil

Existing campaigns live in `tests/e2e/bombadil/`. From the worktree root:

```bash
node <skill>/scripts/bombadil-stand.mjs <campaign> 60
```

It runs the campaign with the saved login and archives the projects it created.
It needs a cloud dev stand, not a local backend.

A failure is a lead, not a verdict. Read `bombadil.log` under
`tests/e2e/test-results/bombadil-stand/`, then reproduce it by hand with
`playwright-cli` before reporting it:

- It reproduces by hand: an app bug. Report the smallest steps that show it.
- The campaign expects text or controls that were changed on purpose: the campaign
  is out of date. Say so and offer to update it.
- Neither: a setup problem. Say what failed.

When a change touches a screen that has a campaign, run the campaign in that same
task. Campaigns nobody runs go stale unnoticed.

## Report

Say what you did, what you saw, and what you did not check, with the screenshot.
Then add one line: what slowed this check down or broke. If the skill was wrong or
missing something, propose the edit.
