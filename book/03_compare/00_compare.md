# Compare — Evaluate workflows and scaling responses

Caching the activity feed cuts the wait for readers, but every change to the ordering rule now takes extra testing.
Would you keep the cache if traffic doubled?
What if traffic stayed flat and the rule changed every month?

## From orchestration to an evidence-based decision

1. [When do agent fleets improve web development?](/chapters/agent-fleets/) Would a second agent checking the cached result save review time or give you two reports to reconcile?
2. [How should web applications respond to scaling pressure?](/chapters/scaling/) Find out how much traffic the cache keeps off the database and what happens when the cache goes offline.
3. [What do three agent-assisted implementations teach us about web scalability?](/chapters/recap/) Choose a design and a way to review the next change.
   What evidence would make you reconsider?

## Implementation C — Work Activity Tracker

In the course project, build a third tracker with a declared [agent fleet](/concepts/#agent-fleet).
Test C under the same pressure you chose in Establish and compare it with the two single-agent builds, A and B.
Include the fleet trace and compare both the applications and the work it took to build them.
In your proposed design, distinguish what you observed from what you inferred and what you still need to test.
The [Compare project specification](/project/compare/) defines the third fresh implementation and its bounded fleet workflow.
Use its [team guidance](/project/compare/#team-focus-in-this-phase) to rotate human responsibility for coordinating the fleet, challenging its decisions, and checking the integrated result.
The common behavior, permitted acceptance material, pressures, and reporting categories remain stable while delegation, orchestration, authority allocation, integration, and fleet controls vary deliberately.
Use B's small model as the reference configuration; an approved fleet may use small models, large models, or a mixture with declared role or task assignments.
When model assignment also changes, the full B–C builds compare development systems rather than isolate orchestration.
The supplied matched-trace activity holds the small model fixed; students may optionally run their own matched pair or vary one model assignment with the task graph fixed.

Start with two independent runs in sequence.
One agent can implement a behavior and hand it to another to check.
Use a compact redacted log or table to follow one correction through the rerun and human acceptance.
Compare time, human effort and resource use with B to explain what changed.
As an optional extension, transform and load the trace into the Work Activity Tracker, then use its views to investigate coordination and correction.

## Compare applications and development systems

Explain what each setup made easier or riskier, which application architecture best fits the selected pressure, and what the team can sustain.

Record architectural, configuration, and practice differences as alternative explanations for the result.
The final decision should name the conditions under which you would choose the application and development workflow.
