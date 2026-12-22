# Compare — Evaluate workflows and scaling responses

Caching the activity feed cuts the wait for readers, but every change to the ordering rule now takes extra testing.
Would you keep the cache if traffic doubled?
What if traffic stayed flat and the rule changed every month?

## From orchestration to an evidence-based decision

1. [When are multiple agents better than one?](/chapters/agent-fleets/) Would a second agent checking the cached result save review time or give you two reports to reconcile?
2. [Which bottleneck should you tackle first?](/chapters/scaling/) Find out how much traffic the cache keeps off the database and what happens when the cache goes offline.
3. [What would you build differently next time?](/chapters/recap/) Choose a design and a way to review the next change.
   What evidence would make you reconsider?

## Implementation C — Work Activity Tracker

In the course project, you used one agent at a time for the first two builds of the tracker (A and B).
For the third build (C), use an [agent fleet](/concepts/#agent-fleet).
One agent can implement a behavior and a second can check it independently.
Your team decides whether to accept the result.

## Compare applications and development systems

Answer the four questions in the [Compare brief](/project/compare/#what-to-do-and-submit) using the corresponding sections of the starter’s evidence index.
Link to earlier results where you already have them.

1. **Implementation.** What did the fleet build?
   Start fresh and check C against the shared specification.
   A rejected transition must leave both the item and its history unchanged, even if A or B only displayed the right error.
   Could another team run your revision and verify the result?
2. **Fleet evidence.** What did delegation change?
   Follow one correction from the handoff through a failed check or mistaken assumption to the rerun and human acceptance.
   Compare time, human effort and model use with B.
   If C took less time, check whether the model changed too.
   A faster model could shorten the wait even if the workers did everything in sequence.
   Optionally, examine the [supplied traces](/project/compare/#supplied-matched-single-agent-fleet-analysis) to see what happened when the task and model stayed the same.
3. **Scaling and deployment experiment.** Did your response work?
   Compare all three builds under the same pressure, then choose one for the [experiment](/project/compare/#did-your-scaling-response-work).
   Use a scalability law or formal model to predict what a small change could improve.
   Test the change against the original and check how the system handles a failure the change could introduce.
   Deploy the revision you select after the experiment.
   For example, if the original already meets the goal and a cache slows the feed down, you can deploy the original and keep the comparison.
   What changes when you repeat the baseline there?
4. **Final decision.** Which architecture and workflow would you choose?
   Compare A, B and C in one table of your own design.
   The [evidence matrix](/chapters/recap/#build-the-evidence-matrix) is one example.
   Explain why you rejected an alternative, who would operate the system and what would make you reconsider.
   Distinguish what you observed from what you inferred and what you propose to try next.
