---
name: browser-check
description: Check UI work in a real browser against the running app. Use after any change a person can see or click, when reproducing a UI bug, and when a screenshot is needed.
---

# Browser check

UI work is checked in the running app: open the page, use the change, look at the
picture. This is a quick look. Permanent browser tests follow the project's E2E
guidance.

## Set up

- Read the project's guidance for starting the app, signing in, and test data.
  Reuse an app that is already running from this checkout.
- Use the browser the host or project provides. Otherwise use
  [playwright-cli](https://github.com/microsoft/playwright-cli), whose bundled
  skill lists its commands. Give each app its own named session.
- Sign in once and reuse the saved browser state. That file is a live session:
  keep it outside the repository, readable only by the user. Do not type passwords
  through a browser CLI that prints its commands.
- Run the CLI from a folder outside the repository, since it may write snapshots
  into the current folder.

## Look

1. Open the page and wait for text or a control that belongs to it. Navigation can
   finish before the app draws, which gives a blank screenshot and no error.
2. Do what the user would do with the change, from start to finish.
3. Take a screenshot and open it. Compare it with the request, not with the code.
4. Read the console errors and failed requests.
5. Check the states this change can reach: empty, loading, error, long text, narrow
   window, dark theme, keyboard only.
6. If the change saves something, reload and look again.

For screens with many states or action orders, add a
[bombadil](../bombadil/SKILL.md) run.

Close the session, and stop the app if this task started it.

## Report

Show the screenshot. Say what you did, what you saw, and which states you did not
check. [verify-results](../verify-results/SKILL.md) covers changes with no UI.
