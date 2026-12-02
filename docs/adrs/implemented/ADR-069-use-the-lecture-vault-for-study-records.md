# ADR-069: Use the lecture vault for study records

**Status:** Implemented

**Date:** 2026-11-30

## Context

Students testing the default book could check an answer, save it to an account, write a browser reflection or make a diary entry.
They asked where to document their evidence, observations and results.
The course now uses the Obsidian starter as its default workspace.

## Decision

Number the phase folders in teaching order.
Place the three lecture notes directly in their phase folder.
Each filename shows the lecture number and topic, so a student can see the phase’s subjects together.
The first attachment pasted into a lecture note creates an `Attachments/` subfolder for that phase.
Optional exercises create no required files.
Students can paste the question into the lecture note and write their answer there.
For longer work, they can link to a separate note in the same phase, apply the core exercise template and find it later through the exercise Base.

Keep the checker, worked answers and actual demo output in the book.
Capture a run on request, with its source and observed settings and output.
Let a student copy the snapshot into their note or review it in a TA draft.
Retire account-based exercise saving and the browser Cockpit, its tutorial and its draft history.

The book copies highlights.
Students choose where to paste them.
In desktop Obsidian, the course plugin shows those saved highlights again in the book’s Web viewer.
It derives each highlight from the quote and its source link in the current vault, so editing or removing the saved quote updates the reading view.
The course plugin handles actions that need the selected diary text or its saved reference: discussing a question, declaring initial thinking for peer discussion, and preparing a private portfolio excerpt.
Reading, practice and diary writing work without model access.
The TA uses the plugin by default.
Standalone providers, Notebook export and the project launcher have a separate guide.

Private notes stay in the vault.
Revealing peer inquiry requires the course account and the student's explicit declaration.
A portfolio becomes visible to the course through the existing submission form.
Team project evidence stays in the project repository.

## Alternatives and consequences

Making the browser and the diary both store personal work would let students resume on the website, but would require them to reconcile two records.
Keeping all work in Obsidian would require duplicating the book’s checker and interactive demos.
The chosen handoff requires a deliberate copy into a note and preserves the source beside the student's interpretation.

This supersedes the browser Cockpit in [ADR-044](ADR-044-generalize-the-learning-loop-through-a-contextual-cockpit.md).
It revises the original reading investigation in [ADR-043](ADR-043-activate-reading-through-shared-investigation-sessions.md), exercise persistence in [ADR-016](ADR-016-version-formative-exercises-and-save-private-answers.md) and the exercise ownership projection in [ADR-040](ADR-040-integrate-website-sign-in-with-learning-tools.md).
It updates the default diary and discussion workflows from [ADR-066](ADR-066-keep-course-diaries-in-obsidian.md) and [ADR-067](ADR-067-use-the-diary-plugin-for-course-discussion.md).

## Implementation and verification

The [student walkthrough](../../course-diary.md) follows the [downloadable vault](../../diary-pilot/) through writing, discussion and portfolio selection.
The [chapter exercise](../../../tests/e2e/chapter-exercises.spec.ts), [demo capture](../../../tests/e2e/demo-result.spec.ts), [plugin](../../../tests/obsidian-course-diary.test.ts) and [peer inquiry](../../../tests/e2e/learning-peer-inquiry.spec.ts) tests cover those handoffs.
