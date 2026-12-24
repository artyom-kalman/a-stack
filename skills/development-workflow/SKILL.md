---
name: development-workflow
description: Load before the first code edit of any implementation, however small (a one-line fix, a CSS tweak, "can we add X", "let's try it"). Sets up the task worktree, then carries the work through review, verification, PR delivery, and cleanup. Questions and investigation stay read-only.
---

# Development workflow

Own the implementation from the agreed goal through handoff. A bare issue
reference starts investigation.

## Before you end the turn

- For implementation, open or update the PR before handing back. Include its
  URL and verification status.
- Hand back a PR that is ready for review, never a draft, unless the user asks
  for a draft. Collect the planned evidence before opening it.
- Visible changes require visual confirmation: a screenshot or recording from
  the running app on the submitted revision, embedded in the PR. Without it the
  PR is not ready. If capture is truly impossible, ask the user before handing
  back.
- If a blocker outside your control prevents other evidence, still open the PR
  ready for review. Name the unverified behavior and the blocker in the PR body
  and in chat.
- Stop at local changes only when the user explicitly asks for a local handoff
  or a specific blocker prevents publication. State the blocker if there is one.

At kickoff, use [Full Stop](../full-stop/SKILL.md) to state the outcome, the
handoff, and the evidence that will prove it. Honor repository contribution rules.

Merge only when requested. Explain normal deployment consequences before an
authorized merge; follow the repository's release checks after it. Manual
production changes outside that normal release still need their own authorization.

Any stage can stop when evidence invalidates the next step. Explain the
blocker and decision needed; continue independent work where possible.

## Start

Before implementation, identify one concrete acceptance case. Name the client,
environment or revision, user action, and expected observable result.

For PR delivery, read [Open PR](../open-pr/SKILL.md) at kickoff and plan evidence
as part of that acceptance case. Confirm the destination and check what the
session already authorizes for pushing, opening the PR, and publishing evidence.
Surface any known authorization gap early.

Read repository guidance, relevant code, acceptance criteria, and tests.
Identify relevant product invariants. Distinguish intended behavior from current
implementation restrictions; do not treat existing limitations as requirements.
For suitable input-heavy or stateful logic, consider
[property-based-testing](../property-based-testing/SKILL.md) for a focused invariant test.
Record consequential decisions in the tracked issue before implementation.

Explain how the plan and evidence prove the requested outcome before substantial
work. Identify likely affected domains and contracts to guide focused tests.
Flag consequential assumptions or substitutions. For bugs, reproduce
before editing. Resolve factual uncertainty through inspection or a small
experiment; ask only for product, preference, or spending decisions
that existing context and authorization do not settle.

For paid evaluations, state cases, candidates, scoring criteria, and estimated
spend before bulk runs.

Implement changes in a new worktree under `.worktrees/<branch>`, branched from
`origin/main` right after `git fetch origin`. Never edit the primary checkout,
and never build new work on an older task branch: start a fresh branch, or
merge `origin/main` into the existing one first when continuing that task.
When delivering through T3 Code, attach the thread to the task worktree and
confirm its branch against the intended PR head. Use relevant project setup,
implementation, and testing skills.

## Build and verify

1. Implement the requested behavior.
2. Apply [code-readability](../code-readability/SKILL.md) to the changed code.
   Review every added comment, including test comments. Remove comments that
   restate readable code. Keep comments only when they add non-obvious reasons,
   constraints, or external facts.
3. Use [review-diff](../review-diff/SKILL.md) for a diff-only review or the
   `review` skill for substantive closeout. Fix confirmed correctness and
   maintainability problems introduced by the change.
   Use [independent-review](../independent-review/SKILL.md) when requested or
   when a substantial UI/readability change, consequential auth/persistence/
   integration boundary, or unresolved repeated failure warrants fresh judgment.
   Routine small fixes and prose changes normally need only the standard pass.
   A focused [no-comments](../no-comments/SKILL.md) pass fits comment-heavy diffs;
   include that lens in an existing reviewer rather than launching another.
