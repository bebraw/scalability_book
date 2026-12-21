# Project Procedures

Use these instructions when you set up a build, measure it or review someone else's work.
The [common contract](00_common_project.md) describes the outcomes your application must demonstrate.
Your phase brief lists the additional work for [Establish](01_establish.md), [Challenge](02_challenge.md) or [Compare](03_compare.md).

## Working as a three-person team

Sign up with your teammates under one group number.
A pair can leave one place open; a fourth member needs instructor approval.
Report errors before staff confirm the groups.
Keep your number for all three phases, even if a member withdraws and you continue as a smaller team.
Contact the instructor privately about late enrolment, support or withdrawal.

Rotate three responsibilities across phases so everyone practices each one.
The operator works with the agent, the challenger questions its assumptions, and the validator runs a check and explains whether to accept the result.
At handoff, share the revision, the check already run and the next open question.
In Establish and Challenge only one coding agent runs at a time across the team.
In Compare the team supervises the fleet's integrated work.

### Shared engineering sessions

Spend about 30 minutes per phase investigating one question together.
Before using the agent, each person predicts the outcome or proposes a design.
Compare predictions, investigate, and have someone other than the operator run or interpret the check and explain the decision.
Record who did what, the prediction or disagreement, the result, and what you accepted or still doubt in your existing evidence.

Choose a question about correctness in A, behavior under pressure in B, or a scaling response and its new failure mode in C.
An approved pair combines challenger and validator and rotates the operator.
In a larger group, share active investigation and validation.

## Set up a reproducible build

Start from the [course project starter (ZIP)](/downloads/project/project-starter.zip).
Keep the shared application specification in `specifications/` and the decision log in `docs/adrs/`.
Use each phase’s directory under `projects/` for its implementation, README, architecture note and evidence index.
You may replace the supplied Node application and tests with your chosen stack and checks.

Give another team one path from a clean checkout to a working application.
In the phase README, identify the stack, required prerequisites and reproducible runtime and dependency versions.
Include any example configuration, instructions to run the application, repeatable demo data, a workload adapter and an automated validation command.
Test the lifecycle and event recording together.
Keep secrets out of the repository.

Keep project instructions for your agents and maintain the intended behavior, constraints, assumptions and acceptance checks for the event workflow and consequential tasks.
A document, issue or executable scenario is fine.
Link a readable snapshot so a reviewer can see what you intended, what works and where they differ.

Start a decision log with the stack choice.
For consequential decisions, record who owns the choice, alternatives, reasons, assumptions and consequences, how reversible it is and what evidence would prompt a review.
Revisit decisions in later phases, keeping the earlier reasoning and linking the status and evidence for each revision.
Use a diagram and a short architecture note to explain the running system.

### Ownership card

In each evidence index, use the heading **Ownership card** and name the phase and revision.
For the event workflow, identify its code entry points, who owns and changes the state, the interfaces and behavior it promises, which components depend on which others, what lies outside its responsibility, and the checks, results and person or role that accepted it.
Short answers or links to your evidence are enough.

## Measure the application

Use the fixed baseline to compare all three builds.
Choose one pressure that matters to your design and investigate it across the phases.

### Shared baseline workload

