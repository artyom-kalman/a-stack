---
name: verify-results
description: Prove finished work by running it and looking at the result. Use before saying something works, is fixed, or is done, and before handing work back.
---

# Verify results

Run the changed thing the way its user would, and look at what happened. Passing
tests and type checks support that; they do not replace it.

1. Name the one result that would show the work is right, and one that would show
   it is wrong.
2. Run the real thing at the closest point to its user:

   | Change | Look at |
   | --- | --- |
   | Something a person sees or clicks | The running app: [browser-check](../browser-check/SKILL.md) |
   | A screen with many states or action orders | Also a [bombadil](../bombadil/SKILL.md) run |
   | API, job, or agent tool | A real call through the real client, then the stored result |
   | Script or CLI | Its output and the files it changed |
   | Logic with a general rule | [property-based-testing](../property-based-testing/SKILL.md) |
   | Bug fix | The original steps, failing before and passing after |

3. Open the evidence before citing it. A command can exit 0 with a blank
   screenshot, zero matched tests, or an empty file.
4. If the result surprises you, find out why before changing the check.

Use the project's own verification guidance for commands, accounts, and test data.
If the project has none, see
[create-verification-skill](../create-verification-skill/SKILL.md).
[blast-radius](../blast-radius/SKILL.md) decides which other areas to recheck.

## Report

Say what you ran, what you saw, and what you did not check. If the check could not
run, say what blocked it; do not call the work verified. Correct an earlier claim
as soon as evidence contradicts it.
