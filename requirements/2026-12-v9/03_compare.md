# Compare Project

## Implementation C: Agent Fleet and Final Analysis

**Given what happened across your three builds, which architecture and development workflow would you choose?**
Build a fresh version of your [Work Activity Tracker](00_common_project.md) with an agent fleet.
Freeze and submit C before lecture 9.

## What to do and submit

Answer the four questions below in the starter’s Compare evidence index.
Link the frozen A and B records, C's revision and the [common evidence bundle](project_procedures.md#submit-one-evidence-bundle-per-phase).
Follow the [submission stages](00_introduction.md#submit-each-phase-in-stages) for your source, reviews, response and private individual portfolio.

## What did the fleet build?

::label[what-counts-as-a-fleet]

Start C afresh in the starter’s `projects/03-compare/` directory under the [transfer policy](project_procedures.md#start-each-implementation-fresh).
Start with two independent agent runs in sequence.
For example, the first agent implements a transition and hands the revision and expected behavior to the second.
The second agent checks it through the running application and reports what it observed.
Correct a problem found during the build, rerun the check and have a team member accept the integrated result.
Parallel branches also qualify if their outputs come together for checking and human acceptance.
Run the common acceptance checks and the shared baseline on the finished build.

### Fleet plan

Before building, name each agent's task, approved model, permitted changes and expected output.
Say what passes between them, who checks the result and when to stop or ask for help.
Use B's small model as the reference.
Your fleet may use approved small models, large models or a mixture.
If you choose a different assignment from B, say what you expect it to change.
Record any fallback and consequential changes to the plan.
If agents share persistent state, explain who can read, write and clear it and how to identify each writer.
If one system dispatches work and another grants access, explain how the receiver checks a handoff against the agreed permissions and budget.

## What did delegation change?

::label[fleet-evidence]

**Your fleet run.** Use a short redacted log or table to trace one correction.
Show the handoff, the failed check or mistaken assumption, what changed, the result of the rerun and who accepted it.
Identify the actual model and route for each agent.

::label[analyze-the-actual-fleet-run]

**Your B–C comparison.** Compare what each workflow delivered, elapsed time through acceptance, human effort and model usage or cost.
Use the time spent waiting, integrating, reviewing or correcting to explain an observed difference.
Count all workers, retries and failed attempts, and state your accounting basis and any gaps.
Consider whether practice, scope, architecture or model choice could also explain the result.

::label[compare-one-agent-with-the-fleet]

**The supplied comparison.** Link your existing activity on the instructor's matched single-agent and fleet traces.
Identify their source, what stayed fixed, what changed and which checks support the reported outcomes.
Compare elapsed time, human effort, resources and corrections.
Label synthetic data and missing measurements, and explain how far one pair supports your conclusion.

::label[supplied-matched-single-agent-fleet-analysis]

## Did your scaling response work?

::label[analyze-the-three-applications]

Repeat the primary pressure on C and compare A, B and C under the same conditions.
Apply one scalability law or formal model to an application design decision.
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

These four sections can earn full credit.
A second debugging finding or a formal model of the development workflow is optional and carries no separate points.
[Compare scoring](grading.md#compare-specific-criteria-10-points) · [Optional Compare experiments](project_procedures.md#optional-compare-experiments)

## Solo route

On the [approved solo route](00_introduction.md#approved-solo-route), you supervise the fleet and record your own integration and review time.
Use the instructor discussion to defend your prediction and check of the scaling response and its new failure mode.
Follow the [solo review arrangements](project_procedures.md#solo-review-arrangements).

---

## Instructor Notes

Before Compare starts, publish the permitted models, fleet size and aggregate budget.
Supply the matched traces with their provenance, brief, checks, outcomes and accounting limits, identifying any synthetic data.
Agree on limits and matching conditions for teams choosing the optional experiments.
Accept compact logs or a table as evidence from the team’s actual run.