Use the [course-provided benchmark runner](/downloads/project/benchmark-runner.zip) or your own reproducible runner.
Both follow this protocol.
In A, choose where a logical user operation starts and finishes.
Use that [measurement boundary](/concepts/#measurement-boundary) for B and C.
Your adapter must exercise the real application and persistence path, validate the response and say what the acknowledgement guarantees.
Report additional boundaries separately.

**Fixture.** Create eight workspaces named `workspace-01` through `workspace-08`.
Give each 50 items, with 20 initial, 15 active and 15 finished, and all their creation and transition events.
Distribute four actors (`actor-01` through `actor-04`) deterministically.
Map stable fixture keys to your application's identifiers.

**Operations.** Fix and record the seed for the operation order.
Concurrent transitions and rejections use distinct items.

| Share | Operation                         | Target                                                                            |
| ----: | --------------------------------- | --------------------------------------------------------------------------------- |
|   30% | Read the feed                     | Split evenly across unfiltered, workspace-filtered and event-type-filtered reads. |
|   15% | Read a summary                    | Rotate through all eight workspaces evenly.                                       |
|   20% | Create an item                    | Rotate workspaces and actors, and use a unique deterministic title for each item. |
|   15% | Start an item                     | Use a distinct initial item for each operation.                                   |
|   10% | Finish an item                    | Use a distinct active item for each operation.                                    |
|   10% | Attempt an unsupported transition | Check the rejection and verify that the item's state and events stayed the same.  |

| Profile            | Operations | Maximum concurrency |  Repetitions |
| ------------------ | ---------: | ------------------: | -----------: |
| Warm-up            |        100 |                   1 | 1 unmeasured |
| Steady             |        500 |                   4 |   3 measured |
| Higher concurrency |        200 |                  16 |   3 measured |

Start from the fixture, then reset and reseed after warm-up and before every measured repetition.
Each worker takes the next operation in the seeded sequence as soon as its previous one completes or times out.
Disable adapter retries.
Record the cache policy and any application retries, counting internal attempts separately.

**Deadlines.** Use 10 seconds per operation and five minutes per measured repetition across comparable runs.
Obtain instructor approval before the comparison for boundary-specific alternatives.
At the run deadline, stop dispatching and save the IDs of queued (not started) and active (unfinished) operations.
A timed-out write may still commit.
Reconcile state and events for timed-out or unfinished writes, report unresolved outcomes, and let outstanding work finish or isolate it before resetting.

**Results.** Keep the following evidence for every repetition, including incomplete runs.
Label any reduced diagnostic run.

- The revision, implementation, environment, configuration, adapter version, seed and elapsed time.
- Scheduled, dispatched and valid completions, plus valid completions per second.
  Break out reads, writes and expected rejections.
  An expected rejection counts only after checking unchanged state and events.
- Not-started, unfinished and timed-out counts with known waits or deadline lower bounds.
  Report crashes, unexpected rejections, invalid responses and other errors separately.
- Raw valid completion latencies, sample count, median and nearest-rank p95 (sorted observation at `ceil(0.95 × n)`).
  These latencies describe only the operations with a valid outcome by the deadline.
- Post-run checks of states, events, filters and summaries, and one consistent application resource measure such as CPU time, memory use or storage growth.

For each measured profile, report the median of the repetition throughput rates and the median of the repetition p95s.
If any repetition has zero valid completions, its p95 and the profile's median p95 are unavailable.
Keep small samples descriptive and identify environmental differences when comparing results.

### Investigate one pressure across builds

- **Establish.** Choose one change to the baseline likely to expose a limit.
  Possible pressures include more workspaces, concurrent updates to different or identical items, event bursts, storage growth, a slow or unavailable dependency, retries, automated traffic, historical queries and retention or deletion of old events.
  Define a repeatable procedure and change one main condition at a time where practical.
- **Challenge.** Repeat the primary pressure on B.
  Add one bounded correctness or recovery case.
  You may use the engineering session for it.
- **Compare.** Repeat the pressure on C.
  Implement one justified scaling response in A, B or C, measure before and after, and check one failure or recovery obligation it introduces.
  Follow the [Compare brief](03_compare.md) to apply an application model, explain the workflow using measurements and rerun the baseline after deployment.

Use measurements where feasible and label projections.
Teams can choose different pressures and earn full credit with this investigation.
Identify optional extensions, conditions and limits in your final comparison.
For automated use or data exposure, distinguish cooperating, authorized and abusive consumers, identify intentionally public or retained information and account for false positives and accessibility costs.

### Pressure-record template

Keep one entry in your evidence index per pressure or bounded claim.
Add observations by revision as you go.
For Establish's contributor or change claim, use a change scenario and explain any inapplicable runtime or recovery steps.

| Record                 | What to capture                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Goal and conditions    | State what should hold as demand or change grows, the range studied, the boundary, fixed constraints and one excluded dimension. |
| Procedure              | How can another team repeat your change to the baseline or your contributor scenario?                                            |
| First limit and signal | Which resource, quota or dependency reaches a limit first, and what would reveal it?                                             |
| Response and recovery  | What would you change, what cost or failure would it introduce, and how could you recover?                                       |
| Evidence               | Identify the revision, observations and projections, and link the repetitions and their measurement conditions.                  |

### Arrival-controlled overload and recovery

For claims about sustained demand, queue growth or admission control, schedule arrivals independently of completions.
Record work offered, completed, rejected and left unfinished.
To claim recovery, observe the service after arrivals stop.
Use the same procedure across implementations. [Worked example in Chapter 3](/chapters/benchmarking/#worked-example-measure-overload-and-recovery)

## Start each implementation fresh

Begin each build in its own clean phase directory from the course starter.
Bring course materials and checks, behavior-level specifications, decision history, terminology, user-facing copy, technology-neutral diagrams and generic tools.
You may use documented third-party libraries, public starters and framework generators for the implementation inside that directory.

Leave earlier application source, implementation-specific tests, generated components and implementation-specific configuration in their original build.
This applies to other teams' work and to code embedded in prompts.
Acknowledge ideas from others and disclose uncertain reuse in the evidence index. The [optional bounded paired task](#run-a-matched-single-agent-and-fleet-probe) uses copies of a frozen revision for that experiment only.

## Submit one evidence bundle per phase

Use the starter’s `projects/<phase>/evidence/index.md` as the entry point for grading.
Identify your group, phase and frozen revision there.
Keep its reporting sections, link each required result once and identify any gaps.
Linked evidence may use any readable format.
Freeze the source, setup and initial evidence first.
In Establish and Challenge, link both reviews and your response by the final evidence deadline.
In Compare, submit C’s code for TA inspection and link the earlier A and B submissions.
Submit private individual portfolios separately. [Submission stages](00_introduction.md#submit-each-phase-in-stages)

Keep drafts within your group and the teaching staff until submission.
Use the checklist to point reviewers to evidence or identify missing work.
The checklist itself earns no points.
When you add the review, your response or later results, keep the original source, setup instructions, evidence, checklist and group membership record intact.
Label any code corrections separately.
Staff assess a corrected revision only when the announced correction policy allows it.
If you cannot access a submission or a review is missing, contact staff so they can arrange an alternative.

Staff open the submission index to the class after the review window closes in Establish and Challenge, and after the final evidence deadline in Compare.
Each group’s entry links the frozen revision, setup and validation instructions, evidence index and, when available, the review and response.
Public release is optional.
Run checks in your own copy with synthetic data and follow the course tool policy.

### Authorship

Put a short **Authorship** note in the team’s evidence index for each phase.
Include a separate note about your own work in your private phase portfolio.
Say which parts you wrote or implemented, what AI contributed, and what you checked or changed yourself.
One note can cover the whole submission.
If a section, file or result was produced differently, name it in the note or add a sentence beside it.
If you worked without AI on your portfolio, say so once.

- **Team report translated with AI.** “We wrote the report from our experiment notes.
  We used AI to translate it into English and checked the translation against our draft.”
- **Benchmark analysis drafted by an agent.** “We ran the benchmark.
  The agent drafted the Results section from our measurements.
  We removed its claim about CPU saturation because we had no CPU readings.”
- **Code and tests with different authors.** “The agent implemented workspace persistence and wrote the first test.
  We saw that the test reused the same process, so we wrote a restart test and ran it against the frozen build.
  The workspace was still there after the restart.”
- **Private reflection after an AI discussion.** “The assistant suggested checking whether retries had been counted twice.
  I checked the trace, found the duplicate entries and wrote this reflection in my own words.”

### External contributions

Before writing or submitting an external issue or pull request, check the project’s contribution and AI policies.
[The contribution-policy guide](/appendices/agent-system-security/#external-contribution-policies) explains what to check.

### Development setup

Identify the commit, stack, storage and deployment.
Link the exact course configuration and confirm which models, roles, routes and environment actually ran.
Record changes and fallbacks.
Reference unchanged details for agent tools and versions, imported instructions or capabilities, orchestration, hardware, resources and data paths.
Include exposed model and serving settings that matter to your claim, and identify details you could not observe.

### Effort and execution

Record elapsed time, estimated active human time and model usage, cost or resource use across workers and retries.
Explain the cost basis and gaps in measurement.
Keep consequential failures, abandoned attempts and human corrections.
For one representative agent-assisted task, show the brief, relevant configuration, how you used your specification and decisions, compact execution evidence, checks, any correction, and why you accepted or rejected the result.

### Product evidence

Link your walkthrough or equivalent observations, automated test results, every baseline repetition and its resource measure, known defects and evidence of a working local or deployed application.
Compare also requires a realistic deployment.
Describe a resource proxy in its own units, such as CPU time or peak memory.

### Engineering explanation

Link the ownership card, diagram, architecture note, specification and decision log for this revision.
Include your pressure record.
Identify one place where development slowed, the observation that revealed it, what you tried and the result, or a justified next step.
A test failure or a review finding can supply that evidence.
Distinguish your observations from your explanation and keep unsuccessful changes visible.

### Package the source

Supply the full commit hash and a source archive another group can run without your credentials.
Include required source, tests, small synthetic fixtures, manifests and lockfiles, migrations, setup scripts, example configuration and curated evidence.
Exclude installed dependencies, Git history, caches, reproducible build output, model weights, secrets and personal data.
Explain any vendored or generated file needed for the supported setup.

Inspect the contents, unpack into a clean directory, and follow your own setup and validation instructions before submission.
Staff retain the archive with its size and SHA-256 digest.

## Review another team’s application

In **Establish and Challenge**, your team reviews another team’s frozen revision and receives a review of its own.
Compare has no cross-team review.
Work independently of the authors using the tools permitted for peer review.

1. **Run it.** Follow the authors’ instructions in a fresh checkout.
   If you get stuck, explain where and continue with what you can inspect.
2. **Compare decisions.** Choose one of your own architecture decision records (ADRs).
   How did the other team solve the same problem?
   Which assumptions do you share, and where do they differ?
3. **Explore a change.** What would it take to apply your approach in their application?
   If you chose similar solutions, consider how each would handle a change in one assumption.
   Try a small change in your copy if it helps.
4. **Reflect.** Would you make the same decision again?
   Why?

Share a short review with the authors and submit it with a link to the frozen revision.
Support your observations with evidence, such as a test, a code example or a setup error.
If the comparison changes your thinking, add a follow-up to your ADR so readers can still see the original reasoning.

When you receive feedback, explain what you learned and what, if anything, you would change.
Link the review and your response from your phase evidence index.

## Optional Compare experiments

Choose an experiment if it answers a question left by your [Compare work](03_compare.md) and fits the rehearsal budget.
Link any findings from your existing fleet evidence section.

### Import a fleet trace

Use your application to investigate two questions about your actual fleet run.
For example, where did a handoff stall, and which check caught an integration error?
Map the run to a workspace, the delegated tasks to work items, the agents and people to actors, and the changes or handoffs you observed to activity events.
Preserve task states, model assignments and substitutions on individual attempts.
Remove secrets and unnecessary prompts or source code.

Document a portable format and a repeatable import.
Load the same trace into C twice and check that its events appear only once.
Use the feed, filters or summary to show the observations behind your two answers.
The [portable fleet-trace example](/downloads/project/fleet-trace-example.zip) includes synthetic input, a field mapping and repeat-import checks.

### Run a matched single-agent and fleet probe

Compare one agent with one fleet on a small change that both can attempt independently.

1. Freeze one accepted revision, the change brief and independent acceptance checks.
   Use two fresh copies and agent sessions.
   B is a suitable starting point for this experiment.
2. Keep the same small-model version, routing and fallbacks, harness, tools, permissions, environment and human-intervention policy.
   Record the fleet size and how it divides the task.
3. Give each attempt the same wall-time limit of at most 20 minutes and the same aggregate model-resource limit in tokens, requests or cost.
   Count all workers and retries, and record which limit stopped the attempt.
4. Keep solutions and feedback from one attempt out of the other.
   Rotate the order across groups where practical.
   Include integration and independent review, and retain failed or partial outcomes.
5. Compare accepted behavior, elapsed time, human effort, resource use and correction work.
   Explain missing observations and what familiarity or variation between runs could have changed.

Treat each complete attempt as one observation.
The pair can support a conclusion about this task under these conditions.

### Compare model assignments

Use two fresh copies of the same frozen revision.
Hold the brief, fleet size, task graph, tools, checks, human-intervention policy and resource and time limits constant.
Run a small-only fleet, then assign a large model to one named role or task in the other fleet.
Record the actual routes, substitutions and usage for every attempt.
Compare accepted behavior, defects, time through human acceptance and total cost under the same accounting basis.
A result showing no benefit from the larger model is worth recording.
