# ADR-085: Reserve the Compare source submission for TA inspection

**Status:** Implemented

**Date:** 2026-12-21

## Decision

From `2026-12-v13`, apply the cross-team procedure in [ADR-082](ADR-082-review-an-architectural-decision.md) to Establish and Challenge.
Teams submit frozen Compare code and runnable checks for a TA to inspect.
They can finish the evidence index and prepare their presentation without waiting for a peer report or writing a response.

Keeping a third exchange would give teams another independent perspective but would take time from the final comparison in the week between Lectures 9 and 10.
Removing the code submission would prevent staff from checking the exact revision.
Class access opens at the final evidence deadline.
From `2026-12-v17`, teams submit frozen C and final evidence together on the day of Lecture 10.
With no peer review waiting on C, teams can use the Lecture 9 discussion to improve their work before the freeze.
Private teammate assessment continues, and approved solo students use a supplied reference for their independent assessment.

## Implementation and verification

The [Compare brief](../../../specifications/03_compare.md) and [spring deadlines](../../../specifications/spring_2027_deadlines.md) describe the hand-ins.
The [shared policy](../../../shared/course-requirements.ts) preserves earlier editions.
[Submission tests](../../../tests/course-evidence.test.ts) exercise staff access, class isolation and submission without a review response.
The [spring plan](../../spring-2027-course-plan.md) describes the separate MyCourses setup.
