# Where do coding agents help?

You ask a coding agent to let readers download a calendar of events.
Ten minutes later, it tells you the work is complete.
You try the new button, a file appears and all the tests pass.

What would you want to see before telling readers they can rely on the download?

We’ll follow that file from the first request to the application that opens it.
Along the way, we’ll decide what to delegate, how to check the result and what happens when changes arrive faster than people can review them.

## What do you want help with?

Two people ask for a calendar download.
One wants a list of titles and locations to print for the door staff.
The other wants the events to appear at the right times in a calendar application.
Would you build the same download for both?
::label[clarify-a-handover-request]

If you’re still working out what readers need, you could ask an agent to make two small examples using the same events.
Give each reader a sample and watch what they try to do with it.
You might throw away both [prototypes](/chapters/what-is-scalability/#field-note-what-i-keep-from-a-prototype) and keep a much better specification.

Now suppose the door staff have shown you the spreadsheet they use.
They want a comma-separated values (CSV) file with two columns, `title` and `location`, for the events they selected.
You can give the agent a sample and ask it to implement that format.
This time you need a working download.

Observing 20 programmers using GitHub Copilot, :citet[barke2023grounded] distinguished **exploration**, when programmers were unsure how to proceed, from **acceleration**, when they knew what to do next.
They studied an earlier coding assistant.
The distinction gives us a useful question to ask of an agent today: what would count as progress on this particular request?

If you’re learning how CSV works, you might ask the agent to run a parser and let you predict the result before it explains anything.
If you’re investigating a reader’s complaint, you might ask it to find the smallest file that reproduces the problem.
In both cases, jumping straight to a patch could cost you the chance to understand what happened.

### Field note — I no longer write code

I used to spend most of my time writing code and specifying how it should behave.
I wrote most of those specifications as tests.

These days, I wouldn’t put writing code in my job description.
My agents write it.
I still read code occasionally to check the quality of what they produce.

I think of my role now as a mix of management and infrastructure work.
On the management side, I have to make sure the agents are working on the right things.
On the infrastructure side, I have to give them an environment in which they can do that work well.

I usually make many of the technical choices up front and carry them from project to project in [Vibe Template](https://github.com/bebraw/vibe-template).
That leaves me free to focus on questions of quality.
Does the result do what I had in mind?
How does it feel to use?

For example, I asked an agent to speed up the build of this book.
I couldn’t walk you through every step it took.
What I notice when I’m working on the book is how much sooner I can see the result of an edit.
I’d estimate the build is now a couple of times faster.

How much I ask for up front depends on what’s at stake.
If I want to try an idea quickly, I sometimes start with a loose prompt.
I’m more likely to get something a bit off that way, but seeing it helps me decide what to refine.
For work I consider important, I ask for at least **end-to-end tests** that exercise the application as someone would use it.
I want to know if a later change breaks something that already worked.

## What is an agent?

An agent observes its environment, chooses an action and uses the result to decide what to do next :citep[poole2023artificial].
A **[coding agent](/concepts/#agent)** uses a large language model (LLM) to choose actions such as reading a file, editing code or running a check.
Its **[agent harness](/concepts/#agent-harness)** gives the model context, runs permitted tools, keeps the session state and returns each result.

Here’s one possible exchange behind the message “complete”:

1. The model receives your request and the project instructions.
   It asks to read the code that handles downloads.
2. The harness checks the request against its permissions and returns the file.
   The model sees that the application already selects the right events.
3. The model proposes an edit to the serializer, the function that turns those events into text.
   The harness applies the edit and reports which file changed.
4. The model asks to run the export test.
   The harness returns a passing result.
   The model reports success.

How could you tell whether the passing test opened the file in the spreadsheet the door staff use?

The tools shape what the model can find out.
For example, a test runner might return only an exit status or show the expected and actual contents of a failing row.
In their work on SWE-agent, :citet[yang2024sweagent] found that the design of the interface for navigating and editing files and running checks affected how well an agent solved software tasks.
When comparing two runs, record which tools and feedback the model had available.

:ref[table:coding-agent-anatomy] combines Poole and Mackworth’s definition of an agent with the SWE-agent example.
The tuning suggestions are this book’s own.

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

### What changes when agents implement code?

In the exchange above, the agent chose where to edit and which check to run.
:ref[table:development-approaches-history] uses the calendar to show how you can divide those decisions within one feature.
For the generation example, [OpenAPI Generator](https://openapi-generator.tech/docs/usage/) takes an API specification and a chosen generator as inputs.
For agent execution, SWE-agent illustrates how a model can choose edits and run commands through a tool interface :citep[yang2024sweagent].

| Pattern                  | How implementation proceeds                                                        | Where control lives                                                     |
| ------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Human implementation     | People translate requirements into code through planned stages or short iterations | Design decisions, executable examples, and review                       |
| Deterministic generation | A generator builds field types from the calendar schema                            | Model definitions, transformation rules, and supported escape paths     |
| Agent execution          | An agent decides where to add CSV quoting and which tests to run                   | Maintained instructions, scoped tools, checks, and acceptance decisions |

::caption[Three development patterns that can coexist in one project.]
::label[table:development-approaches-history]

For the calendar, you could use an executable example to define acceptance, generate an API client from a schema and delegate implementation to an agent.
A teammate still has to check the change and decide whether to accept it.

At epilot, support staff could ask a coding agent for a patch in Slack and try it through a preview link.
At SDLCAI 2026, Viljami Kuosmanen described how a reviewer turned down a proposed fix for duplicate detection and an engineer traced the underlying cause.
He identified the workload of a few senior reviewers as a bottleneck at epilot :citep[kuosmanen2026epilot].
If the time from a support report to a preview falls, what would you measure to find out whether the customer gets a verified fix sooner?

## Let a failed check guide the next attempt

::label[loop-engineering]

You inspect the passing test.
It downloads a file containing a single event called `Opening` at `Main hall` and checks that the row reads `Opening,Main hall`.
The door staff try a different event and get four columns.
Which title would you try to reproduce their problem?

### Constrain, generate, validate, revise

Ask the agent to reproduce the failure with a synthetic event before editing the serializer.
Give it the agreed format and ask it to show the failing row alongside the expected fields.
The check closes a [feedback loop](/concepts/#feedback-loop) when its result guides the next edit.
Set a retry limit.
If the check still fails at that limit, bring the example and attempted repairs to a reviewer.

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

Follow the broken row through the loop below.
What should the agent learn from the failed check before it tries another edit?

{{ import "site/includes/coding-loop-figure.html" }}

**Constrain.** Agree on [acceptance criteria](/concepts/#acceptance-criteria).
Which events may this reader export, and which two fields belong in each row?
Write down an example before the agent sees the task.
Keep recurring constraints in project instructions such as `AGENTS.md`.

**Generate.** Give the agent the example and the command for checking its patch.
Record the model and tools that actually ran.
If a teammate asks for an event ID and the agreed header is `title,location`, the agent has reached an **escalation rule**.
The person who owns the format must decide whether to add the column.
If they agree, update the expected header before changing the exporter.

**Validate.** Suppose the agent adds a check for exactly two fields and removes the commas from the title.
The row now has two fields.
Would you accept it?

**Revise.** The title has changed.
Quoting it instead preserves both the field boundary and the original text:

```csv
title,location
"Build, measure, learn",Main hall
```

Check that the parsed values match the original title and location, then run the broader checks for quotation marks, line breaks, filtering and empty results.
Leave the expected values and the command for the next contributor who changes the export format.

## How do we know the export works?

The loop calls the whole evaluation step _validate_.
Before accepting the result, ask two questions.

**Verification:** Does the file match the specification?
Select two permitted events and leave a third unselected.
Parse the downloaded file with an independent CSV reader.
Check the header and compare the rows with the original selections.
If you select two different events with identical titles and locations, how many times should that row appear?

**Validation:** Can the door staff use the result?
Have someone open the download in their spreadsheet and use the printed list to direct a visitor.
Suppose two sessions have the same title in different rooms at different times.
The file could preserve every character and still leave the visitor waiting while someone looks up the time.
Who should decide whether to add a column?

An **acceptance** decision brings these answers together.
You might accept the serializer for the agreed two-column format and hold back the rollout until the staff can distinguish the sessions.
Record which decision you made so that someone seeing a passing check knows what remains open.

### What would the check miss?

How do we know which result to expect for a given input?
In software testing this is the **test oracle problem** :citep[barr2015oracle].
If an agent writes the exporter and builds the expected row with the same serializer, a mistake in that function can appear on both sides of the comparison.
The original event title gives us an independent expectation.

Once you know where the expected result came from, ask which wrong implementation the test would reject.
Suppose the CSV export must include every event that matches a filter.
If the test has just one matching event, an implementation that stops after the first match could still pass.
::label[engineer-the-verification-loop]

Consider a logout dialog with this rule: clicking the question or the empty space inside the dialog leaves it open.
Clicking the shaded area outside it, the backdrop, dismisses it.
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
The page already filters events and downloads the file.
`TASK.md` describes the missing function that turns the selected events into CSV.
Choose an event with a comma or quotation mark in its title.
Before asking your agent to implement the function, record the values you expect a CSV reader to return and how you’ll check them in `SPEC.md`.

Parse a filtered download and compare both values character by character with the original event.
Two fields can still hide a missing comma or quote.
If you find a mismatch, give the agent the original values, the exported row and the values the reader returned.

On paper, try the title `API "office hours"` at `Online`.
Write the CSV row, then use the quoting rules in `SPEC.md` to read it back.
Check that both quotation marks survive.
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

Use :ref[table:trust-questions] to check what the team knows about a revision before accepting it.
Each row links to the source behind the suggested record.
The last column asks what a reviewer still has to establish.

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

### Working with an agent as a team

How can three people learn from a change when only one controls the keyboard?

In physics education, Heller and Hollabaugh studied how to structure groups for cooperative problem solving :citep[heller1992structuring].
In the [University of Minnesota approach](https://groups.physics.umn.edu/physed/Research/CGPS/FAQcps.html), three students take turns as manager, skeptic and recorder/checker.
The skeptic questions the plan. The recorder/checker makes sure everyone can explain the solution.
Rotating roles gives each student practice with reasoning they’ll need when working alone.

We adapt that idea to working with a coding agent. Consider the request to show completed work first:

- **Operator:** What should we ask the agent to do? “Before you edit the feed, show us where the code selects the latest 20 events.”
- **Challenger:** What might we be overlooking? “If every completion in our test data is already on the first page, could the wrong implementation pass?”
- **Validator:** What evidence would convince us? “I’ll put Friday’s completion just outside the first page and check the result against the rule we agreed with the requester.”

Here the validator runs an independent technical check and explains whether to accept the change.
Before the operator consults the agent, each person predicts what the check will show.
Where do your predictions differ?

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

### Agent harnesses and workspaces

A workspace is where you start a session, inspect a change and answer the agent's questions.
The harness runs the model's tools.
A separate checkout keeps edits apart, while the runtime's permissions determine which files and services the agent can access.

When you return to a project, can you recover the plan, try an idea in a separate checkout and preview the result before deciding what to keep?
I’ve found [OpenChamber](https://openchamber.dev/) useful for that workflow.

Trace a test run in your own setup.
Identify the process that launched it and predict what will keep running if you close the window.
When you return, see whether you can recover the exit status and the revision that was tested.

:::details[Practical guide — Compare workspaces and terminal harnesses]

Choose a workflow in :ref[table:coding-agent-workspaces] and follow it across the tools involved.
Both tables use the product pages and documentation linked in each row.
Try the workflow with the version and permissions you actually have.
Record which tool performed each step so you can check the same capability if you switch tools.

| Workspace                                                                | Example workflow                                                                                         |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| [OpenChamber](https://openchamber.dev/)                                  | Return to a saved project plan when starting the next feature in a fresh session.                        |
| [T3 Code](https://t3.codes/)                                             | Use Claude Code for one task and Codex for another while keeping the same interface for reviewing edits. |
| [Conductor](https://www.conductor.build/)                                | Start an isolated cloud workspace and share its link with a teammate to review the work together.        |
| [Visual Studio Code](https://code.visualstudio.com/docs/agents/overview) | Work with an agent beside the code, then use the editor's tests and debugger to check its changes.       |
| [Paradev](https://paradev.com/browser)                                   | Select an element in the running web app and send it to the agent with a note about what should change.  |
| [Zed](https://zed.dev/docs/ai/external-agents)                           | Start a conversation in the editor's Agent Panel and choose which external agent handles it.             |

::caption[Examples of coding-agent workspaces and the workflows they support.]
::label[table:coding-agent-workspaces]

If you choose Pi in Zed, Zed displays the conversation while Pi determines which model and tools the agent can use.
Before closing Zed during a test, trace who launched the test process.
Does quitting also stop Pi and its children, or does a separate service keep the session alive and save the exit status?
You can also run Pi directly in a terminal.
:ref[table:terminal-coding-harnesses] shows how the choice of harness shapes the work even without a graphical workspace.

| Terminal harness                                                           | Example workflow                                                                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [Pi](https://pi.dev/)                                                      | Give the agent a project-specific tool through a TypeScript extension.                                  |
| [Codex CLI](https://developers.openai.com/codex/agent-approvals-security/) | Ask for a change in your checkout and configure when the agent needs approval to run commands.          |
| [Aider](https://aider.chat/docs/git.html)                                  | Pair on a change, inspect the Git commit Aider makes for it, and undo it if the result misses the mark. |

::caption[Examples of coding-agent harnesses you can run from a terminal.]
::label[table:terminal-coding-harnesses]
:::

## The project harness

When a new contributor takes over the export task, where can they find the agreed format and the command that checks it?
The **[project harness](/concepts/#harness)** is our term for the versioned instructions, specifications, architecture notes, setup, examples, and checks that answer questions like these for people and agents alike.

The three layers in :ref[table:agentic-development-control-layers] are this book’s way of relating a tool interface such as SWE-agent’s :citep[yang2024sweagent], repository practices illustrated by [Vibe Template](https://github.com/bebraw/vibe-template) and the human review process in the epilot example :citep[kuosmanen2026epilot].

| Term               | Scope                                   | What it includes                                                                                              | Governing question                                                |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Agent harness      | One model-and-tool execution loop       | Context assembly, tools, state, permissions, model invocation, and action feedback                            | How can the model observe, decide, and act?                       |
| Project harness    | One repository or maintained codebase   | Instructions, specifications, architecture notes, environments, commands, tests, rules, and examples          | How can a contributor change this project without hidden context? |
| Development system | The process that changes an application | People, agents, agent harnesses, project harnesses, review, integration, ownership, and organizational policy | How does candidate work become accepted and maintainable change?  |

::caption[Three related control layers in agentic development.]
::label[table:agentic-development-control-layers]

Give a teammate a fresh checkout and ask them to find the exporter, run its checks and make a small change using the repository’s instructions.
Where did they need your help?
The [Friction chapter](/chapters/friction/) develops fresh-checkout validation and the choice between focused and broader checks.

Imagine the next calendar change starts in a fresh session.
The agent can read “preserve titles exactly” in the specification, find `Build, measure, learn` in a test and run the check against its own edit.
It can do all three without access to the conversation that uncovered the bug.
That’s a lesson the project can now reuse.

How many places should record the agreed export format?
If three instruction files each list the export columns, adding a time column gives the team three places to update and a chance to leave conflicting instructions behind.
Choose one place for the decision and point to it from the others.

An agent can also pick up a shortcut in a fresh session simply by reading a neighboring handler.
The model’s weights can stay unchanged.
::label[agents-can-copy-patterns-from-your-codebase]

:citet[robinson2026maintain] describes allowing duplicated authorization checks on the assumption that an agent could maintain them later; the agent instead copied those shortcuts into subsequent changes.
When reviewing a change, ask whether it leaves a pattern worth repeating.
::label[agents-learn-patterns-from-your-codebase]

### Field note — What I put into Vibe Template

I built [Vibe Template](https://github.com/bebraw/vibe-template) specifically for working with coding agents.
As I got better at working with them, I wanted to carry what I’d learned into each new project.
The result is pretty opinionated.

I can write down a rule and explain why it matters, but I can’t count on an agent following it.
For important rules, I try to build the constraint into the architecture or catch violations with an automated check.
For example, if several parts of an application need to decide who can export an event, I’d give them one place to ask.
I’d also test that a reader who can see only one workspace gets no events from another.

Those checks take time.
If every small edit means waiting for the entire browser test suite, I’ve made it expensive to try an idea.
Working out which checks to run after an edit and which can wait until integration is a design problem in itself.

I’ve also made the template flexible enough to shrink to fit a project during setup.
If I need something later, I can bring it in separately.
For example, I can add [mutation testing](https://github.com/bebraw/vibe-template/tree/main/.capabilities/mutation-testing) to an existing project to see whether its tests catch changes in behavior.

### Bound probabilistic generation with deterministic controls

Two agent runs may interpret a task differently while obeying the same state transitions, permissions, and acceptance rules.
David Khourshid's [Beyond the Prompt talk](https://www.youtube.com/watch?v=uMvTAF280so) proposes letting an LLM choose among the events a deterministic state machine currently permits.
For a code change, the model can propose a release while a separate rule decides whether the patch may ship.
Try **Propose RELEASE** while the patch is still in planning.
Watch which events become available as you move through testing and review.

{{ import "site/includes/statechart-boundary-demo.html" }}

{{ import "exercise:development-gates" }}

Tests and human review can proceed independently, and either can send a patch back for changes.
The test runner and reviewer supply the evidence as events.
The chart decides whether to accept each event.
Even when the chart applies its rules consistently, a rule can be wrong or incomplete.

The [Architecture chapter](/chapters/architecture/) develops the related controls around data representation and durable state changes.

When you see a green check, ask what finished and which job or revision the result belongs to.
Consider the scheduler in Temper's Crucible application.
When its check returns success, the runtime sends `CheckComplete` and the scheduler moves from `Checking` back to `Idle`.
The code can log a failed request to trigger one job, continue with the others and still return success.
To tell whether a particular job ran, check the job's execution record.
[Scheduler transitions](https://github.com/nerdsane/temper/blob/d7927e6f4586b4968502836442af58aef86454c9/reference-apps/crucible/specs/crucible_scheduler.ioa.toml) · [Code that triggers the jobs](https://github.com/nerdsane/temper/blob/d7927e6f4586b4968502836442af58aef86454c9/reference-apps/crucible/wasm/crucible_scheduler_check/src/lib.rs)

Suppose a task tracker promises to record every change of status in the task’s history.
After a successful update, where would you look for evidence that the history changed too?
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

Return to the agent that reported “complete” after ten minutes.
Suppose your team gets six changes like that ready for review every hour.
One reviewer can finish four an hour.
Starting with an empty queue, how many changes will still need review after three hours?

At those steady rates, 18 changes arrive and 12 finish review, leaving six.

Start again with an empty queue, double the arrival rate and keep the same [review capacity](/concepts/#review-budget).
Now 36 arrive in three hours and 24 remain.
These illustrative counts assume comparable changes, a steady supply of work and no repeat reviews.
What happens if the reviewer sends a third of the patches back for another attempt?

One response is to automate the check that caught the damaged title.
Another is to limit how many changes are in progress and let the reviewer clarify the export format before anyone generates more variants.
Time the wait for review and the work of reviewing separately.
Which of those times would you expect each response to change?

### What counts as progress?

For delivery, measure [throughput](/concepts/#throughput) in **accepted changes** per period.
Count a change once the team has both accepted and integrated it.
Agree on units first.
If quoting, filtering and empty exports are three separately accepted requirements, count three whether they arrive in one patch or three.
Check for later corrections too.
A team can appear to work faster by leaving [technical debt](/concepts/#technical-debt) for the next contributor.

For exploration, ask which uncertainty you resolved.
If trying the printed list revealed that the staff need session times, you learned something that a count of integrated patches would miss.

### Why productivity studies can disagree

Could a developer finish more pull requests per week yet spend longer on each task?
Consider what happens when each task produces several smaller pull requests.

Pooling three field experiments with 4,867 developers, :citet[cui2026effects] estimated that developers who used GitHub Copilot for code completion finished about 26% more pull requests per week (standard error: 10.3 percentage points).
That estimate varied across the experiments.
A count of pull requests doesn’t tell us how long a particular change took.
In a preprint reporting a separate randomized experiment, :citet[becker2025productivity] found that 16 experienced developers took 19% longer on average to complete tasks in familiar repositories when they could use early-2025 AI tools.
Neither result tells us how quickly a team can review changes from a fleet of agents.
In a follow-up, METR found that task selection and timing work across concurrent agents made a later estimate unreliable :citep[becker2026productivityupdate].

What would you measure in your team?
Follow one request through integration.
Record when a patch was ready, how long it waited and what the reviewer had to understand or correct.
That gives you a starting point for the [Benchmarking chapter](/chapters/benchmarking/).
To claim an improvement, you’ll need comparable work and a reason to think the difference came from the change you made.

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

[Kirjolab](/case-studies/kirjolab/), a collaborative workspace for scientific writing, was one of my first attempts at building a larger product with agents.
They helped me reach a scope and level of integration I wouldn’t have attempted alone.
In a few weeks I added structured literature reviews, GitHub synchronization and LaTeX import.
I had browser tests and checks that ran before I pushed changes.

As I recall, what prompted me to take a closer look was simply trying to find my way around the code.
By 25 July, the file coordinating the client had grown to 12,495 lines.
To find out what happened after an editor action, I had to follow the connections between the elements on screen, their event handlers and the code that updated the view, all in that one file.
The tests could tell me whether a writer could still edit a manuscript.
Where should I start if I wanted to change what happened after a click?

I moved workflows out of the coordinator and organized the code by the capabilities it served.
The browser tests were valuable then: I could repeat the same editing journeys after each move.

That experience prompted me to improve Vibe Template.
I added a check for cognitive complexity to draw my attention to code that might be hard to follow while the feature still worked.
To find out whether the reorganization helped, I’d still ask a contributor to trace that editor action.

I’d expect today’s models to do a much better job if I started Kirjolab again.
I’d also bring more experience and a better template to the task, so it would be hard to tell how much of any improvement came from the model alone.

## Choose what to participate in

Before handing over a task, decide which part you want to practise.
You can change your mind during the same session.
You might delegate the repetitive work of assembling sample events, work through the export rules together and keep the diagnosis of a surprising result for yourself.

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

:ref[table:assistance-outcomes] brings together the problem of judging correctness :citep[barr2015oracle] and the understanding needed to change a program later :citep[naur1985theory].
This book adds a personal question: which parts of the work do you want to experience?
The suggested ways to check each outcome are exercises you can try yourself.

| Outcome              | Question                                                    | Evidence                                            |
| -------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Accepted output      | Does the result meet the intended need?                     | Independent behavioral checks and acceptance review |
| Retained competence  | Can the person explain and change it later?                 | Delayed unaided explanation or repair               |
| Valued participation | Which parts of the work does the person want to experience? | Stated purpose, preferences, and reflection         |

::caption[Different outcomes of assistance require different evidence.]
::label[table:assistance-outcomes]

In a preprint on a randomized study of 52 programmers learning the Trio library, :citet[shen2026skill] report that the group with AI access scored lower on an immediate test of understanding.
That test didn’t measure what the programmers could still do a week later.

### Field note — Why I’d still learn to code

I said earlier that I no longer write code.
If I were starting today, I’d still learn to write some.
Writing a small program gives you a feel for what a loop does, when a condition holds and how a function changes the data you give it.
That helps when you read someone else’s code and try to work out why one event turned into two.

I wonder how programming languages will change if agents do most of the writing.
Some features that save me typing may matter very little to an agent.
I’d like to see what a language designed primarily for people to read would look like.
Which languages will agents find easiest to work with, and how much will that overlap with what I find easy to read?

One quality I expect to matter more is **verifiability**.
I wouldn’t be surprised if proving properties of parts of a web application became routine.
Take our calendar export.
We could try to prove that for every title and location our format allows, encoding the pair and then parsing it gives us exactly the two original strings.
Even with that proof in hand, we’d still have to check whether the spreadsheet follows the parsing rules we assumed.
And the proof would tell us nothing about whether the door staff need the session times.

For me, software engineering begins with questions that used to take up much less of my working day.
Whose problem am I solving?
What should the software guarantee?
How will I know if I got it wrong?

I’m still working out how best to develop that judgment.
Part of what I want you to get out of this course is practice at becoming a better learner.
The next time an agent explains a bug, use its explanation to predict what will happen on a slightly different input.
Try it before asking the agent again.
If the result surprises you, see if you can explain what you missed.

## Project artifact

In the first [course project](/project/establish/) (A), you build a Work Activity Tracker with one coding agent using a large model.
The [guided project launcher](/notebook/setup/#start-a-course-coding-project) sets up and checks Codex in your chosen directory.
Follow the [model and agent rules for your phase](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md) and record your configuration.
The [project harness requirements](/project/procedures/#set-up-a-reproducible-build) describe what another team should find in your repository.

In [shared engineering sessions](/project/procedures/#shared-engineering-sessions), predict behavior together. Rotate the [three roles](#working-with-an-agent-as-a-team) across phases.
For your [first agent-assisted change](/project/establish/#establish-the-evidence-baseline), which check convinced you to accept the change or ask for a correction?
Use **Effort and representative task** in A’s evidence index for both the session and the agent-assisted change.
If you already recorded the work elsewhere, link it there once for the [team hand-in](/project/deadlines/#what-goes-in-each-hand-in).

### What makes a good evidence entry?

Imagine that starting a work item should also add one event to its history.
What would convince you that the two changes belong together?

These fictional entries describe the same session.
Both point to the same brief, starting revision, model settings, usage and test output in the team’s index.

**Good**

> Jo and Mia expected both writes to roll back.
> Lee thought the item might stay active.
> Jo asked the agent to implement Start.
> Lee noticed its test covered only a successful start.
> Mia forced the event insert to fail.
> The item was active with no start event.
> Jo put both writes in one transaction.
> Mia repeated the check and found the item still initial, with no start event.
> We accepted the fix for this failure.

**Excellent**

> Jo and Mia expected rollback.
> Lee spotted two commits in the agent’s Start handler and predicted the first would survive an event failure.
> Mia forced that failure on item 17. A fresh read showed **active, zero start events**.
> Jo moved the commit after both writes.
> With the same fixture and fault, Mia now read **initial, zero start events**.
> With the fault off, she read **active, one start event**.
> We accepted the fix.
> A handler that rejected every start would have passed the rollback check alone.
> We haven’t tested two simultaneous starts.

The good entry lets a reviewer follow the failure, correction and decision.
The excellent entry explains why the first check could have misled the team and how the successful start rules out that explanation.
It also tells you where the evidence stops.
What could pass your check while still being wrong?

The [rubric](/project/grading/#development-workflow) rewards a traceable decision.
Both entries can earn full workflow credit with their supporting records.
Use the evidence you have, including failed checks.
For a complete example, open `docs/establish-example.md` in the [project starter](/downloads/project/project-starter.zip).

## Summary

An agent can implement the agreed behavior and still leave a user unable to finish the job.
Verification asks whether the result meets the specification.
Validation asks whether it serves the intended purpose.
An independent file reader can verify that the calendar export preserves every event title.
To validate the export, ask the door staff to use it to direct a visitor to the right room when two sessions share a title but start at different times.

Choose what to delegate according to what you want to learn or deliver.
Use the agent harness to limit what can happen in a session and the project harness to carry decisions and checks into the next one.
If changes arrive faster than people can review them, follow the work through acceptance and integration before deciding where an agent would help next.

## References

::bibliography[]
