# ADR-088: Use a final confidential assessment to calibrate individual grades

**Status:** Implemented

**Date:** 2026-12-21

## Decision

From `2026-12-v14`, replace the assessment points in [ADR-068](ADR-068-count-lecture-diary-entries-across-the-course.md) with one required final assessment.
Keep the ten lectures and seven-entry rule in [ADR-086](ADR-086-count-any-seven-of-ten-lectures.md).
Projects contribute 90 points and lecture work contributes 30. A grade proposal and observations across three builds help staff judge contributions that the shared mark can obscure.
Ratings are ordinal and observation opportunities vary, so students cannot award one another points.

## Consequences

The [rubric](../../../specifications/grading.md#final-self-and-peer-assessment) limits discretion to adjacent passing grades within two points of their boundary.
No individual adjustment changes project marks or waives a minimum.
Keep the final assessment separate from diary revisions so a completion can unblock confirmation without changing marked work.
Missing work and outstanding boundary decisions hold the individual grade.
Earlier runs retain their published score layouts. [Course tests](../../../tests/courses.test.ts) exercise eligibility, confidentiality and export.
