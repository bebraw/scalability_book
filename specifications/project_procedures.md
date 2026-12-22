# Project Procedures

**Your evidence index is your team report.** Open `projects/<phase>/evidence/index.md` in the [project starter (ZIP)](/downloads/project/project-starter.zip).
Fill it in as you work.
Link each result once, even when it answers several questions.

1. **Get started.** [Form your team](#working-as-a-three-person-team) and [check what you can reuse](#start-each-implementation-fresh).
2. **Build.** [Set up the application](#set-up-a-reproducible-build) and [investigate one question together](#shared-engineering-sessions).
3. **Measure.** [Design your benchmark](#measure-the-application), then [change one condition](#investigate-one-pressure-across-builds).
4. **Submit.** [Check the index](#submit-one-evidence-bundle-per-phase) and [test the archive](#package-the-source).
5. **Establish and Challenge only.** [Review another team’s application](#review-another-team-s-application) and respond to your reviewers.

Use the [common contract](00_common_project.md) for what to build and your phase brief for what changes: [Establish (A)](01_establish.md), [Challenge (B)](02_challenge.md) or [Compare (C)](03_compare.md).
Working alone?
Follow the [solo arrangements](solo.md) for team activities.

## Working as a three-person team

Sign up with your teammates under one group number.
A pair can leave one place open; a fourth member needs instructor approval.
If you’re still a pair after allocation or a teammate withdraws and leaves two of you, continue together without asking for permission.
Report errors before staff confirm the groups.
Keep your number for all three phases, even if a member withdraws and you continue as a smaller team.
Contact the instructor privately about late enrolment, support or withdrawal.

We adapt [cooperative problem solving](/chapters/scalable-development/#working-with-an-agent-as-a-team) to working with a coding agent.
The **operator** works with the agent, the **challenger** questions the plan and the agent’s assumptions, and the **validator** runs a check and explains whether to accept the result.
Rotate these roles across phases so everyone practices each one.
At handoff, share the revision, the check already run and the next open question.
In Establish and Challenge only one coding agent runs at a time across the team.
In Compare the team supervises the fleet's integrated work.
A pair combines challenger and validator and rotates the operator.
In a larger group, share active investigation and validation.

## Start each implementation fresh

Begin each build in its own clean phase directory from the course starter.

- **Bring:** course materials and checks, behavior-level specifications, implementation-independent black-box acceptance checks and benchmarks, decision history, terminology, user-facing copy, technology-neutral diagrams and generic tools.
- **Leave behind:** earlier application source, implementation-specific tests, generated components and implementation-specific configuration.
  This also applies to other teams’ work and code embedded in prompts.

**Can this check travel?** A script that drives the public interface and checks the promised result can travel.
If it imports a handler, seeds private tables or relies on a particular storage layout, rewrite that part in the new phase.
Keep portable checks and workload definitions in the starter’s shared `specifications/` directory, with a version or commit for each run.
Keep implementation-specific setup, bindings and tests inside the active build.

You may use documented third-party libraries, public starters and framework generators inside the phase directory.
Acknowledge ideas from others and disclose uncertain reuse in the evidence index.
The [optional paired experiment](#run-a-matched-single-agent-and-fleet-probe) uses copies of a frozen revision for that experiment only.

## Set up a reproducible build

Keep the shared application specification in `specifications/` and the decision log in `docs/adrs/`.
Use each phase’s directory under `projects/` for its implementation, README, architecture note and evidence index.
You may replace the supplied Node application and tests with your chosen stack and checks.

Give another team one path from a clean checkout to a working application.
In the phase README, identify the stack, required prerequisites and reproducible runtime and dependency versions.
Include any example configuration, instructions to run the application, repeatable demo data, instructions to repeat your benchmark and an automated validation command.
Test a change and the history it produces together.
Keep secrets out of the repository.

Keep project instructions for your agents and maintain the intended behavior, constraints, assumptions and acceptance checks for your chosen workflow and consequential tasks.
A document, issue or executable scenario is fine.
Link a readable snapshot so a reviewer can see what you intended, what works and where they differ.

Use the decision log for the application rules that shape your architecture, your stack and the design of your benchmark.
For a decision that affects later work, a few sentences can be enough.
What did you choose over the alternative, why, and what cost did you accept?
What would make you reconsider?
Revisit decisions in later phases, keeping the earlier reasoning and linking the status and evidence for each revision.

**Example decision.** “Mia chose one database transaction for the item and event.
Separate writes could leave a started item without a matching event if the second write failed.
This assumes one database.
Splitting the stores would require a migration.
Revisit if lock waits slow down writes.”

### Shared engineering sessions

In each phase, get together to explore a course topic you want to understand better.
Choose a question from your project and decide together how long to spend on it.
If a result surprises you, follow up on it.
It’s fine to finish with an open question.

For example, what happens if saving an event fails halfway through an update?
Why did adding workers slow down your application?
What could go wrong if you cached the feed?

Before using the agent, share your predictions or design ideas and discuss why you expect them to work.
Have someone other than the operator run or interpret a check.
Talk through what the result taught you, what you now accept and what you still doubt.

In your [representative task](#effort-and-execution) entry, briefly record who did what, your predictions or disagreement, the result and your conclusions.
If you chose a different task for that entry, link to your session notes instead.

**Example session and task.** “Our brief was to start an item and record one event under the transaction decision above.
Jo and Mia expected both writes to roll back.
Lee predicted a partial update.
Jo asked the agent to implement the change.
Lee challenged the success-only test.
Mia forced the event insert to fail and found the item active.
After Jo moved both writes into the transaction, Mia repeated the check.
The item stayed initial and no event appeared.
We accepted rollback for this case.
Concurrent starts remain untested.”

In your own entry, link the starting revision, configuration, usage and test output alongside the account.

### Explain your architecture

::label[ownership-card]

In `architecture.md`, draw a small diagram and use a real change to explain how your application works.
These questions can guide your explanation:

- When someone changes the work, where does the request go?
  Which component keeps the state and history consistent?
- Why did you choose this design?
  What did you give up?
- If demand grew, what would you expect to change first, and why?

Link the relevant decision and a check that shows what happened.
You can use the investigation from your shared session.

## Measure the application

::label[shared-baseline-workload]

Design a benchmark that could change a decision about your application.
Start with [Chapter 3](/chapters/benchmarking/#design-a-repeatable-comparison).
One meaningful operation and one pressure are enough. Your team chooses the tools, data, schedule and number of repetitions.
Other teams may ask different questions. Compare your own builds.

1. **Make a prediction.** Whose work are you modelling? Which promise might fail first, and what result would surprise you?
   In your decision log, explain why this workload represents that use, what alternative you considered and when you would reconsider.
2. **Define success.** Name the start and end of an operation, the units and what an acknowledgement guarantees.
   Exercise the real application and its persistence path. Check the returned result against expected data and verify stored effects where relevant.
   How would you catch a fast but wrong answer?
3. **Make it repeatable.** Provide runnable instructions, synthetic inputs and a way to restore comparable starting conditions.
   Describe how you schedule work, the duration or count, any warm-up, concurrency, retries, deadlines, cache state and the environment where they matter.
   Use disposable data and test only systems where you have permission to run that load.
4. **Run two conditions.** Measure ordinary use as your baseline. Increase one pressure and keep other relevant conditions stable.
   Repeat both conditions, explain why you chose that many trials and show how the results vary.
   Keep the revision, benchmark version and results of every attempt, including failures.
5. **Account for outcomes.** For each run, report latency and the population it covers, correct completions per unit time, failures and at least one relevant application resource in its own units.
   Account for expected rejections, timeouts and unfinished work. A timed-out write may still commit. Check uncertain outcomes before resetting or explain what remains unknown.
   Distinguish observations from projections. What limits the conclusion?

### When the method changes

Keep the same user promise, data, timing boundary, pressure and checks across builds wherever possible.
Suppose A acknowledges receipt while B waits for durable storage. Which comparison would tell you when the user’s work is safe?
Preserve the original result, record why you revised the benchmark and rerun earlier frozen builds with the revised method where feasible.
If you cannot, separate the results, name the mismatch and limit the claim.
Do the same when comparing a change with its baseline or interpreting a deployment.

### Investigate one pressure across builds

- **Establish.** Choose one change to the baseline likely to expose a limit.
  Possible pressures include more workspaces, concurrent updates to different or identical items, event bursts, storage growth, a slow or unavailable dependency, retries, automated traffic, historical queries and retention or deletion of old events.
  Run both conditions and check the prediction against your results.
- **Challenge.** Repeat the primary pressure on B.
  Add one bounded correctness or recovery case.
  You may use the engineering session for it.
- **Compare.** Repeat the pressure on C.
  Implement one justified scaling response in A, B or C, measure before and after, and check one failure or recovery obligation it introduces.
  Follow the [Compare brief](03_compare.md) to apply an application model, explain the workflow using measurements and rerun the baseline after deployment.

Use measured results for the comparison and label any extrapolation.
Teams can choose different pressures and earn full credit with this investigation.
Identify optional extensions, conditions and limits in your final comparison.
For automated use or data exposure, distinguish cooperating, authorized and abusive consumers, identify intentionally public or retained information and account for false positives and accessibility costs.

### Explain your pressure test

::label[pressure-record-template]

Keep the explanation with your measurements.
Use these questions to guide it in any format:

- What did you change and what stayed fixed?
  Could another team repeat it?
- Which limit did you expect to reach first?
  What did you observe, and what remains uncertain?
- What would you try next?
  What might it cost or break?

Link the results for each revision and distinguish predictions from measurements.

**Example plan for A.** “Can we keep feed reads under 200 ms at p95 as history grows?
Repeat the same four-worker feed test with 1,000 and 10,000 events on one machine.
Keep page size fixed and exclude writes.
We predict a full scan will dominate.
Check rows scanned and latency.
An index might help reads but slow writes.
Measure both before keeping it; drop the index if needed.”

Add your revision and results to the plan.
For A’s second claim, describe a [contributor change](01_establish.md#what-to-do-and-submit) such as adding a transition.

### Arrival-controlled overload and recovery

For claims about sustained demand, queue growth or admission control, schedule arrivals independently of completions.
Record work offered, completed, rejected and left unfinished.
To claim recovery, observe the service after arrivals stop.
Use the same procedure across implementations. [Worked example in Chapter 3](/chapters/benchmarking/#worked-example-measure-overload-and-recovery)

## Submit one evidence bundle per phase

1. **At source freeze:** identify your group, phase and frozen revision in the index. Keep the starter headings.
   Link your results in any readable format and mark gaps.
   Freeze the [source archive](#package-the-source), setup and initial evidence.
   In Compare, submit C for TA inspection together with the final evidence in step 2. Link A and B.
2. **By the final evidence deadline:** complete the index with your results.
   For Establish and Challenge, link the review you gave, the one you received and your response.
3. **Individually:** submit your private portfolio separately. [Submission stages](00_introduction.md#submit-each-phase-in-stages)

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

Use **Setup and provenance** in the index.

Link your setup instructions and the published configuration for your run.
Confirm the models, roles and routes you used.
If the rest matched the published setup, say so once.
Record deviations, fallbacks and anything you could not verify that affects your comparison.

### Effort and execution

Use **Effort and representative task**.
A [shared session](#shared-engineering-sessions) can supply the entire task record.
If you documented them separately, link both from this entry.

Record elapsed time, estimated active human time and model usage, cost or resource use across workers and retries.
Explain the cost basis and gaps in measurement.
Keep consequential failures, abandoned attempts and human corrections.
For one representative agent-assisted task, show the brief, relevant configuration, how you used your specification and decisions, compact execution evidence, checks, any correction, and why you accepted or rejected the result.

### Product evidence

Use **Product and measurement evidence**.

Link your walkthrough or equivalent observations, automated test results, your benchmark instructions, repetitions for both conditions and resource observations, known defects and evidence of a working local or deployed application.
Compare also requires a realistic deployment.
Describe a resource proxy in its own units, such as CPU time or peak memory.

### Engineering explanation

Link the [architecture note and diagram](#explain-your-architecture), specification and decision log for this revision.
In Challenge, identify one place where development slowed, the observation that revealed it, what you tried and the result, or a justified next step.
In A and C, mention difficulties where they help explain your results.
A test failure or a review finding can supply that evidence.
Distinguish your observations from your explanation and keep unsuccessful changes visible.

### Package the source

The [starter’s packaging guide](https://github.com/bebraw/scalability_book/blob/main/course-tools/project-starter/README.md#package-one-phase-for-submission) gives manual steps and two optional commands.
From the starter root, run `npm run submission:check -- 01-establish` to review the committed files, then `npm run submission:prepare -- 01-establish` to create the ZIP, a manifest and a team preview.
For B or C, substitute `02-challenge` or `03-compare`.
Review the contents together. The helper does not upload anything or assess your evidence.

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

**Example review excerpt.** “We both assume a start must survive a restart.
Our ADR 2 uses one transaction.
Your service saves the item first and retries the event separately.
In our copy, stopping the worker left the feed empty until restart.
Our approach would require moving your event store into the same database.
We would keep our transaction because our readers need the event immediately.”

When you receive feedback, explain what you learned and what, if anything, you would change.
Link the review and your response from your phase evidence index.

## Optional Compare experiments

Choose an experiment if it answers a question left by your [Compare work](03_compare.md) and fits the rehearsal budget.
Link any findings from your existing fleet evidence section.

### Import a fleet trace

Use your application to investigate two questions about your actual fleet run.
For example, where did a handoff stall, and which check caught an integration error?
Explain how your application represents the run, delegated tasks, participants and handoffs.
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
