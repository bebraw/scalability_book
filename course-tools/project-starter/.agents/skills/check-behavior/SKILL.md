---
name: check-behavior
description: Check one acceptance claim on the active phase revision and help the student record what the result establishes.
---

Read the task and its acceptance condition.
State the expected observation before running the check.
Ask what plausible defect would produce a different result.
A successful stub smoke test only shows that the stub runs.

Use the active phase's setup instructions, a separate port, synthetic input, and a disposable store.
For T2, perform the action specified in T1 with distinctive data.
Stop the test server normally.
Restart it with the same store and verify the promised state and history.
This checks an ordinary restart; it does not test a crash.

Record the revision, actual commands or manual steps, expected result, and observed result in the phase's `evidence/index.md`.
Identify uncommitted changes if the commit alone does not reproduce the run.
If you could not run the check, say what blocked it.
Keep failures and link any correction and rerun.
Ask the student for their acceptance decision rather than making it for them.
