# ADR-087: Score project evidence one point at a time

**Status:** Implemented

**Date:** 2026-12-21

## Context

Under the previous weights, application behavior and setup alone could earn the 10 points needed to clear a project minimum.
Establish also rewarded setup in its phase criteria.
The course asks students to measure scalability, reason about architecture and defend decisions.

## Decision

From `2026-12-v14`, the [project rubric](../../../specifications/grading.md#common-criteria-20-points) gives behavior and setup seven points together and scalability and architecture eleven.
Keep two points for development workflow and ten for the current phase.
Publish independent one-point items and a single 0–2 setup scale so students can identify the evidence for partial credit.
Keeping the existing evidence index avoids extra deliverables.

## Consequences and verification

The eight stored scores retain their positions.
The [shared scoring rules](../../../shared/course.ts) select labels and limits by rubric so older grades keep their meaning.
The project minimum stays unchanged. [ADR-088](ADR-088-calibrate-individual-grades.md) covers individual scoring and the course total in the same edition.
The [TA guide](../../ta-grading-guide.md) describes marking and calibration.
[Edition tests](../../../tests/course-requirements.test.ts) compare the two sets of maxima and [browser tests](../../../tests/e2e/project-specification.spec.ts) check the published point lists.
