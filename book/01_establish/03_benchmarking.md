# What can a benchmark tell you?

After an update, the dashboard’s response time figure drops from 240 ms to 40 ms.
The support team hears from customers who never got a reply.
Would you keep the update?

We’ll work out which requests the dashboard counted, design a comparison we can repeat and investigate why the results differ.
We’ll apply the same questions to the agents that help us develop the application.

## Why benchmark?

::label[which-requests-counted]

The team's goal is a correct answer in under 120 ms.
It sends the same 20 requests before and after a change.
Every reply it receives is correct.
::label[did-the-service-get-faster]

The dashboard shows the [95th percentile (p95)](/concepts/#latency) of completed responses.
It sorts their durations from shortest to longest and takes the observation at rank `ceil(0.95 × number of responses)`.
Which requests in :ref[table:completed-request-latency] disappear from that calculation?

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

Divide the number of correct replies that beat the deadline by **all requests sent**.
If the team agreed to keep the update only if that share increased, the decision is easy: both runs scored 90%.
In the first run, two replies arrived late.
In the second, the client gave up waiting for two replies.

What would it take to claim that the update causes timeouts?
We’ve seen just two, both in the second run.
Repeating the comparison would help us find out whether the failures follow the revision or come and go on both.

% Web edition only
In a separate benchmark, a teammate suspects that requests are waiting for database connections.
Which part of their report could you check in the recorded timings, and what would take another experiment?

{{ import "exercise:judgment-evidence" }}

### Worked case — A larger buffer changes the result

The same counting problem arises when a chat service delivers notifications.
In an October 11, 2026 investigation of Campfire rewrites, :citet[sarnacki2026campfire] varied how many recent notifications the Rust implementation could hold for clients catching up.
The load generator sent 100 POST requests per second in both runs.

Suppose a notification is useful only if it arrives within 30 seconds.
Which buffer in :ref[table:campfire-buffer-tradeoff] delivered a larger share of the expected notifications on time?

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

The examples in :ref[table:benchmark-areas] pair questions about an application and its development with tools that can observe different parts of the work.
Which would you use to investigate a reader’s complaint?

| Area                | What could you compare?                                                                 | Tool and procedure                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page load           | How soon does the largest visible content element appear?                               | [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) — compare Largest Contentful Paint across navigation audits with the same device and network settings.                  |
| Browser interaction | How long from submitting a search to opening the right result?                          | [Playwright](https://playwright.dev/docs/test-assertions) — time the journey and check that the expected document opens.                                                                     |
| Client energy       | Does a repeat visit use less energy?                                                    | [Firefox Profiler](https://profiler.firefox.com/) — use the Power preset on supported hardware and compare the same journey with a cold and a warm cache.                                    |
| HTTP service        | At the same arrival rate, how many searches return correct results within the deadline? | [k6](https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/) — schedule one search per iteration and count missed starts as well as late or invalid replies. |
| Database            | Does an index speed up searches at the expense of writes?                               | [pgbench](https://www.postgresql.org/docs/current/pgbench.html) — replay the same mix of custom PostgreSQL search and update scripts with and without the index.                             |
| Kubernetes cluster  | How long do new pods take to start as the search service scales out?                    | [ClusterLoader2](https://github.com/kubernetes/perf-tests/tree/master/clusterloader2) — vary the number of pods requested and compare pod startup latency.                                   |
| Coding agent        | Which setup passes the checks for more issues under the same budget?                    | [SWE-bench](https://www.swebench.com/SWE-bench/guides/evaluation/) — evaluate patches on the same tasks and record the time and cost of each attempt separately.                             |

::caption[The book’s examples of benchmark questions and procedures. Each tool links to its documentation.]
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

{{ import "exercise:measurement-experiment" }}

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

### How much of a difference would matter?

Suppose the team is considering a second search index.
Keeping it up to date will slow down writes, so the team wants at least a 10 ms reduction in median search time before it investigates the write cost.
Each run replays the same searches and checks the results.
Here are five illustrative pairs of run medians, in milliseconds:

- **Original:** 103, 98, 105, 101, 96.
- **Second index:** 97, 101, 99, 94, 102.

Compare the first pair and you’d report a 6 ms improvement.
Compare the last pair and you’d report a 6 ms slowdown.
Across the five runs the median of the run medians falls from 101 to 99 ms.
Would you take on the extra work of maintaining that index?

The observed 2 ms difference falls short of the team’s threshold.
Even if a 2 ms saving mattered, we’d still have to ask how precisely we’ve estimated it.
If the original always ran first, what might the second run have found in the cache?

Decide whether you care about a cold start or steady use.
For a cold start, reset the relevant state before each run.
For steady use, warm up both versions with the same workload before timing them.
Alternate which revision goes first and keep the individual results.

:citet[kalibera2013rigorous] show how to direct repetitions toward the largest sources of uncertainty and report a confidence interval for the size of the effect.
If most variation occurs between server restarts, another thousand searches against one running process tell you little about that variation.
Restart the server between trials.
If the plausible savings still span both sides of your decision threshold, decide whether a more precise estimate is worth the cost of more runs.

### Field note — When I would reconsider the architecture

I don’t have a fixed threshold for accepting a performance improvement.
In my experience, a good architecture can solve a lot of performance problems out of the box.
A poor one can make you jump through hoops.

That’s one reason I like [hypermedia-driven applications](/chapters/architecture/#web-architecture-lens) for many kinds of web development.
The server can return HTML with the results and the actions available to the reader :citep[gross2022hda].
If the browser can display that directly, how much code do I still need to ship to build the same view on the client?

I’d want to try the search over a slow connection, too.
Filtering a list that’s already in the browser can save a round trip on every change.

### Observe the agentic workflow too

Suppose an agent can usually fix a search bug on its second or third attempt.
Would you let it keep trying after the first failure?
Its [agent harness](/chapters/scalable-development/#agent-harnesses-and-workspaces) is the software that manages the session, runs permitted tools and returns their results to the model.
Changing the harness can change what the agent learns from a failure even when you keep the model fixed.
The book’s comparison in :ref[table:application-agent-workflow-evidence] shows how the questions we asked about a running application carry over to the work of changing it.

| Evidence role         | Web application                                         | Agentic development workflow                               |
| --------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| Outcome to protect    | Useful user and operational behavior                    | Accepted implementation and maintained project goal        |
| Controlled comparison | Benchmark run under a declared workload                 | Bounded task or evaluation trial                           |
| Diagnostic evidence   | Logs, metrics, request traces, and profiles             | Prompts, tool calls, diffs, checks, and retries            |
| Configuration         | Revision, deployment, dependencies, and resource limits | Model, agent harness, tools, starting revision, and limits |
| Intervention          | Operator diagnosis, mitigation, and recovery            | Human review, correction, approval, and escalation         |

::caption[Parallel evidence roles in a running web application and its agentic development workflow.]
::label[table:application-agent-workflow-evidence]

Suppose a [calendar export](/chapters/scalable-development/) uses commas to separate columns and splits an event title containing a comma across two columns.
Preserving the full title in one column is the **task**.
One session starting from the broken revision is a **trial**.
The third patch passes the agreed checks and the reviewer accepts it.
That’s one **outcome**.
The **trace** records how the agent got there, including the two failed attempts :citep[grace2026demystifying].

Try both retry limits on the same ten tasks, starting each trial from a fresh copy of the relevant revision.
Keep the model, harness, available tools and acceptance checks fixed.
Suppose you get these results, including the fees and review time spent on failures:

- **One attempt per task:** six accepted changes, €12 in model fees and 60 minutes of review.
- **Up to three attempts per task:** eight accepted changes, €24 in model fees and 64 minutes of review.

Model fees per accepted change rose from €2 to €3.
Review time per accepted change fell from ten minutes to eight, even though the reviewer spent four more minutes in total.
If you have one hour of review time available, which run fits?
If the team needs all ten changes, what would it cost to finish the remaining tasks?

These illustrative totals give us a reason to look at the individual tasks.
Did the second setup solve all six that the first one solved?
Repeat the trials to see how often the same tasks succeed, and record any human corrections along with the actual model and tool versions used.

### Field note — Why I’d build my own evals

I haven’t experimented systematically enough with different models and harnesses to draw firm conclusions about their relative performance.
That’s one reason we investigate them in the course.

I think it makes sense to build your own evaluations, or _evals_, around work you do regularly.
I’d like to know which tasks a model handles well, where I have to step in and what it costs to get a change I can use.
Those differences matter particularly when you’re paying for repeated runs in a commercial project or working with limited resources.

### What did the agent know at the start?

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

:::details[Practical guide — Check the token count]

During those 20 minutes, the agent displayed a generation rate of 30 tokens per second.
Did the model produce 36,000 tokens?
Suppose it generated text for only 40 seconds in total and spent the rest of the time waiting for tests and human review.
At an average of 30 tokens per second of generation, that’s 1,200 output tokens.
Neither figure tells you how many input tokens the model processed.

Look for separate input and output counts for each request, including retries.
For example, [Ollama’s generation API](https://docs.ollama.com/api/generate) reports `prompt_eval_count` and `eval_count` separately from the time spent generating the response.
If a retry has no usage record, how would you describe the total you can verify?

Can an agent process fewer tokens and still have less room for your next question?
[CodeGraph’s authors](https://github.com/colbymchenry/codegraph#benchmark-results) report that agents using a prebuilt index of code relationships processed fewer tokens on average across seven repositories.
In a separate measurement over several turns, more retrieved material remained in the context window at the end.
One lookup can replace many searches and leave a long extract in the conversation.
Which measurement would you use to estimate the bill, and which to decide whether the next file will fit?
:::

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
:citet[schroeder2006open] found that the choice of arrival model can change how users experience the same scheduling policy.
Which model would you use for four people who each wait for a reply before trying again?
What if the requests come from sensors reporting every minute regardless of earlier replies?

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
Think back to the [dashboard that excluded timeouts](#which-requests-counted).
If the team were rewarded for lowering the p95 of completed requests, it could shorten the timeout.
The dashboard would look better while the people making the slowest requests lost their answers.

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

Suppose a team requires 95% line coverage.
Its tests execute the transition handler but never check the resulting state or event history.
Could the tests meet the target even if a rejected transition added an event?

{{ import "site/includes/coverage-target-explanation.html" }}

In the [Slideotter case study](/case-studies/slideotter/#field-note-slideotter), individual slides could pass layout checks while the deck repeated the same point.
What would you have to check across slides?

:::details[Optional exercise — Can one assertion catch the faulty variant?]

In [TanStack's account of testing database changes](https://tanstack.com/blog/introducing-tanstack-oracles), the test subscriber silently created a row when it received an update for a missing row.
Consider two runs that start with an empty table: one receives `insert(id=7, status=open)`, the other `update(id=7, status=open)`.
The subscriber ends both runs with the same row.
What must it check when the event arrives to distinguish the valid insert from the invalid update?
Once TanStack made the subscriber reject updates for absent rows, sequences the tests already generated exposed the fault.

Open `concern-directed-mutation/README.md` in the [course workspace](/downloads/labs/course-workspace.zip) and use your model and harness.
Strengthen one black-box assertion so that it passes the baseline, rejects a named faulty variant with an ordinary assertion failure, and still passes the harmless storage refactor.
Preserve the first result and explain the behavior it distinguishes in your existing specification and decision notes.
:::
::label[check-a-faulty-variant]

### Does a smaller download save energy?

::label[resource-proxies-are-not-the-outcome]

A browser can reuse a cached script without downloading it again and still spend energy executing it.
Transferred bytes and elapsed time alone cannot tell us how much energy a visit used :citep[kalliola2025energy].

Suppose an agent rewrites the script to save energy on every visit.
How many visits would it take to recover the energy spent making and checking the change?
[Appendix A](/appendices/reproducible-environments/#measure-the-energy-cost-of-a-change) shows how to investigate both sides of that comparison.
::label[measure-a-frontend-optimization]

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

### Field note — How I investigate performance

I usually look at the numbers myself first.
When something catches my attention, I ask an agent to investigate the cause.
A longer history helps here.
Has the operation been getting slower for weeks, or did the time jump after yesterday’s deployment?

I [estimated](/chapters/scalable-development/#field-note-i-no-longer-write-code) that the build of this book had become a couple of times faster.
What I notice as an author is how soon I can see the result of an edit.
A clean build and a local rebuild can do quite different amounts of work.
For example, [a local rebuild can reuse preview images](/appendices/observability/#field-note-how-much-of-the-build-could-we-skip) for pages I haven’t changed.

To check my estimate, I’d make the same edit to the same book with each version of the build tools.
I’d start with a built site in both cases and stop the clock when I could see the edit in the browser.
I’d also check that the changed page got a fresh preview image.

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

When the browser check fails, a harness can give an agent the failed check, a trace and a fresh copy of the failing revision.
Did the browser request an updated list?
Seeing three IDs in the response but two on screen points to a different repair than seeing no request at all.

What would keep the agent from making the list look right by displaying every submission, even one the server rejected?
Give the harness independent checks that the agent cannot change.
In this application, a valid entry must appear by the time the browser reports success and survive a restart.
A rejected entry must stay out of the list.
If the checks still fail at the attempt limit, pass the evidence to a person.

The agent's actions need to be observable too.
If the third attempt passes, which new observation changed the agent's approach?
Connecting each patch to the checks it ran and their results helps a reviewer distinguish a correction from a lucky rerun.

### Field note — What I’d let an agent see

I expect agents to take a more active role in maintaining running applications.
If I can ask an agent to investigate a slowdown, giving it access to the relevant telemetry seems like a natural next step.
I can also imagine routine repairs going through automated checks while people review changes with more serious consequences.

I’d start by asking what we’re allowed to log in the first place.
If I’m investigating a missing entry, I may need to know when it was saved and whether its ID came back in the next response.
Why would I need the text someone wrote?

### Does runtime evidence improve repairs?

Before sharing production traces, check which fields contain personal data, where the agent sends them and who can access the resulting records.
[OpenTelemetry’s guidance](https://opentelemetry.io/docs/security/handling-sensitive-data/) describes how to limit collection and remove sensitive attributes.
Where the [EU General Data Protection Regulation](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) applies, Article 5 requires purpose limitation, data minimisation and storage limitation.
For a repeatable experiment, try reproducing the failure with fictional entries.

Give one run the failure report alone and another the same report with runtime observations.
Keep the starting revision, model, tools, checks and budget fixed.
Across repeated trials, how often does each approach produce a correct repair, and how much review does it require?

:::details[Research note — Three ways to evaluate a repair]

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
:::

Suppose a team starts letting some fixes through without individual human review.
If it checks only the repairs escalated to a person, which failures could go unnoticed?
Sample automatically accepted changes too, and track regressions and rollbacks after release.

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

The [course project](/project/) asks teams to build the same application three times.
People create work items, change their status and read a feed of those changes.
The first implementation uses one agent with a large model (A).
It gives the team a baseline for comparison with one agent using a smaller model (B) and a group of cooperating agents (C).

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

### Try different tools on the same feature

::label[measure-one-operation-in-your-own-tracker]

You can try several tools from :ref[table:benchmark-areas] or bring others that fit your implementation.

When a reader selects “Completions,” where does your tracker do the filtering?
Open the browser’s network panel and try it.
Does the browser request a new page, fetch a fragment or filter events it already has?

What can each tool tell you about that same click?

- **How long does the reader wait?** With Playwright, start the clock when you apply the filter and stop when Friday’s completion is visible and the newer starts have disappeared.
  Try the [browser journey in Appendix A](/appendices/reproducible-environments/#study-a-repeatable-playwright-journey) to practise checking the result.
- **How does the server handle concurrent reads?** If the click sends an HTTP request, use k6 to replay it with several clients.
  Check the returned HTML or data for the expected events.
  If the browser already has everything it needs, what would replaying the initial page request measure instead?
- **Would an index help?** If the filter runs in PostgreSQL, use a custom pgbench script to compare the query with and without the index on the same history.
  Check the effect on writes too.

Suppose the query takes 8 ms and the browser takes 300 ms from click to correct display.
Before attributing the other 292 ms to rendering, what would you need to know about the work between the click and the query?
Can you tie both timings to the same request?

### Make the useful checks easy to repeat

Which of these measurements would you want to see the next time someone changes the feed?
Try integrating the tools you find useful into your team’s development workflow.
For example:

- **While developing**, give the team and its agents one command to seed the history and run the Playwright check.
  Try deliberately returning the wrong row once to see whether the check catches it.
- **On a pull request**, run the check in continuous integration and save a trace on failure.
  If you also collect timings on a shared runner, measure how much they vary before using them to block a merge.
- **Before a release**, run a heavier k6 workload against an isolated test deployment.
  Save the script, revision, fixture, environment and results so a teammate can repeat the comparison.

Ask a teammate to run the checks from a fresh checkout.
If the browser journey slows down while the HTTP timings stay steady, which tool would you open next?

### Read your first baseline

For the course comparison, choose a boundary you can measure across all three implementations.
If A filters in the browser and B filters on the server, you can still time both from the click to the correct display.
Comparing A’s browser time with B’s query time would give B a head start.

Use your chosen tools to reproduce the [shared baseline workload](/project/procedures/#shared-baseline-workload), or adapt the [course runner](/downloads/project/benchmark-runner.zip).
Keep the fixture, operation mix, concurrency, deadlines and checks consistent across builds.
The baseline must exercise the real application and its persistence path.
Report narrower investigations such as the index experiment separately.

Read one repetition in this order:

1. **What finished?** Start with the scheduled count.
   How many operations never started, remained unfinished, timed out, failed or passed their checks?
2. **How long did valid operations take?** Include the time to return the correctly filtered feed.
   Exclude the fast, empty result from the valid timings and count it as a failure.
3. **What does the p95 leave out?** In the [opening example](#which-requests-counted), the clearest way to report the second run is “18 of 20 met the goal; two timed out.”
   The 40 ms p95 describes only the 18 replies.

The baseline uses a [closed-loop workload](#check-whether-the-generator-hides-overload).
Its higher-concurrency profile cannot establish that the tracker sustains an independent arrival rate.
For claims about sustained demand, queue growth or admission control, use the [arrival-controlled procedure](/project/procedures/#arrival-controlled-overload-and-recovery).

Use the baseline to support your [Establish claim](/project/establish/#analyze-initial-scalability).
Link the measurements and the conditions you tested from A’s evidence index for the [team hand-in](/project/deadlines/#what-goes-in-each-hand-in).
::label[project-artifact]

## Summary

A benchmark can support a decision only if it counts the outcomes that matter to that decision.
A dashboard can report a faster 95th percentile for completed requests simply because the slowest requests timed out.
Count all attempts when asking what share of users’ requests succeeded on time.

Start with the decision and the smallest improvement that would justify a change.
Choose a workload that reflects how people use the system.
Repeat the comparison with the same timing and correctness checks and report how much the result varies.
Check whether the generator sent less work when the service slowed down.

When comparing coding agents, count accepted changes and include the cost of failed attempts, review and correction.
An extra retry can raise the model bill while saving reviewer time per accepted change.

Use traces, metrics and logs to investigate why the results differed.
After a repair, repeat the original comparison to see whether the outcome improved.

## References

::bibliography[]
