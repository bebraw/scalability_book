# How does development friction limit web projects?

A web application can become hard to change long before it runs out of capacity.
A user asks for a filter on the activity page.
From the browser it looks like one new control.
For the developer, the change can reach all the way back to records written before the filter existed.
Which steps help the team ship that change safely, and which just make it take longer?

## Trace one web change from the browser to production

**[Development friction](/concepts/#development-friction)** is the resistance a team feels when trying to set up, understand, change, test, review, deploy, or operate that system.
[Technical debt](/concepts/#technical-debt), hidden dependencies, and slow feedback all contribute.
Some steps earn their cost.
A compatibility check can reveal that old records disappear even when the filter is off.
A day spent reconstructing an undocumented test environment delays that discovery.

To support the filter, the event tracker needs an optional category for each event.
Follow the change from the form to the running service.

1. **Browser form:** add a control, preserve accessible labels and error states, and decide what an omitted category means.
2. **HTTP contract:** extend the event representation without breaking an older client or independently implemented consumer.
3. **Validation:** apply the same allowed values and defaulting rules at the untrusted-input boundary.
4. **Storage:** persist the category, account for existing events, and decide whether a migration or backfill is required.
5. **Query and view:** filter without changing authorization, pagination, ordering, or the empty state.
6. **Cache:** include the filter in the cache identity and invalidate or tolerate previously derived representations.
7. **Deployment:** run compatible versions together, observe the new path, and preserve a safe way to stop or reverse the change.

Several stages can live in one module and deploy together.
They still need different checks.
If a filtered view shows the wrong events, the query might have selected the wrong rows, or the cache might have served the result of a different filter.
Inspecting the query result helps distinguish the two.

Friction becomes visible when the path is hard to trace, the same rule has several unsynchronized definitions, a local check cannot exercise the changed boundary, or a deployment makes earlier assumptions costly to recover.
The category change is an illustration and can serve as an optional controlled comparison: ask what the same request costs in implementations A and B.

An independently built client can expose assumptions that the provider's own tests share with its implementation.
% Web edition only
The [optional API-consumer investigation](/explore/temporary-api-consumers/) probes a fixed contract with temporary CSV and summary clients, then separates provider defects from consumer mistakes and confusing documentation.

> **Sustainability angle**
>
> Friction creates repeated work.
> Slow setup, flaky tests, confusing documentation, and unclear code make humans and agents rerun commands, regenerate changes, and spend more compute to reach the same result.
> Developer experience therefore has an indirect resource cost.

## Find where the filter change stalls

::label[recognize-where-friction-appears]

Suppose a reviewer wants to check whether the feed still shows events recorded before categories existed.
From a fresh checkout, it takes twelve minutes to recreate an old event and a few seconds to run the query.
With the filter off, the old event disappears.
The sample data the team usually tests with gives every event a category, so the existing checks missed the regression.

The reviewer saves the old event alongside a categorized one in a test fixture.
Selecting the category should hide the old event, and clearing the filter should bring it back.
Why test the whole sequence?
Both queries can return the right results while the browser keeps showing the filtered list.
A teammate can now repeat the check from a fresh checkout without recreating the data by hand.

Where did the review time go?
Preparing the data took most of it.
The compatibility check earned its place because it caught a user-visible error.
On the next fresh checkout, time how long it takes to reproduce that error with the fixture.

## What documented web-development cases reveal

The accounts below were published by the organizations that performed the work.
They are useful evidence about particular systems, not controlled comparisons or transferable performance promises.
Follow the links for the architecture and migration details, then use the transfer question to examine the event tracker.

| Documented case                                                                                                                                     | Friction exposed                                                                                                                  | Intervention and reported result                                                                                                                                                     | Transfer question for the event tracker                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [Spotify Golden Paths, Backstage, and Tingle](https://engineering.atspotify.com/2020/8/how-we-improved-developer-productivity-for-our-devops-teams) | Creating a web project required manual coordination across a repository, cloud project, CI/CD, documentation, and other engineers | Spotify automated a common path for websites and backend services and reports reducing setup to a first build and deployment from about 14 days to under five minutes                | Which repeated setup and deployment decisions can become a maintained project path?                        |
| [GitHub.com development in Codespaces](https://github.blog/engineering/infrastructure/githubs-engineering-team-moved-codespaces/)                   | Local environments and branch changes became brittle as dependencies, services, and schemas changed                               | GitHub used declared environments, cached dependencies, and prebuilds, reporting that GitHub.com environment creation fell from 45 minutes to 10 seconds                             | Which environment assumptions should be versioned, rebuilt, or replaced instead of repaired by hand?       |
| [Shopify's modular Rails monolith](https://shopify.engineering/shopify-monolith)                                                                    | Hundreds of developers needed understandable ownership and dependency boundaries without stopping feature work                    | Shopify replaced call-graph analysis taking over an hour with Packwerk static analysis taking a few minutes, allowing dependency violations to become pull-request feedback          | Which dependency or ownership rule would make the category change easier to locate and review?             |
| [Stripe's online subscription migration](https://stripe.com/blog/online-migrations)                                                                 | A data-model change had to preserve availability and accuracy across hundreds of millions of live objects                         | Stripe staged the change through dual writes, moving read paths, moving write paths, and removing the old model while the service remained operational                               | At which step does the data change become a coordinated migration rather than an ordinary code revert?     |
| [Slack's CI/CD circuit breakers](https://slack.engineering/circuit-breakers/)                                                                       | Test traffic, queues, retries, and dependency overload caused misleading failures and cascading disruption                        | Slack deferred and shed test work under pressure, reporting no cascading internal-tooling incidents during the following two years while its time-to-test-results metric held steady | When would delaying or selecting a check return more trustworthy feedback than running everything at once? |

::caption[Documented cases interpreted as forms of web-development friction.]
::label[table:documented-web-friction-cases]

Take the migration question back to the tracker.
If you remove the filter tomorrow, what happens to the categories users entered today?

## Find the commitment point

In a study of ten open-source database applications, researchers found that schema revisions often went hand in hand with changes to the code that depended on them :citep[qiu2013coevolution].

For the category change, the **[commitment point](/concepts/#commitment-point)** is the first moment when an ordinary code revert no longer restores the prior state.
This may occur when persistent production data adopts the new representation, an independently deployed consumer relies on the extended contract, a queued job carries the new value, or a cached artifact can outlive the deployment.
Beyond that point, reversal becomes a coordinated change involving compatibility, migration, invalidation, reconciliation, or communication.

Before that point, reverting the code may be enough.
As the change approaches production, mixed-version tests and a staged rollout can keep old and new consumers working during an expand-and-contract migration.
Once users have saved categories, a rollback plan must say what happens to those values and what older clients will see.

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

For this course, also record the alternatives considered, supporting evidence, owner, current reversibility, and a condition for revisiting the choice.
Acceptance and implementation status answer different questions from reversibility: an accepted decision can remain soft, and implementing it may create dependencies that make it hard.

| Record field               | Illustrative category decision                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Context and choice         | Trial an optional category field to support filtering while preserving existing events.                                                |
| Alternatives and rationale | Defer the field or introduce it now; use the bounded trial to test the change path before committing.                                  |
| Status and owner           | Accepted for an isolated trial; the team must review the evidence before production adoption.                                          |
| Evidence and consequences  | Link tests for uncategorized events and older clients; note the compatibility obligation introduced by storing the field.              |
| Reversibility              | Soft in the isolated branch; harder once production data and independent clients depend on the representation.                         |
| Revisit condition          | Review before production adoption, or when a failed compatibility check challenges the choice; name the migration needed for reversal. |

Use the project's existing decision record or log rather than creating a separate reporting bundle.
When evidence changes the choice, record the new rationale and link the earlier decision so the history of the commitment remains visible.

:::details[Optional exercise — Would you share these three servers?]

The original course starter shipped three byte-for-byte identical copies of `server.mjs`, one for each project.
Each serves the `index.html` beside it and invites the team to replace the stub with its chosen stack. [Read one copy](https://github.com/bebraw/scalability_book/blob/714cf8625709991a2a58bdd5e67b92b8a623a01b/course-tools/project-starter/projects/01-establish/server.mjs)

1. A teammate proposes extracting a shared server so a fix reaches all three projects.
   Would you accept the change?
   Give one consequence and say how confident you are about why the copies exist.
2. Read the original decision, especially the alternative **Share application code across phases or evolve A into B and C**. [Read ADR-062](https://github.com/bebraw/scalability_book/blob/714cf8625709991a2a58bdd5e67b92b8a623a01b/docs/adrs/implemented/ADR-062-provide-a-course-starter-with-independent-phase-stubs.md#share-application-code-across-phases-or-evolve-a-into-b-and-c)
3. Revisit your answer.
   Even if your recommendation stayed the same, which reason can you now attribute to the authors?
    Which claims would you still need to check in the code?
4. Suppose all three servers need the same bug fix tomorrow. What would be easier with one shared server?
   Now suppose only the Challenge implementation needs to change. What would you check to make sure Establish still provides an independent comparison?
   Given those two cases, would you share the code, keep the copies, or change only how you test them? Explain your choice.

:::
::label[would-you-share-these-three-servers]

A diff can show what changed without explaining why. :citet[karan2026architecturaldecisions] gave four models commit messages and diffs for 30 architectural decisions.
In the authors’ review of Gemini’s answer for a Hadoop scheduler change, it identified the classes involved and missed the reason for the refactor.
The engineer who filed the issue explained that calculating a user limit took a write lock on every heartbeat. [Hadoop issue YARN-5889](https://issues.apache.org/jira/browse/YARN-5889)

## Reduce friction without hiding the boundary

### Treat the environment as a versioned input

Declare a path from a fresh checkout to a running application and its baseline checks, including toolchain versions, services, configuration names, supported platforms, and resource limits.
Inject secrets at runtime and name external dependencies that the declaration cannot reconstruct.

Use the cross-team audit to record setup time, failures, retries, and undocumented intervention.
Replay repairs from fresh state.
[Appendix A](/appendices/reproducible-environments/) develops the audit and distinguishes declared setup, isolation, and bit-for-bit reproducibility.

### Make ownership and contracts traceable

The category path should have one understandable owner for each rule even if several layers enforce it.
The browser may give immediate feedback, but the server-side input boundary owns acceptance.
The database may constrain stored values, but the [application contract](/concepts/#contract) owns what consumers are promised.
The cache may copy a representation, but it does not own the authoritative event.

Record those responsibilities in the architecture, specification, schema, types, and tests that future developers and agents are likely to inspect.
Keep duplicate enforcement mechanically connected where possible—for example, generate types from a schema or run the same contract examples against independent implementations.
The aim is not to place every rule in one file; it is to prevent several files from silently becoming competing authorities.

### Agents can move friction rather than remove it

An agent can help you try a stack your team has never used.
The cost of that choice includes the work someone else will have to do to maintain it.

:::details[Optional exercise — Compare a new stack with a familiar one]

Build one small feature and compare it with a familiar implementation using the same behavioral tests, performance targets, and resource limits.
Ask a teammate to explain the code and make a change, then record the tools they needed and how they could roll back the change.
Weigh the measured benefit against the work of maintaining and operating the stack.
:::
::label[compare-a-new-stack]

#### Field note — A boundary discovered across projects

Agents helped me expand Slideotter before its product and backend responsibilities had settled.
When Kirjolab also needed to read research papers, the two projects had a reason to share code.
Slideotter now uses Kirjolab’s paper-import package to read a paper and keeps the author’s decision about what belongs in the talk.
Sharing a library settled who maintains the import code.
Sharing a researcher’s annotations across a manuscript and a presentation would require a further decision about who stores the annotations and which revision each author approved.
The [Kirjolab case study](/case-studies/kirjolab/#what-i-would-do-differently) follows that distinction.

:citet[trivedi2026cleanliness] compared matched clean and deliberately degraded repositories across 660 agent trials.
Cleanliness did not change the task pass rate, but agents working in cleaner repositories used 7–8% fewer tokens and revisited files 34% less often.
In those trials, looking only at completed tasks would have missed the extra work agents did in the degraded repositories.

## Match feedback to the changed boundary

When you change which category values are allowed, a focused validation test can tell you within seconds whether the rule works.
You still need to know whether older clients can send events, existing rows survive the migration, and users see the right events when they select a filter.
An HTTP contract check, a migration test, and a browser check answer those questions.
Checking the deployed service tells you what the cache actually serves during rollout.
Put the quickest informative check early enough to guide the edit, and identify the checks you need before accepting the change.

Agent review can keep producing candidate findings after the useful ones are exhausted.
Count the findings you can independently confirm and the time you spend checking them.
Decide whether another review is worth that time given the remaining risk.

For the category change, a validation test gives early feedback; a migration check tells the team whether existing events survive deployment.
:ref[table:feedback-ladder]{text="The table below"} separates the evidence needed during implementation from the more expensive evidence needed at a changed boundary or release decision.

| Stage             | Evidence returned                                                             | Typical cost          | When it is required                                          |
| ----------------- | ----------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------ |
| Focused           | One behavior or local invariant                                               | Seconds               | During implementation                                        |
| Affected          | Likely consequences of changed files                                          | Seconds to minutes    | Before sharing the change                                    |
| Baseline          | Ordinary project readiness                                                    | Minutes               | Before accepting non-trivial work                            |
| Boundary-specific | Browser, clean install, workflow, performance, security, or mutation evidence | Potentially expensive | When that boundary changed or release confidence is required |

::caption[The project feedback ladder from focused checks to boundary-specific evidence.]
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

## Audit the event-tracker workflow

Follow one [feedback loop](/concepts/#feedback-loop): frame the change, implement it, inspect tool feedback, review the result and revise the project context.
Predict which stage an intervention should improve and which work still needs human judgment.
% Web edition only
The whole-cycle exercise tests how a local speedup contributes to total effort; use observed records in the audit afterward.

{{ import "exercise:friction-cycle" }}

### Exercise — Identify one bottleneck

::label[record-one-evidenced-bottleneck]

Think back to the last change you made or reviewed.
Where did progress first slow down, and what in the task record shows that?
If you’re doing the course project, use your existing setup or change-probe record for the [required friction report](#project-artifact).
You can use the prompts below to organize the evidence for that finding.

```text
Phase, revision and bounded task:
Observed bottleneck and linked evidence:
Response and why it might help:
Acceptance check and actual result:
Introduction cost, changed conditions and unknowns:
Next check or reversal condition:
```

Distinguish active person-minutes from elapsed time and passive waiting; assign each person's effort once, including rework.
Leave unmeasured effort unknown.
For example, in an illustrative pair of accepted changes, 18 baseline person-minutes and 12 candidate person-minutes give a difference of -6; an eight-minute setup investment makes the first comparison +2 person-minutes overall.
Neither number establishes future savings or a causal benefit from the intervention.
Use your own linked observations and account for practice effects, configuration changes and ongoing maintenance.

If a choice became hard to reverse, what came to depend on it?
How could the team check that a rollback worked?
A checked improvement, unchanged or worse result, or justified follow-up can all support an honest friction finding.

:::details[Optional exercise — Compare the same change in two implementations]

Use the category filter from the opening example or choose another bounded request.
Keep the request and acceptance check the same across both implementations.
Where did the work differ, and how much of that difference might be due to familiarity with the task?
:::
::label[compare-the-same-change]

## Project artifact

The required audits use [phase-specific probes](/project/procedures/#change-probe-protocol) with different product language but an equivalent vertical slice and acceptance burden.
Compare their recorded outcomes under the common audit protocol, accounting for familiarity with earlier probes and any differences in conditions.

For the [project friction report](/project/procedures/#friction-report), describe the first difficulty in your outgoing audit report and link the observation that shows where progress slowed.
Return the report to the authors and submit it in the team’s [outgoing peer audit hand-in](/project/deadlines/#what-goes-in-each-hand-in).
You don’t submit a separate answer to the exercise.

If your team spent most of a change waiting for review, for example, the timing record can support investigating that wait.
It takes another observation to establish whether a new review practice helped.

On the approved solo route, use your own change record or the independent reviewer’s audit.
For example, if the reviewer had to ask how to run a check, cite that exchange as evidence of setup friction.
To find out whether revised instructions helped, check whether someone can now run it without asking.

## Summary

Follow one change from the browser through contracts, data, validation, and deployment to locate its largest source of friction.
Preserve checks that protect accepted behavior, expose the point where reversal becomes a coordinated operation, and move useful feedback earlier where possible.
Compare bounded audit outcomes under equivalent conditions to assess whether the next implementation makes this kind of change easier, while accounting for practice and other changed conditions.
