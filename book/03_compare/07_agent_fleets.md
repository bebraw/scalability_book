# When are multiple agents better than one?

We asked one coding agent to add optional labels to a web application.
We gave a coordinator and two workers the same task.
The single agent finished 58 seconds sooner and used about half as many model requests.
Both versions passed all 24 supplied checks.

Which version would you ship?

## Is three better than one?

::label[which-change-would-you-accept]

Someone entering a long label through the form should be able to retrieve the same text through the API.
Both runs started from fresh copies of the same revision and used the same model.
Each had 20 minutes and 80 model requests, counting every worker and retry.
Neither received a human repair.
Which costs can you compare from :ref[table:label-comparison]?

| Observation                      | Single agent | Coordinator and two workers |
| -------------------------------- | -----------: | --------------------------: |
| Elapsed time through integration |   8 min 38 s |                  9 min 36 s |
| Model requests                   |           33 |                          64 |
| Output tokens                    |       11,585 |             At least 18,019 |
| Supplied checks passed           |     24 of 24 |                    24 of 24 |
| Active human review time         |   Unmeasured |                  Unmeasured |

::caption[The book’s matched label experiment on 23 October 2026. One worker request lacked a final usage record.]
::label[table:label-comparison]

Now open both versions on a phone.
In an independent browser check, we entered a 161-character label on a screen 390 pixels wide.
Both versions preserved the text.
The single agent’s page stretched to 1,229 pixels.
The three agents’ version wrapped the text and fit the screen.

If readers need to use the page on a phone, I’d ask for a correction to the first version.
Truncating the saved label might make the page fit, but it would break the original promise.
What would you check after reloading the page?

