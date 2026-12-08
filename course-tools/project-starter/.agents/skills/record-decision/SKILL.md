---
name: record-decision
description: Help a student decide whether to update an ADR, draft a new one, or leave a routine detail in the commit.
---

Ask what later work depends on this choice.
If the team can reverse it without affecting later work, explain why the commit is enough.

Read the starter's `docs/adrs/README.md` and the relevant record.
Use `ADR-001-stack.md` for the initial stack choice.
Update an existing record when new evidence tests the same choice.
For a separate decision, use `docs/adrs/template.md`, take the next unused ID, and link it in the ADR index.

Start with the problem, the team's choice, and its reason.
Use one main idea per sentence.
Ask the student which credible alternative they considered, what would make the choice hard to reverse, and what would make them reconsider.
Leave missing reasoning open.
Only mark a choice accepted when the student confirms the team adopted it.

Keep earlier rationale and frozen snapshots.
Link a changed decision to its predecessor.
Put implementation evidence in the active phase's row with its revision.
If the phase workspace cannot access shared records, return a draft for the student to apply.
