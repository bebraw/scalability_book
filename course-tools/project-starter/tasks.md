# Shared agent tasks

Use this file to split the work into small briefs you can give an agent in Establish, Challenge and Compare.
Before a handoff, write down the brief and a check you can run yourself.
Give the agent the selected task in its active phase directory.

## Task briefs

T1 and T2 split the [first workspace session](README.md#your-first-working-session) into steps.
Adapt them to your tracker.
Give a materially revised brief its own ID so you can still tell which version an earlier build used.

### T1 — Create and list a workspace

**Brief.** Let a user create a named workspace and find it in the workspace list.
Leave work items for a later task.

**Check.** In a disposable test instance, create a workspace with a new name.
Open the list and look for that name.

### T2 — Keep a workspace after restart

**Brief.** Make a workspace created in T1 survive an ordinary server restart.

**Check.** Create a workspace, stop the test server, then start it again with the same test store.
Open the list and look for the workspace you just created.

### R1 — Optional AI code review

After T2, give your assigned agent the diff for that change and its acceptance check.
In Establish and Challenge, run the review after implementation with one agent at a time on the phase’s approved model.

**Brief.** Review this diff without editing files.
Is there a case where a saved workspace would disappear after a restart?
If you find one, point to the relevant code and give me steps to check your prediction.
If you find none, say so.

**Check.** Run the suggested case yourself on the reviewed revision with a disposable store, or choose a case of your own if the agent has no finding.
Record what you observed and whether you would change the patch. [Worked review example](https://scalableweb.dev/chapters/friction/#optional-ai-code-review)

## Steps used in each build

Record the starting commit and the task IDs in the order you actually gave them to the agent.
Include retries, follow-ups or parallel handoffs where they occurred.
For example, `T1 → T2 → T2 (rerun after a failed restart check)` describes three attempts.

| Build     | Starting commit | Steps used | Link to phase evidence |
| --------- | --------------- | ---------- | ---------------------- |
| Establish |                 |            |                        |
| Challenge |                 |            |                        |
| Compare   |                 |            |                        |

Keep the shared briefs about behavior that another build can implement independently.
In the phase evidence index, link the task you used as your representative example and record the actual commands, observations, corrections and acceptance decision there.
