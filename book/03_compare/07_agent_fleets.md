# When are multiple agents better than one?

One coding agent can implement a change while another independently tries to break it.
The second agent earns its place if it catches a mistake worth the extra time spent handing off, checking, and repairing the work.
How would you tell whether the team would have done better with one agent?

## Choose a coordination structure

Suppose a task manager requires work to start before anyone can mark it complete.
Ask one agent to implement the rule.
In a second, independent run, give another agent the revision and the same rule.
Ask it to try finishing an item that has yet to start.
Suppose the screen reports an error, but the history still gains an event.
The second agent can hand the first a failing check that exposes the defect.
After the repair, a team member repeats the rejected transition, checks that the item and history are unchanged, and tries a valid transition before accepting the revision.

This book uses **[agent fleet](/concepts/#agent-fleet)** for a group of agents that cooperate on a development task.
Each agent runs in its own context and can call tools independently.
A person can pass work between the agents.
Larger fleets may use software to assign tasks, route results and control shared state.
Several roles in one prompt still share a single execution context.
The broader term _multi-agent system_ also covers agents with different goals and agents that do not use LLMs.
Agents running inside a delivered application have their own users, data, and operational obligations.

> **Sustainability angle**
>
> Across five developer tasks, :citet[astekin2026sustainable] estimated average process energy relative to a single model query without an agent: 1.20× for one agent, 3.06× for two and 6.36× for four.
> Accuracy gains depended on the task.
> In a separate randomized study, 16 experienced developers working in familiar repositories took 19% longer on average when early-2025 AI tools were allowed :citep[becker2025productivity].
> That measures task time, not fleet review time.

Begin with the smallest coordination structure that can complete the task.
If you split the form and API work, decide who sees a failed integration check and who can stop the run for review.

Suppose another workflow gives you the same accuracy just as quickly but uses less energy.
On those three measures, you have a reason to switch.
For each task and hardware combination, :citet[astekin2026sustainable] identified the _Pareto-optimal_ configurations: no tested alternative improved accuracy, latency or energy use without making at least one of the others worse.
Of the 66 configurations that met this condition, 36 used a single query without an agent and 23 used one agent.
That makes both useful baselines for a fleet comparison.

Runs start cold with agent caching disabled, and energy is estimated for the process rather than the whole machine or its lifecycle.
Most configurations have three repetitions; the GPT-OSS configurations have one and cover only one server.
When comparing your own workflows, separate cold and warm operation and distinguish resources spent producing software from resources consumed by the resulting application.
Once the same change passes the same acceptance checks, how much compute did all the attempts use, and how much time did people spend checking and correcting the work?

:ref[table:fleet-coordination-options]{text="The table below"} compares options by the work they support and the costs they introduce.

| Option                | Structure                                                                              | Useful when                                                              | New cost or risk                                                     |
| --------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| One agent             | One context and action stream                                                          | The change is small, coupled, or depends on frequent interpretation      | Limited concurrency; one interpretation can dominate                 |
| Sequential delegation | One agent hands a bounded result to the next                                           | Later work genuinely depends on an earlier finding or decision           | Handoff latency and accumulated misunderstanding                     |
| Parallel specialists  | Independent agents work against a settled interface                                    | Tasks touch different modules and have independently testable outputs    | Duplicate exploration, conflicts, and a growing review queue         |
| Integrated fleet      | Harness or application orchestration, isolated workspaces, shared contracts, and gates | Repeated delegation needs coordinated state, integration, and acceptance | Control, observability, recovery, and integration become system work |

::caption[Coordination options for different development tasks.]
::label[table:fleet-coordination-options]

Inspect the coordination controls supplied by the chosen harness before adding custom orchestration.
When evaluating a workspace, find out where each agent's tools run and which process keeps its session alive. [Agent harnesses and workspaces](/chapters/scalable-development/#agent-harnesses-and-workspaces)
Check separate execution contexts and workspace isolation, result return and inter-agent messaging, shared task state, permission inheritance, cancellation, and recovery.
Labels such as "subagent" or "team" do not establish which controls are available.
[Claude Code's delegation guide](https://code.claude.com/docs/en/agent-teams#compare-with-subagents) documents one arrangement; verify the capabilities and limits of the configuration you actually run.

Some handoffs have to happen in order.
A read-only scout can follow a request through the relevant routes, components, and tests, then hand the implementer a short account of what it found.
The implementer can use those findings to make its assigned change without rereading the whole search.
A reviewer who follows the implementer can inspect the actual diff and its validation results.

Once the agents agree on what the API will return, the interface and data work can proceed in parallel.

`reconnaissance → shared domain and API contract → interface work ∥ data work → integration → browser acceptance`

Both branches must finish before the integrator can check the complete browser journey against its [acceptance criteria](/concepts/#acceptance-criteria).
If both agents need to change the same schema or ask the same person what a transition means, expect one to wait or the integrator to reconcile two interpretations.

What can one worker tell another that changes where it looks next?
In the s³ study, four agents searched copies of the same network of rooms.
One agent finding the exit was enough for the team to succeed :citep[jha2026s3].
Teams trained with messaging succeeded in 89.6% of trials, compared with 70.3% for teams trained with the same shared reward but no messaging.
With messages, the agents’ searches overlapped about half as much.

What if you gave four agents trained to work alone the same search and counted a success if any one found the exit?
Those independent attempts succeeded as a group in 80.2% of trials.
After the authors adjusted for multiple comparisons, the advantage over teams without messaging remained statistically significant, but the advantage over four independent attempts did not.

Did the team finish the build sooner?
:citet[wu2026structured] compared a coordinator and specialists with a single Claude Code agent on five builds.
On the e-commerce build, each workflow made eight agent calls and scored 87.1% for the required functionality it implemented and validated.
The team took 171.8 seconds and the single agent took 161.2 seconds.
Across all five builds, the team scored higher on average (85.7% versus 82.0%) but also took longer (214.5 versus 159.7 seconds).
The timings cover the whole build.
They don’t tell us how much of the difference came from communication.

Over nine days, the PyBot team scaled up to 1,000 agents building a chatbot in Python.
The agents spent about 6% of their output tokens writing to a shared message board and 23% summarizing earlier work to make room in their contexts.
The workers could not see the conversational benchmark, but the authors used its scores to choose the swarm configuration after six earlier runs :citep[patino2026swarms].

Suppose a reader renames a task from “Draft” to “Review”.
After a refresh, the page still says “Draft”.
One agent sends the other the response captured during that refresh: the API returned “Review”.
The second agent skips a planned database check and looks at how the browser updates the page.
The message saved a check, but someone still has to reproduce the failure and verify the fix.
If the finding had arrived after both agents had checked the database, what work would it have saved?

:::details[Optional exercise — Does sharing findings reduce repeated work?]

Choose a bug you have investigated and a check that shows when it is fixed.
If you [replay an old report](/chapters/benchmarking/#observe-the-agentic-workflow-too), keep later findings out of both agents’ starting material.
Compare runs from the same revision with messaging enabled and disabled, holding the agent count, total token budget, and acceptance check fixed.
Count messages and context summaries against that budget.
Record which checks both agents repeated, how long either waited for a finding, and when the fix passed review.
Which messages changed the next action, and how much work did you still have to check yourself?
If you use this bug to choose a setup, what would you keep fixed when trying it on an unfamiliar bug?
:::
::label[does-sharing-findings-reduce-repeated-work]

### What did the handoff protect?

In [Diane Sarkis’s support example](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop), merging two roles reduced response time.
In one trial the agent answered from the order record without asking the shipping specialist for the delivery date.
How would you catch the missing lookup if the date happened to be right?

Try the same comparison with the tracker.
Suppose a reviewer checks that rejecting a transition leaves the event history unchanged.
You remove the review step and ask the implementer to run that check.
Give both workflows a version that displays the right error but still appends an event.
Across repeated runs, record how often each workflow rejects the faulty version and how long it takes to reach a verdict.
When a run accepts it, inspect the trace: did anyone read the event history?

### Separate agent concurrency from human work in progress

**Agent concurrency** counts agents executing at the same time.
For one integration owner, count **human work in progress** as started changes still awaiting that person's acceptance, including changes waiting for review or correction.
Define what counts as one change before comparing these quantities: interface and data tasks can contribute to the same accepted feature.

Two agents implementing the interface and data path for a CSV export can serve one unfinished change.
If the same two agents move on to a feed filter and a lifecycle change while the export waits for review, the owner now supervises three unfinished changes.
The worker count stayed at two, while human work in progress increased.
Neither count alone establishes accepted throughput, attention cost, or quality.

A worker limit bounds simultaneous execution; a work-in-progress limit bounds how many changes may start before earlier ones are accepted or explicitly abandoned.
An owner can keep several workers on one change, or admit several changes while only some workers execute.
Record both quantities alongside the [review queue](/concepts/#queue) and [review capacity](/concepts/#review-budget).

### Amdahl's Law and the sequential bottleneck

[Amdahl's Law](/concepts/#amdahl-law) gives a simple upper bound on speedup when only part of the work can run in parallel :citep[amdahl1967validity].
Let `p` be the fraction of the original elapsed time spent on work that `N` equally fast agents can divide evenly.
For the same task with no coordination overhead, the idealized speedup is:

`S(N) = 1 / ((1 - p) + p / N)`

If half of a workflow is inherently sequential, unlimited agents cannot make the whole workflow more than twice as fast.
In web development, framing the feature, settling a shared interface, integrating overlapping edits, reviewing risk, and accepting the browser-visible result often remain sequential.
Real fleets perform below the ideal bound because communication, duplicated exploration, conflicts, and waiting add overhead that the formula does not model.

Suppose one agent takes 80 minutes to implement a feature and a reviewer needs another 20 minutes to accept it.
If two agents split implementation perfectly, the feature takes `80 / 2 + 20 = 60` minutes.
How much of that hour could you save by adding agents?
Which part of the wait would remain?

{{ import "site/includes/amdahl-law-demo.html" }}

{{ import "exercise:fleets-amdahl" }}

To explore a formal model of your own workflow, apply this calculation to one observed fleet task.
Name the sequential work and keep coordination time visible rather than hiding it inside the parallel share.
If the run is slower than the model predicts, check how much time the agents spent [coordinating](/concepts/#contention).
Uneven task lengths or a mistaken estimate of the parallel share could also explain the gap.

% Web edition only
Now suppose some changes need a second review.
How would you tell from the [review queue](/concepts/#queue) whether adding agents improved [accepted throughput](/concepts/#throughput)?

## What documented web-development cases show

The company-authored accounts below show different ways to organize agentic web development.
Read each account as a snapshot of its stated tasks and configuration, not a current estimate of agent productivity.
Which of these questions would you ask about your own team’s workflow?

| Documented case                                                                                                                        | Practice in the web-development workflow                                          | Reported evidence and important limit                                                  | Transfer question                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [GitHub assigns Copilot work in github.com](https://github.blog/ai-and-ml/github-copilot/how-copilot-helps-build-the-github-platform/) | Issues become proposed changes to UI, APIs, migrations, and production code       | One month of task examples; no counts, review time, or defect rate                     | Which decisions may an agent execute, and who accepts the result?        |
| [Vercel teaches agents product design](https://vercel.com/blog/teaching-agents-product-design-at-vercel)                               | Repository skills, linters, and review carry UI and interaction decisions forward | June 2026 workflow account; no general product-quality effect established              | How does a web project make product judgment available and maintainable? |
| [Stripe runs parallel Minions](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents)                              | Unattended agents produce pull requests in isolated development environments      | February 2026 workflow account; activity counts lack an attempt or quality denominator | What infrastructure makes parallel work bounded and reviewable?          |
| [Stripe evaluates web integrations](https://stripe.com/blog/can-ai-agents-build-real-stripe-integrations)                              | Agents build payment flows using test API keys                                    | Graders check the UI and the Stripe objects created during a run                       | What should you verify after the checkout page reports success?          |

::caption[Documented agentic-development cases and their transfer questions.]
::label[table:documented-agentic-development-cases]

Observe whether project guidance was loaded before judging whether it was followed.
Vercel's separate [Next.js evaluation](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) illustrates this retrieval check; its result applies to the tested setup.

When examining your own workflow, connect each delegated task to its acceptance check and integration owner.
The comparison with a single agent must include failed attempts and human review, which the published activity counts do not always expose.

### Which change would you accept?

In a [matched comparison on 23 October 2026](https://github.com/bebraw/scalability_book/blob/9645489e7b7ac09ceb8a64a63fb6fd1037ad4dc1/docs/course-tooling.md#completed-matched-pair), one agent and a coordinator with two workers each added optional labels to a web application.
Someone entering a long label through the form should be able to retrieve the same text through the API.
Both runs used fresh copies of the same revision, the same model and the same 24 independent checks.
Each had 20 minutes and 80 model requests, counting every worker and retry.

The single agent twice tried to edit the page through a shell command.
Both commands failed because the shell interpreted parts of the edit as instructions.
The agent put the edit in a separate Python script, ran it successfully and inspected the diff.
Those failed attempts count toward the time and requests in :ref[table:label-comparison]{text="the comparison below"}.
Neither run received a human repair.

| Observation                             | Single agent | Coordinator and two workers |
| --------------------------------------- | -----------: | --------------------------: |
| Elapsed time through integration        |   8 min 38 s |                  9 min 36 s |
| Model requests                          |           33 |                          64 |
| Output tokens                           |       11,585 |             At least 18,019 |
| Independent checks passed after the run |     24 of 24 |                    24 of 24 |
| Active human review time                |   Unmeasured |                  Unmeasured |

::caption[Two attempts at the same label change. One worker request had no final usage record, so the fleet’s token count is a lower bound.]
::label[table:label-comparison]

Would you accept the faster change?
An independent browser check entered a 161-character label in each version.
Both preserved the text, but on a screen 390 pixels wide the single agent’s page stretched to 1,229 pixels.
The fleet’s version wrapped the text and fit the screen.

If readers need to use the page on a phone, I’d ask for a correction to the first version and repeat the narrow-screen check on both.
Truncating the saved label might make the page fit, but it would break the original promise.
What would you check after reloading the page?

The single agent finished 58 seconds sooner.
The clock stopped before independent testing and browser review, and we have no timing for a layout repair.
We can’t tell which version would have taken less human work to accept, or whether another fleet would catch the same issue.

### Field note — Different reviewers expose different blind spots

A colleague reviewed my work with a different model and found issues my usual reviewer had missed.
Other findings overstated a problem or reflected a design preference.
To decide which ones to act on, I had to ask what the software should do and which design would get it there most simply.

I usually ask the agent to implement a fix once I agree with its reasoning.
Different reviewers can broaden the search, but I remain responsible for accepting the direction. [Try the optional AI code review](/chapters/friction/#optional-ai-code-review)

## Build a small web-development fleet

Start with a change you know how to verify.
Which part could another agent complete independently, and who will check that the pieces work together?

### Prepare the project before adding agents

Start in a version-controlled project so you can inspect each change and return to the same starting point.
Before adding subagents, ask one agent to locate the project's existing instructions and identify any missing essentials:

> Inspect this project's README, development guide, architecture, and existing agent instructions; do not edit yet.
> Identify missing commands or project-specific constraints an agent needs to perform the assigned task.
> Propose only necessary additions, link to owning documents, and mark unknowns.

Review the proposal before saving it.
An instruction file is maintained project policy.
Make development and validation commands, access constraints, architectural ownership, and acceptance expectations discoverable without copying an overview that will drift from its source.

In version 3 of their context-file preprint, :citet[gloaguen2026context] found no statistically significant task-resolution improvement over no context file, while generated files increased average inference cost by 20–23% in the tested settings.
Developer-provided files outperformed generated ones, but their improvement over no file was not statistically significant.
The evaluation focuses on Python tasks and does not establish the value of security policy or every project's unusual tooling.

Treat optional guidance as a workflow hypothesis.
For an optional comparison, use representative tasks in fresh copies with and without that extra guidance, keeping mandatory permissions and project constraints fixed.
Record accepted behavior, effort, and cost; following more instructions does not itself establish a better outcome.

Keep unresolved questions in working notes, where a tentative answer can change.
When the team settles a consequential choice, record its reasoning in the [decision log](/concepts/#decision-log).
Put the agreed behavior in the specification or architecture document and connect it to executable checks.
Both agents can then work from the same contract even if only one took part in the discussion.
Repeatable review or debugging workflows can become small project skills, while clear mechanical rules belong in linters or tests.

### Define the web task graph

For the sequential handoff, write down the behavior the first agent will implement and how the second can check it through the running application.
If you choose parallel implementation, agree on the transition rules, event fields, API responses and browser check before branching.
:ref[table:web-fleet-tasks]{text="The example below"} splits that work across four roles.

| Task                    | Web-specific responsibility                                                                            | Boundary and required output                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Contract scout          | Map routes, domain transitions, events, UI states, storage, and existing checks                        | Read-only; return file references, unknowns, and proposed contract decisions      |
| Interface implementer   | Build forms, loading, empty, success, and error states; preserve accessibility and responsive behavior | Own named UI files; return focused checks and screenshots or browser observations |
| Data implementer        | Implement persistence, valid transitions, event atomicity, API responses, and idempotency              | Own named server and data files; return API, migration, and invariant checks      |
| Verifier and integrator | Integrate both branches and exercise the complete user journey                                         | May repair only assigned integration defects; return browser evidence and limits  |

::caption[Example roles for parallel interface and data work on a web application.]
::label[table:web-fleet-tasks]

Role names are illustrative.
Before assigning a task, specify its objective, allowed files and tools, expected output, validation commands, non-goals, owner, and stopping condition.
If two roles must edit the same shared contract, resolve that decision before they branch or reduce the fleet.
Use separate workspaces or worktrees for concurrent writers.

If you change both the model and the way you divide the work, which change deserves credit for a better result?
To study delegation, keep the model and routing policy fixed and disable delegation in the single-agent run.
To study model choice, keep the task graph fixed and change the model for one role.
Check which model actually handled each attempt, including any fallback after a failure.

### Research note — A clean merge is not a correct integration

CodeCRDT's experiments on six small TypeScript and React tasks achieved textual convergence while preliminary inspection still found semantic conflicts :citep[pugachev2025codecrdt].
A shared document can merge successfully even when interface and data code disagree about the same event.

In the Denicek conference example from :citet[petricek2025denicek], Alice adds a speaker to a list where each entry holds a name and an email address separated by a comma.
Meanwhile, Bob turns the list into a table and splits each entry into name and email cells.
If Bob's changes land first, what should happen when he merges Alice's addition?

Denicek records the steps Bob applied to every list item.
During the merge it applies those steps to Alice's new item, giving her speaker a row with both cells.
Replay both merge orders in the [speaker-list demo](https://tomasp.net/denicek/#chapter3) and check that every speaker appears exactly once with the right email beside their name.
A formula that extracts an email by looking for the comma would still need a person to update it to read the new email cell.
Include consumers like that formula when checking the integrated behavior.

### Map authority and acceptance

Reuse the [constrain–generate–validate–revise loop](/chapters/scalable-development/#constrain-generate-validate-revise).
Delegation changes who performs the work and where results must come together; it does not remove any stage.
For each consequential decision, name the performer, accountable owner, and whether the agent may **propose**, **prepare**, or **execute**.
[Authority](/concepts/#authority) can differ between decisions within one task :citep[parasuraman2000automation].

| Stage     | Fleet work                                                                    | Authority and acceptance boundary                                                                |
| --------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Constrain | Settle the requirement, shared contract, task graph, and stopping rules       | Agents propose alternatives; the owner resolves ambiguity and authorizes the scope               |
| Generate  | Execute bounded tasks in isolated workspaces and integrate their outputs      | Agents act within declared files, tools, and budgets; the integrator owns the combined candidate |
| Validate  | Check focused results and the complete browser journey                        | Agents provide evidence and a proposed verdict; the accepting owner reviews failures and limits  |
| Revise    | Diagnose a mismatch, assign one correction, and update the contract or checks | The owner resolves any scope change; acceptance requires validation of the corrected revision    |

::caption[The same development loop with explicit fleet responsibilities and authority.]
::label[table:fleet-decision-responsibility]

For example, an interface agent may discover that a requested field requires changing a shared event schema.
It should present the affected consumers, compatibility checks, and migration choices to the system owner before either branch adopts a new contract.
State which independent tasks may continue while that decision waits and which must stop.

An effective escalation gives the recipient enough information to understand the state, anticipate the effect, and redirect the work—the observability, predictability, and directability emphasized by Coactive Design :citep[johnson2014coactive].
For each approval or stop rule, name the component that enforces it; a marker the producing agent can bypass is insufficient.

Trace one delegated task from originating actor through session, tool attempts, validation, and final outcome.
Grant only the required tools, data, and external access, and preserve the identity and policy evidence needed to reconcile those attempts.
Ownership continues through release, observation, and later correction :citep[nissila2026decisionpath].
Publishing a patch, deployment, or message requires an accountable human who can explain, correct, or withdraw it.
Suppose a reviewer only needs to read a patch.
Which permission would prevent its agent from pushing changes to the branch?
For a worked example of restricting file access, see [OWASP’s guide to tool permissions](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html#1-tool-security-least-privilege).

## Practice failure and correction

In the opening example, the screen displayed the right error while the application recorded an event it should have rejected.
If the reviewer had checked only the screen, both agents could have agreed the change was ready.
What would you inspect in your own application to catch a similar mistake?
% Web edition only
The optional correction lab below offers further practice with a small mismatch whose effect can be checked through the application.

### Field note — Correct the direction before the details

Sometimes I stop an agent session, discard its unaccepted changes by returning to the last known-good Git state, and begin again.
Rebuilding context can be cheaper than repairing work based on the wrong assumptions.

For user-interface work, I inspect the composition and interaction model before asking the agent to polish details.
A discovery prototype can tolerate more inconsistency; a production interface needs earlier review before a weak direction spreads.

Screenshots preserve the rendered state I am discussing.
I am also experimenting with shared browser sessions and feedback captured inside the application: attach my description to the UI state and location where the problem appears.
That remains a direction I am exploring, but it could make correction less dependent on reconstructing what I saw.

### Prepare a delegation packet

For the next task you delegate, put the instructions alongside the specifications or decision notes the agents already read.

```text
Task, source revision and expected observable outcome:
Inputs: actual files, contract and prior findings:
Allowed actions and files; forbidden changes:
Independent tasks and prerequisites:
Acceptance command and evidence it must establish:
Handoff: result, changed files, checks, failures and unknowns:
If interrupted: where to find unfinished work and who may take over:
Integration owner and human acceptance decision:
Model, harness, limits and actual resource records:
```

For a bottleneck investigation, allow read-only inspection and require a falsifiable claim and measurement plan.
For a code change, name the editing boundary and the behavior the independent reviewer must check.
Do not infer completion from a worker's files alone: retain its handoff, unfinished work and failed checks.
Translate the packet into a [task graph](/concepts/#task-graph) rather than launching every named role automatically.
% Web edition only
For optional practice, rehearse a coordination pattern such as scout then plan, implement then review, or parallel scouts over independent subsystems.
State why the tasks are sequential or independent and who integrates the result.

### Who takes over when a worker goes silent?

Assigning one worker to a task can prevent two workers from doing it.
It can also leave everyone waiting for the one worker who cannot respond.
In [Anthropic’s simulation of eight assistants](https://www.anthropic.com/research/multi-agent-governance), teams using Sonnet 5.5 completed 20% of single requests exactly once without an assigned owner and 100% with one.
When the assigned assistant was offline, fewer than 1% were complete by the fourth turn.
The starting point depended on the model: teams using Opus 5.5 already reached 87% without an assigned owner.

In a separate experiment, a claim that expired let another assistant take over.
What does expiry tell the replacement about how far the first assistant got?
In [Tim Kellogg’s ticket simulation](https://timkellogg.me/blog/2026/12/10/zap), an agent returning to a paused release had the right plan in its notes but never performed the release.

:::details[Optional exercise — Two workers, one notification]

Suppose two agents can use a tool to deliver the [notification from Appendix D](/appendices/durable-workflows/#audit-the-effect-boundary).
Agent A claims the delivery of event `E42` to one subscriber until `09:05`.
At `09:04` it calls the tool and loses its connection.
At `09:06` agent B claims the unfinished task.
The shared record contains the delivery key and no result.

Consider two histories: the request never reached the receiver, or the receiver added the inbox entry and the reply went missing.
Can B distinguish them from the shared record?
Predict the number of inbox entries in each history if B retries with the original key and the receiver atomically records each key with its effect.
What changes if B uses its own task claim as a fresh key?

Now let A reconnect while B is working.
What should the task store check before accepting A’s attempt to mark the task complete?
Would that check stop a request already on its way to the receiver?
Identify the evidence for three separate conclusions: B found the unfinished work, B had authority to take it over, and the subscriber received one notification.
:::
::label[two-workers-one-notification]

### Check the integrated result

:::details[Optional exercise — Find and correct a fleet integration fault]

Use a fault you encountered during integration, or try one example from the table in a disposable copy of a working revision.
Do not reveal the chosen fault to the diagnosing agent.

| Seeded defect                                       | Why local work may look correct                      | Web-visible or state-visible failure                                     |
| --------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------ |
| UI and API use different event or field names       | Each side's focused tests use its own vocabulary     | A user action appears successful but activity or summary does not update |
| An event is written before transition validation    | The valid-transition test remains green              | A rejected action still changes event history or derived counts          |
| A retried mutation has no idempotency boundary      | One request produces the expected record             | A network retry duplicates an event or transition                        |
| Interface and data agents changed the same contract | Both branches pass before integration                | The merged browser journey fails or displays a stale state               |
| The form still submits to a removed API route       | Unit tests call the current handler without the form | Submitting the form in the browser fails to create the work item         |

::caption[Small faults that expose fleet integration and correction problems.]
::label[table:fleet-correction-faults]

Which check passed even though the application was wrong?
Reproduce the failure through the browser and inspect the resulting state.
For example, after a rejected transition, check both the item and its activity history.
Ask the agent to explain where the behavior first diverged from the contract and propose one correction.
Run the same check before and after the repair, then repeat the original user journey.
What did the integrated check reveal that the agents’ separate checks missed?

:::
::label[correction-lab]

A focused check can pass while the complete user journey fails.
Repeated agent agreement can also preserve a shared blind spot; resolve findings through behavioral evidence.
[Appendix C](/appendices/scalability-models/#lusser-s-law-and-the-reliability-chain) models detection and repair across a reliability chain.

### How did your fleet compare with one agent?

::label[measure-accepted-throughput]

Think back to a change you made with one agent.
Where did you expect a second agent to help?
What would you have to measure to tell whether it did?

Start with what each workflow delivered and which checks it passed.
In the task manager, when did someone first verify that the application rejected the action **without recording an event**?
If one run stopped at the error message, you have a gap in the evidence.
You cannot tell from the message alone whether that version worked.

For comparable work, look at three costs:

- **Elapsed time:** How long did it take from the start of the work until someone accepted the result?
- **Human effort:** How much time did your team spend guiding, integrating, reviewing and correcting the work?
- **Model use:** How much did all the agents consume, including retries and failed attempts?
  State how you counted and where the records are incomplete.

Compare the result with your prediction.
Did delegation shorten a wait, or did the work pile up at [review](/concepts/#review-budget)?
Could a change in scope, architecture, model or your own familiarity with the application explain what you saw?

One pair of runs can tell you what happened on that occasion.
For the next change in your own project, which parts of the work would you still delegate?

:::details[Optional exercise — Investigate the fleet trace with its own application]

If you are building the course project’s Work Activity Tracker, try importing the fleet’s execution trace into the tracker itself.
The fleet run maps to a workspace, delegated tasks to work items, agents and humans to actors, and attempts, validations, failures, reviews, and interventions to activity events.
Use the application's history, filters, summaries, and relationships to answer two questions: where did coordination first fail, and which correction produced accepted behavior?
A [portable fleet-trace example](/downloads/project/fleet-trace-example.zip) provides a small transformation target, mapping guide, redaction record, and repeat-import contract.
Adapt the actual tool export to that level of evidence rather than treating the example as a universal agent-tool schema.
Use the application to inspect the workflow that built it.
:::
::label[investigate-the-fleet-trace]

## Optional extensions

% Web edition only
To practise reading a fleet trace, match each tool attempt to its task in the [fleet trace debugger](/demos/#demo-fleet-trace-debugger).
Which attempts count toward the cost of the accepted work?

:::details[Optional exercise — Vary human work in progress]

If the fleet trace shows competing review requests, explore admitting fewer unfinished changes with the same worker limit.
Suppose fewer changes remain unfinished at the end of the second trial.
Compare starts, acceptances, and abandonments over equal observation periods: did the reviewer accept more work, or did less work enter the queue?
Give your agent the [work-in-progress starting point](/explore/human-work-in-progress/agent.md) to plan the comparison, or [read the trial protocol yourself](/explore/human-work-in-progress/).
:::
::label[optional-exercise-vary-human-work-in-progress]

## Project artifact

In the [Compare project](/project/compare/#what-counts-as-a-fleet), you build the Work Activity Tracker with a fleet (C) after building it with one small-model agent (B).
The sequential handoff at the start of this chapter is enough to practise delegation.
Use your course’s completed [environment sheet](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md) and record its version, model routes, delegation settings and tool permissions.
Use B’s small model as the reference for C, which can use approved small models, large models or a mixture.
Explain what you expect each assignment to change in quality, time or cost.

Use your [records from B and C](/project/compare/#compare-one-agent-with-the-fleet) to explain where delegation saved time or added effort through human acceptance.
In C’s [evidence index](/project/compare/#what-to-do-and-submit), link your handoff plan and trace one correction from the build through the failed check or mistaken assumption, the repair, the rerun and human acceptance.
You need not introduce an extra defect.

Link your existing analysis of the [supplied matched traces](/project/compare/#supplied-matched-single-agent-fleet-analysis) separately from your own observations.
These compare the same task under the same small-model configuration and routing policy.
Running your own matched pair or [varying the model for one role](/project/procedures/#compare-model-assignments) is optional.
One teammate submits the index with the [final Compare evidence](/project/deadlines/#what-goes-in-each-hand-in).
A second debugging finding and a formal workflow model are optional ways to investigate an open question.

## Summary

Some agents can work in parallel.
Others need a result from the previous agent before they can start.
In either case, decide what passes between them and who checks the integrated application.
Its trace should explain failures and corrections as well as successful delegation.
Compare accepted outcomes, latency, total cost, and human review effort with the single-agent workflow before increasing concurrency.
