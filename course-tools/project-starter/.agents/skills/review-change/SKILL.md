---
name: review-change
description: Review an active-phase change without editing it and give the student a concrete way to check a suspected defect.
---

Ask for the task, acceptance check, and diff or revision range.
Review only the active implementation.
Use the assigned agent configuration; in Establish and Challenge, review after implementation with one agent at a time.

Trace the changed behavior from the user's action to its observable result.
For example, could the restart path use a different store from the create path?
Look for evidence in the diff and relevant active-phase code before raising a finding.

For each finding, cite the code location, state the condition that would trigger the problem, predict the result, and give the student a check on a disposable instance.
Distinguish a prediction from an observed failure.
If you find no concrete defect, say so and identify what you could not verify.

Return the review without editing files.
The student can run the check on the reviewed revision and record the result and their decision in the phase evidence index.
