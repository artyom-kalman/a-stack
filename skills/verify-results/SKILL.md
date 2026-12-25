---
name: verify-results
description: Prove finished work by running it and looking at the result. Use before saying that code, UI, or a tool works, is fixed, or is done. Not for questions or prose edits.
---

# Verify results

Run the changed thing the way its user would, and look at what happened. Passing
tests and type checks support that; they do not replace it. Match the effort to the
change: one quick look is enough for a small edit.

1. Name the one result that would show the work is right, and one that would show
   it is wrong.
2. Run the real thing at the closest point to its user. Pick the rows that fit:

   | Change | Look at |
   | --- | --- |
   | Something a person sees or clicks | The running app: [browser-check](../browser-check/SKILL.md) |
   | A screen with many states or action orders | Consider a [bombadil](../bombadil/SKILL.md) run if the project uses it |
   | API, job, or agent tool | A real call through the real client, then the stored result |
   | Script or CLI | Its output and the files it changed |
   | Logic with a general rule | [property-based-testing](../property-based-testing/SKILL.md) |
   | Bug fix | The original steps, failing before and passing after |

3. Open the evidence before citing it. A command can exit 0 with a blank
   screenshot, zero matched tests, or an empty file.
4. If the result surprises you, find out why before changing the check.

Use the project's own verification guidance for commands, accounts, and test data.
If the project has none, work from its scripts and README. When the change may
affect other areas, [blast-radius](../blast-radius/SKILL.md) helps choose what to
recheck.

## Report

Say what you ran, what you saw, and what you did not check. A sentence or two is
enough for a small change.

If a check cannot run, try the project's setup guidance, then use the next closest
check. Finish the rest of the work and hand it over, naming what is unverified and
why. If the delivery needs that evidence, as [open-pr](../open-pr/SKILL.md) does for
visible changes, ask the user how to proceed before handing over. Correct an earlier claim as soon as evidence contradicts it.
