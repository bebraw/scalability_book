# What can a benchmark tell you?

After a software update, a dashboard shows that response times have fallen sharply.
The support team hears from customers who never got a reply.
How could both reports be accurate?

## Why benchmark?

::label[which-requests-counted]

The team has to decide whether to keep the update.
To find out if the service got faster, it needs a way to compare what customers experienced before and after the change.

::label[did-the-service-get-faster]

The team's goal is a correct answer in under 120 ms.
It sends the same 20 requests before and after a change.
Every reply it receives is correct.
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

### Benchmark to test a claim

A **measurement** records a value for a property using a stated procedure.
A **[benchmark](/concepts/#benchmark)** uses declared conditions to compare that property across workloads, systems, or revisions.
The first run gives us a **baseline**, a result against which to judge the update.

Suppose the team will keep the update only if more requests get a correct answer in under 120 ms.
Now we know what to count: correct replies that beat the deadline, divided by **all requests sent**.
The result is 90% in both runs.
The dashboard's p95 fell from 240 ms to 40 ms, yet both runs produced 18 timely correct replies.
We can’t tell whether the same people benefited.
The value of benchmarking here is that the team can reject a change that looks like an improvement.
It can also repeat the comparison when someone proposes a better fix.

### Worked case — A larger buffer changes the result

The same counting problem arises when a chat service delivers notifications.
In an October 11, 2026 investigation of Campfire rewrites, :citet[sarnacki2026campfire] varied how many recent notifications the Rust implementation could hold for clients catching up.
The load generator sent 100 POST requests per second in both runs.

Suppose a notification is useful only if it arrives within 30 seconds.
Which buffer delivered a larger share of the expected notifications on time?

| Buffer capacity | Notifications delivered | Longest delivery time |
| --------------- | ----------------------- | --------------------- |
| 256             | About 14%               | 11 seconds            |
| 16,384          | About 90%               | More than 130 seconds |

::caption[Live notification delivery as reported by Sarnacki. The article does not identify the exact implementation commits used for these runs.]
::label[table:campfire-buffer-tradeoff]

With the smaller buffer, every notification that arrived beat the deadline, but only about 14% arrived.
With the larger buffer, about 90% arrived and at least one was late.
We still need to know how many arrived within 30 seconds.
Unlike the [opening example](#which-requests-counted), the published figures alone cannot settle our comparison.

:::details[Optional exercise — Run your own buffer comparison]

For your trial, send 100 posts a second and vary only buffer capacity.
Count one notification per accepted post for each other client subscribed to that room at acceptance.
For each run, record admissions, errors, and memory use.
Match post and client IDs.
A notification recovered on reconnect after 30 seconds counts as late, even if the client eventually catches up.
:::
::label[run-your-own-buffer-comparison]

## What can you benchmark?

Suppose readers say that search is slow.
Do they wait for the page to open, for the server to answer, or for the browser to display the results?
Each question puts the [measurement boundary](/concepts/#measurement-boundary) in a different place.

### Choose a tool for the question

| Area                | What could you compare?                                                                 | Tool and procedure                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page load           | How soon does the largest visible content element appear?                               | [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) — compare Largest Contentful Paint across navigation audits with the same device and network settings.                  |
| Browser interaction | How long from submitting a search to opening the right result?                          | [Playwright](https://playwright.dev/docs/test-assertions) — time the journey and check that the expected document opens.                                                                     |
| Client energy       | Does a repeat visit use less energy?                                                    | [Firefox Profiler](https://profiler.firefox.com/) — use the Power preset on supported hardware and compare the same journey with a cold and a warm cache.                                    |
| HTTP service        | At the same arrival rate, how many searches return correct results within the deadline? | [k6](https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/) — schedule one search per iteration and count missed starts as well as late or invalid replies. |
| Database            | Does an index speed up searches at the expense of writes?                               | [pgbench](https://www.postgresql.org/docs/current/pgbench.html) — replay the same mix of custom PostgreSQL search and update scripts with and without the index.                             |
| Kubernetes cluster  | How long do new pods take to start as the search service scales out?                    | [ClusterLoader2](https://github.com/kubernetes/perf-tests/tree/master/clusterloader2) — vary the number of pods requested and compare pod startup latency.                                   |
| Coding agent        | Which setup passes the checks for more issues under the same budget?                    | [SWE-bench](https://www.swebench.com/SWE-bench/guides/evaluation/) — evaluate patches on the same tasks and record the time and cost of each attempt separately.                             |

::caption[Examples of benchmark questions and procedures. The tool links lead to the documentation for each method.]
::label[table:benchmark-areas]

A faster page load can leave the wait after clicking Search unchanged.
Likewise, starting more pods quickly helps only if the service can use that capacity.
To find out whether readers benefit, repeat the browser journey under the same load.

### Design a repeatable comparison

To find out whether search will stay responsive during the busiest hour, the team needs a **workload** that represents that hour: which operations people perform, how often and in what order.

Before running the comparison, agree on a protocol:

- **Claim:** What result would change the decision?
- **Workload and load:** Which operations arrive, at what rate or concurrency, and for how long?
- **Boundary:** When does the clock start and stop?
  What counts as a correct result?
- **Conditions:** What changes between runs?
  Which data, resources, cache state and client environment stay the same?
- **Variation:** How will you warm up the system, repeat the runs and report the spread of the results?
- **Outcomes:** Alongside [latency](/concepts/#latency) and [throughput](/concepts/#throughput), how will you account for errors, rejected requests and unfinished work?

An agent can help draft a load script.
Before running it, check what the script would count if the service returned an empty page for every search.

### Do you need to run the benchmark again?

Suppose your team agrees to repeat the peak-hour search workload three times and report the median of the three p95 latencies.
The runs give you 80, 90 and 190 ms, but the report says 120 ms.
An agent offers to repeat all three runs.
What would you check first?

The reporting script took the mean.
If the run records confirm that all three used the intended workload and revision, fix the script and regenerate the report.
The median is 90 ms.
Keep all three values visible: what happened during the 190 ms run is still worth investigating.

Now suppose the generator’s startup log for the 190 ms run says `target_rate=50/s` when the plan specified 100/s.
That’s a configuration error.
Clients slowing down while waiting for replies would tell a different story.
Changing the label can’t tell you how the service would have behaved at peak load.
Keep that run as a separate observation and repeat the missing trial under the agreed conditions.

What if the script counted empty responses as successful searches even when you expected a match?
Which records would let you correct the count without sending another request?

### Observe the agentic workflow too

An agentic workflow lets a software agent take actions, inspect the results and decide what to try next.
Suppose you let the agent retry a failed change more often.
Compare how many tasks the team accepts under each limit and how much time agents and reviewers spend on all attempts, including failures.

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
For example: calendar export, trial 1, three patches in one session, two retries, one accepted outcome on the third patch.
Grade the outcome; use the trace to diagnose failures, account for cost and intervention, and check requirements such as permission compliance.
Bind the result to the model and runtime where exposed, harness, tools, starting revision, resource limits, and routing or fallback.

Use the same reporting categories across workflows: accepted outcome, checks, elapsed time, retries, cost or resource use, human correction, and known limits.
Generated lines and transcript length can hide work shifted into review or maintenance; they do not replace these outcome measures.

If you want to design your own evaluation, two sections of Anthropic’s _Demystifying evals for AI agents_ show how to check what an agent actually changed. [The structure of an evaluation](https://www.anthropic.com/research/demystifying-evals-for-ai-agents#the-structure-of-an-evaluation) · [Evaluating coding agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents#evaluating-coding-agents)

Suppose you replay an old bug report to see how quickly an agent can diagnose and fix it.
At `09:00` a reader reported that a renamed task still showed its old name after a refresh.
At `09:15` a developer added a comment showing that the API had returned the new name.
Which part of the investigation have you given away if you check out the `09:00` revision but let the agent read the whole discussion?

For a [historical replay](https://claude.com/resources/articles/dont-let-infrastructure-slow-down-your-agent-build), choose the moment the investigation starts and give the agent only the evidence available then.
Check what its tools can retrieve, too: a search of the repository’s full history may turn up the fix.
Keep the later regression test for grading the result.
If you also run the case with the `09:15` comment, report it separately.
Start both replay clocks at handoff and compare time to diagnosis.
Giving the clue up front skips the original fifteen minutes of investigation, so keep that interval in any account of the reader’s wait.

How much of that saving would reach the reader?
Suppose work on a fix starts at `09:00`, the team commits the patch at `09:20`, and it reaches production at `15:00`.
Writing the patch took 20 minutes.
Another 5 hours and 40 minutes passed between commit and deployment.
If the team always deploys at `15:00`, would finishing the patch ten minutes earlier get the fix to users sooner?

During those 20 minutes, the agent displayed a generation rate of 30 tokens per second.
Did the model produce 36,000 tokens?
Suppose it generated text for only 40 seconds in total and spent the rest of the time waiting for tests and human review.
At an average of 30 tokens per second of generation, that’s 1,200 output tokens.
Neither figure tells you how many input tokens the model processed.

Look for separate input and output counts for each request, including retries.
For example, [Ollama’s generation API](https://docs.ollama.com/api/generate) reports `prompt_eval_count` and `eval_count` separately from the time spent generating the response.
If a retry has no usage record, how would you describe the total you can verify?

### What did nearly 2,500 merges deliver?

GitHits co-founder Juha Litola reports merging nearly 2,500 agent-written pull requests from his account in the GitHits organization in October 2026 :citep[litola2026githits].
About one in five contributed to a single effort to speed up indexing when a repository changes.
Most of that work landed behind feature flags.
The production rollout began on November 12, and Litola reported 30–46% faster incremental indexing in the first runs.
In a random sample of 500 October pull requests, Litola judged that about one in nine made a change users could clearly notice.

Suppose you need to decide whether to assign more agents to the next indexing change.
Splitting the same work into smaller pull requests could raise the merge count while leaving the rollout date unchanged.
For comparable changes, measure elapsed time from assignment until a production rollout meets a target.
For example, stop the team’s clock when a production check shows every changed file in a test commit indexed correctly within 60 seconds of the push.
Those 60 seconds measure index freshness.

Track the wait for human decisions, the effort spent on review and rework, and the cost of the agent runs.
The October account leaves open whether a smaller team of agents could have delivered the same improvement sooner or at lower total cost.

::label[what-did-the-intranet-migration-cost]

What would you need to measure under both approaches to show that one delivered the same indexing change for less?

::label[what-would-show-migration-savings]

## What makes benchmarking difficult?

The [Campfire comparison](#worked-case-a-larger-buffer-changes-the-result) held the request rate steady.
Whether a benchmark can do that when the service slows down depends on how it generates requests.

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

To test whether a service can sustain a given arrival rate, schedule arrivals independently of completions.
For 420 scheduled starts, 410 sent and 400 admitted, report 10 missed starts at the generator, 410 requests offered and 400 admitted.
Count completions separately.
Successful requests can get faster even as more work is rejected or left unfinished.
If the client times out after 300 ms, you know it waited that long without receiving a response.
The server may already have finished, may still be working, or may never finish.
Report how many requests timed out alongside the response-time distribution for requests that returned a response.

### Worked example — Measure overload and recovery

Suppose a pilot run of a service completes about five requests per second when all its workers are busy.
Try three consecutive 30-second stages.
Schedule three requests per second for the first stage, five for the second, and six for the third.
Switch rates without pausing.
At 90 seconds, stop scheduling arrivals and give the service up to 60 seconds to drain.
Use the same rates, fixture, and operation mix when you repeat the comparison.

The schedule calls for 90 + 150 + 180 = 420 requests.
Suppose the generator sends all 420 on time, the service admits them all, and 390 have completed when arrivals stop.
That leaves 30 waiting or in progress.
At five completions per second, you would expect them to finish in about six seconds.
In your own run, count any requests the generator missed separately.
Only requests that reached the service could have joined its queue.

Record when the last outstanding request finishes, then try an ordinary request and compare its result and latency with the baseline.
Six seconds estimates drain time.
If the next request takes twice as long as usual, you still need evidence that ordinary service has recovered.
If work remains at the drain deadline, keep the request IDs so you can check for late or duplicate writes.

### Simulated benchmark lab

The demonstration below supplies 60 authored request durations for an event-recording endpoint.
Change the share that takes a slow storage path and the [p95 latency](/concepts/#latency) objective.
Inspect the ordered records, the percentile rank and how many requests miss the objective.
This is a deterministic percentile investigation; it does not model concurrency, queueing or a system's capacity.

{{ import "exercise:measurement-prediction" }}

{{ import "site/includes/benchmark-simulation-demo.html" }}

Keep the deadline at 120 ms and predict what happens to the average and p95 when the share of slow requests drops from 10% to 5%.
At 5%, all 60 requests finish and three miss the deadline.
In order from fastest to slowest, where does the 57th result fall relative to the deadline?
What happens to nearest-rank p95 if a fourth request misses?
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
What if the observation ends while some events are still waiting?
[Appendix C follows four events across two observation windows](/appendices/scalability-models/#derive-averages-from-one-observation-window).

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

### Measurements can lead you astray

[Goodhart's law](/concepts/#goodhart-law) describes how a metric can stop tracking the desired outcome when it becomes a target :citep[goodhart1975monetary].
Software dashboards and quality gates make such proxies easy to optimize.

Consider a few examples:

- Test coverage can reveal unexercised code, but a coverage target can reward assertions that execute lines without checking meaningful behavior.
- A Lighthouse score can direct attention to performance problems, but optimizing only the score can remove valuable functionality or tune a page for the audit rather than its users.
- A team rewarded for low mean latency on successful searches could abort complex searches early.
  Users searching large archives would see more errors.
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

A team lead wants to use the team's issue tracker to rank each person's contribution by counting the items they marked finished.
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

### Challenge a coverage target

In this authored case, a team requires at least 95% line coverage.
A candidate adds tests that execute the transition handler but never assert the resulting state or event history.
Before revealing the explanation, predict whether the candidate could meet the target while missing a regression, and name one observation that would challenge your prediction.

{{ import "site/includes/coverage-target-explanation.html" }}

The [Slideotter case study](/case-studies/slideotter/#field-note-slideotter) shows a similar gap between a slide passing layout checks and getting the author's point across.

:::details[Optional exercise — Can one assertion catch the faulty variant?]

In [TanStack's account of testing database changes](https://tanstack.com/blog/introducing-tanstack-oracles), the test subscriber silently created a row when it received an update for a missing row.
Consider two runs that start with an empty table: one receives `insert(id=7, status=open)`, the other `update(id=7, status=open)`.
The subscriber ends both runs with the same row.
What must it check when the event arrives to distinguish the valid insert from the invalid update?
Once TanStack made the subscriber reject updates for absent rows, sequences the tests already generated exposed the fault.

Suppose a similar fault survives your tests.
Did you specify that an update requires an existing row?
Did any run deliver an update before the insert?
If so, would the subscriber reject it even if the final row looked right?
Which of these gaps could you close by generating more sequences alone?

Open `concern-directed-mutation/README.md` in the [course workspace](/downloads/labs/course-workspace.zip) and use your model and harness.
Strengthen one black-box assertion so that it passes the baseline, rejects a named faulty variant with an ordinary assertion failure, and still passes the harmless storage refactor.
Preserve the first result and explain the behavior it distinguishes in your existing specification and decision notes.
:::
::label[check-a-faulty-variant]

Monitoring coverage can remain useful; the independent behavior check tests a different claim.
One detected fault and one tolerated refactor do not establish a complete acceptance gate.

For an example of how to check whether a sequence of operations can violate a rule, see [TLA-ts](https://github.com/aidenybai/tla-ts), which translates TypeScript into TLA+ for model checking.

### Does a smaller download save energy?

::label[resource-proxies-are-not-the-outcome]

A browser can reuse a cached script without downloading it again and still spend energy executing it.
Transferred bytes and elapsed time alone cannot tell us how much energy a visit used :citep[kalliola2025energy].

In a study of 100 websites across five countries, :citet[kalliola2026frontend] used Firefox Profiler on a MacBook with an M3 Pro chip.
For a visitor who accepts cookies and scrolls partway down the front page, they estimated an average of 4.36 milliwatt-hours (mWh) for a fresh load and 3.23 mWh for a subsequent load.
Those estimates cover front-end CPU energy on that machine, not the energy cost of the network and servers or a prediction for every device.

To try the comparison, select **Power** in [Firefox Profiler](https://profiler.firefox.com/) on a supported device.
Record a visit with an empty cache and repeat it with the cache warm.
Keep the page, cookie choices and scrolling behavior the same.
Select the interval from navigation to the same visible milestone in each recording and inspect the [power track](https://www.thegreenwebfoundation.org/news/carbon-emissions-in-browser-devtools-firefox-profiler-and-co2-js/).
Compare **energy over the interval** in mWh, rather than peak power in watts.
Record which components the track covers, minimize other activity on the machine and repeat both conditions.

:::details[Optional exercise — Measure a frontend optimization]

Run one bounded optimization experiment in a working project you control:

1. Choose one representative Playwright journey and preserve its baseline.
2. Make one targeted AI-assisted frontend optimization.
3. Run the same journey under the same declared conditions before and after the change.
   If the chosen signal varies, repeat each condition at least five times.
4. Report energy only if you can identify what the platform's counters cover.
   Otherwise label transferred bytes, JavaScript or asset size, CPU time, or long-task time as **resource proxies**, not energy or carbon.
5. For a deterministic measure such as built asset size, report one value per condition.
   For a run-varying measure, report the median and range.
6. Re-run the functional checks, inspect for visual or accessibility regressions, note rejected suggestions or regressions, and state what the comparison cannot establish.

Suppose the browser transfers fewer bytes on the second run.
Did the edit shrink an asset, or did the browser reuse a cached copy?
What would you expect to see in the network record for that asset in each case?

If you want to keep the result, write the before/after comparison, functional checks and one limitation in your own notes.
:::
::label[measure-a-frontend-optimization]

{{ import "exercise:measurement-experiment" }}

## Why do we need observability?

::label[measurement-alone-cannot-explain-behavior]

A benchmark can tell us that fewer requests met a deadline after an update.
It can even reproduce the slowdown on demand.
Where should we look for a fix?

**[Observability](/concepts/#observability)** is the ability to investigate what happened inside a running system, including failures we didn't anticipate.
The evidence a system emits is called _telemetry_.
Metrics can show when a slowdown began and how many requests it affected.
A trace connects the steps of one request and shows where it spent its time.
Logs can explain what happened at a particular step, such as a failed write that triggered a retry.
[Appendix E](/appendices/observability/#simulated-opentelemetry-trace-lab) lets you inspect such a request.

### What should an agent try next?

Imagine an application that says “Saved” while the new entry is still missing from the list.
A browser benchmark that times how soon the message appears could give this version an excellent score.
A check that also looks for the new entry would catch the defect.
An agent trying to fix it still needs to know where to start.

In this [illustrative investigation](/explore/telemetry-guided-repair/), we can connect three observations from the same workspace:

1. The server answers the save request with `201 Created` and the new entry's ID, `E7`.
2. The browser reports success but still displays only `E1` and `E2`.
3. After a manual reload, the server returns all three entries and the browser displays them.

Given only “the entry is missing,” an agent might try to repeat the write and risk creating a duplicate.
The later read gives it a better lead: inspect how the browser updates the list after a successful save.
The evidence narrows the search without identifying a faulty line of code or establishing that the entry would survive a restart.

### From observation to automatic repair

A team can automate the next steps for a narrow class of failures.
When the browser check fails, a test harness can give an agent the failed check, the relevant trace and a fresh copy of the failing revision.
The agent can reproduce the problem, change the code and rerun the same checks.
For instance, if the list still shows only two entries, the agent can check whether the browser requested an updated list and which IDs came back.
Seeing three IDs in the response but two on screen points to a different repair than seeing no request at all.

What would keep the agent from making the list look right by displaying every submission, even one the server rejected?
The team can define independent checks before the repair begins.
A valid entry must appear before the success message and survive a restart.
Here the list contains only accepted entries.
Show pending submissions separately and remove them from that area on rejection.
The agent may change the implementation, but it cannot relax those checks.
If the checks still fail when the attempt limit is reached, the harness stops and passes the evidence to a person.

The agent's actions need to be observable too.
If the third attempt passes, which new observation changed the agent's approach?
Connecting each patch to the checks it ran and their results helps a reviewer distinguish a correction from a lucky rerun.

### Does runtime evidence improve repairs?

We can benchmark the repair loop itself.
Give one run the failure report alone and another the same report with runtime observations.
Keep the starting revision, model, tools, checks and budget fixed.
Across repeated trials, how often does each approach produce a correct repair, and how much review does it require?

**What did browser telemetry add?** :citet[luo2026telegen] compared two ways to repair generated web applications on WebGen-Bench.
After repair without telemetry, the applications passed 438 of 647 tasks (67.7%).
When TeleGen summarized runtime observations from the browser session for the repair agent, they passed 493 (76.2%).
That’s a net gain of 55 successes.
Which tasks changed from failure to success, and which went the other way?
Neither total measures maintenance time saved.

**Did the traces help, or was it the extra agents?** In TraceRepair, several agents compare proposed fixes against variable values recorded during execution.
:citet[wu2026tracerepair] kept the agents' debate but removed the traces.
On single-function bugs in Defects4J v1.2, the authors counted 154 correct fixes without traces and 177 with them.
This comparison isolates the contribution of the traces within that setup.

**What counted as a fix?** :citet[wang2026patchdiff] studied patches that passed the SWE-bench Verified checks.
They ran a broader set of developer tests on the patches produced by three tools.
On average, 7.8% of those passing patches failed the broader suite.
For our missing entry, this is the difference between checking that a saved entry appears and also checking that a rejected one stays out.

### Field note — Preserve accepted context, not every interaction

I have not established a practice of preserving complete agent transcripts or detailed workflow telemetry.
When returning to a project, I rely mainly on code, documentation, and commit history to recover the implemented state and accepted intent.

[Architecture Decision Records](/concepts/#decision-log) are especially useful.
[Vibe Template's ADR workflow](https://github.com/bebraw/vibe-template/blob/4428c4351b98769c4ba839d55bc32672ffe02c8b/docs/adrs/README.md) keeps proposed, accepted, implemented, and superseded decisions distinct.
I let agents draft records, but negotiate important choices carefully; implementation can then expose what an unresolved decision still needs to settle.

Those records preserve the rationale I accepted, not every prompt, disagreement, retry, or abandoned path.
They cannot reconstruct the complete agent workflow.
If you want to compare two workflows, capture the attempts and corrections as they happen.

## Apply the benchmark to the Work Activity Tracker

The [course project](/project/introduction/) asks teams to build the same application three times.
People create work items, change their status and read a feed of those changes.
The first implementation, A, gives the team a baseline for comparing the later two, B and C.

### What should a feed read return?

Suppose the tracker displays the latest 20 events but downloads the whole history.
Should the server return just the 20 events the reader needs?
Keep concurrency fixed, grow the history and compare response bytes and latency for both designs.

To check the result, put a completion just outside the first page of the [activity feed](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed).
Friday's last event records a completion and the 20 newer events all record starts.
With no other events, filtering for **only** completions puts Friday first and leaves no second row.
If the server takes the latest 20 events before applying the filter, it returns an empty page.
That response might be the smallest and fastest of the run.
Count it as a wrong result, even if it beats the deadline.

### Measure one operation in your own tracker

For a write, the team needs a different check.
Suppose the application returns a receipt after committing a work item and its creation event.
The team wants to measure the wait from dispatch until it checks that receipt.

1. **Give the runner a real target.** The course runner supplies a `create` operation with a fixture workspace key, actor and unique title.
   When seeding the application, the team records which workspace ID its database assigned to each fixture key.
2. **Call the application.** The adapter looks up that ID and sends the title and actor to the team's item-creation endpoint.
   It passes along the runner's deadline signal.
   Your own adapter can call a different interface and use your own state names.
3. **Check the receipt.** This team checks for an item ID, the intended workspace, title, actor and initial state.
   When these match, the adapter returns `{outcome: "valid"}` and the runner records a valid latency.
   After the run the team checks stored items and creation events, including any writes that might have finished after a timeout.
   If the receipt passed in 38 ms but its event is missing, keep the 38 ms receipt timing, flag the failed storage check and withdraw the claim that the write succeeded.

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
That tells us how long the creation took at the team's chosen boundary.
It leaves open how long a user waited to see the item or how the same operation behaves under load.
[Appendix A compares two timers for a single creation](/appendices/reproducible-environments/#read-two-durations-from-one-operation).

### Read your first baseline

Once one operation works, connect the remaining operations and run the [shared baseline workload](/project/procedures/#shared-baseline-workload).
Read one repetition in this order:

1. **What finished?** Start with the scheduled count.
   How many operations never started, remained unfinished, timed out, failed or passed their checks?
2. **How long did valid operations take?** The 38 ms creation belongs in this distribution.
   A quick response with the wrong workspace does not.
3. **What does the p95 leave out?** In the [opening example](#which-requests-counted), the clearest way to report the second run is “18 of 20 met the goal; two timed out.”
   The 40 ms p95 describes only the 18 replies.

The baseline uses a [closed-loop workload](#check-whether-the-generator-hides-overload).
Its higher-concurrency profile cannot establish that the tracker sustains an independent arrival rate.
For claims about sustained demand, queue growth or admission control, use the [arrival-controlled procedure](/project/procedures/#arrival-controlled-overload-and-recovery).

### Project artifact

The [Establish brief](/project/establish/#analyze-initial-scalability) explains how to use the baseline in your claim.
Link the baseline measurements and the conditions you measured from A’s evidence index.
Submit them as part of the [team’s phase evidence](/project/deadlines/#what-goes-in-each-hand-in).

## Summary

A benchmark gives a team a basis for deciding whether a change helped.
The answer depends on the work represented, where measurement begins and ends, and which failures the comparison counts.
Observability helps people and agents investigate the result and choose a repair.
Running the original comparison again closes the loop: did the change improve the outcome that mattered?
