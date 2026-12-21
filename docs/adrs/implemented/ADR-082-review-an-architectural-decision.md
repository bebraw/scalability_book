# ADR-082: Review an architectural decision

**Status:** Implemented

**Date:** 2026-12-21

**Amended by:** [ADR-085](ADR-085-review-compare-code-with-a-ta.md) limits cross-team review to Establish and Challenge from `2026-12-v13`.

Supersedes [ADR-023](ADR-023-test-unfamiliar-system-work-through-bounded-audits.md) from requirement edition `2026-12-v9`.

## Context

Equivalent timed changes required staff to prepare and release prompts.
Teams already record decisions about the same application and can use those decisions to investigate another implementation.

## Decision

Keep the independent review of a frozen revision in each phase.
Reviewers choose one of their own ADRs and compare approaches.
Trying a change is optional.
They share evidence, revisit the decision and preserve its original reasoning.
Authors respond to the review they receive.

## Consequences

Teams can begin as soon as they have access.
Different questions and familiarity limit comparisons of effort across reviews.
Keep the separate friction finding and the Challenge benchmark.
Submission deadlines, access controls and scoring stay unchanged.

The [procedure](../../../specifications/project_procedures.md#review-another-team-s-application) and [edition checklist](../../../shared/course-requirements.ts) define the work.
The workspace retains the existing review records and requires a staff prompt only for older solo reference assignments.
