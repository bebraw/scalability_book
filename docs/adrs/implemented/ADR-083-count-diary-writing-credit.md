# ADR-083: Count diary entries that earn writing credit

**Status:** Implemented

**Date:** 2026-12-21

## Decision

The submission rule in [ADR-068](ADR-068-count-lecture-diary-entries-across-the-course.md) allowed seven entries with no writing credit to satisfy the individual diary requirement.
From `2026-12-v12`, count a submitted entry once if either the idea or the connection earns a point.
Participation still earns a separate point.
Requiring both writing points would exclude partial credit.

Keep the current minimum of seven distinct lectures across Lectures 1–9, the 153 available points and approved individual arrangements.
[ADR-078](../accepted/ADR-078-count-diaries-for-seven-teaching-sessions.md) describes a separate change to the set of eligible sessions.

## Implementation and verification

The [rubric](../../../specifications/grading.md) and [learning diary guide](../../../specifications/learning_diary.md) explain the rule.
The [shared calculation](../../../shared/course.ts) selects the rule by the run’s pinned rubric for staff, students and exports.
[Course tests](../../../tests/courses.test.ts) compare the same submitted work across editions and check the boundary at six and seven lectures.