4. Use [blast-radius](../blast-radius/SKILL.md) on the complete task diff to
   choose verification. Run project-required checks and the selected tests.
   Run the same typecheck CI runs. If a check crashes or runs out of memory,
   raise the Node heap (`NODE_OPTIONS=--max-old-space-size=...`) or split it
   by project and rerun; a crash is not a pass. Report a check as passed only
   when it ran to completion and exited 0.
   After review fixes, update the assessment when impact changes and recheck
   affected behavior. Reuse passing evidence while its relevant inputs remain
   unchanged. Use project browser-testing guidance when needed.
5. Use [verify-results](../verify-results/SKILL.md) to run the acceptance case
   through the relevant client and integration boundary on the submitted revision.
   Check UI work with [browser-check](../browser-check/SKILL.md).
   Capture the planned evidence during the check.
   For bugs, compare the reproduction before and after. Handler tests alone do not prove MCP
   client behavior; fixtures alone do not prove live persistence or streaming.
   Use relevant project MCP and browser-testing guidance for those checks.
   Report the tested path and remaining gaps before calling work complete.
   Passing other checks does not replace acceptance evidence.

A request to implement or fix authorizes committing, pushing the task branch,
and opening a PR; do not ask again. Never add AI co-author trailers,
"Generated with" lines, or session links to commits or PR descriptions.
Before each push, `git fetch origin` and merge `origin/main` into the branch if
it is behind; resolve conflicts locally and recheck affected behavior.

Complete commit and push stages after verification. If an existing PR
is meant for the user's merge decision, confirm auto-merge is off and there is
no active merge queue entry before pushing. Use [Open PR](../open-pr/SKILL.md)
to file or update the PR. Own checks and relevant review findings through the
agreed endpoint. Fix confirmed task-related failures and conflicts. Inspect
infrastructure failures before retrying. Keep scope bounded.
Reuse passing evidence unless changed inputs or unresolved concerns invalidate it.

When checks or reviews are pending, use the host's PR watcher and resume on its
events. In T3 Code, handle existing findings, call watch_pull_request, and end
the turn. Only the owning parent watches. Keep the watch through a ready
handoff so the merge wakes you; unwatch for a blocked handoff, a question, or
once the PR is merged or closed. Do not leave an idle polling loop. A wake is
not merge approval.

## Deliver

Report the PR link, final head, and actual state. When relevant behavior
changes after verification, recheck it and update the evidence.

- **Ready for review** when the PR is open and out of draft, its description
  explains the change and how to verify it, the published evidence covers the
  submitted behavior (including visual confirmation for any visible change),
  required checks passed, blocking findings are resolved,
  and the PR is mergeable by the user.
- **Waiting for required approval** when human approval is the only remaining gate.
- **Blocked** when progress depends on a missing prerequisite or decision. Say
  what is needed.

State any remaining gaps. Keep reviewer assessment
separate from verification. Name the reviewed revision, model, score or
findings, actual client journeys and outcomes, and untested paths. A high
review score does not establish runtime behavior.

Show the result, evidence, checks, and gaps in chat. Include material safety
assumptions and their proof or unresolved gaps; keep routine assessments brief.
Give readable findings
first; raw traces and archives are supporting material.

For readability changes, show an existing diff link and a representative
before/after when useful.

Offer the task URL and a short review path in the shared browser when helpful.
Keep the environment available while review is pending.

Check completion against the original request and acceptance criteria.
Unverified work or a narrower pilot remains partial unless the user changes scope.

## Clean up

After merge and required acceptance checks, or explicit abandonment with
permission to discard the changes, use [task-cleanup](../task-cleanup/SKILL.md).
Honor requests to keep the environment. When the PR watcher reports the merge,
run the remaining acceptance checks, then clean up in the same thread without
waiting for the user to say it merged; then unwatch. If the PR closes unmerged,
report it and keep the work. Scheduled repository cleanup catches anything
missed; do not invent a new background job per task.
