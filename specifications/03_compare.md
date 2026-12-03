# Compare Project

## Implementation C: Agent Fleet and Final Analysis

**Given what happened across your three builds, which architecture and development workflow would you choose?**
Build a fresh version of your [Work Activity Tracker](00_common_project.md) with an agent fleet.
Freeze and submit C before lecture 9.

## What to do and submit

Use the four questions below as the sections of one evidence index.
Link the frozen A and B records, C's revision and the [common evidence bundle](project_procedures.md#submit-one-evidence-bundle-per-phase).
Follow the [submission stages](00_introduction.md#submit-each-phase-in-stages) for your source, audits, response and private individual portfolio.

## What did the fleet build?

::label[what-counts-as-a-fleet]

Start C in a clean directory under the [transfer policy](project_procedures.md#start-each-implementation-fresh).
Use at least two independent agent instances or delegated executions.
Give each a task and an output, show where their work meets, and have a human or agent review the integrated result before acceptance.
Sequential handoffs and parallel branches both qualify.
Run the common acceptance checks and the shared baseline on the integrated build.

### Fleet plan

Before building, sketch the tasks and dependencies, who can change what, how each output will be checked and who accepts the integration.
Record the model for each task, the routing and fallback rules, when to seek approval or stop, and what you expect the assignments to do for quality, time and cost.
Keep consequential changes to the plan.
Use B's small model as the reference.
Your approved fleet may use small models, large models or a mixture.
If agents share persistent state, explain who can read and write it, how writes are attributed, and when that state is cleared.
If separate systems dispatch work and grant access, trace one handoff.
Show whose policy governs it, how the recipient checks identity, authority and budget, and where a worker could bypass those checks.

## What did delegation change?

::label[fleet-evidence]

**Your fleet run.** Use a short redacted log or table to support **at least two debugging findings**.
Follow one correction from a failed check or mistaken assumption through the change and its acceptance check.
Identify the task, actor, actual model and route, handoff, and human intervention behind the findings.
Account for time spent waiting, integrating and reviewing, and usage or cost across workers, retries and failed attempts.
State your accounting basis and any gaps.

::label[analyze-the-actual-fleet-run]

**Your B–C comparison.** Apply one scalability law or formal model to the workflow.
For example, use the time spent in sequential review to estimate how much parallel implementation could save.
State the model's assumptions and compare its prediction with what you observed.
Consider what practice, scope, architecture or model assignment could also explain.

::label[compare-one-agent-with-the-fleet]

**The supplied comparison.** Link your existing activity on the instructor's matched single-agent and fleet traces.
Identify their source, what stayed fixed, what changed and which checks support the reported outcomes.
Compare elapsed time, human effort, resources and corrections.
Label synthetic data and missing measurements, and explain how far one pair supports your conclusion.

::label[supplied-matched-single-agent-fleet-analysis]

## Did your scaling response work?

::label[analyze-the-three-applications]

Repeat the primary pressure on C and compare A, B and C under the same conditions.
Apply a separate scalability law or formal model to one application design decision.
Show your variables, assumptions and calculation or reasoning, and where the measurements support or limit the model.

Choose A, B or C and preserve its accepted revision and baseline.
Implement one small response to a limit you can exercise.
Repeat the common walkthrough and the selected pressure with the same fixture, workload and checks.
Report every repetition and compare latency, throughput, errors, correctness and resource use before and after.
Exercise a new failure or recovery obligation introduced by the change.
Keep the result even if the change made things worse.

::label[implement-and-evaluate-one-scaling-response]

Your [engineering session](project_procedures.md#shared-engineering-sessions) can cover this experiment.
Predict the effect of the change and a failure it could introduce, then have another team member explain what the results support.

::label[team-focus-in-this-phase]

### Validate one realistic deployment

Deploy the selected post-experiment revision outside your development process in an instructor-approved environment.
Rerun the [shared baseline](project_procedures.md#shared-baseline-workload).
Record the configuration, operational steps, differences from the local run, the first observed limit and what remains uncertain.

## Which architecture and workflow would you choose?

::label[final-comparison]

Compare A, B and C in the [evidence matrix](/chapters/recap/#build-the-evidence-matrix), linking results and identifying gaps.
Show the scaling trade-offs for your target architecture in the table.
In one decision narrative, state your constraints, choose an architecture and workflow, and explain why you rejected an alternative.
Distinguish observations, inferences and proposals.
Identify who would operate and correct the system and the next signal or measurement that would change your choice.

These four sections can earn full credit. [Compare scoring](grading.md#compare-specific-criteria-10-points) · [Optional Compare experiments](project_procedures.md#optional-compare-experiments)

## Solo route

On the [approved solo route](00_introduction.md#approved-solo-route), you supervise the fleet and record your own integration and review time.
Use the instructor discussion to defend your prediction and check of the scaling response and its new failure mode.
Follow the [solo audit arrangements](project_procedures.md#solo-audit-arrangements).

---

## Instructor Notes

Before Compare starts, publish the permitted models, fleet size and aggregate budget.
Supply the matched traces with their provenance, brief, checks, outcomes and accounting limits, identifying any synthetic data.
Agree on limits and matching conditions for teams choosing the optional experiments.
Accept compact logs or a table as evidence from the team’s actual run.
