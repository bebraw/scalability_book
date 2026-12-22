# Course preparation tooling

This guide covers the required student project starter, the instructor's private audit reference and the legacy workload runner.
From `2026-12-v21`, teams interpret the [common specification](../specifications/00_common_project.md) and [design their own benchmark](../specifications/project_procedures.md#measure-the-application).
The runner remains available for earlier editions and staff calibration.
Keep it out of the current starter and teaching path.

## Ownership

| Surface                     | Entry point and owner                                                                                                                                                   |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public workload tool        | `course-tools/benchmark/cli.mjs`, with fixture/operation definitions in `protocol.mjs` and scheduling/accounting in `runner.mjs`                                        |
| Application adapter         | A separately supplied module exercising the chosen real application, owning reset, response validation, quiescence, reconciliation, checks and resource observations    |
| Private audit application   | Ignored `.local/course-preparation/reference/server.mjs`, composed around one SQLite state owner with shared form/API commands                                          |
| Private preparation records | Ignored `.local/course-preparation/`, including the reference Git repository, archives, adapter, benchmark observations, withheld probes and matched-experiment records |

Dependency direction is runner → adapter contract → actual application; the generic runner has no dependency on reference source.
The reference store has no dependency on generic scheduling or course administration.
No real student records belong in either test path.

## Public runner

See the [runner README](../course-tools/benchmark/README.md) for the method contract and measured boundaries.
Reports identify the workload with `protocolVersion`.
`--diagnostic` runs one unmeasured 20-operation profile on the standard fixture.
Its report has `diagnostic: true` and no baseline summaries or protocol version.
The [example adapter](../course-tools/benchmark/example-adapter.mjs) uses volatile synthetic data for practice only.
The CLI prints per-run diagnostics and rounded profile medians.
Use the saved JSON for all repetitions, exact values and failed attempts.
The adapter can record the team's assigned course edition in `metadata.requirementVersion`.
For a team's first run, the [single-operation walkthrough](../course-tools/benchmark/README.md#try-one-create-operation) uses the creation adapter included in the download.
Teams adapt its HTTP call to their tracker before connecting the remaining baseline operations.

```sh
node --test course-tools/benchmark/tests/*.test.mjs
node course-tools/benchmark/cli.mjs /path/to/adapter.mjs /path/to/new-report.json
```

For earlier editions, follow the protocol in the assigned brief when using custom tools.
Its tests exercise reporting with synthetic adapters, not an application performance claim.
Full reference validation needs the actual private app and adapter and is recorded separately.

## Student project starter

Teams on edition `2026-12-v8` or later start from the [project starter](../course-tools/project-starter/README.md), available on the project pages at `/downloads/project/project-starter.zip`.
They keep shared specifications and decision records, and use each phase’s README, architecture note and evidence index to report their work.
Reviewers start at `projects/<phase>/evidence/index.md`.
The [optional submission helper](../course-tools/project-starter/README.md#package-one-phase-for-submission) checks the selected Git snapshot and prepares a team preview and digest manifest alongside the source ZIP.
The script runs locally from the team’s checkout. It compares the Git archive’s file list and uncompressed bytes with the inspected tree before retaining the output.
Warnings about missing links and placeholders are advisory. Filename and credential heuristics can both miss sensitive data and block legitimate files.
Teams remain responsible for reviewing contents and running the unpacked application. Accept manually packaged submissions under the same rules; the preview and manifest carry no marks.
Teams can use one [tasks.md](../course-tools/project-starter/tasks.md) across the three builds to keep reusable agent briefs and record which steps each build followed.
The ZIP includes four optional [project skills](../course-tools/project-starter/README.md#use-a-project-skill) for task briefs, decisions, behavior checks, and read-only review.
Each skill works as plain instructions when the assigned harness cannot discover it.
The phase evidence index links its representative task to the observed result.
The [fictional Establish index](../course-tools/project-starter/docs/establish-example.md) shows how one session can cover the task, correction and acceptance decision.
Use [the two Chapter 2 entries](../book/01_establish/02_scalable_development.md#what-makes-a-good-evidence-entry) to discuss what makes the evidence convincing.
The rubric is unchanged.
Each phase comes with the same dependency-free Node HTTP stub and smoke checks.
Teams may replace these with the application stack and checks they choose in Establish.

Students retain the original download and its generated `starter-manifest.json`, then initialize each phase from that pristine source rather than their evolved earlier application.
The manifest records the base source and contract revisions, dirty-state indicators, and SHA-256 hashes for the exported files and referenced contract files.
A dirty or unversioned build is not an exact Git release; retain the archive bytes and record that limitation.
Shared specifications describe intent and decisions retain reasoning; each phase records its own implementation status, evidence, known gaps and readable snapshots.
Agent instructions restrict work to the active phase and deliberately supplied shared context, but are not an operating-system sandbox.
Configure actual model routes, delegation limits and access through the published course environment and the chosen harness.

The build packages only the explicit source-file allowlist in [project-starter-download.ts](../scripts/lib/project-starter-download.ts), rejecting missing files and symbolic links.
It neither traverses the private reference nor imports another phase's runtime.
Local state, credentials, dependencies and generated reports are not download inputs.
Adding a file to the starter therefore requires an explicit packaging decision and a download test update.

For a first-session rehearsal, unpack the ZIP outside the book repository, follow its README, and run each phase's smoke checks independently.
Check that the starter identifies the application as unfinished, that the first persistent-feature brief is actionable, and that later phases can run when earlier project directories are absent.
Record student onboarding observations separately: a passing setup check is not evidence that the student completed the first feature or that the starter improved learning.
See [development verification](development.md#course-project-starter) for the maintainer commands and [ADR-075](adrs/implemented/ADR-075-require-the-project-starter-for-reporting.md) for the reporting decision.

## Private reference and release

The source is deliberately ignored by the public repository and excluded from all download inputs.
Use the private README for standalone setup, validation, API and ownership instructions.
The local source must have its own full Git revision; the parent book revision does not identify an ignored application.
Archive that frozen commit without `.git`, databases, caches, secrets or generated benchmark evidence, then unpack and validate it in a clean directory.
Keep an instructor-controlled backup of the private source and release packages.

Give the student the frozen package when the review window opens.
From `2026-12-v9`, students choose one of their own ADRs.
Only earlier editions use a separate phase prompt.
Keep the reference frozen even if students try changes in their copies.
Repeated use of the same reference can affect how easily students find their way around it.

## Matched-experiment preparation

The initial preparation selected Qwen3.5 9B through LM Studio: one agent versus a coordinator with two workers, using Codex CLI on both sides.
Freeze the actual quantization, loaded context, reasoning mode and route after tool-use preflight; a model's advertised maximum context does not establish its loaded context.
The earlier Luna candidate was rejected by the installed CLI's ChatGPT access route before any timed attempt.
Codex documents [local providers](https://learn.chatgpt.com/docs/config-file/config-advanced#oss-mode-local-providers), and LM Studio documents [Responses compatibility](https://lmstudio.ai/docs/developer/openai-compat/responses).
The exact model choice belongs in the run-specific configuration, not a permanent assignment in the course briefs.

Use clean copies of one frozen revision and fresh sessions, the same brief and independent checks, fixed model/routing, tools, intervention policy, and equal predeclared time and aggregate resource limits.
The course's twenty-minute maximum applies to each attempt, and every fleet worker and retry counts toward its aggregate budget.
Record provenance and gaps; supplied observations cannot be presented as measurements of the student's own workflow.
The ordinary coding session and synthetic runner tests do not provide a controlled single-agent/fleet contrast.

## Preparation status — 22 October 2026

The private reference is frozen at its own revision `5d670ae60a7c8a0c4c17a47e74b996c8742ea2d5`.
Its sixteen acceptance checks pass on Node 24.22.1 and 26.12.0, covering all twelve common scenarios, concurrent transition rejection, transactional event-write failure and ordinary restart.
The actual form journey passes in Chromium and WebKit at desktop, tablet and mobile widths.
Three phase packages contain the same frozen source; their manifests retain source and probe digests, release conditions and the repeated-code familiarity limitation.
A clean unpack passes all sixteen checks on Node 24.22.1 without installing dependencies.
These are instructor-prepared packages; no independent timed student audit is claimed.

The generic runner's eighteen checks pass on both runtimes.
The full baseline against the real reference on Node 24.22.1 completed seven repetitions, including warm-up: all 2,200 logical operations were valid, all post-run checks passed, and application-process CPU observations were available.
The report retains actual runtime, hardware, source revision, adapter source digest, raw operations and observations.
An earlier baseline requested Node 24 through `npx` but actually used Node 26; retain it with its observed metadata rather than relabeling it.
These short local runs validate the tooling and reference integration, not production capacity or a runtime-version effect.

Codex CLI 0.154.0 and Qwen3.5 9B Q4_K_M pass local command and two-worker routing checks after clearing an incompatible saved Structured Output schema and reloading the model.
The loaded context is 32,768 tokens, with native reasoning on; hosted-model effort overrides are unset.
The private gateway records original/adapted requests and raw/adapted responses, consolidates instruction messages, translates the collaboration namespace and enforces a shared inference-request cap.
The CLI uses generic metadata for the local alias; the gateway enforces the actual model identity.
Retain setup failures separately from task attempts and record that successful routing does not establish reliable task execution.

The instructor paused the first timed attempt after approximately 7 minutes 50 seconds and 31 inference requests, before the declared 20-minute and 40-request limits.
Its source, observations and failed new-feature checks are retained; the fleet condition was not started.
This is interrupted exploratory evidence, with no completed matched contrast or full-budget failure claim.
The [student discussion proposal](solo-pilot-2026/student-discussion-proposal.md) starts with one ordinary input/storage/display change and adds retry, concurrency and recovery questions in stages.
On 23 October the instructor used a new label task, fresh copies and frozen independent checks to complete a matched single-agent and fleet comparison with the department model.
The resulting student packet is ready for staff review and private release. [Completed matched pair](#completed-matched-pair)

## Department model configuration

**Retained configuration: `aalto-qwen38-27b-2026-10-23`.**
Use this as the known-working baseline for optional practice and the solo-pilot discussion.
The [workspace README](../labs/README.md#department-model-baseline) carries self-contained student access instructions and a one-request Node smoke check inside the downloadable ZIP.
It distinguishes gateway access, coding-tool verification and the book's separate learning companion.
The exercise runtime has no provider dependency; the experimental bridge, private reference and credentials are excluded from the workspace.
Students may use their own coding harness, recording its version and checking actual tool execution before attempting an exercise.

For the November 2026 pilot, `Qwen/Qwen3.8-27B-FP8` is now assigned to single-agent Challenge and to Compare's coordinator and workers.
The [course environment sheet](../specifications/course_environment.md#november-2026-pilot-model-assignments-and-setup) owns those assignments; the [verified direct Codex setup](course-environments/aalto-qwen-codex-2026-11-16.md) provides a supported beginner option for both phases.
Students may use another harness with the same assigned model and phase rules, after recording and checking its actual configuration.
The dated private experiment below remains its own configuration and evidence record.

| Field                            | Recorded value                                                                                                       |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Gateway                          | `https://llm-gateway.k8s.aalto.fi/api/v1`                                                                            |
| Verified protocol and endpoint   | Responses; `POST https://llm-gateway.k8s.aalto.fi/api/v1/responses`                                                  |
| Model                            | `Qwen/Qwen3.8-27B-FP8`; FP8 as advertised; exact weight revision unavailable                                         |
| Authentication                   | Department-issued bearer key, read from local `AALTO_KEY` by the HTTPS bridge only                                   |
| Harness                          | Codex CLI 0.154.0, recorded Responses proxy and credential-only HTTPS bridge                                         |
| Native thinking                  | Final provider payload contains `chat_template_kwargs.enable_thinking=false`                                         |
| Client context                   | 32,768 tokens; automatic compaction at 24,000                                                                        |
| Output                           | At most 4,096 tokens per request                                                                                     |
| Other inference controls         | No temperature, top-p or hosted reasoning-effort override                                                            |
| Automatic request/stream retries | Disabled in the client; any forwarded retry still counts toward the shared allowance                                 |
| Tools                            | Command execution and polling; collaboration controls only in the fleet; direct patch tools absent                   |
| Fleet                            | One coordinator and exactly two fresh workers; inherited model/provider, `fork_context:false`, no further delegation |
| Runtime                          | Node 24.22.1 on the instructor's macOS ARM64 machine; model inference hosted by the department                       |
| Calibration allowance            | One agent, 20 minutes and 40 forwarded inference requests                                                            |
| Matched-pair allowance           | Each condition: 20 minutes and 80 aggregate forwarded inference requests, including workers and retries              |

The proxy fixes model routing and request/output limits, consolidates instruction messages, removes unsupported hosted fields and translates collaboration tools.
The credential bridge adds authentication and the native-thinking control to the final upstream request.
These transformations are part of the October experiment.
In November, the pilot verified direct Codex access to the same gateway with the Challenge single-agent and Compare two-worker profiles.
Those profiles use the standard Responses reasoning setting.
The October proxy explicitly disabled native thinking in the provider request. [Direct setup verification](course-environments/aalto-qwen-codex-2026-11-16.md#verification-and-limits)
The retained private harness and preflight traces are under `.local/course-preparation/department-2026-10-23/nonthinking/`; the frozen matched configuration and its SHA-256 are under `label-comparison-v2/matched-2026-10-23/`.
Do not publish that private preparation tree to distribute access instructions.

Before an instructor-supported repeat, retain a fresh configuration snapshot and confirm department access, allocation/cost basis, data policy and support contact in the course environment sheet.
Use the documented single-agent file-copy preflight; for a fleet, require both workers' matching outputs and coordinator verification, closure and aggregate request accounting.
Keep actual initial failure and final result, including incomplete responses, missing usage and service errors.
For a matched experiment, preserve partial work on failure and resume under matching conditions.
For ordinary spring project work, follow the [outage policy](../specifications/course_environment.md#spring-2027-if-the-department-model-goes-offline).
A run with a changed model or route cannot stand in for a matched pair.

This configuration has evidence for one bounded label task and tool routing, not for all four public exercises, the complete course projects or the hosted model in the learning companion.
The course's large/small phase assignments remain run-specific under [the environment publication rule](../specifications/course_environment.md#publication-rule).
The following dated observations are the basis of the baseline; they are not a current service-availability or capacity guarantee.

## Department-hosted calibration — 23 October 2026

Department gateway access is verified for `Qwen/Qwen3.8-27B-FP8`.
The credential remains in the ignored local environment file and the private HTTPS bridge; coding processes and recorded request bodies do not receive it.
Run-specific configuration and observations stay under ignored `.local/course-preparation/department-2026-10-23/`, separately from the unchanged interrupted 9B experiment.
The gateway advertises a 262,144-token context; the client uses 32,768, and server hardware, weight revision and maximum usable context have not been independently established.

The first label calibration ended after 5 minutes 24 seconds and eight requests without code changes.
Its last response spent all 4,096 output tokens on reasoning and reported `incomplete`, while Codex exited zero.
Neither the twenty-minute nor forty-request condition limit was exhausted; preserve this observed termination behavior instead of treating it as a full-budget task failure.

A separately recorded configuration with native thinking disabled passes the complete coordinator-and-two-worker tool preflight in 61 seconds and fourteen aggregate requests; all returned preflight responses report zero reasoning tokens.
On a fresh reference copy, one agent then implements the simpler label task in 6 minutes 24 seconds and 38 of forty requests, with no human implementation hints or repairs.
All sixteen existing and six independently authored label checks pass, and both supplied test files remain unchanged.
The maintained specification was updated before implementation, and the candidate includes a new ADR.

Browser review confirms ordinary form creation, escaped label display and a mobile layout without horizontal overflow.
It also finds an uncovered discrepancy: the form limits labels to 160 characters while the API accepts 161 and the maintained specification states no length validation.
Retain the candidate and that finding unchanged; passing automated checks does not establish full contract conformance.
The trace also retains failed form-patch attempts and test pipelines that report shell success despite failed checks; final independent validation invokes the test runner directly.

The calibration showed that the label rule needed clarification and the single-agent attempt used nearly its entire request allowance.
The instructor revised the acceptance checks and set a shared request budget for the subsequent pair.
The calibration sits outside the matched comparison.

### Label rule and next comparison

The first exercise uses optional trimmed text with no label-specific character limit, within the existing whole-request size bound.
Omitted or blank labels become the empty string; the ordinary form and JSON API must preserve the same value, including text longer than 160 characters.
This removes the unintended browser constraint and keeps new length validation outside the first exercise.
The private `label-comparison-v2/` brief and eight label checks define the next version; the recorded calibration and its six checks remain unchanged.

The instructor authorized one matched pair on fresh reference copies using the verified department model with thinking disabled: one agent versus a coordinator with exactly two workers.
Each condition received twenty minutes and eighty aggregate inference requests, including every worker and retry, with the same task, checks, tools, context and output limits.
Configuration, source digests, condition order and intervention policy were frozen before either attempt; calibration remains outside the pair.

### Completed matched pair

The recorded random order was single agent, then fleet.
Both started at reference revision `5d670ae60a7c8a0c4c17a47e74b996c8742ea2d5`, used fresh sessions and preserved both supplied test files unchanged.
Neither condition reached its time or request limit, and neither received human implementation hints or repairs.

| Observation                          | Single agent | Coordinator plus two workers |
| ------------------------------------ | ------------ | ---------------------------- |
| Agent attempt through integration    | 8m38s        | 9m36s                        |
| Aggregate inference requests         | 33           | 64                           |
| Independent checks                   | 24 passed    | 24 passed                    |
| Observed output tokens               | 11,585       | At least 18,019              |
| Post-run long-label browser behavior | Preserved    | Preserved                    |
| Page width at a 390px viewport       | 1,229px      | 390px                        |

Both updated the maintained specification before implementation and added an ADR and focused tests.
Both frozen source archives also pass all 29 tests after clean unpack: the 24 supplied checks and five checks generated during that condition.
Independent browser review confirms form/API preservation of 161-character labels, escaped display, omission handling and ordinary restart.
It finds horizontal overflow in the single-agent candidate; the fleet candidate adds wrapping and fits the mobile viewport.
These independent checks and browser inspections occur after each frozen attempt and are recorded separately from the agent clock; human preparation and review effort were not measured.

The fleet spawned exactly two fresh workers with inherited model/provider settings and `fork_context:false`.
Its coordinator closed the implementation worker while it still reported running, after the files passed checks.
Forwarded request 61 has no completed response or usage record; its request and dispatch are retained, but the proxy did not retain a partial response on cancellation.
Fleet token totals are therefore lower bounds; all 64 forwarded requests count toward its allowance.
The trace also retains shell-quoting failures in the single-agent attempt and a decorative shell separator that failed in the coordinator's review command.

Candidate source archives, configuration, independent validation, resource observations, screenshots and the curated student evidence packet stay under the private `label-comparison-v2/matched-2026-10-23/` directory.
The packet includes the task, check descriptions, compact execution evidence, outcomes and accounting limits; it excludes reference source, credentials and raw prompts/tool output.
For spring 2027, rehearse the fleet handoff before the Compare briefing in Lecture 7 on **1 March**.
Prepare the student handout by **19 February**.
Work through the supplied traces with the published instructions and check that students can use a compact run log to explain a fleet failure. [Spring teaching calendar](spring-2027-course-plan.md#teaching-calendar)

The observations show a trade-off in this task: the fleet used more time and requests and produced a better mobile result, with an incomplete worker handoff and usage gap.
One sequential pair does not establish a general orchestration advantage; shared service load, uncontrolled caching and the prescribed decomposition limit the comparison.
Shell tools also used temporary helper files outside the allocated application directory; recorded commands write their own helpers before executing them, but filesystem isolation was not complete.
Use the evidence packet in the student discussion before choosing additional task difficulty; the required course outcomes and grading remain unchanged.

### Lessons for student review

The bounded label task is a feasible starting exercise for this department-model configuration: both conditions complete it within the declared limits without human implementation repairs.
The fleet takes 58 seconds longer and nearly twice as many inference requests, while producing the better mobile layout.
Assess correctness, usability, coordination and resource use separately when interpreting that trade-off.

Maintaining specifications and ADRs proved practical in both conditions, but their claims still need checking against the evidence.
The fleet ADR credits the supplied acceptance file with an explicit check against collapsing internal whitespace; that case is actually in a worker-generated test.
Distinguish supplied checks from generated checks and confirm that each cited check rejects the failure claimed for it.

The candidates also make different choices where the task leaves behavior open.
The single-agent implementation rejects a non-string JSON label with HTTP 400, while the fleet treats it as absent and stores an empty string.
Type validation was explicitly outside the exercise, so this variation is a specification discussion rather than an acceptance failure.

For the first student discussion, use the retained pair to:

1. Identify one missing acceptance condition, using the mobile overflow as a concrete example.
2. Assess one consequential design decision and verify its claimed evidence, including whether the task actually specifies the behavior.
3. Explain the incomplete worker handoff and how to retain cancelled requests and missing usage visibly.

After that review, choose one additional difficulty, such as input validation or one specified retry case, before combining concurrency and recovery.
This is a rehearsal within the existing work, with no new grading criterion or required submission.
