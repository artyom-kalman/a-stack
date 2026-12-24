---
name: bombadil
description: Explore a web screen with Bombadil, which performs random user actions and checks rules that must always hold. Use for screens with many states or action orders, UI bug hunts, and changes to a screen that already has a Bombadil spec.
---

# Bombadil

[Bombadil](https://github.com/antithesishq/bombadil) clicks through a web app at
random and reports when a rule breaks. It finds bugs in action orders nobody
thought to test. A spec holds the allowed actions and the rules for one screen.

Good fits: tables, drag and resize, multi-step forms, uploads, navigation,
responsive layouts. For a single known path, use
[browser-check](../browser-check/SKILL.md). For pure logic, use
[property-based-testing](../property-based-testing/SKILL.md).

## Run

Look for existing specs and a runner in the project first. When a change touches a
screen that has a spec, run it in the same task; unused specs go stale unnoticed.

Run only against a disposable development environment with data the run may change
or delete. Set a time limit; about a minute is a useful start. Keep the trace and
log before the next run overwrites them.

## Write a spec

- Take rules from intended behavior, not from what the screen does now. Examples:
  one item is selected at most, a panel stays within its limits, focus is never
  lost, saved data survives a reload.
- Include the general rules: no uncaught errors, no failed requests.
- Offer actions a user can really take, weighted toward the risky ones. Include
  window size changes when layout matters.
- Check layout rules only after animations and loading settle.
- Break one rule on purpose to confirm that the spec can fail.

## Read a failure

A failure is a lead. Reproduce it by hand with
[browser-check](../browser-check/SKILL.md), then sort it:

- **App bug:** it happens by hand. Report the shortest steps, and keep a confirmed
  case as an ordinary regression test when fixing it.
- **Outdated spec:** the screen changed on purpose. Update the spec to the new
  behavior; do not loosen a rule just to get a pass.
- **Setup problem:** sign-in, data, or the environment failed. The screen was not
  tested, so do not count it as a pass or a bug.

A clean run means no rule broke in that time. Report the screen, duration, rules,
and findings, not "no bugs".
