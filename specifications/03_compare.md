# Compare Project

## Implementation C: Agent Fleet and Final Analysis

**Given what happened across your three builds, which architecture and development workflow would you choose?**
Build a fresh version of your [Work Activity Tracker](00_common_project.md) with an agent fleet.
**Lecture 9** is a work-in-progress discussion.
Bring a result or an open question.
Nothing is due.
**Lecture 10:** Present your recommendation, then submit C’s frozen source, setup instructions, runnable checks and final evidence together for TA inspection.
For spring 2027, the [team deadline](/project/deadlines/) is **22 March at 23\:59 Helsinki time**.
Your team does not review another team’s build or submit a review response in Compare.

## What to do and submit

Use four sections in C’s [evidence index](project_procedures.md#submit-one-evidence-bundle-per-phase): implementation, fleet, scaling and deployment, and your final decision.
Link the frozen A and B records so reviewers can follow the comparison.

## What did the fleet build?

::label[what-counts-as-a-fleet]

Start C afresh in the starter’s `projects/03-compare/` directory under the [transfer policy](project_procedures.md#start-each-implementation-fresh).
If you [change stacks](00_common_project.md#where-your-design-can-differ), record what you hope to learn and account for the switch when comparing B and C.
Start with two independent agent runs in sequence.
For example, the first agent implements a transition and hands the revision and expected behavior to the second.
The second agent checks it through the running application and reports what it observed.
Correct a problem found during the build, rerun the check and have a team member accept the integrated result.
Parallel branches also qualify if their outputs come together for checking and human acceptance.
Run your acceptance checks and the team’s baseline on the finished build.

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

**Optional: compare supplied traces.** If you want to hold the task and model fixed, examine the instructor's matched single-agent and fleet traces.
Which checks support the reported outcomes?
Keep these results separate from your own measurements.
You can earn full credit without this activity.

::label[supplied-matched-single-agent-fleet-analysis]

## Did your scaling response work?

::label[analyze-the-three-applications]

Repeat the primary pressure on C. Compare A, B and C with the same method and identify [any limits on comparability](project_procedures.md#when-the-method-changes).
Use one scalability law or model to predict the effect of your change.
You can reuse Little’s Law with measurements from your own application.
Show your variables, assumptions and calculation or reasoning, and where the measurements support or limit the model.

Choose A, B or C and preserve its accepted revision and baseline.
Run the experiment in a separate copy or branch of that revision.
Record the original and changed commits so the TA can still inspect frozen C.
Implement one small response to a limit you can exercise.
Repeat your acceptance examples, baseline and selected pressure with the same fixture, workload and checks.
Report every repetition and compare latency, throughput, errors, correctness and resource use before and after.
Exercise a new failure or recovery obligation introduced by the change.
Keep the result even if the change made things worse.

::label[implement-and-evaluate-one-scaling-response]

Your [engineering session](project_procedures.md#shared-engineering-sessions) can cover this experiment.
Predict the effect of the change and a failure it could introduce, then have another team member explain what the results support.

::label[team-focus-in-this-phase]

### Validate one realistic deployment

Your team chooses the host.
You don’t need instructor approval or a paid plan.
The department does not provide hosting.
Choose a service that supports your storage needs and permits your workload.
Deploy the selected post-experiment revision outside your development process using synthetic data.
Rerun [your baseline](project_procedures.md#measure-the-application) on that revision locally and on the host.
Record the configuration, operational steps, differences from the local run, the first observed limit and what remains uncertain.

**Example interpretation.** “We used the same revision, data and steady workload in both environments.
Across three runs, the median p95 for feed reads was 80 ms locally and 210 ms after deployment.
All reads returned the expected events.
Our laptop now reaches the application over the internet, so these timings alone can’t tell us whether the server took longer to handle each request.”

## Which architecture and workflow would you choose?

::label[final-comparison]

Compare A, B and C in one table of your own design, linking results and identifying gaps.
The [evidence matrix](/chapters/recap/#build-the-evidence-matrix) is one example.
Show the scaling trade-offs for your target architecture in the table.
In one decision narrative, state your constraints, choose an architecture and workflow, and explain why you rejected an alternative.
Distinguish observations, inferences and proposals.
Identify who would operate and correct the system and the next signal or measurement that would change your choice.

## Before you submit

Check that a reviewer can run C, follow one fleet correction, compare B and C, reproduce your scaling experiment and find the deployed results and final decision.
**For Lecture 10**, use the discussion in Lecture 9 to refine your recommendation.
Link the frozen C revision and the separate experiment and deployment revisions in the same index.
Each student submits a private portfolio and the [final self- and peer-assessment](grading.md#final-self-and-peer-assessment) covering all three builds.
A second debugging finding and a formal model of the development workflow are optional.

[Submission stages](00_introduction.md#submit-each-phase-in-stages) ·
[Compare scoring](grading.md#compare-specific-criteria-10-points) · [Optional Compare experiments](project_procedures.md#optional-compare-experiments)

---

## Instructor Notes

Before Compare starts, publish the permitted models, fleet size and aggregate budget.
Supply the matched traces with their provenance, brief, checks, outcomes and accounting limits, identifying any synthetic data.
Agree on limits and matching conditions for teams choosing the optional experiments.
Accept compact logs or a table as evidence from the team’s actual run.
