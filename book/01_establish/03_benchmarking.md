# How can we measure web applications and development workflows?

A dashboard can report faster responses when slow requests time out.
An agent can write patches faster while users wait longer for a fix.
To tell whether either system improved, compare the same work and count what never finished.

## Did the service get faster?

::label[which-requests-counted]

A team wants its tracker to answer in under 120 ms.
It sends the same 20 requests before and after a change.
The dashboard shows the [95th percentile (p95)](/concepts/#latency) of completed responses.
It sorts their durations from shortest to longest and takes the observation at rank `ceil(0.95 × number of responses)`.

| What happened to the 20 requests? |              Before |              After |
| --------------------------------- | ------------------: | -----------------: |
| Completed in 40 ms                |                  18 |                 18 |
| Completed in 240 ms               |                   2 |                  0 |
| Timed out at 300 ms               |                   0 |                  2 |
| Dashboard p95                     | 240 ms (19th of 20) | 40 ms (18th of 18) |

::caption[Illustrative timings for two runs with the same response-time goal.]
::label[table:completed-request-latency]

How many requests met the user's goal?
Eighteen of twenty in both runs.
The dashboard looks faster because the two timeouts disappeared from its calculation.
The client waited at least 300 ms for each.
Their eventual outcomes are unknown.

::label[compare-completed-and-offered-requests]

## Measure one operation in your own tracker

Choose one operation you can already perform.
Suppose a team creates an item through an HTTP endpoint.
The application returns a receipt after committing the item and its creation event.
The team wants to measure the wait from dispatch until it checks that receipt.

1. **Give the runner a real target.** The course runner supplies a `create` operation with a fixture workspace key, actor and unique title.
   When seeding the application, the team records which workspace ID its database assigned to each fixture key.
2. **Call the application.** The adapter looks up that ID and sends the title and actor to the team's item-creation endpoint.
   It passes along the runner's deadline signal.
   Your own adapter can call a different interface and use your own state names.
3. **Check the receipt.** This team checks for an item ID, the intended workspace, title, actor and initial state.
   When these match, the adapter returns `{outcome: "valid"}` and the runner records a valid latency.
   After the run the team checks stored items and creation events, including any writes that might have finished after a timeout.

To try this against your own application, get the [course runner](/downloads/project/benchmark-runner.zip) and follow “Try one create operation” in its README.
The included `example-create.mjs` makes the request and checks the receipt.

An illustrative runner report contains this observation for one creation.

```json
{
  "id": "steady-1-create-0",
  "kind": "create",
  "status": "valid",
  "dispatchedAtMs": 12,
  "latencyMs": 38
}
```

The runner dispatched the operation 12 ms after the repetition began.
It had a checked receipt 38 ms later.
This single observation tells us how long that creation took at the team's chosen boundary.
It leaves open how long a user waited to see the item or how the same operation behaves under load.

Once one operation works, connect the remaining operations and run the [shared baseline workload](/project/procedures/#shared-baseline-workload).
Start your report with the counts of valid operations, errors and timeouts, then read the p95 alongside them.
Use the [Establish brief](/project/establish/#analyze-initial-scalability) to decide which limit to investigate next.

## Benchmark to test a claim

A **measurement** records a value for a property using a stated procedure.
A **[benchmark](/concepts/#benchmark)** uses declared conditions to compare that property across workloads, systems, or revisions.
Start with a decision the result could change.
Suppose a tracker displays the latest 20 events but downloads the whole history.
Should the server return just the 20 events the reader needs?
Keep concurrency fixed, grow the history and compare response bytes and [latency](/concepts/#latency) for both designs.

Now filter the [same feed](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed) to show **only** completions, newest first.
This time the reader wants to exclude other events, not just move them down the page.
Friday's completion moves from position 21 to position 1 because all 20 newer events are starts.
If the server takes the latest 20 events before applying the filter, it returns an empty page.
That response might be the smallest and fastest of the run.
Count it as a wrong result, even if it beats the deadline.

Define the protocol before selecting a runner:

- **Decision and claim:** What comparison or threshold would change an engineering decision?
- **Workload:** Which event-recording, querying, filtering, or browser actions are performed, and in what mix?
- **Load:** Do arrivals follow previous completions or an independent schedule, at what concurrency or rate, and for how long?
- **Boundary and conditions:** Which application revision, environment, data volume, cache state, dependencies, and client conditions are included?
- **Metrics and distribution:** Which latency, [throughput](/concepts/#throughput), error, resource, or queue measurements answer the question, and which percentiles or ranges preserve important variation?
- **Acceptance and limits:** What result would support or challenge the claim, and what does the setup leave untested?

Tools such as [Artillery](https://www.npmjs.com/package/artillery) and [k6](https://k6.io/) can generate load, schedule scenarios, and collect observations from that protocol.
They cannot decide whether the workload represents real use, whether the boundary matches the question, or whether the comparison supports a statistically defensible conclusion.
An agent can help draft a script, but the generated workload, metrics, thresholds, and interpretation still have to be reviewed against the intended decision.

### Check whether the generator hides overload

A **closed-loop** worker waits for a result before issuing its next operation.
An **open-loop** generator schedules arrivals independently of completions.
Suppose four closed-loop workers immediately repeat requests with no think time or overhead.
When each request takes 0.1 seconds, each worker sends ten per second, for a total of 40.
When each request takes one second, the same four workers send only four per second between them.
The slower the application responds, the less work the generator offers it.

Picture the first second of two runs.
Each starts with an empty service that can process four requests at once and takes one second per request.
In the closed-loop run, all four workers send at time zero.
In the open-loop run, the generator sends one request every 50 milliseconds, starting at zero.
Every request arrives on schedule and the service admits them all.

{{ import "site/includes/arrival-models-figure.html" }}

If the open-loop run continues at 20 arrivals per second and the service completes four per second, the queue grows by 16 requests per second.
With a bounded queue, some of those arrivals may be rejected once it fills.
The [open-versus-closed workload study by Schroeder, Wierman, and Harchol-Balter](https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale) examines how the arrival model changes the interpretation of a benchmark.

The [shared project baseline](/project/procedures/#shared-baseline-workload) uses a small closed-loop workload and fixes the timing boundary, deadlines, outcome counts, and percentile rule.
Its higher-concurrency profile is not evidence of sustaining an independent production arrival rate.
For [project claims about sustained demand, queue growth, or admission control](/project/procedures/#arrival-controlled-overload-and-recovery), schedule arrivals independently of completions.
Count offered, admitted, and completed work separately.
Successful requests can get faster even as more work is rejected or left unfinished.
If the client times out after 300 ms, you know it waited that long without receiving a response.
The server may already have finished, may still be working, or may never finish.
Report how many requests timed out alongside the response-time distribution for requests that returned a response.

### Worked example — Measure overload and recovery

Suppose a pilot run of the tracker completes about five requests per second when all its workers are busy.
Try three consecutive 30-second stages.
Schedule three requests per second for the first stage, five for the second, and six for the third.
Switch rates without pausing.
At 90 seconds, stop scheduling arrivals and give the service up to 60 seconds to drain.
Use the same rates, fixture, and operation mix when you repeat the comparison.

The schedule calls for 90 + 150 + 180 = 420 requests.
Suppose the generator sends all 420 on time, the tracker admits them all, and 390 have completed when arrivals stop.
That leaves 30 waiting or in progress.
At five completions per second, you would expect them to finish in about six seconds.
In your own run, count any requests the generator missed separately.
Only requests that reached the tracker could have joined its queue.

Record when the last outstanding request finishes, then try an ordinary tracker operation and compare its result and latency with the baseline.
If work remains at the drain deadline, keep the request IDs so you can check for late or duplicate writes.

### Worked case — A larger buffer changes the result

In an October 11, 2026 investigation of Campfire rewrites, :citet[sarnacki2026campfire] changed how many recent chat notifications the Rust implementation's buffer holds for clients catching up.
The load generator offered 100 POSTs per second in both runs.

Suppose a chat notification needs to arrive within 30 seconds.
You can compare the two runs using just :ref[table:campfire-buffer-tradeoff]{text="the table below"}.
Start with the smaller buffer.
Did the slowest delivery meet that deadline?
What share of the expected notifications reached the client at all?
Ask the same two questions for the larger buffer.

| Buffer capacity | Notifications delivered | Longest delivery time |
| --------------- | ----------------------- | --------------------- |
| 256             | About 14%               | 11 seconds            |
| 16,384          | About 90%               | More than 130 seconds |

::caption[Live notification delivery as reported by Sarnacki. The article does not identify the exact implementation commits used for these runs.]
::label[table:campfire-buffer-tradeoff]

With the smaller buffer, every delivered notification arrived within 11 seconds.
Those deliveries made up only about 14% of the expected notifications.
With the larger buffer, about 90% arrived and at least one took more than 130 seconds.
To tell which buffer delivered a larger share on time, we still need to know how many of those deliveries arrived within 30 seconds.

A client can miss a live notification for a message that was stored successfully.
In the reported system, a reconnecting client fetches the latest messages.
Check the IDs of the messages it fetches to see which missed updates it recovered.

:::details[Optional exercise — Run your own buffer comparison]

To try this on your own system, you’ll need an implementation with an adjustable notification buffer and a load script that sends POST requests at a fixed rate.
Record the implementation commit and the version of the script.

Start with capacity 256 at 100 POSTs per second.
Repeat the same workload from the same starting state with capacity 16,384, changing only the buffer capacity.
For each run, record admissions, errors, and memory use.
Match message IDs and timestamps to count notifications delivered by your deadline, then check which missed IDs the client fetches on reconnect.
:::
::label[run-your-own-buffer-comparison]

### Simulated benchmark lab

The demonstration below supplies 60 authored request durations for an event-recording endpoint.
Change the share that takes a slow storage path and the [p95 latency](/concepts/#latency) objective.
Inspect the ordered records, the percentile rank and how many requests miss the objective.
This is a deterministic percentile investigation; it does not model concurrency, queueing or a system's capacity.

{{ import "exercise:measurement-prediction" }}

{{ import "site/includes/benchmark-simulation-demo.html" }}

Keep the deadline at 120 ms and predict what happens to the average and p95 when the share of slow requests drops from 10% to 5%.
At 5%, all 60 requests finish and three miss the deadline.
Compare that run with the [opening example](#which-requests-counted), where two of the 20 requests time out.
In each case, which requests counted toward p95, and how many of the requests sent met the deadline?
Record the duration population, percentile convention and acceptance threshold together; a separate executed workload is needed for a capacity claim.

Synthetic benchmarks deliberately simplify reality.
They can omit workload mixes, client behavior, cache histories, data shapes, provider quotas, dependency contention, and failure combinations that appear in production.
A result therefore supports a claim only for its declared conditions.
Compare synthetic evidence with field telemetry where available, and revise the protocol when real behavior exposes a missing condition.

### Check measurements against a model

Measurements become more useful when they can be checked against a model.
[Little's Law](/concepts/#little-law) states that, for a stable system over a suitable observation period, average work in progress (`L`) equals the average arrival rate (`λ`) multiplied by average time in the system (`W`) :citep[little1961proof]:

`L = λW`

For an event pipeline, `L` can be the average number of events waiting or being processed, `λ` the average arrival rate, and `W` the average time from arrival to completion.
If 20 events arrive per second and each spends half a second in the system, the expected average work in progress is 10 events.

#### Derive averages from one observation window

:ref[table:queue-observation-record]{text="The record below"} is an authored example with one arrival and one terminal completion per event, no retries and no work present before time zero.
Times are seconds on the same clock; the boundary includes both waiting and processing.

| Event | Arrives | Completes |
| ----- | ------: | --------: |
| A     |       0 |         2 |
| B     |       1 |         3 |
| C     |       2 |         4 |
| D     |       3 |         5 |

::caption[An event cohort with explicit arrival and completion times.]
::label[table:queue-observation-record]

For the window from 0 inclusive to 6 exclusive, calculate the arrival rate, each event's time inside the boundary, and the time-weighted number of unfinished events.
Pick a one-second interval in the figure and count the event bars above it. How does that count compare with the column below?

{{ import "site/includes/little-law-figure.html" }}

The successive one-second occupancy intervals contain `1, 2, 2, 2, 1, 0` events: eight event-seconds in total.
Thus `L = 8/6` events, `λ = 4/6` events/s and mean `W = 2` seconds agree.
This exact accounting for an empty-to-empty cohort does not establish that a running service has reached a stable long-run regime.

Now shorten the window to 0 inclusive through 3 exclusive.
Which events have arrived but not completed, and which portions of their residence times lie outside the window?
The occupancy area is five event-seconds, while the only completion strictly inside the window is A.
Multiplying the arrival rate by A's two-second residence time does not recover `5/3` events.
Explain the incomplete population before interpreting that mismatch as overload.
Finally, state what would change if the timer measured only processing but occupancy included queued events.

{{ import "exercise:measurement-boundary" }}

The law does not identify the cause of latency, prove that a queue is healthy, or promise that the system can sustain any chosen arrival rate.
Before applying it, state the system boundary and check that arrivals and completions were approximately balanced during the observation window.
A large mismatch is a reason to inspect the measurement setup or system stability, not permission to force the numbers to fit.

### Follow the queue into development

A [queue](/concepts/#queue) can contain events waiting for processing or changes waiting for review.
Before calculating, name the work and [measurement boundary](/concepts/#measurement-boundary) in each case: generating a change and accepting it are different completion events.
% Web edition only
Try the question without opening the references, then use their assumptions to explain what carries across the two examples.

{{ import "exercise:measurement-transfer" }}

Explain one difference between the event pipeline and human review that could make a capacity prediction unreliable.
% Web edition only
The numerical check establishes the stated relationship; your explanation should also identify its limits.

## Measurements can lead you astray

[Goodhart's law](/concepts/#goodhart-law) describes how a metric can stop tracking the desired outcome when it becomes a target :citep[goodhart1975monetary].
Software dashboards and quality gates make such proxies easy to optimize.

Consider a few examples:

- Test coverage can reveal unexercised code, but a coverage target can reward assertions that execute lines without checking meaningful behavior.
- A Lighthouse score can direct attention to performance problems, but optimizing only the score can remove valuable functionality or tune a page for the audit rather than its users.
- Mean latency can improve while tail latency or error rate becomes worse.
- Agent task pass rate can rise because tasks, judges, or outputs become tailored to the evaluation set rather than because the workflow handles new work better.
- Commit count, generated lines, and closed tickets can all increase while review and maintenance costs grow elsewhere.

For an important target, record four things:

1. **Outcome:** What user or operational result is the metric intended to represent?
2. **Proxy:** Why should the chosen measure move with that outcome under the current conditions?
3. **Gaming path:** How could the number improve without the outcome improving?
4. **Counterevidence:** Which second signal, failure review, or qualitative check would expose that divergence?

Keep the raw distributions and failed examples so you can investigate a score that improves while users' experience gets worse.
Revisit the proxy when the workload, system, incentives, or development process changes.

### Should the tracker rank contributors?

A team lead asks the Work Activity Tracker to rank each person's contribution by counting the items they marked finished.
In a fictional week, Ari marked three items finished and Kim marked one.
Kim also reviewed all three of Ari's items and helped unblock them.
Those reviews took place outside the tracker.
What exactly would the ranking measure?
What would you ask the lead before agreeing to build it?

Suppose the lead explains, “I need to know where to offer help this afternoon.”
Using the tracker’s item states and event timestamps, suggest a measure for that decision and one question the lead would still need to ask a person.

:::details[One way to answer the lead]
The counts tell us who marked each item finished.
They leave Kim's review work invisible.
For today's decision, list unfinished items by time since their last state change and ask the team about the oldest one.
An item that has spent two days in progress might be blocked or might be going as planned.
Its age tells the lead where to ask first.
:::

### Field note — What the slide checks missed

::label[field-note-slideotter]

[Slideotter](/case-studies/slideotter/) let me test whether a local language model could support presentation authoring.
Using Qwen3.5-9B through the project's generation harness, I found that it could usually produce semantically sensible drafts: the slides contained information related to the requested topic and formed a recognizable presentation.
That established adequacy, not excellence.
Some slides remained weak or misunderstood my intent.

This conclusion came from my editorial review rather than a separate evaluation.
The observed result belonged to the complete configuration—model, prompts, schemas, validators, and review workflow—so I could not confidently attribute poor outputs to the model rather than the harness.
Structural and rendering checks could establish that a deck was valid; they could not establish that it was a good response to what I meant.

### Challenge a coverage target

In this authored case, a team requires at least 95% line coverage.
A candidate adds tests that execute the transition handler but never assert the resulting state or event history.
Before revealing the explanation, predict whether the candidate could meet the target while missing a regression, and name one observation that would challenge your prediction.

{{ import "site/includes/coverage-target-explanation.html" }}

In [TanStack's account of testing database changes](https://tanstack.com/blog/introducing-tanstack-oracles), the test subscriber silently created a row when it received an update for a missing row.
Consider two runs that start with an empty table: one receives `insert(id=7, status=open)`, the other `update(id=7, status=open)`.
The subscriber ends both runs with the same row.
What must it check when the event arrives to distinguish the valid insert from the invalid update?
Once TanStack made the subscriber reject updates for absent rows, sequences the tests already generated exposed the fault.

:::details[Optional exercise — Can one assertion catch the faulty variant?]

Open `concern-directed-mutation/README.md` in the [course workspace](/downloads/labs/course-workspace.zip) and use your model and harness.
Strengthen one black-box assertion so that it passes the baseline, rejects a named faulty variant with an ordinary assertion failure, and still passes the harmless storage refactor.
Preserve the first result and explain the behavior it distinguishes in your existing specification and decision notes.
:::
::label[check-a-faulty-variant]

Monitoring coverage can remain useful; the independent behavior check tests a different claim.
One detected fault and one tolerated refactor do not establish a complete acceptance gate.

### Resource proxies are not the outcome

Energy use is harder to measure than latency or transferred bytes, and neither of those proxies is an automatic substitute for it :citep[kalliola2025energy].

An optimization must preserve the intended behavior as well as improve the selected resource measure.

:::details[Optional exercise — Measure a frontend optimization]

Run one bounded optimization experiment in a working project you control:

1. Choose one representative Playwright journey and preserve its baseline.
2. Make one targeted AI-assisted frontend optimization.
3. Run the same journey under the same declared conditions before and after the change.
   If the chosen signal varies, repeat each condition at least five times.
4. Record direct energy only if the platform exposes a defensible measure.
   Otherwise label transferred bytes, JavaScript or asset size, CPU time, or long-task time as **resource proxies**, not energy or carbon.
5. For a deterministic measure such as built asset size, report one value per condition.
   For a run-varying measure, report the median and range.
6. Re-run the functional checks, inspect for visual or accessibility regressions, note rejected suggestions or regressions, and state what the comparison cannot establish.

Suppose the browser transfers fewer bytes on the second run. Did the edit shrink an asset, or did the browser reuse a cached copy? What would you expect to see in the network record for that asset in each case?

If you want to keep the result, write the before/after comparison, functional checks and one limitation in your own notes.
:::
::label[measure-a-frontend-optimization]

## Observe the agentic workflow too

Observe the development workflow as well as the application.
In both, outcome checks establish what worked and traces help explain the path to that result.
If you raise the retry limit, count the tasks the team accepts under each limit and the time agents and reviewers spend on every attempt, including failures.

| Evidence role         | Web application                                         | Agentic development workflow                               |
| --------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| Outcome to protect    | Useful user and operational behavior                    | Accepted implementation and maintained project goal        |
| Controlled comparison | Benchmark run under a declared workload                 | Bounded task or evaluation trial                           |
| Diagnostic evidence   | Logs, metrics, request traces, and profiles             | Prompts, tool calls, diffs, checks, and retries            |
| Configuration         | Revision, deployment, dependencies, and resource limits | Model, agent harness, tools, starting revision, and limits |
| Intervention          | Operator diagnosis, mitigation, and recovery            | Human review, correction, approval, and escalation         |

::caption[Parallel evidence roles in a running web application and its agentic development workflow.]
::label[table:application-agent-workflow-evidence]

Keep the **task**, one attempted **trial**, its actual **outcome**, and the **trace** that led there distinct :citep[grace2026demystifying].
Grade the outcome; use the trace to diagnose failures, account for cost and intervention, and check requirements such as permission compliance.
Bind the result to the model and runtime where exposed, harness, tools, starting revision, resource limits, and routing or fallback.

Use the same reporting categories across A, B, and C: accepted outcome, checks, elapsed time, retries, cost or resource use, human correction, and known limits.
Generated lines and transcript length can hide work shifted into review or maintenance; they do not replace these outcome measures.

If you want to design your own evaluation, two sections of Anthropic’s _Demystifying evals for AI agents_ show how to check what an agent actually changed. [The structure of an evaluation](https://www.anthropic.com/research/demystifying-evals-for-ai-agents#the-structure-of-an-evaluation) · [Evaluating coding agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents#evaluating-coding-agents)

Suppose work on a fix starts at `09:00`, the team commits the patch at `09:20`, and it reaches production at `15:00`.
Writing the patch took 20 minutes.
Another 5 hours and 40 minutes passed between commit and deployment.
If the team always deploys at `15:00`, would finishing the patch ten minutes earlier get the fix to users sooner?

### What did nearly 2,500 merges deliver?

GitHits co-founder Juha Litola reports merging nearly 2,500 agent-written pull requests from his account in the GitHits organization in October 2026 :citep[litola2026githits].
About one in five contributed to a single effort to speed up indexing when a repository changes.
Most of that work landed behind feature flags.
The production rollout began on November 12, and Litola reported 30–46% faster incremental indexing in the first runs.
In a random sample of 500 October pull requests, Litola judged that about one in nine made a change users could clearly notice.

Suppose you need to decide whether to assign more agents to the next indexing change.
Splitting the same work into smaller pull requests could raise the merge count while leaving the rollout date unchanged.
For comparable changes, measure elapsed time from assignment until a production rollout meets a target.
For example, how soon after a repository update do the changed files appear correctly in the index?

Track the wait for human decisions, the effort spent on review and rework, and the cost of the agent runs.
The October account leaves open whether a smaller team of agents could have delivered the same improvement sooner or at lower total cost.

::label[what-did-the-intranet-migration-cost]

What would you need to measure under both approaches to show that one delivered the same indexing change for less?

::label[what-would-show-migration-savings]

### Field note — Preserve accepted context, not every interaction

I have not established a practice of preserving complete agent transcripts or detailed workflow telemetry.
When returning to a project, I rely mainly on code, documentation, and commit history to recover the implemented state and accepted intent.

[Architecture Decision Records](/concepts/#decision-log) are especially useful.
[Vibe Template's ADR workflow](https://github.com/bebraw/vibe-template/blob/4428c4351b98769c4ba839d55bc32672ffe02c8b/docs/adrs/README.md) keeps proposed, accepted, implemented, and superseded decisions distinct.
I let agents draft records, but negotiate important choices carefully; implementation can then expose what an unresolved decision still needs to settle.

Those records preserve the rationale I accepted, not every prompt, disagreement, retry, or abandoned path.
They cannot reconstruct the complete agent workflow.
For the course comparison, preserve the selected task's trace and correction record while the work happens, rather than trying to infer them later from the accepted repository.

{{ import "exercise:measurement-experiment" }}

## Project artifact

If your p95 improves while more requests time out, keep the counts with the timing result so the next team can interpret the comparison.
The [Establish brief](/project/establish/#analyze-initial-scalability) explains how to use the baseline in your claim.
Link the baseline measurements and the conditions you measured from A’s evidence index. Submit them as part of the [team’s phase evidence](/project/deadlines/#what-goes-in-each-hand-in).

## Optional investigations

If a fast response still leaves a user waiting, investigate the browser journey.
If a slow server request has several possible causes, trace one request through the application.
You can complete the baseline without either investigation.

### Benchmark browser journeys with Playwright and Lighthouse

Server latency does not describe the whole user experience.
A browser still has to download resources, parse and execute JavaScript, calculate styles, lay out the page, paint it, and respond to input.
Three related tools expose different parts of that work:

- The browser's [Performance APIs](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API) can measure marks, durations, resources, and selected rendering events in the page itself.
- [Playwright](https://playwright.dev/) drives a real browser through a repeatable user journey and checks whether the expected behavior occurred.
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) audits a page in a controlled lab setup and reports performance metrics and diagnostics.

A Playwright test can check that filtering the event list produces the expected rows.
Its timer covers whatever steps the test runs.
To report a Web Vital, collect it using that metric's measurement rules.
A Lighthouse navigation audit can help explain a slow initial load.
To audit later interactions, Lighthouse user flows require automation with browser-control privileges outside the page.
If the question is when the reader can use a correctly filtered list, measure that interval and check the rows.

#### Read two durations from one operation

Consider an invented observation of creating a work item in a seeded workspace, with no other clients active.
:ref[table:operation-timer-boundaries]{text="The checkpoints below"} use the same browser clock.
These are illustrative values, not measured results or project targets.

| Checkpoint                                                                       | Time since activation |
| -------------------------------------------------------------------------------- | --------------------: |
| The user activates Create                                                        |                  0 ms |
| The browser sends the creation request                                           |                 20 ms |
| The browser receives and validates the accepted response                         |                 80 ms |
| The browser check finds the new item and its creation event in the activity view |                160 ms |

::caption[Two timer boundaries within one authored work-item creation journey.]
::label[table:operation-timer-boundaries]

From request dispatch to response validation, the operation took `80 − 20 = 60 ms`.
From the click until the browser check found the new item and its event, it took `160 − 0 = 160 ms`.
Of the extra 100 ms, 20 came before dispatch and 80 after validation.
To explain what occupied either interval, you would need more detailed timing.

For this journey, the browser found the expected item by 160 ms.
Persistence and uniqueness would need separate checks.
To see how much that wait varies under these conditions, repeat the workload, retain failed checks, and report the distribution of durations.

#### Browser performance workbench

Imagine clicking a button while a page is building a long event list.
The JavaScript that adds rows and the JavaScript that handles the click share the page's **main thread**.
The click handler has to wait until the running code gives control back to the browser.

The workbench builds a list in the DOM, the browser's tree of page elements.
At the default setting, both strategies create the same 1,000 event rows and apply the same filter.

- **One task** builds, filters, and adds all 1,000 rows in one pass before returning control to the browser.
- **Yield between batches** adds 100 rows at a time.
  Between groups, the code pauses until the next animation-frame callback, giving the browser a chance to handle input or draw before all ten groups finish.

Which strategy do you predict will finish the whole list sooner?
Which will keep the main thread busy for a shorter stretch at a time?
Keep the event count at 1,000.
Choose **Run five trials** and record two readings before switching strategies and repeating.
**Median total** is the middle of the five elapsed times, including waits.
For **Longest JS slice (median)**, the workbench takes the longest measured stretch of row-building JavaScript in each trial and reports the middle of those five times.

{{ import "site/includes/browser-performance-workbench.html" }}

Increase the event count and check whether your comparison still holds on this device.
Total elapsed time starts when the work begins and includes the final layout calculation and two animation-frame callbacks after the list update.
Those callbacks give the browser opportunities to draw.
They cannot tell us exactly when the new rows appeared on screen ([HTML rendering algorithm](https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering)).

A batch can occupy the main thread for less time even when the complete list takes longer.
The slice timer covers the code that builds, filters, and adds rows.
It excludes the layout calculation that follows.
To find out how long a user's click actually waits, measure input delay during an interaction on the devices of interest.

For client-side collection in a real application, the small [web-vitals](https://github.com/GoogleChrome/web-vitals) library implements LCP, INP, CLS, FCP, and TTFB using browser APIs and follows the same measurement rules used by Google's web-performance tools.
Those measurements describe actual page visits.
Lighthouse instead provides synthetic lab evidence under declared conditions.

#### From page metrics to product metrics

A page-level metric may describe a different element from the one the user came to see.
For the event tracker, define a milestone such as the event list becoming visible and usable.
[Element Timing](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceElementTiming) can report rendering of a supported annotated element; application instrumentation and interaction checks can establish the remaining behavior.
Choose the signal from the product question, name its collection rule, and record the browsers and users represented.
Paint evidence alone cannot establish that a region is interactive or correct.

Use [Appendix A's browser measurement procedures](/appendices/reproducible-environments/#reproduce-browser-measurements) for repeatable page audits and a standalone Playwright journey.
Choose the procedure that answers the product question and report the conditions and limits of its evidence.

### Measurement alone cannot explain behavior

Suppose the slowest event submissions now take twice as long.
Are those requests waiting for a database connection, or does the write itself take longer?
The benchmark can reveal the slowdown.
To tell those explanations apart, you need evidence about what happened inside the request.
Traces, metrics, and logs are forms of telemetry.
Observability is the ability to use such evidence to investigate a running system, including failures you did not predict.

[OpenTelemetry](https://opentelemetry.io/docs/what-is-opentelemetry/) is a vendor-neutral framework for generating, processing, and exporting telemetry.
Its APIs, SDKs, semantic conventions, and Collector help you produce and route that evidence.
Storing and visualizing it are jobs for a backend.

Before opening a trace, choose the first signal you would inspect for a slow request, stale summary or missing event.
State which observation could distinguish competing explanations; the name of a signal alone does not establish a cause.

#### Simulated OpenTelemetry trace lab

::label[simulated-opentelemetry-trace-lab]

The trace explorer below reuses the event-recording request from the benchmark demonstration.
Select a span to see what happened during that part of the request.
Request B took 286 ms at the server. If you could shorten just one step, would you start with acquiring a connection or storing the event? Which two span durations would you compare before deciding?
A span represents one timed unit of work and carries its own span ID, while every span in the same trace shares a trace ID.
The [HTTP server span](https://opentelemetry.io/docs/specs/semconv/http/http-spans/#http-server-span) measures this server's handling of the request; it does not include the complete client-observed request or browser interaction.
It is the root in this simulation because no incoming parent context is modeled; in a distributed trace it may be a child of an upstream span.
The spans are not necessarily sent as separate network messages: an SDK can batch completed span records into one OTLP export request before a Collector processes and routes them.

{{ import "site/includes/otel-trace-demo.html" }}

In B, acquiring a connection took 67 ms and storing the event took 184 ms. Storage accounts for more of this request, so it is worth investigating first. Neither duration tells you how much time a proposed fix would save.
A long span can localize elapsed time without establishing root cause.
Explain what additional evidence would distinguish a saturated resource, a configuration limit, slow work or a competing workload.
In request C's trace, find the failed attempt to store the event and the retry that succeeded.
Then check the outcome of the whole request in the HTTP server span.

:::details[Optional exercise — Trace a delay or failed attempt]

Ask your model to instrument one operation in your own project and export spans to a local console or file.
Keep the accepted behavior and workload fixed, then add one controlled delay or one fail-once dependency in a disposable setup.
Retain the original and changed records, including the failed attempt, and check shared trace IDs, parent-child links and the timer boundary.
Use an independent acceptance check to establish the operation's final outcome.
A telemetry backend is unnecessary for this bounded check; the local delay does not establish the cause of an unrelated production incident.
:::
::label[trace-a-delay-or-failed-attempt]

Useful domain spans and attributes require conscious instrumentation, while generic HTTP spans can often be produced automatically.

#### Use runtime evidence during repair

::label[use-runtime-evidence-during-repair]

Telemetry can also become input to an agent repairing the application.
TeleGen links browser actions to runtime observations and summarizes those observations in a repair brief for the agent :citep[luo2026telegen].
The authors report gains on two web-generation benchmarks with different success measures.
Whether such briefs reduce the cost of maintaining a production application remains open.

% Web edition only
The [optional repair-evidence investigation](/explore/telemetry-guided-repair/) compares task feedback alone, raw telemetry, and a brief for the same failure.
Start by checking what the supplied save-and-reload packet establishes.
Keep independent acceptance cases and a plan for comparing the three repair conditions in existing notes; a paper plan is sufficient.

## Summary

A benchmark tests a claim under declared conditions; telemetry helps investigate the behavior it reveals.
Preserve variation and check that an improved proxy still represents the desired outcome.
For agent-assisted work, evaluate the accepted artifact and use configuration, attempts, and interventions to explain how it arose.
