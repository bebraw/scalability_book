# How can coding agents support scalable development?

A coding agent can write a patch in less time than it takes a teammate to decide whether to merge it.
How quickly the team can deliver changes depends on who can check the work, explain how it fits the application, and maintain it once it is accepted.

## What is an agent?

In classical AI, an agent observes an environment, chooses an action, and uses its effects to decide what to do next.
The model applies both to physical robots and to programs acting in information environments :citep[poole2023artificial].

Here, a **[coding agent](/concepts/#agent)** uses a large language model (LLM) to work toward a requested outcome in a development environment.
The model chooses a tool action, observes the result, and decides what to do next.
Some practitioners also include workflows in which the next action is predefined.
The **[agent harness](/concepts/#agent-harness)** supplies context and tools, invokes the model, keeps the session state, and returns the results of each action to the model.
Software-engineering agent research describes related perception, memory, and action modules around the LLM :citep[wang2025agentsse].

:ref[table:coding-agent-anatomy]{text="The table below"} shows the parts a developer can tune.

| Agent concept | Coding agent                                      | What to tune                                             |
| ------------- | ------------------------------------------------- | -------------------------------------------------------- |
| Goal          | Requested outcome and acceptance criteria         | Task examples, priorities, budgets, and stopping rules   |
| Environment   | Repository, terminal, browser, and services       | Workspace setup, sandbox, and available services         |
| Perception    | Instructions, file reads, tool output, and images | Retrieval, provenance, and feedback quality              |
| Controller    | LLM and its observe–decide–act loop               | Model configuration, context assembly, and orchestration |
| Memory        | Session state and durable project knowledge       | Selection, freshness, retention, and source authority    |
| Actions       | Edits, commands, API calls, and messages          | Permissions, validation, rollback, and rate limits       |

::caption[Parts of a coding agent and the development choices that shape them.]
::label[table:coding-agent-anatomy]

Suppose you ask an agent to add CSV export to the event tracker.
You specify which events a reader may export and which fields belong in each row.
The model might ask to read the serializer, edit it, and run the project's check.
The harness carries out the permitted actions and reports the results.
The check compares the exported fields with the values the project expects under the agreed format.

If the check reports an extra field, preserve that failed result and revise the candidate against the agreed format.
You still inspect the actual download and decide whether to accept the change.
[The worked export example](#constraint-feedback-through-an-actual-export) follows such a failure.
Incomplete observations or failed tools may call for better context or checks as well as a different model.

## What changes when agents implement code?

Specifications, executable tests, and iterative feedback predate coding agents.
The change is that a probabilistic tool-using system can perform more of the implementation loop.
:ref[table:development-approaches-history]{text="The table below"} compares three composable patterns, not stages in a maturity ladder.

| Pattern                  | How implementation proceeds                                                        | Where control lives                                                     |
| ------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Human implementation     | People translate requirements into code through planned stages or short iterations | Design decisions, executable examples, and review                       |
| Deterministic generation | Generators transform declared models into implementation artifacts                 | Model definitions, transformation rules, and supported escape paths     |
| Agent execution          | A model interprets context and chooses tool actions through a harness              | Maintained instructions, scoped tools, checks, and acceptance decisions |

::caption[Three development patterns that can coexist in one project.]
::label[table:development-approaches-history]

[Iterative development](https://agilemanifesto.org/), [model-driven generation](https://www.omg.org/mda/), and [executable behavior examples](https://dannorth.net/introducing-bdd/) can all contribute to an agent-assisted workflow.
The event tracker could use BDD scenarios to define acceptance, generate an API client from a schema, and delegate implementation to an agent.
Across these patterns, a requested outcome still has to become a checked change someone can maintain.

Consider a support report about a duplicate record.
One route is for a support specialist to reproduce the problem, a developer to write a fix, and a teammate to review it.
At epilot, support staff could ask a coding agent for a patch in Slack and try the change through a preview link.
At SDLCAI 2026, Viljami Kuosmanen described a case where a reviewer turned down a proposed fix for duplicate detection and an engineer traced the underlying cause.
He identified the workload of a few senior reviewers as a bottleneck at epilot :citep[kuosmanen2026epilot].

How could you tell whether a change like this helped your team deliver a fix sooner?
Compare the time from the report to a patch ready for review with the time from that patch to a verified fix.
The first interval can shrink while a patch waits longer for someone who understands the affected code.

## Loop engineering

When the CSV check reports an extra field, should the agent repair the serializer, ask the owner to clarify the format, or stop because it has spent its retry budget?
Designing the rules for how an agent starts, continues, and stops work on a goal is **[loop engineering](/concepts/#loop-engineering)**.
The check closes a [feedback loop](/concepts/#feedback-loop) when its result guides the next action.
The agent harness runs the model and its tools.
The [project harness](/concepts/#harness) supplies the agreed format and the checks the agent can run against it.

Osmani's practitioner account and IBM's industry explainer frame the practice around systems that direct agent work with less repeated human prompting :citep[osmani2026loop,belcic2026loop].
An exploratory research preprint uses a narrower definition requiring scheduled or event-triggered recurring runs :citep[lulla2026loop].
Here, the term also covers bounded goal-driven iteration within a session, with people participating in feedback and acceptance.
Schedules and fleets are optional choices; neither establishes that a loop is useful.

For each loop, name its trigger, goal, allowed actions, state owner, evidence, resource budget, and conditions for success, unsuccessful termination, or human escalation.
Retained progress should distinguish attempted work from verified outcomes so another iteration does not silently repeat a failed approach or treat an unchecked patch as complete.
The [research discussion in Appendix A](/appendices/evaluating-agentic-workflows/#research-behind-loop-engineering) separates adoption evidence from experiments on refinement and repair.

### Constrain, generate, validate, revise

The CSV example illustrates a corrective [feedback loop](/concepts/#feedback-loop).
You set the export rules, the agent generates a candidate, and you use the check and the downloaded file to decide what needs revising.
The lesson from a failed attempt can also change the guidance the next contributor finds in the repository.
Feedback can amplify a problem too.
In the [Scaling chapter](/chapters/scaling/#name-the-saturation-boundary), timeouts trigger retries that add load and cause further timeouts.

To measure the loop's [throughput](/concepts/#throughput), count each **accepted change** in the period when the team has both accepted and integrated it.
The person accepting the change takes responsibility for it and should be able to explain how it fits the architecture and show which checks confirmed the intended behavior.

{{ import "site/includes/coding-loop-figure.html" }}

:ref[table:agent-development-loop]{text="The table below"} identifies the evidence needed to advance each stage.

| Stage     | Governing question                          | Main action                                                                  | Exit evidence                                           |
| --------- | ------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------- |
| Constrain | What outcome is wanted, and what may vary?  | State the goal, context, boundaries, budget, and stopping or escalation rule | A bounded task and explicit acceptance criteria         |
| Generate  | Which candidate might satisfy those limits? | Let a chosen model and agent harness act with relevant context and tools     | A candidate artifact plus its trace, cost, and attempts |
| Validate  | Does the candidate satisfy the real need?   | Apply independent checks and inspect the artifact a user will consume        | Acceptance evidence and known unverified properties     |
| Revise    | What should change before the next attempt? | Correct the result and codify learning in durable project material           | An improved artifact and better starting constraints    |

::caption[The constrain–generate–validate–revise loop and the evidence that advances each stage.]
::label[table:agent-development-loop]

**Constrain.** State the outcome, relevant context, allowed variation, budget, forbidden effects, [acceptance criteria](/concepts/#acceptance-criteria), and escalation rule.
Preserve recurring constraints in project instructions such as `AGENTS.md`.
Treat initial requirements as hypotheses that interaction with a prototype may refine :citep[brooks1987silver].
Programming also builds the understanding needed to explain and change the system :citep[naur1985theory].

**Generate.** Choose the model and harness using evidence from representative work.
Runtime configuration, context, tools, hardware, routing, and fallback can change the outcome, cost, and data exposure.
[Appendix A](/appendices/evaluating-agentic-workflows/#qualify-the-served-configuration) explains how to identify the configuration that actually served a task.
Focused retrieval can reduce irrelevant context, but lossy views can hide decisive facts; keep important raw output retrievable and test the reduction policy.

Feedback starts while the agent is writing the exporter.
A quick check parses a row with the unquoted title `Build, measure, learn` and finds four fields where the contract calls for two.
The agent can fix the quoting and rerun the check immediately.
At validation you still [inspect the actual download](#constraint-feedback-through-an-actual-export).

An **escalation rule** tells the agent when the next step needs a human decision.
Suppose a teammate wants to distinguish otherwise identical events, but the agreed CSV header is `title,location`.
Before adding a column, pause and ask the person who owns the export: “Should the file keep its two columns, or may I add the event ID?” Keep the two-column format unless the owner approves the change.
If they approve it, update the specification and expected header before editing the exporter.

**Validate.** Check the candidate against the intended behavior and inspect the artifact the user will consume.
The [Webernetes case](/case-studies/webernetes/) compares behavior with an independent implementation; [Slideotter](/case-studies/slideotter/) checks geometry and rendered output.
Agent-generated checks need scrutiny too.
In one workshop report, screenshot tests did not exercise the application, supposed passkey authentication accepted a username, and stored data disappeared after restart :citep[talwar2026llms].
Those failures suggest concrete checks: launch the real application, challenge authentication, and verify persistence across restart.

Two recent preprints distinguish tests that miss a defect from tests that preserve it.
In a coverage-guided regression-testing study, some generated tests passed an implementation with a seeded fault and failed the reference implementation: the assertion encoded the faulty behavior :citep[charoosaei2026regression].
The study selected artificial faults that survived existing tests and rewarded generated tests for passing the faulty implementation; its results do not estimate how often production bugs are preserved by all test-generation methods.
TestSuiteBench instead generated tests from detailed specifications and found valid tests that missed targeted defects, including a multiple-file requirement tested with only one file :citep[egashira2026testsuitebench].
A reviewer can ask two questions of either test.
Where did the expected result come from?
Which wrong implementation would the test reject?

To investigate the second question, introduce a named fault you can reverse and see whether the test catches it.
If the test catches the fault, you still have to judge how plausible that fault is and which other cases the requirement covers.
A test should also tolerate correct changes.
:citet[bromley2026tests] illustrates generated tests that copy implementation logic or accept either outcome; a complementary check is whether the same tests accept a behavior-preserving refactor.
The concern-directed mutation lab lets you apply both checks to authorization, retry, or archived-state behavior: pass the baseline, fail the selected fault, and pass a variant that stores the events differently.
Open `concern-directed-mutation/README.md` in the [course workspace](/downloads/labs/course-workspace.zip), or [study its source](https://github.com/bebraw/scalability_book/tree/main/labs/concern-directed-mutation).

**Revise.** Correct the candidate and preserve the lesson in requirements, tests, architectural decisions, or project instructions.
The next attempt should begin with better information about the failure.

### Engineer the verification loop

In a practitioner essay, :citet[osmani2026verification] emphasizes giving agents executable feedback during implementation.
Verification is one part of loop engineering: decide what evidence justifies accepting the result.
Agents can also construct machine-checked proofs, so verification effort need not remain fixed as implementation accelerates :citep[lucas2026formal].
Separate whether the evidence is valid from whether it covers the intended behavior of the artifact that will run.
The [proof-scope example in Appendix A](/appendices/evaluating-agentic-workflows/#check-what-a-proof-establishes) shows why both questions matter.

For CSV export, observing a download establishes less than inspecting its rows against the permitted events and fields.
An agent that writes both the exporter and its checks can repeat the same mistaken access rule in both.
Ground expected results in the agreed contract and ask which plausible wrong outcome each check would reject.
Keep failures reproducible, use focused checks during repair, and run broader checks before integration.

Passing checks still leaves ownership, dependency boundaries, and future change costs to review.
Judge a loop improvement by accepted behavior and the correction effort it requires, including failed attempts.
[Appendix A](/appendices/evaluating-agentic-workflows/#design-the-verification-loop) develops check selection, failure preservation, and the limits of the evidence.

### Field note — A predicate that matched the wrong row

Jepsen's ParticleDB evaluation supplies a concrete example of checking behavior independently :citep[kingsbury2026particledb].
The following adapts its small SQL reproduction:

```sql
CREATE TABLE records (id int PRIMARY KEY, value int);
INSERT INTO records VALUES (4, 5), (5, 6);
SELECT * FROM records WHERE 4 = 5;
```

The predicate is false, so the expected result is no rows.
ParticleDB versions 1.1.4 through 1.1.17 instead treated this equality as a primary-key lookup and returned the row `(5, 6)`; the report records the defect as fixed by 1.1.18.4.
Jepsen generated SQL, compared ParticleDB with PostgreSQL, and reduced disagreements to small examples, while distinguishing genuine defects from permissible semantic differences.
This was a single-node evaluation, so the example establishes a version-specific query defect rather than a finding about replication.
An assertion copied from the faulty query result would preserve the error; the independently justified empty result exposes it.

### Constraint feedback through an actual export

Consider this authored candidate for exporting an event whose title is `Build, measure, learn` and location is `Main hall`:

```csv
title,location
Build, measure, learn,Main hall
```

Read the data row as a CSV parser would.
Each comma in this unquoted row starts another field, so the parser finds four where you expected two.
Quoting the title as `"Build, measure, learn"` keeps its commas inside the first field.
Write down the two expected fields before asking the model to repair the serializer, then parse the downloaded file and compare the values.
Quotation marks, line breaks, filtering, and empty results each need their own checks.

:::details[Optional exercise — Check a CSV export with quoted fields]

Download the [course workspace](/downloads/labs/course-workspace.zip) and open `csv-export/README.md`.
Its working page supplies filtering and download handling; `TASK.md` scopes the missing serialization function and the supplied checks retain their own expected values.
Give the task to your own permitted model, preserve the first failed check, inspect a real filtered download, and revise the specification or agent context before another attempt.
Keep consequential decisions in your existing ADR approach.
This replaces an existing practice activity within the agreed study time; it adds no grading criterion or separate submission.
If setup or model access is unavailable, inspect the example above and specify the independent checks; record that implementation has not been exercised.
:::
::label[check-a-csv-export-with-quoted-fields]

## Assign authority and ownership

At each stage of the loop, make **[action authorization](/concepts/#authority)** explicit: decide who may act, which evidence permits the next step, and who owns the result.
For each decision, an agent may **propose** an option, **prepare** an action for approval, or **execute** within explicit limits.
Ambiguous intent, weak evidence, [irreversible commitments](/concepts/#decision-reversibility), and material external effects should narrow that [authority](/concepts/#authority).

For the CSV export, an agent might propose fields, implement the agreed format, and run checks; the accepting person still decides whether the exported data and access rules meet the requirement.
The [Agent Fleets chapter](/chapters/agent-fleets/#map-authority-and-acceptance) extends this allocation across delegated tasks.

:ref[table:trust-questions]{text="The table below"} separates the records needed to explain and stand behind that change.

| Concept        | Question it answers                                                                                         | Record to preserve                                                | Does not prove                         |
| -------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------- |
| Provenance     | Which exact revision or artifact is this, and which inputs, people, and tools produced or transformed it?   | Artifact identity, revision, material inputs, actors, and tools   | That the artifact is correct           |
| Endorsement    | Who stands behind which claim or decision on the final revision, including any reservations?                | Named endorser, endorsed claim, scope, revision, and reservations | That every property was checked        |
| Accountability | Who owns the consequences and must correct, maintain, or retire the result if it becomes wrong or outdated? | Accountable owner and correction or retirement obligation         | That the owner produced the artifact   |
| Evidence       | Which properties were checked on that revision, under what conditions, and what remains unverified?         | Check, environment, result, revision, limits, and omissions       | Universal quality outside those checks |

::caption[Questions that separate an artifact's origin, endorsement, accountability, and evidence.]
::label[table:trust-questions]

Bind acceptance decisions, checks, and known limits to the revision they concern.
Perceived effort can influence quality judgments :citep[kruger2004effort], but time spent does not establish correctness.

### Sustainable throughput requires ownership

The ownership standard should follow the work's consequences and expected lifetime.
A disposable experiment may need little maintenance; shared code makes others inherit the cost of understanding, operating, and correcting it—what Cory Doctorow calls [accretive work](https://pluralistic.net/2026/07/02/canonization/#operate-iterate-improve).
Publishing an issue or patch also creates work for an external maintainer, so someone must own the claim and respond when it is wrong.

> **Sustainability angle**
>
> Count the cost of repeated generation, validation, and human correction alongside accepted changes.
> Smaller tasks and maintained project guidance are useful when they reduce rework without weakening the checks.

:::details[Optional exercise — Move a prototype into shared use]

What would turn a working demo into a tool someone can operate and own?
Read the [invented CSV scenario](/explore/prototype-to-shared-use/) and first separate what the demo establishes from what remains untested.
You can also give your agent the [prototype starting point](/explore/prototype-to-shared-use/agent.md) to discuss one decision at a time.
Keep a proposed trial, its owner and remaining unknowns in your existing learning notes.
The paper exercise needs no live data or deployment.
:::
::label[optional-exercise-move-a-prototype-into-shared-use]

## Agent harnesses and workspaces

The agent harness controls a model's context and tool loop.
A development workspace can sit around one or more harnesses, helping a person start sessions, inspect changes, answer questions, and move between machines.
Some products also supply the execution runtime or coordinate delegated work.

For the course project, you do not need to install or compare any workspace in :ref[table:agent-workspace-examples]{text="the table below"}.
If this is your first coding agent, start with the companion's [guided project launcher](/notebook/setup/#start-a-course-coding-project).
Choose your phase and project directory; the launcher sets up and checks Codex for you.
If you already use OpenCode or another harness, you can keep it: follow the [model and agent rules for your phase](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md), verify that its tools work, and record the configuration you used.

Read the examples to see where each tool fits: which part keeps the session running, which executes the model's requests, and which lets you review the changes?
The descriptions come from product documentation checked on November 3, 2026; they do not measure productivity or reliability.

| Example                                                          | Responsibility illustrated                                                                                                                                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Herdr](https://herdr.dev/)                                      | Runs persistent terminals with local or SSH-connected access through [herdr-core](https://herdr.dev/core/) and its native app; the original [Herdr TUI](https://herdr.dev/tui/) uses a separate server. |
| [T3 Code](https://t3.codes/)                                     | Presents several coding-agent harnesses through one interface, with per-thread branches, inline diff review, and commit/push/pull-request actions using existing accounts.                              |
| [OpenChamber](https://docs.openchamber.dev/)                     | Provides a visual workspace around OpenCode, including parallel model runs and diff walkthroughs; it starts or connects to an [OpenCode server](https://docs.openchamber.dev/opencode-server/).         |
| [Sesh](https://sesh.codes/)                                      | Brings persistent sessions on paired machines into one interface and surfaces questions and approvals across desktop and mobile clients.                                                                |
| [OpenHands Agent Canvas](https://github.com/OpenHands/OpenHands) | Separates the user interface from Agent Server/SDK execution backends and an Automation Server for scheduled or event-driven work.                                                                      |

::caption[Examples of interfaces, runtimes, and orchestration around coding agents; documented capabilities as of November 3, 2026.]
::label[table:agent-workspace-examples]

Persistence needs a precise failure boundary.
Closing a client can leave work running on an awake host; host sleep, process failure, and machine restart are different events.
For example, Herdr's native-app documentation says that closing the window leaves terminals running in herdr-core, but stopping that runtime or rebooting stops the programs; restored panes do not automatically resume the agents.
The app and TUI have separate sessions, so their recovery claims cannot be used interchangeably.

Likewise, a branch names a development history, while a worktree gives work a separate checkout.
Neither alone restricts a process's filesystem, credential, or network access.
Check the selected execution backend and permissions, and trace whether cancellation and approval decisions reach the actual worker.
An interface that gathers several agents in one place still needs a coordination rule for shared files, dependencies, and acceptance; the [Agent Fleets chapter](/chapters/agent-fleets/#choose-a-coordination-structure) develops those decisions.

If you decide to try another workspace, choose one concrete difficulty to investigate: losing sessions, switching between agents, finding blocked work, or understanding changes.
Try one representative task and record the installed versions, where work and session state live, recovery after a client disconnect, and the effort required to inspect and accept the result.
Count interruptions, failed attempts, and review effort alongside accepted outcomes.
Whichever workspace you use, each project implementation still needs its own [setup instructions and repeatable checks](/project/procedures/#set-up-a-reproducible-build).

## The project harness

When a new contributor takes over the export task, where can they find the agreed format and the command that checks it?
The **[project harness](/concepts/#harness)** is our term for the versioned instructions, specifications, architecture notes, setup, examples, and checks that answer questions like these for people and agents alike.

| Term               | Scope                                   | What it includes                                                                                              | Governing question                                                |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Agent harness      | One model-and-tool execution loop       | Context assembly, tools, state, permissions, model invocation, and action feedback                            | How can the model observe, decide, and act?                       |
| Project harness    | One repository or maintained codebase   | Instructions, specifications, architecture notes, environments, commands, tests, rules, and examples          | How can a contributor change this project without hidden context? |
| Development system | The process that changes an application | People, agents, agent harnesses, project harnesses, review, integration, ownership, and organizational policy | How does candidate work become accepted and maintainable change?  |

::caption[Three related control layers in agentic development.]
::label[table:agentic-development-control-layers]

Try the harness from a fresh checkout.
Can a teammate find the exporter, run its checks, and make a small change using the instructions in the repository?
See the [project harness requirements](/project/procedures/#set-up-a-reproducible-build) for what another team should find in your repository.
[vibe-template](https://github.com/bebraw/vibe-template) provides one example of keeping starter code, instructions, architecture rules, and validation together.
The [Friction chapter](/chapters/friction/) develops fresh-checkout validation and the choice between focused and broader checks.

An analysis of 3,864 public bug reports across Claude Code, Codex CLI, and Gemini CLI attributed 37.3% of root causes to API, integration, or configuration errors :citep[zhang2026pitfalls].
That sample cannot describe every agent failure, but it gives a reason to inspect tool contracts, commands, and configuration when improving the workflow.

### Agents learn patterns from your codebase

Accepted code also becomes context for later work.
:citet[robinson2026maintain] describes allowing duplicated authorization checks on the assumption that an agent could maintain them later; the agent instead copied those shortcuts into subsequent changes.
Review whether a change leaves a pattern worth repeating, as well as whether its present behavior passes.

### Bound probabilistic generation with deterministic controls

Two agent runs may interpret a task differently while obeying the same state transitions, permissions, and acceptance rules.
David Khourshid's [Beyond the Prompt talk](https://www.youtube.com/watch?v=uMvTAF280so) proposes letting an LLM choose among the events a deterministic state machine currently permits.
The demonstration applies that pattern to delivering a code change.

{{ import "site/includes/statechart-boundary-demo.html" }}

{{ import "exercise:development-gates" }}

Tests and human review can proceed independently, and either can send a patch back for changes.
The chart decides whether to accept a supplied event.
The test runner and reviewer supply the evidence.
Deterministic controls can encode a wrong or incomplete rule.
The [Architecture chapter](/chapters/architecture/) develops the related controls around data representation and durable state changes.

The [Temper case study](/case-studies/temper/) extends this pattern to agent-authored state machines and compares their verification boundary with Datadog's system testing and bounded live optimization.

:::details[Optional exercise — Can the revised patch ship?]

Patch A passes its checks, but the reviewer requests changes.
The agent revises the patch, sends `PATCH_READY` for patch B, and the reviewer starts a fresh review and approves B.
Predict what happens if the agent proposes `RELEASE` now.
Trace both the checks and the review on paper, or choose **Load patch B checkpoint** in the [boundary lab](#demo-deterministic-boundary-lab) and propose `RELEASE`.

Suppose a delayed `TESTS_PASS` for A arrives at that point.
Predict whether B will keep waiting or become ready, then deliver A’s result and open **Event history** to see which patch supplied it.
What would you want the real release workflow to check before accepting that event?

**Check your reasoning:** B's review is approved, but B entered verification with checks running, so the first release proposal leaves the state unchanged.
The diagram accepts `TESTS_PASS` without a patch identity and moves to ready.
A real workflow should match the test result to B's revision and wait for B's own passing result before allowing release.
:::
::label[can-the-revised-patch-ship]

### Reuse practices without cloning the whole project harness

Copying a complete starter repository into an existing project is usually too coarse.
Package a reusable capability with its fit criteria, files, dependencies, integration instructions, checks, provenance, and update path so a project can adopt the practice without inheriting every source-template decision.

The [Modern Web Guidance](/case-studies/modern-web-guidance/) case follows a guide for building a logout dialog and asks which browser checks would justify relying on its advice.
Imported capabilities also create a trust boundary because instructions or bundled code may influence tools operating with the agent's authority.
[Appendix D's imported-capability review](/appendices/agent-system-security/#imported-capabilities-are-development-dependencies) develops these security implications.

:::details[Optional exercise — Decide whether to adopt a project skill]

[Download the skill-adoption lab](/downloads/labs/skill-adoption.zip) and start with `README.md`, or [read its source](https://github.com/bebraw/scalability_book/tree/main/labs/skill-adoption).
Review the candidate and host profile as text, without loading or executing the candidate as a skill.
Keep a short adoption decision, its restrictions and remaining uncertainty in your existing learning notes.
:::
::label[decide-whether-to-adopt-a-project-skill]

## When generation outruns comprehension

An agent can increase the arrival rate of candidate changes while comprehension, [review](/concepts/#review-budget), and integration remain constrained.
The resulting backlog appears as large diffs, delayed review, shallow acceptance, rework, or [technical debt](/concepts/#technical-debt).
:ref[table:candidate-production-and-comprehension]{text="The table below"} collects evidence about different parts of that mismatch.

| Evidence                                                                                                                                                                     | What it supports                                                                     | Important limit                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Three field experiments covering 4,867 developers found about 26% more completed tasks with an AI coding assistant :citep[cui2026effects]                                    | Candidate production can increase in some settings                                   | Individual experiments were noisy, and the result does not apply equally to every person or project   |
| A randomized study of 16 experienced developers completing 246 tasks found 19% longer completion time when early-2025 AI tools were allowed :citep[becker2025productivity]   | Assistance can increase task time in a familiar repository                           | Mature open-source projects and early-2025 tools do not establish a current effect for other settings |
| A study of 78 developers across seven projects classified about 58% of observed time as program comprehension :citep[xia2018comprehension]                                   | Understanding already consumed substantial development capacity before generative AI | Two companies using Java and C# do not establish a universal reading-to-writing ratio                 |
| A professional code-review study found that understanding supports knowledge transfer and alternative solutions as well as defect detection :citep[bacchelli2013review]      | Review is broader than checking whether generated code passes                        | The study predates current coding agents                                                              |
| A live LLM-review study at Mozilla and Ubisoft found that generated comments sometimes informed revisions, but reviewers accepted only a minority :citep[olewicki2026review] | AI-assisted review can contribute evidence while still consuming human judgment      | One deployment does not establish the effectiveness of every review agent                             |

::caption[Evidence behind the distinction between candidate production and accepted change.]
::label[table:candidate-production-and-comprehension]

Completed-task counts and time per task measure different outcomes in different populations.
Do not average these productivity estimates into one general AI effect.
METR's February 2026 follow-up reported that selection effects and concurrent-agent timing problems prevented a reliable estimate of the later tools' productivity effect :citep[becker2026productivityupdate].
Keep the study date, task, developer experience, tools, and measurement boundary attached to each result.

Types, tests, small modules, and architectural notes can reduce the work needed to understand a change.
Their value is the uncertainty they resolve.
Evolving software still needs deliberate work to maintain or simplify its structure :citep[lehman1980programs].

### Test an explanation against behavior

An agent can help you approach unfamiliar code through concrete examples, data-flow diagrams, and questions.
The [explain-diff prompts](https://gist.github.com/geoffreylitt/a29df1b5f9865506e8952488eac3d524) combine surrounding-code context, intuition, a grouped walkthrough, and a comprehension quiz.
These are proposed aids to inspection; a model that writes both the explanation and its quiz can repeat the same mistaken assumption in both.

For a consequential claim, predict an observable result, inspect the complete relevant code, and check that prediction against behavior.
Separate what the implementation guarantees from conditions the explanation assumes, such as a worker staying alive or a request reaching the same instance.
The [optional explanation challenge](/explore/challenge-an-explanation/) uses a small event recorder to practice finding and correcting an overstatement.
Start by predicting the stored event count before and after a recorder restart.
Keep the checked event counts and your corrected guarantee in existing learning notes.

### Field note — When passing tests left code ownership unclear

::label[field-note-kirjolab]

In [Kirjolab](/case-studies/kirjolab/), agents helped me reach a scope and level of integration I would not have attempted alone.
Functional checks made later refactoring safer, but they had not prevented unclear ownership and difficult navigation.
The case study records the development history and the structural feedback I carried into subsequent work.

### Choose what to participate in

A workflow can produce acceptable software and leave its owner able to explain it, while removing an activity they wanted to experience.
Choose assistance according to the result you need, the skills you need to retain, and the activities you want to take part in.

:ref[table:assistance-outcomes]{text="The table below"} separates three outcomes when choosing an assistance mode.

| Outcome              | Question                                                    | Evidence                                            |
| -------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Accepted output      | Does the result meet the intended need?                     | Independent behavioral checks and acceptance review |
| Retained competence  | Can the person explain and change it later?                 | Delayed unaided explanation or repair               |
| Valued participation | Which parts of the work does the person want to experience? | Stated purpose, preferences, and reflection         |

::caption[Different outcomes of assistance require different evidence.]
::label[table:assistance-outcomes]

Randomized studies of programmers learning an unfamiliar library and students practicing mathematics found that AI access could reduce subsequent unaided performance :citep[shen2026skill,bastani2025learning].
A randomized undergraduate topic-learning experiment instead found an immediate benefit from AI access, with a smaller, less certain advantage one week later :citep[contractor2026learning].
The tasks and assistance designs differ; [Appendix A](/appendices/evaluating-agentic-workflows/#evaluate-assistance-and-retained-competence) explains what these task-specific findings support and leave open.

Learning, investigating with colleagues, and enjoying implementation can be purposes of the work.
Choose what to delegate in light of those purposes as well as the result's quality and cost.
Manual work, agent critique, supervised implementation, and delegation can each fit a different task.
Finishing the agreed work can be a reason to stop, even when the agent has capacity for another task.

These choices also affect the team's future capacity to review and maintain software.
A workflow that relies on experienced reviewers needs opportunities for people to acquire that judgment.
Protected practice and mentoring can make room for predicting behavior, investigating failures, and explaining acceptance decisions.
The [shared engineering sessions](/project/procedures/#shared-engineering-sessions) illustrate one approach through individual predictions and rotating responsibilities.
Check later independent explanation or repair before claiming a learning benefit, and ask separately whether people retain meaningful choice and manageable workloads.

[Appendix A's optional Navigator exercise](/appendices/evaluating-agentic-workflows/#optional-exercise-write-with-an-agent-as-navigator) compares agent guidance with delegated implementation, then checks later unaided explanation and repair.

## Project artifact

For [implementation A](/project/establish/), build the [required project harness](/project/procedures/#set-up-a-reproducible-build) alongside the application.
Use the common evidence bundle to show:

- how another group can find the core event workflow, run it, and validate a change;
- one consequential stack or storage decision and its owner;
- one representative AI-assisted task, its configuration and checks, human correction, acceptance decision, and known limits.

These are checkpoints within the [existing submission bundle](/project/procedures/#submit-one-evidence-bundle-per-phase), not additional standalone deliverables.

### Clarify a handover request

Try this when designing your workspace summary in Establish.
A shift lead asks, “At handover, how much work is left?”
The workspace has two items waiting to start and one in progress.
Before consulting the agent, ask a teammate playing the shift lead what decision the number will help them make.
Which items should count for that decision?

If your summary counts events by type, ask which handover question those totals could answer.
Include an item that has both started and finished so the count of starts differs from the number of items still in progress.
Put the agreed example and expected answer in your project specification, then use them to brief the agent.

Once the summary runs, give a teammate the handover question and let them answer from the screen without coaching.
Ask what they would do next.
If their reading differs from what the shift lead intended, decide whether the label, the calculation or your assumption needs to change.
If you work solo, record your question and provisional assumption before briefing the agent, then ask the instructor to try the summary during your scheduled phase discussion.

## Summary

The development loop turns a requested outcome into a checked, maintainable change.
Its project harness carries constraints and learning into later work, while people retain responsibility for acceptance and correction.
When generation exceeds review and integration capacity, improve those parts of the loop before increasing output.
