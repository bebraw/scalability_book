# Why are simple changes sometimes so hard?

Suppose you maintain a task tracker that records each change to a task as an event.
A coding agent takes five minutes to add a category filter to the tracker’s activity page.
From a fresh checkout, a reviewer spends twelve minutes recreating an event recorded before categories existed.
The query takes a few seconds to run.
Even with the filter off, the old event has disappeared.

Which part of that process would you speed up?
Which part would you insist on repeating before the change goes live?

## Why did a five-minute change take so long?

::label[find-where-the-filter-change-stalls]

The tests the agent ran all passed.
Every event in the team’s usual sample data had a category, so those examples couldn’t expose the problem with older events.

The reviewer saves two events as a _test fixture_, a known starting point for the check.
One predates categories.
The other belongs to **Maintenance**.
With both events visible, select **Maintenance**, then clear the filter.
Which events should appear at each step?

The old event should disappear and then return.
Even if both queries select the right rows, the browser could keep showing the filtered list.
The next reviewer can now repeat the sequence without reconstructing the data by hand.

**[Development friction](/concepts/#development-friction)** is the resistance a team feels when trying to set up, understand, change, test, review, deploy, or operate an application.
Some of that work protects users.
The reviewer found a regression because someone took the trouble to check compatibility.

### Trace the filter from the browser to production

::label[trace-one-web-change-from-the-browser-to-production]

To support the filter, the event tracker needs an optional category for each event.
Follow the change from the form to the running service.

1. **Submission form:** label the category control and leave the event uncategorized when the user leaves it blank.
2. **HTTP contract:** extend the event representation without breaking an older client or independently implemented consumer.
3. **Validation:** apply the same allowed values and defaulting rules at the untrusted-input boundary.
4. **Storage:** persist the category, account for existing events, and decide whether a migration or backfill is required.
5. **Feed:** clearing the filter shows all authorized categories, including uncategorized events.
   Preserve ordering, pagination and the empty state.
6. **Cache:** include the filter in the cache identity and invalidate or tolerate previously derived representations.
7. **Deployment:** run compatible versions together, observe the new path, and preserve a safe way to stop or reverse the change.

Even when the query and the cache live in one module and deploy together, they need different checks.
If a filtered view shows the wrong events, the query might have selected the wrong rows, or the cache might have served the result of a different filter.

To distinguish those causes, trace the failing request’s filter, cache key and hit or miss.
On a hit, compare the filter recorded when the entry was filled with the one requested now.
On a miss, compare the query’s event IDs with the response and screen.

Friction becomes visible when the path is hard to trace, the same rule has several unsynchronized definitions, a local check cannot exercise the changed boundary, or a deployment makes earlier assumptions costly to recover.
If you’ve worked on a similar filter, which step took longer than you expected?

An independently built client can expose assumptions that the provider's own tests share with its implementation.

:::details[Optional exercise — Probe an API with temporary clients]

A CSV export reports success but contains only two rows.
Use the [temporary clients](/explore/temporary-api-consumers/) to check the API independently of the application.
Which observation would distinguish a server defect from a client that stopped after the first page?
:::
::label[probe-an-api-with-temporary-clients]

## Where does friction come from?

::label[recognize-where-friction-appears]

:citet[brooks1987silver] distinguished the difficulties inherent in a software problem from those introduced by the way we solve it.
Somebody has to decide what an omitted category means.
Having to search three repositories to find out what the team decided is a difficulty we’ve introduced ourselves.

In a controlled study with 17 participants and a field study with ten industrial engineers, :citet[bradley2022friction] examined how developers translated goals into actions their tools supported.
Developers often had to locate and combine resources as they discovered what the task required.
Our reviewer’s goal was simple: open the feed as a long-standing user would see it.
Imagine having to find an older release, install it, create an event and upgrade the database each time you want to see that feed.

The developer experience framework of :citet[noda2023devex] suggests three questions to ask the reviewer:

- **Feedback loops:** How long after changing the query did you learn whether the old event survived?
- **Cognitive load:** Which rules about missing values, access and ordering did you have to keep in mind at once?
- **Flow state:** Could you follow the problem through to a solution?
  If you switched tasks while waiting, how did you pick up where you left off?

An agent might reconstruct the environment for you.
That could free your attention while leaving the twelve-minute wait intact.
The fixture could shorten the wait too, but would it tell you whether the upgrade itself still works?

### What documented web-development cases reveal

Which team in :ref[table:documented-web-friction-cases] faced a delay you recognize from your own work?
Each organization describes its own experience.
These accounts can suggest what to investigate in your project, but they lack the controls you’d need to predict the same gains.

| Team and problem                                                                                                                            | What the team reported                                                                                                  | What would you check?                                |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [Spotify](https://engineering.atspotify.com/2020/8/how-we-improved-developer-productivity-for-our-devops-teams): coordinating project setup | Automating setup cut the time to first build and deployment from 14 days to 5 minutes.                                  | Which handoffs delayed the first deployment?         |
| [GitHub](https://github.blog/engineering/infrastructure/githubs-engineering-team-moved-codespaces/): rebuilding environments                | After cutting setup from 45 to 5 minutes, GitHub prepared environments in advance to reduce the wait to 10 seconds.     | What work still runs for an unused environment?      |
| [Shopify](https://shopify.engineering/shopify-monolith): finding dependency violations                                                      | Static analysis took minutes where call-graph analysis took over an hour.                                               | Which dependency rule could you check during review? |
| [Stripe](https://stripe.com/blog/online-migrations): migrating live subscriptions                                                           | Writing to both models let the team move reads and writes in stages while serving customers.                            | When could the old model safely disappear?           |
| [Slack](https://slack.engineering/circuit-breakers/): overloaded test infrastructure                                                        | After deferring or dropping work under pressure, Slack reported two years without cascading internal tooling incidents. | Which failures came from the test infrastructure?    |

::caption[The book’s interpretation of the five engineering teams’ accounts linked in the first column.]
::label[table:documented-web-friction-cases]

GitHub’s ten seconds measure the developer’s wait.
Preparing an environment still consumes machine time even if no developer ever opens it.

In Stripe’s case, keeping two representations up to date helped the team change the system safely.
When would maintaining two copies become a burden?

## When does a shortcut become technical debt?

Suppose the team copies the allowed categories from the server into the browser to get a prototype ready for a demonstration.
It takes a minute and the demonstration goes well.
Next week someone adds **Training** on the server.
The browser rejects it.

:citet[cunningham1992wycash] compared shipping an early implementation to borrowing money.
You can use what you learn from working software to improve its design.
Until you do, the extra effort of working around its limitations is the _interest_ on your **[technical debt](/concepts/#technical-debt)**.

Each time the categories change, the team pays interest in time spent finding disagreements, fixing the second list and checking for other copies.
Repaying the debt might mean generating both lists from one definition.
The team can take on that debt deliberately, or discover it much later when a customer reports a rejected value.

In a longitudinal study involving 43 developers, :citet[besker2019debt] found that participants attributed an average of 23% of their working time to waste caused by technical debt.
Additional testing was the most common extra activity.
These were developers’ estimates.
Which checks in our example would still be necessary with one definition?

If you’re retiring the prototype tomorrow, you might never recover the cost of generating the lists.
If several teams change them every week, look at the last few changes and estimate the extra work per change.
How often would you have to pay that cost before you’d prefer to fix the design?

### Find the commitment point

Even a perfectly maintained list can be expensive to remove once customers have categorized their events.
What do you owe those customers if you decide to retire the feature?

In a study of ten open-source database applications, researchers found that schema revisions often went hand in hand with changes to the code that depended on them :citep[qiu2013coevolution].

For the category change, the **[commitment point](/concepts/#commitment-point)** arrives when a code revert alone can no longer preserve the behavior and information users rely on.
This may occur when persistent production data adopts the new representation, an independently deployed consumer relies on the extended contract, a queued job carries the new value, or a cached artifact can outlive the deployment.
Beyond that point, reversal becomes a coordinated change involving compatibility, migration, invalidation, reconciliation, or communication.

Before that point, reverting the code may be enough.
As the change approaches production, mixed-version tests and a staged rollout can keep old and new consumers working during an expand-and-contract migration.
Suppose we want to retire category input.
Readers with access to an event must still see its saved category, and older clients must still be able to submit without one.

Rehearse the reversal on disposable data.
Create events with and without categories and try the previous reader on both.
Can it still show the saved values?
List the clients and queued jobs that send categories, who can migrate them and how long that will take.
Keep supporting them during migration.
Then try both submissions again.
An omitted category should work; a new category should get an explicit rejection.
Record the observed results and what remains uncertain at production volume.

The [Reality chapter](/chapters/reality/) returns to compatibility, migration, rollback, and fix-forward under production pressure.

### Plan soft and hard decisions

To judge **[decision reversibility](/concepts/#decision-reversibility)**, ask what it would take to undo the choice safely.
Trying a category representation on an isolated branch is a **soft decision**.
Only the code and test data on that branch need to change.
It becomes a **hard decision** when changing it requires migrating stored events or coordinating with people who maintain independent clients.
The terms are related to the [one-way/two-way-door distinction](https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders), but reversal cost can rise gradually as dependencies accumulate.

A hard decision can be worth making.
Before committing, record who or what will depend on the choice, what evidence justifies that cost, and how you would check that a reversal succeeded.
While an isolated trial can still answer the question, keep the choice soft.

### Keep a decision log

Preserve that reasoning in a **[decision log](/concepts/#decision-log)** so a future contributor can understand why a choice was made and when to reconsider it.
An **Architecture Decision Record (ADR)** is one format for a consequential architecture choice.
[Michael Nygard's ADR approach](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) records context, decision, status, and consequences, retaining superseded records with a link to their replacement.

The example in :ref[table:category-decision] also records the alternatives considered, supporting evidence, owner, current reversibility and a condition for revisiting the choice.
Acceptance and implementation status answer different questions from reversibility: an accepted decision can remain soft, and implementing it may create dependencies that make it hard.

| Record field               | Illustrative category decision                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Context and choice         | Trial an optional category field to support filtering while preserving existing events.                                                |
| Alternatives and rationale | Defer the field or introduce it now; use the bounded trial to test the change path before committing.                                  |
| Status and owner           | Accepted for an isolated trial; the team must review the evidence before production adoption.                                          |
| Evidence and consequences  | Old client submitted an uncategorized event in the trial; migration and reading categories after rollback remain untested.             |
| Reversibility              | Soft in the isolated branch; harder once production data and independent clients depend on the representation.                         |
| Revisit condition          | Review before production adoption, or when a failed compatibility check challenges the choice; name the migration needed for reversal. |

::caption[The book’s example of a decision record for the category trial, adapted from Nygard’s format.]
::label[table:category-decision]

Use the project's existing decision record or log rather than creating a separate reporting bundle.
When evidence changes the choice, record the new rationale and link the earlier decision so the history of the commitment remains visible.

### Would you share these three servers?

In the [course project](/project/), teams build the same application three times, using a large-model agent (A), a smaller-model agent (B) and a group of agents (C).
The original course starter shipped three byte-for-byte identical copies of `server.mjs`, one for each build.
Each serves the `index.html` beside it and invites the team to replace the stub with its chosen stack. [Read one copy](https://github.com/bebraw/scalability_book/blob/714cf8625709991a2a58bdd5e67b92b8a623a01b/course-tools/project-starter/projects/01-establish/server.mjs)

1. A teammate proposes extracting a shared server so a fix reaches all three projects.
   Would you accept the change?
   Give one consequence and say how confident you are about why the copies exist.
2. Read the original decision, especially the alternative **Share application code across phases or evolve A into B and C**. [Read ADR-062](https://github.com/bebraw/scalability_book/blob/714cf8625709991a2a58bdd5e67b92b8a623a01b/docs/adrs/implemented/ADR-062-provide-a-course-starter-with-independent-phase-stubs.md#share-application-code-across-phases-or-evolve-a-into-b-and-c)
3. Revisit your answer.
   Even if your recommendation stayed the same, which reason can you now attribute to the authors?
   Which claims would you still need to check in the code?
4. Suppose all three servers need the same bug fix tomorrow.
   What would be easier with one shared server?
   Now suppose only the second implementation needs to change.
   How would you check that the first still provides an independent baseline?
   Would you share the code, keep the copies or change only how you test them?

Name a future change that would be costly to repeat across all three projects and another that would be harder if they shared one implementation.

## How do agents change development friction?

::label[agents-can-move-friction-rather-than-remove-it]

Give a coding agent the three starter servers and ask it to propose how to handle a bug shared by all three.
Tell it that changing B must leave the baseline for A intact.
Before accepting the proposal, try a change that belongs only in B and check which files and behavior change in A.
If the agent needs a reminder about independence, where could you record that constraint for the next contributor?

Within one project, suppose the agent copies the feed’s category filter into the summary view.
If the original filter silently drops uncategorized events, which results will you have to check after the fix?

### Make ownership and contracts traceable

When several layers enforce a category rule, identify which one settles a disagreement.
The browser may give immediate feedback, but the server-side input boundary owns acceptance.
The database may constrain stored values, but the [application contract](/concepts/#contract) owns what consumers are promised.
The cache may copy a representation, but it does not own the authoritative event.

If the specification permits a value the database rejects, start with the agreed contract.
Correct the constraint or agree on a contract change with affected consumers before restricting input.
Keep duplicate enforcement mechanically connected where possible—for example, generate types from a schema or run the same contract examples against independent implementations.
The same rule can appear in several files as long as a contributor can tell which definition to change and detect when the copies disagree.

### How much work does it take to find a rule?

An agent can help you try a stack your team has never used.
Ask a teammate to find and change the category rule in both versions of the tracker.
Which clues helped them find the right place?
::label[compare-a-new-stack]

Two changes can pass the same tests yet take different amounts of work to produce.
In a preprint, :citet[trivedi2026cleanliness] compared two versions of each of six repositories on 33 tasks using Claude Code with Sonnet 4.6.
Across 660 trials they found no meaningful difference in pass rate.
On the versions they classified as cleaner, the agent used 7–8% fewer tokens and revisited files 34% less often.
What would you have missed if you’d recorded only whether the tests passed?

An agent might be looking for a rule it lost track of, or checking that its edit worked.
In the tracker, can a new maintainer find the allowed categories in one validation module, or must they compare conditions scattered through several handlers?
::label[compare-the-same-change]

Token counts can help explain an inference bill.
To investigate energy use, [Appendix A](/appendices/reproducible-environments/#measure-the-energy-cost-of-a-change) distinguishes the work of developing software from the recurring cost of running it.
What would you have to measure to include the tests an agent reruns after each edit?

### Field note — When the code starts accumulating

In [Kirjolab](/case-studies/kirjolab/) the first sign was easy to spot.
A significant share of the code had accumulated in a few modules.
One TypeScript file had grown to 12,495 lines.
To follow what happened after an editor action, I had to trace event bindings, rendering and the coordination of several features through that one file.

That’s why I integrated [Fallow](https://fallow.tools/docs/explanations/health/) into Vibe Template.
I use it to identify code that may be hard to follow, duplication and dependencies worth investigating.
I kept the [diagnostics advisory](https://github.com/bebraw/vibe-template/blob/7c83637083247440a9fa11e4d799d6f58373b6bf/docs/adrs/implemented/ADR-033-add-advisory-fallow-diagnostics.yaml).
The size of the file caught my attention.
Deciding where to split it meant understanding which parts needed to change together.

### A boundary discovered across projects

::label[field-note-a-boundary-discovered-across-projects]

A manuscript editor and a presentation tool can use the same code to read a paper.
If an author corrects a source annotation in the editor, should an existing presentation change too?
The [Kirjolab case study](/case-studies/kirjolab/#what-i-would-do-differently) explores the difference between sharing a parser and sharing the records it produces.

For an optional investigation, try a static analysis tool on one of your implementations.
Pick a finding and describe a change it might make difficult.
Can you trace a recent edit that supports your prediction?
What would persuade you to leave the code alone?

## How much verification is enough?

::label[reduce-friction-without-hiding-the-boundary]

Verification asks whether the software meets its specification.
A check that the filter returns every matching event helps answer that question.
Validation asks whether the filter lets people find what they need.
Which question would another automated test help you answer, and when would you want to watch someone use the filter?

### Field note — When verification becomes the bottleneck

At one point, Vibe Template had become very slow to work with.
I’d introduced checks to help me assess the quality of the code agents produced.
Looking at each check on its own, I could explain why I wanted it.
Looking at all the checks together, I had to ask how often I was paying for the same information.

For example, the local quality checks already ran browser tests.
Replaying the continuous integration (CI) workflow locally meant starting a container, preparing dependencies and running many of those checks again.
I wanted to know whether a clean installation worked.
How often did I need to repeat it while editing a function?

### What did the extra run tell us?

The template’s decision records let us reconstruct two separate delays.
On GitHub, even a change confined to documentation triggered browser and mutation tests.
Mutation testing introduces small changes to the code to see whether the tests detect them.
In [measurements recorded in July 2026](https://github.com/bebraw/vibe-template/blob/7c83637083247440a9fa11e4d799d6f58373b6bf/docs/adrs/implemented/ADR-039-skip-expensive-ci-for-non-runtime-changes.yaml), the mutation job determined when the workflow finished.
It took about 109 seconds, including 73 seconds for mutation testing and 19 for installing dependencies.

The team could skip those expensive jobs when **every** changed file belonged to a known set of paths that couldn’t affect the runtime.
The fast checks still ran.
If the classifier couldn’t determine what changed, the expensive jobs ran too.
Would you put this book’s Markdown files on such a list, given that they can include interactive exercises?

Locally, [incremental mutation testing](https://github.com/bebraw/vibe-template/blob/7c83637083247440a9fa11e4d799d6f58373b6bf/docs/adrs/implemented/ADR-028-use-incremental-local-mutation-gate.yaml) let later runs reuse earlier results.
The first run still had to do all the work.
In July, [local mutation testing became optional](https://github.com/bebraw/vibe-template/blob/7c83637083247440a9fa11e4d799d6f58373b6bf/docs/adrs/implemented/ADR-043-make-local-mutation-opt-in.yaml) and [workflow replay was narrowed](https://github.com/bebraw/vibe-template/blob/7c83637083247440a9fa11e4d799d6f58373b6bf/docs/adrs/implemented/ADR-046-scope-local-agent-ci-to-workflow-sensitive-changes.yaml) to changes that could affect the workflow or its environment.
By December, [local replay was optional too](https://github.com/bebraw/vibe-template/blob/7c83637083247440a9fa11e4d799d6f58373b6bf/docs/adrs/implemented/ADR-086-make-workflow-replay-optional.yaml).
Browser upgrades still needed checks in a matching Linux container because a screenshot regression had surfaced on that platform.

The 109 seconds describe a job on GitHub.
How would you measure the time a developer saved locally?

### Treat the environment as a versioned input

Ask someone new to the project to run the filter check from a fresh checkout.
Which tool versions, services and configuration did they need?
Record those requirements alongside the code, supply secrets at runtime and try the instructions again.
[Appendix A](/appendices/reproducible-environments/) explores how much of that environment you can reproduce.

### Match feedback to the changed boundary

When you change which category values are allowed, a focused validation test can tell you within seconds whether the rule works.
You still need to know whether older clients can send events, existing rows survive the migration, and users see the right events when they select a filter.
An HTTP contract check, a migration test, and a browser check answer those questions.
Checking the deployed service tells you what the cache actually serves during rollout.
Put the quickest informative check early enough to guide the edit, and identify the checks you need before accepting the change.

How do you know when to stop asking an agent for another review?
Count the findings you can independently confirm and the time you spend checking them.
Decide whether another review is worth that time given the remaining risk.

Suppose the team runs the build and core transition tests on every contribution.
The category change also needs a migration rehearsal with old records because it changes stored events.
:ref[table:feedback-ladder] separates the evidence needed during implementation from the more expensive evidence needed at a changed boundary or release decision.

| Stage             | Evidence returned                                                             | Typical cost          | When it is required                                          |
| ----------------- | ----------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------ |
| Focused           | One behavior or local invariant                                               | Seconds               | During implementation                                        |
| Affected          | Likely consequences of changed files                                          | Seconds to minutes    | Before sharing the change                                    |
| Baseline          | Build and core transition tests                                               | Minutes               | Before accepting non-trivial work                            |
| Boundary-specific | Browser, clean install, workflow, performance, security, or mutation evidence | Potentially expensive | When that boundary changed or release confidence is required |

::caption[The book’s example of how a team could schedule checks for the tracker. Timings are illustrative.]
::label[table:feedback-ladder]

Name the purpose of each stage and choose the commands accordingly.
Measure both time-to-first-useful-failure and total readiness time.
If a slow check repeatedly catches problems that no earlier stage sees, consider whether a cheaper focused signal can move that feedback forward without weakening the final gate.

:::details[Optional exercise — Try an AI code review]

Pick one small change in your team’s current build and note its revision and expected behavior.
Give the diff to the assigned agent for a read-only review.
Ask it to identify one case where the change could break that behavior, point to the code behind its prediction and suggest a check.
It can also report that it found no defect.

For example, your restart test passes with one workspace.
A reviewer suspects that saving a second workspace overwrites the first.
Before changing the code, create two workspaces with distinct names in a disposable store, restart with the same store and list them.
If both names survive, that result challenges the finding.
If one disappears, inspect the saved data to see whether it was overwritten or the list simply omitted it.

If you use this review as phase evidence, put the agent’s claim beside your observation and your decision to accept the change, revise it or investigate further.
If the agent found nothing, record one case you checked yourself.
For discussion, did the review uncover anything your existing checks missed?
How much time did you spend verifying it, and how many tokens did the review use if your tool reports them?
:::
::label[optional-ai-code-review]

## How do agents change the economics of software?

### Field note — What can one developer afford to build?

With coding agents, I could afford to turn some of this book’s questions into interactive exercises.
Now when I revise a chapter, I have to check whether the exercises still accept the right answers.
Which questions are worth turning into software?

### What counts as a saving?

Suppose you maintain those exercises.
You find that several accept an answer even when a student leaves the input blank.
How would you estimate the cost of finding every affected exercise, correcting it and checking that valid answers still work?

[Shopify reports](https://shopify.engineering/river-vulnerability-remediation) that its backlog of open dependency security issues fell by about 70% in the first eleven days of its automated workflow.
Roughly two-thirds of the resolutions came from merging fixes.
The rest involved confirming that issues were obsolete or already fixed elsewhere.
Counting patches alone would miss the work of establishing which reports still needed attention.

What else would you need to know to estimate how much the team saved over the following year?

Even the time to finish a given task can increase.
In a randomized study, :citet[becker2025productivity] assigned 246 tasks in familiar repositories to conditions where 16 experienced open-source developers could or couldn’t use early-2025 AI tools.
Tasks took 19% longer on average when the tools were allowed.
The researchers later described how difficult it had become to recruit developers willing to work without those tools and to include tasks they would undertake only with AI assistance :citep[becker2026productivityupdate].

Where would this book’s interactive exercises appear in a study limited to tasks a developer would attempt either way?
If each exercise gets cheaper to maintain and you add dozens more, what happens to your total maintenance budget?

## Did the improvement actually help?

::label[did-the-change-save-work]

Suppose two versions of the filter meet the same acceptance criteria, and one takes half as long to implement.
How much sooner can you release it?
Follow the whole [feedback loop](/concepts/#feedback-loop), from clarifying the request through editing, checking, review and any corrections.
::label[audit-the-event-tracker-workflow]

{{ import "exercise:friction-cycle" }}

Finishing sooner and spending less effort are different outcomes.
If two people review a change together for ten minutes, ten minutes pass and the team spends twenty person-minutes.
If the change then waits an hour for a test machine, that hour delays the release even if nobody works on it.

Suppose the same review takes 18 person-minutes with manual setup and 12 with a script.
Writing the script took another eight person-minutes.
How many reviews would it take to recover the time spent writing the script?

The first run cost 20 person-minutes, two more than before.
If the saving holds and the script needs no maintenance, two runs cost 32 person-minutes instead of 36.

The second review might also go faster because the reviewer knows the setup by then.
Give two new reviewers the same pair of tasks in the same order.
Have one start with the script and the other with manual setup, then swap methods for the second task.
Start each task from a fresh checkout and time setup separately.
Does the saving follow the script or the second attempt?
If both reviewers get faster on the second task, it may simply be easier.
Try reversing the task order with another pair of reviewers.

## Investigate friction in your own project

::label[project-artifact]

Identify one place where work slowed down.
For the [course project](/project/challenge/), record it in your phase evidence index.
Point to a failed command, a [peer review](/project/procedures/#review-another-team-s-application) comment or another record that shows what happened.
::label[record-one-evidenced-bottleneck]

What does the record tell you about time spent working, redoing work or waiting?
If it shows only elapsed time, leave the effort unknown.
::label[exercise-identify-one-bottleneck]

What did you try, and what happened?
Did the change save work or pass it on to someone else?
If you deferred a change, explain why and what you would check next.

For example, if the reviewer had to ask how to run a check, cite that exchange as evidence of setup friction.
To find out whether revised instructions helped, check whether someone can now run it without asking.

## Summary

To understand why a small change takes so long, separate the effort of making it from the time spent preparing, waiting and correcting mistakes.
Some of that effort protects users.
The reviewer who recreated an old event caught a compatibility problem.
Saving the test data makes that protection cheaper to repeat.

When a shortcut saves time today, ask which future change might make you pay interest.
When an agent makes a new feature affordable, ask who will maintain it.
To find out whether you’ve made development easier, follow the work through review and release.
What happened to the waiting time, the human effort and the mistakes you caught?

## References

::bibliography[]
