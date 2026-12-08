---
name: open-pr
description: Open or update a pull request and publish its verification evidence. Use for PR delivery, screenshots or recordings, and edits to PR titles, descriptions, or supporting comments.
---

# Open PR

Use [development-workflow](../development-workflow/SKILL.md) for the full
implementation flow. For a focused edit, read the current PR body and preserve
applicable content and attachments. If asked for draft copy, return it without
publishing.

## Evidence for the PR

Visual confirmation is required for every visible change: UI, layout, copy,
or anything a user sees. A PR with a visible change is not ready for review
until its body embeds a screenshot or recording from the running app on the
revision being submitted. Tests, type checks, and code review do not replace it.
Plan the capture at kickoff and set up the environment it needs. Use a screenshot for a visible state and a short
recording when the action or transition matters. Label fixture data, mocked
services, and before/after states when they affect interpretation. For nonvisual
work, retain relevant test output, input and output examples, or logs.

For database schema changes, include a **Database schema diff** in the PR body.
Use a side-by-side before/after table for the affected schema against the PR
base. Highlight changed fields, types, optionality, and indexes. Add a small ERD when
relationships change. Explain what happens to existing records and whether a
migration or backfill is needed.

For changes to MCP behavior, exercise the changed journey through the intended
client or host against the submitted revision in a test environment. Use the
project's live MCP testing guidance when available. Include a **Live MCP
verification** section in the PR body with the tested commit, host, environment,
transport, tool calls and observed outcomes, and links to sanitized evidence.
Report SDK-only checks as integration evidence and identify mocked dependencies.
If the intended host could not be tested, state the specific blocker and behavior
still unverified.

For a visible bug fix or UX change, show one side-by-side before/after video.
Record the same scripted journey twice, without and with the change, by
temporarily reverting the change for the "before" run. Combine the two runs with
ffmpeg. Scale each to the same width, label them "Before" and "After", and pad
the shorter run with `tpad=stop_mode=clone`. Place them side by side with
`hstack` and a thin divider. Encode as MP4. When the defect is a sequence of
states, as with a flicker, have the test log the visible state on each animation
frame. Put the before and after sequences in a table beside the video.

Reuse captures that still cover the submitted behavior. Plan to collect new
media during the acceptance check. Use synthetic or approved data for published
captures.

## Publish

Confirm the intended repository, base, and task branch. Review the diff against
the base and check for an existing PR. Use the existing PR when it covers the
task. Open the PR ready for review. Open a draft only when the user asks for one.
Finish the planned evidence before publishing rather than parking work in a draft.
If an existing PR is a draft and the work is complete, mark it ready for review.

Write a short outcome title and explain why the change exists, what reviewers
should inspect, and what the checks actually showed. For detailed descriptions
or supporting comments, see [PR writing guidance](references/pr-writing.md).

Upload screenshots and recordings as PR attachments and embed them in the
description beside the behavior they demonstrate. Use short captions and keep
media out of the code diff. Use the configured PR tools to manage the PR. On
GitHub, upload media with GitHub CLI even when other tools manage the PR: host
PR tools that accept only Markdown cannot upload files. See
[GitHub CLI media uploads](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli).

Never push a branch or commit only to host media, and never link media through
`raw` or `blob` URLs. Such branches pile up in the repository, and GitHub does
not play videos linked that way. If no upload route works, ask the user.

With GitHub CLI 2.100 or later, upload media with `--attach` on `gh pr edit` or
`gh pr comment`. In the body, reference each file by a relative path, such as
`![Before](./before.png)`. Run the command from the folder that holds the media
and pass `-R owner/repo`. `gh` replaces each reference with a
`user-attachments` URL. Without a body flag, `gh pr edit` appends the media to
the existing body. Video references become bare URLs, which GitHub renders as
players. Convert recordings to MP4 (H.264, `yuv420p`, `+faststart`) first. When
another tool creates the PR, create it first, then attach the media. Later body
edits must keep the `user-attachments` URLs.

Link the PR with the host when supported. Check the published head, base, and
description. For a visible change, verify that the embedded screenshots render
or the recording plays with reviewer access. If non-visual evidence is still
missing because of a blocker you cannot resolve, keep the PR ready for review.
Add a **Not verified** section naming the behavior and the specific blocker, and
report it in chat. A missing visual confirmation is not a gap to note and move
past: get the capture. If capture is truly impossible, tell the user what blocks
it and ask how to proceed before handing back.