The [experiment record](https://github.com/bebraw/scalability_book/blob/9645489e7b7ac09ceb8a64a63fb6fd1037ad4dc1/docs/course-tooling.md#completed-matched-pair) tells us when the clock stopped: after integration, before independent testing and browser review.
We never timed a layout repair.
Keep that missing time in mind as we investigate what a second or third agent can contribute.

## What is an agent fleet?

::label[choose-a-coordination-structure]

This book uses **[agent fleet](/concepts/#agent-fleet)** for a group of agents that cooperate on a development task.
Each agent runs in its own context and can call tools independently.
A person can pass work between the agents.
Larger fleets may use software to assign tasks, route results and control shared state.
Several roles in one prompt still share a single execution context.
The broader term _multi-agent system_ also covers agents with different goals and agents that do not use large language models (LLMs).
Agents running inside a delivered application have their own users, data, and operational obligations.

### Two agents, one change

Suppose a task tracker keeps a history of status changes and requires work to start before anyone can mark it complete.
Ask one agent to implement the rule.
In a fresh session, give a second agent the revision and the same rule.
Withhold the implementer’s reasoning and verdict so the reviewer interprets the rule independently.
Ask it to try finishing an item that has yet to start.

Suppose the screen reports an error, but the history still gains an event.
The second agent can hand the first a failing check that exposes the defect.
After the repair, a team member repeats the rejected transition, checks that the item and history are unchanged, and tries a valid transition before accepting the revision.
Where did the second agent help even though the two never ran at the same time?

### Field note — Letting the agent decide

I leave it up to the agent to decide whether it needs additional agents to accomplish a task.
If it does, I leave the coordination decisions to it as well.
From my perspective, the conversation can look much the same either way.

### Who coordinates the work?

Think of the part of the system that assigns tasks, grants permissions and tracks progress as the _control plane_.
Workers use tools to carry out the assignments.
In the two-session example you did the coordinating yourself.
In the label experiment a model decided what to tell the workers, while the software running the agents counted requests against a shared allowance.
How could you tell how many workers contributed if you saw only the final reply?

Begin with the smallest coordination structure that can complete the task.
If you split the form and API work, decide who sees a failed integration check and who can stop the run for review.

Which arrangements in :ref[table:fleet-coordination-options] could you combine to investigate the layout problem?

| Option                   | Structure                            | Useful when                             | New cost or risk                 |
| ------------------------ | ------------------------------------ | --------------------------------------- | -------------------------------- |
| Sequential handoff       | Implement, then review               | The reviewer needs a runnable revision  | Missing information at handoff   |
| Parallel specialists     | Divide interface and data work       | The API contract is settled             | Incompatible interpretations     |
| Coordinator and workers  | A lead assigns and integrates work   | Findings change the plan                | Decisions pile up at the lead    |
| Independent alternatives | Try several solutions to one problem | You can compare the candidates          | Selecting and verifying a winner |
| Shared workspace         | Workers observe each other’s edits   | A discovery can redirect another worker | Overwriting work in progress     |

::caption[The book’s examples of coordination choices for a development fleet.]
::label[table:fleet-coordination-options]

The _agent harness_ is the software that manages a session, runs permitted tools and returns results to the model.
Inspect its coordination controls before adding your own.
When evaluating a workspace, find out where each agent's tools run and which process keeps its session alive. [Agent harnesses and workspaces](/chapters/scalable-development/#agent-harnesses-and-workspaces)
Check separate execution contexts and workspace isolation, result return and inter-agent messaging, shared task state, permission inheritance, cancellation, and recovery.
Labels such as "subagent" or "team" do not establish which controls are available.
[Claude Code's delegation guide](https://code.claude.com/docs/en/agent-teams#compare-with-subagents) documents one arrangement; verify the capabilities and limits of the configuration you actually run.

## How should agents divide the work?

Some handoffs have to happen in order.
A read-only scout can follow a request through the relevant routes, components, and tests, then hand the implementer a short account of what it found.
The implementer can use those findings to make its assigned change without rereading the whole search.
A reviewer who follows the implementer can inspect the actual diff and check the result against the specification (verification).
Trying the revised application with the people who will use it helps establish whether it meets their needs (validation).

Once the agents agree on what the API will return, the interface and data work can proceed in parallel.

`Explore → agree on the API → build the interface and data path in parallel → integrate → check in the browser`

Both branches must finish before the integrator can check the complete browser journey against its [acceptance criteria](/concepts/#acceptance-criteria).
If both agents need to change the same schema or ask the same person what a transition means, expect one to wait or the integrator to reconcile two interpretations.

If the page still shows an old title after a rename, the data agent can send the interface agent the API response showing the new title.
What would the interface agent check next?
Would the message still save work if both agents had already traced the write to the database?

:::details[Optional exercise — Does sharing findings reduce repeated work?]

Choose a bug you have investigated and a check that shows when it is fixed.
If you [replay an old report](/chapters/benchmarking/#observe-the-agentic-workflow-too), keep later findings out of both agents’ starting material.
Compare runs from the same revision with messaging enabled and disabled, holding the agent count, total token budget, and acceptance check fixed.
In both runs use isolated checkouts, logs and test outputs until integration.
Only explicit messages may carry findings between agents.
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
Mix two revisions in random order without telling the agents which they received.
One displays the right error but appends an event.
The corrected one leaves history unchanged.
For each workflow, count faulty revisions accepted and correct revisions rejected, keeping the total trials of each kind and the time to verdict.
How would a reviewer who immediately rejects every patch fare?
When a faulty revision passes, check who read the history.

### Field note — When to start a new conversation

I organize my conversations around the context I need for the task.
If two tasks are clearly separate, I prefer to give them conversations of their own.
They can have Git worktrees of their own as well.

### What should cross a boundary?

A fresh conversation lets a reviewer approach the requirement without reading the first agent’s verdict.
It also loses the discussion in which you decided that labels must survive a restart.
Where would the reviewer find that decision?

Give both agents the agreed contract and the revision it applies to.
Share discoveries that change what the next worker needs to do.
For an independent review, let the reviewer predict the outcome before sharing the implementer’s explanation.
Even agents in separate sessions can repeat the same mistake if both rely on an incomplete specification.

### Should agents share their understanding of the codebase?

Which parts of the tracker could break if you change the rule for completing a task?
Each agent could search the files and trace calls back from the function that enforces the rule.
A _code graph_ records relationships such as “this handler calls that function” so several agents can reuse the work.

[CodeGraph](https://github.com/colbymchenry/codegraph) builds a local SQLite index and watches the checkout for edits.
[SpannerCG](https://github.com/cloudspannerecosystem/spannercg), derived from CodeGraph, lets a team publish a graph to Google Cloud Spanner and query it even without a local checkout.

Suppose the published graph shows one caller, the handler for the **Complete** button.
Your branch adds a bulk action that calls the same function.
Two agents consult the published graph and agree that only the button needs testing.
What would you ask the reviewer to check before accepting that conclusion?

:::details[Optional experiment — Trace a change in your tracker]

Pick a transition rule and trace its callers yourself.
In two fresh sessions, give the same model the same revision and ask which actions depend on the rule and where each calls it.
Allow ordinary file searches in both sessions and give only one access to a local CodeGraph index.
Check the tool logs to see what each agent actually used.

Verify each claimed call against the source and look for callers either agent missed.
Compare elapsed time and [tokens processed](/chapters/benchmarking/#what-did-the-agent-know-at-the-start), recording index construction time separately.
How many times would you expect to reuse the index before the next change?
:::

Once agents work in separate checkouts, [scaling code intelligence](/chapters/scaling/#scaling-code-intelligence) raises another question: which revision can they safely share?

### Field note — Which model should I use?

I tend to use the strongest model available to me because it fits my budget.
If I were working with a smaller budget, I’d pay considerably more attention to model selection.

### What would you spend another model request on?

Suppose a smaller model costs €0.50 per attempt and a larger one costs €2.
If the smaller model takes five attempts to reach acceptance and the larger one takes one, which cost less?
What if the smaller model usually succeeds on its first attempt?
Include the time you spend redirecting each one.

In their preprint, :citet[samway2026teams] varied when a lead delegated work, which models participated and how many workers it used.
On ProgramBench, teams achieved higher scores than solo agents at three to seven times the cost.
In one comparison using the same model throughout, delegating only planning matched the score of delegating across planning, implementation and verification at half the cost.
For the label task, what could a second agent contribute before anyone edits a file?

## How far can agent fleets scale?

In a study covering 260 configurations across six benchmarks, :citet[kim2026collaboration] found that the performance of a single agent was the strongest predictor of whether coordination would help.
When the single agent already performed well, adding agents was less likely to improve the result.
What would you learn by first giving one agent the narrow-screen check?

### Does Brooks’s Law apply to agents?

:citet[brooks1995mythical] argued that adding people to a late software project can delay it further.
You can start a new agent in seconds.
It still has to discover how the project works, and someone must reconcile its changes with work already underway.

If every pair of `N` agents can communicate directly, there are `N(N − 1) / 2` possible pairs.
Four agents have six pairs and eight have 28.
Routing all exchanges through one of the eight reduces the number of direct links to seven.
It also means that seven workers may be waiting for the same coordinator.
Count messages and waiting time before inferring a cost from the number of possible links.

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
The [work-in-progress trial](/explore/human-work-in-progress/) shows how to vary the number of unfinished changes while keeping the worker limit fixed.
::label[optional-exercise-vary-human-work-in-progress]

Suppose each agent submits two changes an hour and one owner can review six changes an hour.
With four agents working steadily, how many changes are still waiting after three hours if the queue starts empty and every change passes its first review?
What happens if some need a second review?
Even at three agents, a burst of submissions can leave the owner catching up.

How long does a change wait for someone to look at it?
Across matched groups of pull requests from six Microsoft teams in 2025 and 2026, the median wait for the first human comment rose from 1.21 to 8.65 hours :citep[microsoft2026futureofwork].
Yet the share merged within 30 days barely changed, from 57.7% to 56.9%.
Among requests that received attention and merged, the time from first engagement to merge fell from 20.06 to 6.09 hours.
The study did not measure defects or establish that AI caused these changes.

Which requests disappear from the last timing measure?
Why would adding the two reported times give a misleading estimate of how long a typical request took to merge?
In your own queue, count how many requests still lack a human comment 24 hours after submission.

If review is your bottleneck, try keeping just one feature open at a time.
With the same number of agents available, what becomes easier to review and what still takes just as much attention?

### Field note — Why I keep about three threads open

I often switch between projects while agents are working.
When I come back to a conversation, I might watch what the agent is doing for a while and give it some feedback.
That gives me a chance to shape the direction of the work while it’s still underway.

What I keep track of is how many separate threads of work need my attention.
I’ve found that about three active threads is a comfortable limit for me.
Beyond that, I start to find the work tiring.
Even when the agents handle the coordination themselves, they can produce a lot of material for me to read and consider.

### Amdahl's Law and the sequential bottleneck

[Amdahl's Law](/concepts/#amdahl-law) gives a simple upper bound on speedup when only part of the work can run in parallel :citep[amdahl1967validity].
Let `p` be the fraction of the original elapsed time spent on work that `N` equally fast agents can divide evenly.
For the same task with no coordination overhead, the idealized speedup is:

`S(N) = 1 / ((1 - p) + p / N)`

If half of a workflow is inherently sequential, unlimited agents cannot make the whole workflow more than twice as fast.
In web development, framing the feature, settling a shared interface, integrating overlapping edits, reviewing risk, and accepting the browser-visible result often remain sequential.
Communication, duplicated exploration, conflicts, and waiting can reduce the speedup.
If one agent discovers a shortcut that eliminates work for the others, the original fixed-work calculation no longer describes the run.

Suppose one agent takes 80 minutes to implement a feature and a reviewer needs another 20 minutes to accept it.
If two agents split implementation perfectly, the feature takes `80 / 2 + 20 = 60` minutes.
How much of that hour could you save by adding agents?
Which part of the wait would remain?

{{ import "site/includes/amdahl-law-demo.html" }}

{{ import "exercise:fleets-amdahl" }}

### What if each additional agent adds work?

Keep the 80 minutes of implementation and 20 minutes of review.
Suppose each additional agent adds five minutes of coordination that can’t overlap with anything else.
Our estimate in minutes becomes `T(N) = 20 + 80 / N + 5 × (N − 1)`.

Four agents take `20 + 20 + 15 = 55` minutes.
Five take `20 + 16 + 20 = 56` minutes.
The fifth agent saves four minutes of implementation and adds five minutes of coordination.
Would you make the same decision if you could settle the shared contract while the agents explored the code?

To explore a formal model of your own workflow, apply this calculation to one observed fleet task.
Name the sequential work and keep coordination time visible rather than hiding it inside the parallel share.
If the run is slower than the model predicts, check how much time the agents spent [coordinating](/concepts/#contention).
Uneven task lengths or a mistaken estimate of the parallel share could also explain the gap.

% Web edition only
Now suppose some changes need a second review.
How would you tell from the [review queue](/concepts/#queue) whether adding agents improved [accepted throughput](/concepts/#throughput)?
Over the same hour, count new submissions, repeat reviews, abandoned changes and distinct changes accepted and integrated.
Could the queue shrink with no increase in acceptances?

## How do you coordinate a fleet?

::label[build-a-small-web-development-fleet]

### What documented web-development cases show

The company-authored accounts below show different ways to organize agentic web development.
Read each account as a snapshot of its stated tasks and configuration, not a current estimate of agent productivity.
Which question in :ref[table:documented-agentic-development-cases] would you ask about your own team’s workflow?

| Documented case                                                                                                                        | Practice in the web-development workflow                                          | Reported evidence and important limit                                                  | Transfer question                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [GitHub assigns Copilot work in github.com](https://github.blog/ai-and-ml/github-copilot/how-copilot-helps-build-the-github-platform/) | Issues become proposed changes to UI, APIs, migrations, and production code       | One month of task examples; no counts, review time, or defect rate                     | Which decisions may an agent execute, and who accepts the result?        |
| [Vercel teaches agents product design](https://vercel.com/blog/teaching-agents-product-design-at-vercel)                               | Repository skills, linters, and review carry UI and interaction decisions forward | June 2026 workflow account; no general product-quality effect established              | How does a web project make product judgment available and maintainable? |
| [Stripe runs parallel Minions](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents)                              | Unattended agents produce pull requests in isolated development environments      | February 2026 workflow account; activity counts lack an attempt or quality denominator | What infrastructure makes parallel work bounded and reviewable?          |
| [Stripe evaluates web integrations](https://stripe.com/blog/can-ai-agents-build-real-stripe-integrations)                              | Agents build payment flows using test API keys                                    | Graders check the UI and the Stripe objects created during a run                       | What should you verify after the checkout page reports success?          |

::caption[The book’s interpretation of the GitHub, Vercel and Stripe accounts linked in the first column.]
::label[table:documented-agentic-development-cases]

Observe whether project guidance was loaded before judging whether it was followed.
Vercel's separate [Next.js evaluation](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) illustrates this retrieval check; its result applies to the tested setup.

When examining your own workflow, connect each delegated task to its acceptance check and integration owner.
The comparison with a single agent must include failed attempts and human review, which the published activity counts do not always expose.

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
Try omitting “Start by reading the directory tour.” Keep “Never use real student records in tests” in both runs.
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
:ref[table:web-fleet-tasks] splits that work across four roles.

| Task                    | Web-specific responsibility                                                                            | Boundary and required output                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Contract scout          | Map routes, domain transitions, events, UI states, storage, and existing checks                        | Read-only; return file references, unknowns, and proposed contract decisions      |
| Interface implementer   | Build forms, loading, empty, success, and error states; preserve accessibility and responsive behavior | Own named UI files; return focused checks and screenshots or browser observations |
| Data implementer        | Implement persistence, valid transitions, event atomicity, API responses, and idempotency              | Own named server and data files; return API, migration, and invariant checks      |
| Verifier and integrator | Integrate both branches and exercise the complete user journey                                         | May repair only assigned integration defects; return browser evidence and limits  |

::caption[The book’s example of dividing the tracker work between four roles.]
::label[table:web-fleet-tasks]

Role names are illustrative.
Before assigning a task, specify its objective, allowed files and tools, expected output, validation commands, non-goals, owner, and stopping condition.
If two roles must edit the same shared contract, resolve that decision before they branch or reduce the fleet.
Separate Git worktrees are a useful starting point for concurrent writers.
Each gets its own working files, so an unfinished edit in one directory won’t change what the other agent builds.
What else do the two runs share?

Suppose both agents start a development server on the same port.
The second server fails to start, but the second agent’s browser check reaches the first server and passes.
Give each server a distinct port and check the revision it actually serves.
If both servers write to the same test database, clearing the first agent’s fixtures can still break the second agent’s test.
Separate the test data and output directories too.

### What if agents share a working tree?

:citet[ozayturk2026git] had two agents work in one Git tree on Python tasks from SWE-Bench Pro.
The system recorded each agent’s changes under its own identity and showed its partner recent commits, test results and errors.
Compared with two agents sharing the tree without those updates, the authors reported about 47% fewer destructive concurrent edits and about 20% lower cost per resolved task.
The coordinated pair also resolved more tasks than the single-agent baseline for both models tested.

How would you tell whether seeing a partner’s actions changed the next edit?
Try tracing a case where one worker renamed a field just before the other used it.
What information would the second worker need, and when would it need to arrive?

### How would you compare model assignments?

If you change both the model and the way you divide the work, which change deserves credit for a better result?
To study delegation, keep the model and routing policy fixed and disable delegation in the single-agent run.
To study model choice, keep the task graph fixed and change the model for one role.
Check which model actually handled each attempt, including any fallback after a failure.

### Research note — A clean merge is not a correct integration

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
Use :ref[table:fleet-decision-responsibility] to identify who can act at each stage.

| Stage     | Fleet work                                                                    | Authority and acceptance boundary                                                                |
| --------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Constrain | Settle the requirement, shared contract, task graph, and stopping rules       | Agents propose alternatives; the owner resolves ambiguity and authorizes the scope               |
| Generate  | Execute bounded tasks in isolated workspaces and integrate their outputs      | Agents act within declared files, tools, and budgets; the integrator owns the combined candidate |
| Validate  | Check focused results and the complete browser journey                        | Agents provide evidence and a proposed verdict; the accepting owner reviews failures and limits  |
| Revise    | Diagnose a mismatch, assign one correction, and update the contract or checks | The owner resolves any scope change; acceptance requires validation of the corrected revision    |

::caption[The book’s adaptation of Chapter 2’s development loop for a fleet.]
::label[table:fleet-decision-responsibility]

For example, an interface agent may discover that a requested field requires changing a shared event schema.
An agent could report: “This diff makes category mandatory.
The old client omits it and now gets a rejection.
I’ve paused the migration.
May I keep the field optional while the layout work continues?”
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

### When can the coordinator continue on its own?

Suppose you authorize a coordinator to fix the label layout.
It can ask a worker to reproduce the overflow, let another prepare a styling change and run the browser check against the integrated revision.
If the page still overflows, it can send the measured widths back for one more attempt.
You can let this loop run without writing a new prompt at each step.

Set a limit on time and model requests across the whole fleet.
Stop sooner if the same failure recurs without new evidence, a worker needs additional access or the proposed repair changes what users were promised.
For example, a proposal to shorten labels in storage requires a decision about the contract.
If the checks pass, the coordinator can return the revision and the evidence for human acceptance.

## What happens when coordination fails?

::label[practice-failure-and-correction]

In the tracker example, the screen displayed the right error while the application recorded an event it should have rejected.
If the reviewer had checked only the screen, both agents could have agreed the change was ready.
What would you inspect in your own application to catch a similar mistake?
% Web edition only
The optional correction lab below offers further practice with a small mismatch whose effect can be checked through the application.

### Field note — Different reviewers expose different blind spots

A colleague reviewed my work with a different model and found issues my usual reviewer had missed.
Other findings overstated a problem or reflected a design preference.
To decide which ones to act on, I had to ask what the software should do and which design would get it there most simply.

My impression is that different models pay attention to slightly different things.
What surprised me was how useful it could be to ask the same model to review the work again.
Once I agree with a finding, I usually ask the agent to fix it and then review the revised code.
I’ve found it worth repeating that cycle until a review turns up no new issues, especially with the latest foundation models I’ve tried.
That gives me a reason to stop the review.
The change still has to pass the checks that matter to its users. [Try the optional AI code review](/chapters/friction/#optional-ai-code-review)

### Field note — Correct the direction before the details

These days I rarely discard an agent’s work and start over.
I tend to resolve issues through feedback and further iteration.

I’m much more comfortable redoing a _spike_, an exploratory implementation I use to investigate an idea.
That work is speculative by nature.
Once I’ve learned what I wanted to learn, I can reconsider the implementation.

For user-interface work, I inspect the composition and interaction model before asking the agent to polish details.
A discovery prototype can tolerate more inconsistency; a production interface needs earlier review before a weak direction spreads.

Screenshots preserve the rendered state I am discussing.
I am also experimenting with shared browser sessions and feedback captured inside the application: attach my description to the UI state and location where the problem appears.
That remains a direction I am exploring, but it could make correction less dependent on reconstructing what I saw.

### Prepare a delegation packet

Imagine asking two agents to investigate different ways to store the tracker’s events.
Give each a disposable worktree and the same workload.
If both prototypes are discarded, which measurements and limitations would you keep in an [architecture decision record](/chapters/friction/#keep-a-decision-log)?

For the next task you delegate, put the instructions alongside the specifications or decision notes the agents already read.

```text
Task, source revision and expected observable outcome:
Inputs: actual files, contract and prior findings:
Allowed actions and files; forbidden changes:
Independent tasks and prerequisites:
Acceptance command and evidence it must establish:
Model, harness and limits; integration owner and takeover plan:
Worker updates: changed files, results, failures, unknowns and work location:
Harness updates: resource use and attempt records so far:
Integration owner at close: accepted or stopped, with evidence:
```

Fill in the assignment through the takeover plan before dispatch.
Update the worker and harness records after each attempt so a replacement can resume even if the final decision is still blank.

For a code change, name the editing boundary and the behavior the independent reviewer must check.
Do not infer completion from a worker's files alone: retain its handoff, unfinished work and failed checks.
Translate the packet into a [task graph](/concepts/#task-graph) rather than launching every named role automatically.
% Web edition only
For optional practice, rehearse a coordination pattern such as scout then plan, implement then review, or parallel scouts over independent subsystems.
State why the tasks are sequential or independent and who integrates the result.

### Who takes over when a worker goes silent?

In the label experiment the coordinator closed a worker that still reported itself as running.
The files had passed the checks, but request 61 had no final usage record.
We know it was sent and counted against the budget.
We don’t know how many tokens it produced.
What else would you need to establish before letting a replacement repeat the worker’s last action?

Assigning one worker to a task can prevent two workers from doing it.
It can also leave everyone waiting for the one worker who cannot respond.
In [Anthropic’s simulation of eight assistants](https://www.anthropic.com/research/multi-agent-governance), assigning an owner helped teams using Sonnet 5.5 complete requests exactly once.
When the assigned assistant was offline, most requests were still unfinished after four turns.
Suppose instead that a claim expires after five minutes and another worker can take over.
What does expiry tell the replacement about how far the first assistant got?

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

A focused check can pass while the complete user journey fails.
Two agents can agree because both overlooked the same failure.
Check the integrated behavior against the original request.
[Appendix C](/appendices/scalability-models/#lusser-s-law-and-the-reliability-chain) models detection and repair across a reliability chain.
::label[check-the-integrated-result]

:::details[Optional exercise — Find and correct a fleet integration fault]

Use a fault you encountered during integration, or try one example from :ref[table:fleet-correction-faults] in a disposable copy of a working revision.
Do not reveal the chosen fault to the diagnosing agent.

| Seeded defect                                       | Why local work may look correct                      | Web-visible or state-visible failure                                     |
| --------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------ |
| UI and API use different event or field names       | Each side's focused tests use its own vocabulary     | A user action appears successful but activity or summary does not update |
| An event is written before transition validation    | The valid-transition test remains green              | A rejected action still changes event history or derived counts          |
| A retried mutation has no idempotency boundary      | One request produces the expected record             | A network retry duplicates an event or transition                        |
| Interface and data agents changed the same contract | Both branches pass before integration                | The merged browser journey fails or displays a stale state               |
| The form still submits to a removed API route       | Unit tests call the current handler without the form | Submitting the form in the browser fails to create the work item         |

::caption[The book’s examples of defects to investigate in a disposable tracker revision.]
::label[table:fleet-correction-faults]

Which check passed even though the application was wrong?
Reproduce the failure through the browser and inspect the resulting state.
For example, after a rejected transition, check both the item and its activity history.
Ask the agent to explain where the behavior first diverged from the contract and propose one correction.
Run the same check before and after the repair, then repeat the original user journey.
What did the integrated check reveal that the agents’ separate checks missed?

:::
::label[correction-lab]

## Was the fleet worth it?

::label[how-did-your-fleet-compare-with-one-agent]

Return to :ref[table:label-comparison].
The single agent twice tried to edit the page through a shell command.
Both attempts failed because the shell interpreted parts of the edit as instructions.
The agent put the edit in a separate Python script, ran it successfully and inspected the diff.
Those attempts count toward its time and requests, just as the cancelled worker request counts toward the fleet’s allowance.

The fleet delivered a layout that fit the phone on this occasion.
We don’t know whether delegation caused that difference or how long either version would have taken to reach acceptance.
If you repeat the experiment, would you give both runs the narrow-screen check up front?
How would that change the question you’re studying?

### What did it cost to reach acceptance?

::label[measure-accepted-throughput]

Think back to a change you made with one agent.
Where did you expect a second agent to help?
What would you have to measure to tell whether it did?

Start with what each workflow delivered and which checks it passed.
In the task manager, when did someone first verify that the application rejected the action **without recording an event**?
If one run stopped at the error message, you have a gap in the evidence.
You cannot tell from the message alone whether that version worked.

For comparable work, look at three costs:

- **Elapsed time:** Stop at acceptance or when the run ends without it.
  Record “15 minutes, accepted” and “20 minutes, budget exhausted” separately.
  Both consume time; only one delivered an accepted change.
- **Human effort:** How much time did your team spend guiding, integrating, reviewing and correcting the work?
- **Model use:** How much did all the agents consume, including retries and failed attempts?
  State how you counted and where the records are incomplete.

Suppose you spend five minutes watching a run and steering it, then two minutes reviewing the finished change.
Starting your effort timer when the agent reports completion would miss five of the seven minutes.
If you switch to another project while the agent works, keep the elapsed clock running and count your attention where you actually spent it.

Two agents can also finish sooner while each builds the project and runs the full test suite.
To compare [energy use](/appendices/reproducible-environments/#measure-the-energy-cost-of-a-change), include work across all attempts needed to reach acceptance.
If you can measure only elapsed time and token counts, report those separately.
Neither tells you how much energy the run used.

For changes meeting the same quality requirements, a workflow is _Pareto-optimal_ among those tested if no alternative improves one of your measures without worsening another.
If one run is faster and another costs less, both could qualify.
Would your choice change if you also counted the time you spent guiding the agents?

% Web edition only
The [fleet trace debugger](/demos/#demo-fleet-trace-debugger) lets you match each tool attempt to its task.
::label[optional-extensions]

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

## Build and evaluate your own fleet

::label[project-artifact]

In the [Compare project](/project/compare/#what-counts-as-a-fleet), you build the Work Activity Tracker with a fleet (C) after building it with one small-model agent (B).
Start C afresh.
Before building, agree on the [fleet plan](/project/compare/#fleet-plan): who does what, which approved models and permissions they have, what they hand over and when they stop.
If you let a coordinator decide when to bring in workers, compare its actual assignments with your plan.
Record the models and routes used, including fallbacks.

Start with the [two-agent handoff](#two-agents-one-change) or integrate parallel contributions.
Using the same model as in B makes it easier to study what delegation changes.
If you also change models, explain how that might affect quality, time or cost.

Use your [records from B and C](/project/compare/#compare-one-agent-with-the-fleet) to explain where delegation saved time or added effort through human acceptance.
In C’s [evidence index](/project/compare/#what-to-do-and-submit), link your handoff plan and trace one correction from the build through the failed check or mistaken assumption, the repair, the rerun and human acceptance.
You need not introduce an extra defect.

If you explore the optional [supplied matched traces](/project/compare/#supplied-matched-single-agent-fleet-analysis), keep their results separate from your own observations.
These compare the same task under the same small-model configuration and routing policy.
Running your own matched pair or [varying the model for one role](/project/procedures/#compare-model-assignments) is optional.
One teammate submits the index with the [final Compare evidence](/project/deadlines/#what-goes-in-each-hand-in).
A second debugging finding and a formal workflow model are optional ways to investigate an open question.

## Summary

Dividing work can shorten the wait for independent tasks or give a reviewer a fresh look at a decision.
Both benefits depend on what the agents share and what each can check independently.
In the label experiment, the fastest implementation passed every supplied check and still broke the mobile layout.

Start with the smallest arrangement that can do the work.
Give each additional agent a purpose you can check, whether that’s exploring an alternative, implementing an independent part or challenging a shared assumption.
Compare the fleet with one agent on the same task.
Count all attempts and the time people spend steering, integrating, correcting and accepting the work.
Which contribution would you pay for again?

## References

::bibliography[]
