# Which bottleneck should you tackle first?

When a web application slows down, how do you decide what to change first?
How much improvement could you expect even if you removed the bottleneck entirely?

We’ll trace delays to the [pressure](/concepts/#pressure) that exposes them and use simple models to estimate what a change could achieve.
We’ll compare how teams handled overload in production, then look at how to test a change, measure its cost and prepare for failures it might introduce.

## Start with the pressure

Does an [activity feed](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed) slow down when one reader opens a long history, or only when many readers open it at once?
Try varying the history size and the number of readers separately.
In both cases, check that the feed still returns the latest entries in the right order.

### Where did the feed request spend its 400 ms?

:ref[table:feed-request-timings]{text="These two illustrative requests"} each fetch the latest 20 events in one workspace.
The browser times each request from dispatch until it validates the response.
A shared request ID lets you match that observation to two successive intervals on the server.
Which request would lead you to try an index first?

| Request ID | Browser request | Waiting for a database connection | Running the feed query |
| ---------- | --------------: | --------------------------------: | ---------------------: |
| A          |          400 ms |                            300 ms |                   5 ms |
| B          |          400 ms |                              5 ms |                 300 ms |

::caption[Two requests for the same feed. The two server timings leave 95 ms of each browser request unexplained.]
::label[table:feed-request-timings]

**For A, inspect who held the connections.** Even eliminating all 5 ms of query time would save only 5 ms on this request if the wait stayed the same.
Check when other requests acquired and released their connections during those 300 ms.
A request that held a connection while calling another service would give you a reason to test releasing it earlier.

**For B, inspect the query plan.** In a separate SQLite example with 10,000 events, the plan for fetching the latest 20 event IDs in one workspace showed `SCAN event` and `USE TEMP B-TREE FOR ORDER BY`.
SQLite scanned the table and sorted the matches.
With an index on `(workspace_id, occurred_at DESC, id DESC)`, the query used the index to return the same 20 IDs in the same order, even where timestamps tied.
To see whether users would benefit, repeat the workload and compare browser and query times.
Also measure what the index costs in storage and write time. [SQLite query plan guide](https://sqlite.org/eqp.html)

% Web edition only
**Try it with a slow request of your own.** Match a browser timing to a server trace for the same request.
How much of the wait can you account for, and where would you look for the rest?

:ref[table:scaling-response-patterns]{text="The table below"} connects common pressures to the contracts each response adds.

| Pressure or failed assumption                               | Response pattern worth considering                                   | New obligation and evidence                                                                  |
| ----------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Writes and reads compete for one path                       | Separate the authoritative write path from derived read views        | Define freshness, rebuild, and reconciliation; measure write completion and read usefulness  |
| A burst contains work that need not finish synchronously    | [Queue](/concepts/#queue) or buffer bounded background work          | Expose pending and terminal states, queue age, retry behavior, and worker saturation         |
| A request may be repeated after an ambiguous result         | Use a stable idempotency key and authoritative deduplication         | Store the mutation and reusable result atomically; test a retry after a lost response        |
| One tenant or domain instance consumes shared capacity      | Partition, quota, or isolate work by a meaningful domain boundary    | Define routing, fairness, cross-partition operations, and migration                          |
| Incoming work exceeds the rate at which it can be completed | Apply backpressure, admission control, rate limits, or load shedding | Make rejection explicit, bound waiting, guide retries, and preserve the essential path       |
| Optional work threatens a core operation                    | Degrade a named capability while preserving the core                 | Define the degraded user state, dependency boundary, recovery trigger, and completion signal |
| History grows beyond the useful query or retention path     | Add a measured index, derived summary, archival, or deletion path    | Account for write cost, staleness, rebuild, retention policy, and restored-state checks      |

::caption[Scaling response hypotheses and the obligations they introduce.]
::label[table:scaling-response-patterns]

Combine techniques only where the pressure requires them.
If a queue delivers the same job twice, a worker can send the same notification twice.
Clients that immediately retry rejected requests can also add load to a service that is already overloaded.

### Prepare one scaling decision

For the feed, an index is worth testing if time goes into finding the latest events.
If a request spends most of its time waiting for a connection, inspect the requests holding connections.
If they run the same query, an index could shorten their holding time and reduce the wait for the next request.
If the holders are waiting on a remote service instead, try releasing the connection before making that call.
Which interval should shrink in each case?

What if the team wants to speed up writes by moving work to a queue?
Suppose a task manager promises that marking a task complete also records the change in its history.
The application can save both together and update a dashboard count later.
If it queues the history entry instead, a reader can see a completed task with no record of who finished it.
% Web edition only
If you tried `http-cache/` or `persisted-retry/` in the [course workspace](/downloads/labs/course-workspace.zip), which of its checks would catch a regression after your change?

## Name the saturation boundary

Which resource reaches [saturation](/concepts/#saturation) first as you increase the workload?
If requests are waiting for database connections, adding more application servers could send still more requests to the same database.
:ref[table:saturation-limit-categories]{text="The table below"} groups common limits by the evidence that reveals their approach.

| Limit category       | Examples                                                                           | What approaching saturation may look like                                                       |
| -------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Physical resources   | CPU, memory, disk space, storage I/O, network bandwidth                            | Growing wait time, swapping, failed allocations, full disks, or reduced throughput              |
| Virtual resources    | Connection and thread pools, file descriptors, bounded queues, quotas, rate limits | Pool wait, rejected work, `429` responses, queue growth, or quota errors                        |
| Dependency capacity  | Databases, identity providers, third-party APIs, provisioning systems              | Timeouts, blocked callers, correlated downstream errors, or delayed scaling                     |
| Operational capacity | On-call attention, deployment speed, diagnostic access, coordination               | Slow decisions, unsafe workarounds, competing responders, or recovery blocked by normal process |

::caption[Categories of saturation limits and their observable signals.]
::label[table:saturation-limit-categories]

Saturation can create reinforcing [feedback loops](/concepts/#feedback-loop): overload causes timeouts, timeouts cause retries, and retries add load.
If all workers block waiting for database connections, CPU use can stay low while the queue grows.
A CPU-based autoscaler may leave the worker count unchanged.
A resource leak may separate the causal change from the eventual failure by hours or months.
These dynamics explain why a locally sensible mechanism can worsen a system-wide incident and why the existing pressure record should identify both the first limit and what happens after it is reached :citep[hochstein2026saturation].

### Saturation boundary lab

The saturation model follows offered, admitted and completed rates through four declared stage limits.
Follow one event through the stages in order: the database can send the processors only as many events per second as it completes.
Increase demand until a boundary becomes binding, expand that limit, and observe which constraint becomes visible next.
Then enable [backpressure](/concepts/#backpressure) and distinguish the excess that queues from the excess explicitly rejected.
Name a real observation that could confirm the limiting stage; the model's entered capacities do not establish it.

{{ import "site/includes/saturation-boundary-demo.html" }}

{{ import "exercise:scaling-bottleneck" }}

Treat the rates as a reasoning aid rather than measured capacity.
The lab gives each event one visit per stage.
Outside the model, if ten of every hundred requests retry once, 100 original requests per second become 110 attempts per second.

## Use a formal model before choosing a technique

Formal models help challenge an intuition about the limit.
For example, a request waiting 300 ms and running for 5 ms counts toward the number in the system for all 305 ms.
It counts toward the waiting queue for only 300 ms.
Choose the question before the equation:

| Question                                                       | Model and worked treatment                                                                   |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Do average occupancy, throughput and time in the system agree? | [Little's Law](/chapters/benchmarking/#check-measurements-against-a-model)                   |
| How much speedup can the parallel part provide?                | [Amdahl's Law](/chapters/agent-fleets/#amdahl-s-law-and-the-sequential-bottleneck)           |
| How do failures across critical steps combine?                 | [Series reliability](/appendices/scalability-models/#lusser-s-law-and-the-reliability-chain) |
| Can coordination make added concurrency slower?                | [Universal Scalability Law](/appendices/scalability-models/#contention-curve-lab)            |

::caption[Questions that guide the choice of a formal model.]
::label[table:scalability-model-questions]

[Appendix C](/appendices/scalability-models/#choose-a-model) collects the equations, assumptions, and limits.

% Web edition only
Before opening the concept references, choose between [Little's Law](/concepts/#little-law) and [Amdahl's Law](/concepts/#amdahl-law) for each question below.
Explain your choice before checking the arithmetic.

{{ import "exercise:scaling-model-choice" }}

What would you still need to measure before recommending more workers?
Connect the answer to [throughput](/concepts/#throughput), [latency](/concepts/#latency), and the assumptions of the chosen model.

### Contention beyond Amdahl's bound

Amdahl's fixed sequential share omits [coordination costs](/concepts/#contention) that grow with concurrency.
The [contention curve in Appendix C](/appendices/scalability-models/#contention-curve-lab) makes that difference visible and examines a production case of limiting admitted work.
Fit its parameters to representative throughput measurements before using it for a capacity claim.

## Three documented cases of web scaling pressure

GitHub, Spotify, and Shopify each describe what their users experienced, how engineers located the pressure, and what they changed.
Several things can change at once in a production system, which limits how confidently a company can attribute an improvement to any one intervention.

If a production case in :ref[table:documented-scaling-cases]{text="the table below"} resembles your workload, compare the symptoms and evidence before borrowing its response.
For example, Shopify checked whether the client was still connected before asking the application to render a page.
Would you make the same decision halfway through recording a payment?

| Production case                                                                                                                                                 | Observed pressure                                                    | Intervention described by the source                                          | Reported evidence                                                                                  | Question for your application                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [GitHub Issues navigation](https://github.blog/engineering/architecture-optimization/from-latency-to-instant-modernizing-github-issues-navigation-performance/) | Repeat visits still paid network and rendering costs                 | Cache data in the browser, fetch likely next issues and refresh stale entries | The share of React navigations rendering primary content in under 200 ms rose from 4% to about 22% | How often does the cached view differ from the server’s?              |
| [Spotify podcast-video ingestion](https://engineering.atspotify.com/2026/7/content-ingestion-and-podcast-video-incident-report)                                 | Video processing fell behind; repeat uploads added load              | Stop a batch job, fix resource allocation and add processing capacity         | Some episodes took hours instead of minutes to appear                                              | How will creators know an upload is still being processed?            |
| [Shopify flash-sale request processing](https://shopify.engineering/17489012-what-does-your-webserver-do-when-a-user-hits-refresh) (2013)                       | Slow requests and browser refreshes consumed application-worker time | Detect and discard requests whose clients had already disconnected            | Tenfold spikes, full request queues, and client disconnects logged by nginx as `499`               | Which work should be refused, cancelled, or shed before adding hosts? |

::caption[GitHub reports a before-and-after measure. The Spotify and Shopify figures describe the original incidents.]
::label[table:documented-scaling-cases]

> **Sustainability angle**
>
> If a cache halves the bytes transferred per feed read, how much can daily readership grow at the same reads per person before the saving disappears?
> Caches, queues, replicas, CDNs, shards, and multi-region deployments can improve user experience, but each adds infrastructure and operational cost.
> Ask which pressure justifies the extra resource use.

## Orchestration maintains declared capacity

If you declare that three replicas should be running and one disappears, who notices?
An orchestrator repeatedly compares the state it observes with the desired state and acts to close the gap.
In Kubernetes, a Deployment declares a replica count and pod template, while a Service gives clients a stable route as individual pods change.

### Orchestration control-loop lab

The online lab uses Webernetes, a partial browser-based port of Kubernetes.
The [Webernetes case study](/case-studies/webernetes/) shows how its author checked readiness against a real cluster.
Change the desired replica count, send requests through a service, terminate a pod, and inspect a rolling update.
Watch for the distinction between the operator's instruction, the temporary mismatch, and the controller action that restores the declared state.
The deliberately broken release adds a second question: can the replica count converge while application requests fail?
Inspect the response evidence and roll back, keeping running replicas separate from accepted application outcomes.

{{ import "site/includes/orchestration-demo.html" }}

This is a mechanism demonstration, not a capacity benchmark or a production Kubernetes environment.
The browser runs compatible control logic and a simulated network, but it does not execute real container images or model persistent volumes, resource limits, autoscaling, and the full production networking stack.
Ask which component noticed the mismatch, what action it took, and which scaling problem remains unsolved.

Replica orchestration cannot make every component horizontally scalable.
If each application instance depends on one saturated database, holds incompatible local state, or performs the same expensive downstream work, adding pods may move or amplify the bottleneck.
Treat the replica count as a response hypothesis and measure whether useful capacity or availability improves.

## Latency and geography

A distant database can consume a request’s time budget.
A contract requiring all advising records and backups to stay in Finland limits placement even for a fast application.
The fastest handler still waits for network propagation and every sequential round trip consumes more of the latency budget.

Static assets and public cacheable responses can often move closer to users through a CDN or edge cache without moving the authoritative write path.
Personalized data and mutations are harder: executing code at the edge does not remove the distance to a single authoritative database.
Moving or replicating that authority introduces routing, failover, [consistency](/concepts/#consistency), conflict, and residency decisions.
Measure which bytes and round trips dominate before treating multi-region deployment as the inevitable final stage of scaling.

### Partitions force an operational choice

For a distributed read-write object in an asynchronous network, a network [partition](/concepts/#partition) can prevent a design from guaranteeing both linearizability and an available response from every non-failing node :citep[gilbert2002brewer].
**Linearizability** requires one operation order that respects real time: a read starting after a completed write must see that value or a later write.
**Availability** requires every request to a non-failing node eventually to return a response allowed by the object's contract; it sets no latency bound.

Suppose Alice and Bob each try to reserve the last seat on a flight through regions that cannot communicate.
If both regions confirm the booking independently, both passengers have a reservation for the same seat.
Reconciliation can repair stored state, but it cannot retract the success already observed by either client.
Give three regions one vote each.
Alice’s region can still talk to the third, while Bob’s is isolated.
With two votes required to confirm a seat, Alice’s side can proceed.
Bob’s must wait or refuse the booking.
Any two majorities overlap, but counting votes alone does not establish linearizability.
The protocol must also prevent conflicting decisions and ensure that later reads reflect completed reservations.

Choose which operations may be stale, rejected, delayed, merged, compensated, or repaired without violating the domain.
[Appendix B's CAP proof and partition lab](/appendices/advanced-web-boundaries/#partitions-and-replicated-state) develop the reasoning and compare the two policies.

Which requirement would justify running your application in several regions?
Serving distant readers faster might only require distributing copies of public content.
Accepting reservations during a regional outage also requires a way to decide who can sell each seat.

### Latency budget lab

The demonstration below treats latency as a budget.
Some of the budget is bounded by physics: a signal cannot cross distance instantly, and real networks add routing and protocol overhead.
Some of the budget is architectural: every sequential database round trip adds another wait.
Choose distances independently of the server and database execution times; each timing is a stated hypothetical input unless you supply a sourced observation.
Distance alone does not determine a primary/replica design or a hardware class.

{{ import "site/includes/latency-budget-demo.html" }}

Real latency also depends on providers, routing, congestion, TLS, database load, and query plans.
Distance sets a lower bound on each round trip, and a handler that makes three database calls in sequence pays that cost three times.

## Trade-offs

For each mechanism, explain what becomes simpler and what becomes harder:

- Caching reduces repeated computation but adds freshness and invalidation decisions.
- Moving work to a queue can let the request finish sooner while jobs wait in a backlog.
  If the queue delivers a job twice, the worker and any service it calls must protect effects the application promises to apply once.
  If a worker calls another service, the [durable workflows appendix](/appendices/durable-workflows/#audit-the-effect-boundary) shows how to investigate a crash after that service acts but before the worker records completion.
- Partitioning reduces shared-resource pressure but adds routing, migration, and cross-partition queries.

Ask what pressure justifies the mechanism, why a simpler design is insufficient, and which new failure would make you reconsider.

> **Sustainability angle**
>
> Suppose the [activity feed](/chapters/benchmarking/#what-should-a-feed-read-return) returns the same 20 events in the same order with half the data: 10 kB per read instead of 20 kB.
> At 10,000 reads a day, that cuts daily response traffic from 200 MB to 100 MB.
> How much can demand grow before the saving disappears?
>
> At 20,000 reads a day, the smaller responses add up to the original 200 MB.
> At 30,000, they add up to 300 MB.
> Each read still transfers half as much, even as the daily total rises by 50% over the original.
> These figures tell us how much data the server sent, not how much energy it used or what emissions resulted.

## Implement the smallest justified response

Before redesigning an application, try one change that should move the limit you observed.
What would convince you to keep the simpler design?

### Field note — Updating one dashboard panel without a full reload

::label[field-note-thesis-journey-tracker]

[Thesis Journey Tracker](/case-studies/thesis-journey-tracker/) began as a dashboard for two people.
I needed to get it into use quickly and keep it easy to change as our supervision work evolved.
I deliberately chose a lightweight, server-rendered interface instead of a conventional single-page application.
The [first agent-generated version](https://github.com/bebraw/thesis-journey-tracker/commit/246884b5e84f99f09c63800b76d1ca6942548b29) rendered complete pages, but less than two hours later the agent introduced a narrow [HTML-fragment endpoint for the student panel](https://github.com/bebraw/thesis-journey-tracker/commit/e895c2ace4).
A small browser script replaced that panel without a full refresh and retained ordinary navigation as a fallback.
When switching students during supervision, an adviser could keep the list in view while the new panel loaded.
The commit times tell us how quickly the design changed; timing the switch would tell us how long the adviser waited.

Keep the workload, fixture and checks comparable across revisions so that a change in the result has an interpretable cause.
If the change makes the application slower or harder to recover, that result can justify keeping the original design.

## Prepare to be surprised

An application can degrade gracefully by pausing an expensive dashboard refresh so users can still record activity.
Suppose submissions keep timing out after the refresh stops.
What else can the person on call safely change?

When a failure surprises the team, recovery depends on the options people can still exercise :citep[woods2018graceful].
Rehearse a rollback while the system is healthy.
Who can inspect recent changes and reach the deployment controls if the application is down?
After the rollback, check that previously accepted events are still there and that users can submit new ones.

## Would caching the feed help?

In :ref[table:feed-request-timings]{text="the opening comparison"}, request B spent 300 of its 400 ms running the query.
Suppose a team tries caching the result.
If a cache hit eliminated all 300 ms and everything else took the same time, the request would still take 100 ms.
Amdahl's Law puts the best possible speedup for that request at 400 / 100 = 4×.
What would that mean for the slowest requests?

Suppose 100 requests each took 400 ms before the change.
Now 90 hit the cache and take 100 ms each.
The other 10 miss and still take 400 ms each.
Even ignoring lookup costs, the median falls to 100 ms while the 95th percentile stays at 400 ms.
Only 90% of requests finished within 200 ms, short of the [feed’s 95% target](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed).
Even if all 100 had met the deadline, we’d still need to check that each returned the right events in order.

The team replays the same sequence of feed reads and writes on both revisions, checking the time and the returned event IDs.
Before stopping the cache, predict what the reader will see if the database is healthy: a slower feed with the same 20 events, or an error?

In this example, the feed returns an error even though a direct database query still returns the expected 20 event IDs in order.
The cache has become a requirement for serving reads.
Replay the original arrival schedule with the cache offline and the fallback enabled.
Send reads independently of earlier replies and count missed starts.
Four readers waiting for replies would send fewer requests as the fallback slowed.
Can the database sustain those reads, and do readers get the right events?

## Project artifact

For the course project, compare the three implementations under the same pressure.
Use one formal model to guide an application decision and compare its prediction or bound with your measurements.
Choose one implementation and preserve its accepted revision and baseline before making a small change.
Repeat the walkthrough and pressure test with the same data, workload and checks.
Keep every run, including any regression.
Did the change help enough to justify the extra work of operating it?
Test a failure the change could introduce, then deploy the selected revision and rerun the shared baseline.

The [Compare brief](/project/compare/#did-your-scaling-response-work) describes the before-and-after evidence, recovery check and deployed rerun for your chosen response.
Link those results from the third implementation’s evidence index for the [final Compare hand-in](/project/deadlines/#what-goes-in-each-hand-in).

## Summary

Two readers can wait just as long for different reasons.
Vary one pressure at a time and trace where requests wait and where they do useful work.
When every request visits the same stages, the stage with the lowest capacity sets a ceiling on throughput.

Use a model to check how much of the delay your proposed change could remove.
Even a large saving on one request can leave the slowest requests untouched.
As one limit eases, another can become visible.

Repeat the workload and check correctness, delays, errors and resource use.
Exercise a failure the change could introduce.
Who benefited, who still had to wait and what will the team have to do to keep the system running?
