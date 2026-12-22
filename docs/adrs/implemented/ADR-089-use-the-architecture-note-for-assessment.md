# ADR-089: Use the architecture note for assessment

**Status:** Implemented

**Date:** 2026-12-22

## Decision

From `2026-12-v15`, assess each build using the team’s architecture note, diagram and linked checks.
This supersedes only the ownership card requirement in [ADR-048](ADR-048-require-evolving-decision-records-across-fresh-builds.md).
The decision log, architecture learning objectives and point allocations remain in place.

## Rationale and consequences

The six-field card gave reviewers a predictable layout, but teams already traced the same workflow in their architecture note.
For the first course run, let teams explain a real change in their own terms.
Reviewers may need to follow links to find a check or decision.
Use the [grading criteria](../../../specifications/grading.md#architecture) to judge the explanation and revisit the guidance if reviewers struggle to locate evidence.

The [procedures](../../../specifications/project_procedures.md#explain-your-architecture), [starter](../../../course-tools/project-starter/projects/01-establish/architecture.md) and [edition checklist](../../../shared/course-requirements.ts) implement this decision.
