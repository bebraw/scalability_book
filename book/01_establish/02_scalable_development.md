# Where do coding agents help?

When a coding agent takes on part of your work, what do you still need to understand and decide for yourself?

We’ll follow a change from the first request through review and correction.
Along the way, we’ll see how to set limits on what an agent can do, give it useful feedback and judge whether the team can keep up with the work it produces.

## What is an agent?

An agent observes its environment, chooses an action and uses the result to decide what to do next :citep[poole2023artificial].
A **[coding agent](/concepts/#agent)** uses a large language model (LLM) to choose actions such as reading a file, editing code or running a check.
Its **[agent harness](/concepts/#agent-harness)** gives the model context, runs permitted tools, keeps the session state and returns each result.

:ref[table:coding-agent-anatomy]{text="The table below"} shows the parts a developer can tune.

| Agent concept | Coding agent                                      | What to tune                                             |
| ------------- | ------------------------------------------------- | -------------------------------------------------------- |
| Goal          | Requested outcome and acceptance criteria         | Task examples, priorities, budgets, and stopping rules   |
| Environment   | Repository, terminal, browser, and services       | Workspace setup, sandbox, and available services         |
| Perception    | Instructions, file reads, tool output, and images | Retrieval, provenance, and feedback quality              |
| Controller    | LLM chooses actions; harness runs the loop        | Model configuration, context assembly, and orchestration |
| Memory        | Session state and durable project knowledge       | Selection, freshness, retention, and source authority    |
| Actions       | Harness checks permissions before a file read     | Permissions, validation, rollback, and rate limits       |

::caption[Parts of a coding agent and the development choices that shape them.]
::label[table:coding-agent-anatomy]

Suppose you ask an agent to let readers download a calendar of events as a CSV file.
You specify which events a reader may export and which fields belong in each row.
The model might ask to read the serializer, edit it, and run the project's check.
The harness carries out the permitted actions and reports the results.
The check compares the exported fields with the values the project expects under the agreed format.

If the check fails, the agent can use the result to revise its code.
You still decide whether to accept the change.
[The worked export example](#constraint-feedback-through-an-actual-export) shows how a patch can pass a check while silently changing the data.

## What changes when agents implement code?

Specifications, executable tests, and iterative feedback predate coding agents.
The change is that a probabilistic tool-using system can perform more of the implementation loop.
:ref[table:development-approaches-history]{text="The table below"} compares three composable patterns, not stages in a maturity ladder.

| Pattern                  | How implementation proceeds                                                        | Where control lives                                                     |
| ------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Human implementation     | People translate requirements into code through planned stages or short iterations | Design decisions, executable examples, and review                       |
| Deterministic generation | A generator builds field types from the calendar schema                            | Model definitions, transformation rules, and supported escape paths     |
| Agent execution          | An agent decides where to add CSV quoting and which tests to run                   | Maintained instructions, scoped tools, checks, and acceptance decisions |

::caption[Three development patterns that can coexist in one project.]
::label[table:development-approaches-history]

For the calendar, you could use an executable example to define acceptance, generate an API client from a schema and delegate implementation to an agent.
A teammate still has to check the change and decide whether to accept it.

Consider a support report about a duplicate record.
One route is for a support specialist to reproduce the problem, a developer to write a fix, and a teammate to review it.
At epilot, support staff could ask a coding agent for a patch in Slack and try the change through a preview link.
At SDLCAI 2026, Viljami Kuosmanen described a case where a reviewer turned down a proposed fix for duplicate detection and an engineer traced the underlying cause.
He identified the workload of a few senior reviewers as a bottleneck at epilot :citep[kuosmanen2026epilot].

How could you tell whether a change like this helped your team deliver a fix sooner?
Compare the time from the report to a patch ready for review with the time from that patch to a verified fix.
The first interval can shrink while a patch waits longer for someone who understands the affected code.

## Let a failed check guide the next attempt

::label[loop-engineering]

Back in the calendar export, the failing line is `Build, measure, learn,Main hall`.
Give the agent that line and the agreed format.
If the format leaves room for interpretation, ask the person who owns it which fields belong in the download.
Set a retry limit.
If the check still fails at that limit, stop and give the reviewer the failing example and the attempted repairs.

### Constrain, generate, validate, revise

The CSV check closes a [feedback loop](/concepts/#feedback-loop) when its result guides the next edit.
Once the exported file has the expected fields, keep the example in the repository so the next contributor can check the same behavior.
Feedback can amplify a problem too.
In the [Scaling chapter](/chapters/scaling/#name-the-saturation-boundary), timeouts trigger retries that add load and cause further timeouts.

To measure the loop's [throughput](/concepts/#throughput), count each **accepted change** in the period when the team has both accepted and integrated it.
Agree on units first.
If quoting, filtering and empty exports are three separately accepted requirements, count three whether they arrive in one patch or three.
The person accepting the change takes responsibility for it and should be able to explain how it fits the architecture and show which checks confirmed the intended behavior.

### Constraint feedback through an actual export

The calendar lists an event titled `Build, measure, learn` at `Main hall`.
Here is a proposed export:

```csv
title,location
Build, measure, learn,Main hall
```

Before you run a check or ask the agent, predict how many fields a CSV parser will read.
Which two values should it return?

Splitting at each comma gives four values: `"Build"`, `" measure"`, `" learn"` and `"Main hall"`.
The reader needs the entire title, `Build, measure, learn`, followed by `Main hall`.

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

**Constrain.** Agree on [acceptance criteria](/concepts/#acceptance-criteria).
Which events may this reader export, and which two fields belong in each row?
Write down an example before the agent sees the task.
Keep recurring constraints in project instructions such as `AGENTS.md`.

**Generate.** Give the agent the example and the command for checking its patch.
Record the model and tools that actually ran.
If a teammate asks for an event ID and the agreed header is `title,location`, the agent has reached an **escalation rule**.
The person who owns the format must decide whether to add the column.
If they agree, update the expected header before changing the exporter.

**Validate.** Parse the file that the user downloads.
Compare its rows with the fields and events you agreed the reader could export.

**Revise.** Suppose the agent removes the commas from the title.
The row now has two fields.
Would you accept it?

The title has changed.
Quoting it instead preserves both the field boundary and the original text:

```csv
title,location
"Build, measure, learn",Main hall
```

Check that the parsed values match the original title and location, then run the broader checks for quotation marks, line breaks, filtering and empty results.
Leave the expected values and the command for the next contributor who changes the export format.

### What would the check miss?

Ask two questions about the test itself.
Where did the expected result come from?
Which wrong implementation would it reject?
Suppose the CSV export must include every event that matches a filter.
If the test has just one matching event, an implementation that stops after the first match could still pass.
::label[engineer-the-verification-loop]

Clicking the question inside a logout dialog or the empty padding around it should leave the dialog open.
Clicking the backdrop should dismiss it.
One published check clicks text inside the dialog.
Another looks for `getBoundingClientRect` and `.close()` in the script to see whether it includes a fallback.
Those strings can occur in code that never runs.
In a browser without native backdrop dismissal, first disable the fallback and confirm that a backdrop click leaves the dialog open.
Enable it, set a breakpoint in the handler and try all three clicks. [Dialog checks](https://github.com/GoogleChrome/modern-web-guidance-src/blob/888035b5f606f5366e6c9226e6782ce49af83a6f/guides/ui-behaviors/light-dismiss-a-dialog/grader.ts)
::label[checking-a-logout-dialog]

Try the same reasoning on a check in a project you know.
Introduce a reversible fault, see whether the test catches it, then check whether the test accepts a different implementation with the same correct behavior.
The `concern-directed-mutation` lab in the [course workspace](/downloads/labs/course-workspace.zip) provides both variants.

:::details[Optional exercise — Check a CSV export with quoted fields]

Download the [course workspace](/downloads/labs/course-workspace.zip) and open `csv-export/README.md`.
Its working page supplies filtering and download handling; `TASK.md` scopes the missing serialization function and the supplied checks retain their own expected values.
Give the task to your agent and inspect a filtered download.
If a check fails, what evidence would help the agent correct the next attempt?
If you’re working on paper, choose a title that would expose a different mistake and write down what the parser should return.
:::
::label[check-a-csv-export-with-quoted-fields]

## Assign authority and ownership

At each stage of the loop, make **[action authorization](/concepts/#authority)** explicit: decide who may act, which evidence permits the next step, and who owns the result.
For each decision, an agent may **propose** an option, **prepare** an action for approval, or **execute** within explicit limits.
Ambiguous intent, weak evidence, [irreversible commitments](/concepts/#decision-reversibility), and material external effects should narrow that [authority](/concepts/#authority).

Suppose a team asks an agent to show completed work first in an [activity feed](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed).
The feed shows the latest 20 events, all task starts, and Friday's completion sits just outside that page.
An agent could sort those 20 and leave the page unchanged, or search the whole history for completions and put Friday's event at the top.
Ask the requester: “With only that one completion in the history, should Friday come first?
If so, should the newest 19 starts follow it or should the list end there?”
Now move the completion to position 20. Which rule would leave it last?

For the CSV export, the reviewer already knows which decisions the agent can make and can spell them out in the brief.

> You may edit the CSV serializer and run its checks on synthetic events.
> If the fix needs another field or changes who can export, stop and ask the export owner for approval.
> I’ll inspect the downloaded file before deciding whether to accept the patch.

What would stop the agent from changing who can export?
Suppose it edits the access rules and marks its proposal “Accepted” in the decision record.
What evidence would convince you that the export owner approved that revision?

The brief says what the agent **may** do.
Its tools and permissions determine what it **can** do.
You could give it a workspace where only the serializer is writable.
Alternatively, let it prepare a wider patch but configure the repository to block changes to the access rules until the export owner approves the revision.
The first limit prevents the edit; the second prevents an unapproved merge.

The same distinction applies to time.
“Report back in 15 minutes” asks for an update.
If you need work to stop then, check whether the harness can pause the session and what happens to commands already running.

:ref[table:trust-questions]{text="The table below"} combines guidance and examples from the linked sources into a checklist for reviewing a change.

| Concept        | Question                                     | Record to preserve                                                                                                                                                                                                                                                    | What this alone doesn’t establish               |
| -------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Provenance     | How was this revision produced?              | Revision, inputs, people and tools involved ([W3C PROV](https://www.w3.org/TR/prov-dm/))                                                                                                                                                                              | Whether the result is correct                   |
| Endorsement    | Who approved what?                           | Reviewer, approved changes and reservations ([GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-pull-request-reviews-before-merging)) | Whether the approval covers later edits         |
| Accountability | Who must act if the change causes a problem? | Owner and responsibilities ([NIST SSDF PO.2.1](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf#page=15))                                                                                                                                    | Who made the change                             |
| Evidence       | What did the team check on this revision?    | Test scope, conditions and results ([NIST SSDF PW.8.2](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf#page=24))                                                                                                                            | How the change behaves outside those conditions |

::caption[Four questions to ask when reviewing a change.]
::label[table:trust-questions]

Suppose the export owner approved a patch and the agent then added a field.
Which approval and test results still apply to the file your users will download?
The [Agent Fleets chapter](/chapters/agent-fleets/#map-authority-and-acceptance) extends this question across delegated tasks.

### Sustainable throughput requires ownership

A disposable experiment may need little maintenance.
Once others use the work, someone has to understand it, operate it and correct it when it fails.
That obligation also applies to an issue or patch submitted to another project's maintainer.

> **Sustainability angle**
>
> Count the cost of repeated generation, validation, and human correction alongside accepted changes.
> Smaller tasks and maintained project guidance are useful when they reduce rework without weakening the checks.

:::details[Optional exercise — Move a prototype into shared use]

What would turn a working demo into a tool someone can operate and own?
Read the [invented CSV scenario](/explore/prototype-to-shared-use/) and first separate what the demo establishes from what remains untested.
You can also give your agent the [prototype starting point](/explore/prototype-to-shared-use/agent.md) to discuss one decision at a time.
If you want to keep your reasoning, note the proposed trial, its owner and the remaining unknowns in your own notes.
The paper exercise needs no live data or deployment.
:::
::label[optional-exercise-move-a-prototype-into-shared-use]

## Agent harnesses and workspaces

A workspace is where you start a session, inspect a change and answer the agent's questions.
The harness runs the model's tools.
A separate checkout keeps edits apart, while the runtime's permissions determine which files and services the agent can access.

I've found [OpenChamber](https://openchamber.dev/) useful for building projects with coding agents.
You can keep a project plan across sessions, give an agent its own checkout to try an idea, and preview the running application before deciding which changes to keep.

:ref[table:coding-agent-workspaces]{text="The table below"} gives examples of how a workspace can fit the way you build and review a project.

| Workspace                                                                | Example workflow                                                                                           |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [OpenChamber](https://openchamber.dev/)                                  | Return to a saved project plan when starting the next feature in a fresh session.                          |
| [T3 Code](https://t3.codes/)                                             | Use Claude Code for one task and Codex for another while keeping the same interface for reviewing edits.   |
| [Conductor](https://www.conductor.build/)                                | On a Mac, give independent tasks separate checkouts, then review each agent's changes before merging them. |
| [Visual Studio Code](https://code.visualstudio.com/docs/agents/overview) | Work with an agent beside the code, then use the editor's tests and debugger to check its changes.         |
| [Paradev](https://paradev.com/)                                          | Select an element in the running web app and send it to the agent with a note about what should change.    |
| [Zed](https://zed.dev/docs/ai/external-agents)                           | Start a conversation in the editor's Agent Panel and choose which external agent handles it.               |

::caption[Examples of coding-agent workspaces and the workflows they support.]
::label[table:coding-agent-workspaces]

If you choose Pi in Zed, Zed displays the conversation while Pi determines which model and tools the agent can use.
Before closing Zed during a test, trace who launched the test process.
Does quitting also stop Pi and its children, or does a separate service keep the session alive and save the exit status?
You can also run Pi directly in a terminal.
:ref[table:terminal-coding-harnesses]{text="The following examples"} show how the choice of harness shapes the work even without a graphical workspace.

| Terminal harness                                     | Example workflow                                                                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [Pi](https://pi.dev/)                                | Give the agent a project-specific tool through a TypeScript extension, then reload it in the current session. |
| [Codex CLI](https://developers.openai.com/codex/cli) | Ask for a change in your checkout and set which commands the agent needs approval to run.                     |
| [Aider](https://aider.chat/)                         | Pair on a change, inspect the Git commit Aider makes for it, and undo it if the result misses the mark.       |

::caption[Examples of coding-agent harnesses you can run from a terminal.]
::label[table:terminal-coding-harnesses]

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
Where did they need to ask you for something the repository could have told them?
[vibe-template](https://github.com/bebraw/vibe-template) provides one example of keeping starter code, instructions, architecture rules, and validation together.
The [Friction chapter](/chapters/friction/) develops fresh-checkout validation and the choice between focused and broader checks.

### Agents can copy patterns from your codebase

::label[agents-learn-patterns-from-your-codebase]

A fresh session can repeat a shortcut simply by reading a neighboring handler.
The model’s weights can stay unchanged.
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

When you see a green check, ask what finished and which job or revision the result belongs to.
Consider the scheduler in Temper's Crucible application.
When its check returns success, the runtime sends `CheckComplete` and the scheduler moves from `Checking` back to `Idle`.
The code can log a failed request to trigger one job, continue with the others and still return success.
To tell whether a particular job ran, check the job's execution record.
In the tracker, what record would let you check that changing an item's state also recorded its activity event? [Scheduler transitions](https://github.com/nerdsane/temper/blob/d7927e6f4586b4968502836442af58aef86454c9/reference-apps/crucible/specs/crucible_scheduler.ioa.toml) · [Code that triggers the jobs](https://github.com/nerdsane/temper/blob/d7927e6f4586b4968502836442af58aef86454c9/reference-apps/crucible/wasm/crucible_scheduler_check/src/lib.rs)
::label[temper-scheduler]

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
For the logout check, share the browser test, a minimal dialog fixture and a README with the browser dependencies, run command, source and update instructions.
The receiving project chooses its supported browsers, maps the test to its own controls and decides whether backdrop clicks should dismiss this dialog.

Before adopting a guide, run a check against the behavior your users need, as in the [logout dialog example](#checking-a-logout-dialog).
Review the bundled instructions and code as you would another development dependency.
They can influence tools running with the agent's permissions. [OWASP on reviewing third-party agent skills](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html#10-third-party-agent-skills)

:::details[Optional exercise — Decide whether to adopt a project skill]

[Download the skill-adoption lab](/downloads/labs/skill-adoption.zip) and start with `README.md`, or [read its source](https://github.com/bebraw/scalability_book/tree/main/labs/skill-adoption).
Review the candidate and host profile as text, without loading or executing the candidate as a skill.
If you want to revisit your decision, note the restrictions and remaining uncertainty in your own notes.
:::
::label[decide-whether-to-adopt-a-project-skill]

## When generation outruns comprehension

An agent can increase the arrival rate of candidate changes while comprehension, [review](/concepts/#review-budget), and integration remain constrained.
The resulting backlog appears as large diffs, delayed review, shallow acceptance, rework, or [technical debt](/concepts/#technical-debt).

Could a developer finish more pull requests per week yet spend longer on each task?
Consider what happens when each task produces several smaller pull requests.

Pooling three field experiments with 4,867 developers, :citet[cui2026effects] estimated that developers who used GitHub Copilot for code completion finished about 26% more pull requests per week (standard error: 10.3 percentage points).
That estimate varied across the experiments.
A count of pull requests doesn’t tell us how long a particular change took.
In a preprint reporting a separate randomized experiment, :citet[becker2025productivity] found that 16 experienced developers took 19% longer on average to complete tasks in familiar repositories when they could use early-2025 AI tools.
Neither result tells us how quickly a team can review changes from a fleet of agents.
In a follow-up, METR found that task selection and timing work across concurrent agents made a later estimate unreliable :citep[becker2026productivityupdate].

What would you measure in your team?
Time one patch from the initial request until someone accepts it.
Record when it was ready for review, how long it waited and what the reviewer had to understand or correct.

### Test an explanation against behavior

Part of programming is building the understanding that lets you change a system later :citep[naur1985theory].
Ask the agent to walk through one input or sketch the data flow.
Its explanation can repeat the same mistaken assumption as its patch.

For a consequential claim, predict an observable result, inspect the complete relevant code, and check that prediction against behavior.
Separate what the implementation guarantees from conditions the explanation assumes, such as a worker staying alive or a request reaching the same instance.

:::details[Optional exercise — Challenge an explanation]

In the [event recorder example](/explore/challenge-an-explanation/), an agent claims that a retry cannot create a duplicate.
Predict the stored event count before and after a restart.
How would you rewrite the agent’s claim to match what the recorder can guarantee?
:::
::label[challenge-an-explanation]

### Field note — When passing tests left code ownership unclear

::label[field-note-kirjolab]

In [Kirjolab](/case-studies/kirjolab/), agents helped me reach a scope and level of integration I would not have attempted alone.
Functional checks made later refactoring safer, but they had not prevented unclear ownership and difficult navigation.
The case study records the development history and the structural feedback I carried into subsequent work.

### Choose what to participate in

Suppose an agent fixes the calendar export and explains why the commas in `Build, measure, learn` split the title into three fields.
You follow the explanation and verify the download.
What did you learn to do yourself?

A week later, someone imports a calendar into another application and sees an extra event.
One of the exported titles spans two lines.
Before reopening the conversation, what small example would you try?
How would you tell whether the exporter wrote the file incorrectly or the importer treated every line break as the start of a new event?

If you want to practise diagnosing faults, you could ask the agent to run the importer on your example: “Show me the file and what the importer displayed.
Let me investigate before you suggest a cause.”
If tracking down the fault is the part you enjoy, you might keep it for yourself even when you already know how to do it.
You could still ask the agent to turn your example into a regression test.

:ref[table:assistance-outcomes]{text="The table below"} separates three outcomes of the same session.

| Outcome              | Question                                                    | Evidence                                            |
| -------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Accepted output      | Does the result meet the intended need?                     | Independent behavioral checks and acceptance review |
| Retained competence  | Can the person explain and change it later?                 | Delayed unaided explanation or repair               |
| Valued participation | Which parts of the work does the person want to experience? | Stated purpose, preferences, and reflection         |

::caption[Different outcomes of assistance require different evidence.]
::label[table:assistance-outcomes]

In a preprint on a randomized study of 52 programmers learning the Trio library, :citet[shen2026skill] report that the group with AI access scored lower on an immediate test of understanding.
That test didn’t measure what the programmers could still do a week later.

Think of a change you made with an agent and a similar one you made without it.
When you next had to change the code, what could you work out on your own in each case?
Where did the agent help you notice something you would have missed?
Which part would you keep for yourself next time, and why?

## Project artifact

For the first course implementation (A), the [guided project launcher](/notebook/setup/#start-a-course-coding-project) sets up and checks Codex in your chosen directory.
Follow the [model and agent rules for your phase](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md) and record your configuration.
The [project harness requirements](/project/procedures/#set-up-a-reproducible-build) describe what another team should find in your repository.

In [shared engineering sessions](/project/procedures/#shared-engineering-sessions), predict behavior and rotate responsibilities.
For your [first agent-assisted change](/project/establish/#establish-the-evidence-baseline), which check convinced you to accept the change or ask for a correction?
Record the check and your decision in the AI-use log.
Link the log from A’s evidence index for the [team hand-in](/project/deadlines/#what-goes-in-each-hand-in).

### Clarify a handover request

A shift lead asks, “How much work is left?” Two items are waiting to start and one is in progress.
Ask which items should count before you give the agent the task.
If the active item finishes now, unfinished work falls from three items to two.
The number of starts recorded so far stays the same.
Which figure belongs under “Work left” and which under “Starts this shift”?

Have a teammate or the instructor read the finished summary and explain what they would do next.
If their reading surprises you, revisit the label, the calculation or the assumption in your brief.

## Summary

You decide what the change should do and whether to accept it.
Use the agent harness to limit permissions and the project harness to preserve decisions and repeatable checks.

Judge the agent’s contribution by following the work through review and correction.
If patches arrive faster than the team can check them, generating more will lengthen the queue.
