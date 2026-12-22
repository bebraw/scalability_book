# Which bottleneck should you tackle first?

Two teammates open a task tracker’s activity feed to see the latest changes in their workspace.
Both wait 400 milliseconds.
A coding agent suggests adding an index to the database.
What would you want to see before asking it to go ahead?

## Where did the 400 milliseconds go?

::label[where-did-the-feed-request-spend-its-400-ms]

The team has set a [target for the feed](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed).
Every request must return the latest 20 events in the right order within one second, and at least 95% must pass the browser’s checks within 200 ms.
Both requests missed the 200 ms target.
Two observations alone can’t tell us whether the run passed.
How much of the delay could an index remove?

The two illustrative requests in :ref[table:feed-request-timings] each fetch the latest 20 events in one workspace.
The browser times each request from dispatch until it validates the response.
A shared request ID lets you match that observation to two successive intervals on the server.
Which request would lead you to try an index first?

| Request ID | Browser request | Waiting for a database connection | Running the feed query |
| ---------- | --------------: | --------------------------------: | ---------------------: |
| A          |          400 ms |                            300 ms |                   5 ms |
| B          |          400 ms |                              5 ms |                 300 ms |

::caption[The book’s illustrative feed traces. The two server timings leave 95 ms of each browser request unexplained.]
::label[table:feed-request-timings]

**For A, inspect who held the connections.** Even eliminating all 5 ms of query time would save only 5 ms on this request if the wait stayed the same.
Check when other requests acquired and released their connections during those 300 ms.
A request that held a connection while calling another service would give you a reason to test releasing it earlier.

**For B, inspect the query plan.** How many rows did the database examine to find those 20 events?
If it read the entire history and sorted the matches, an index that supplies the rows in order is worth testing.
If the other 100 ms stay fixed, how fast would the query have to become for B to meet the deadline?

### Start with the pressure

Does the feed slow down when one reader opens a long history, or only when many readers open it at once?
Vary the history size and the number of readers separately to identify the [pressure](/concepts/#pressure) that exposes the delay.
Check the result against known event IDs in both experiments.

Now suppose the requests holding the connections in A are all running B’s slow query.
An index could shorten their holding time and reduce the wait for A as well.
How would you distinguish that situation from connections held open during a remote call?

% Web edition only
**Try it with a slow request of your own.** Match a browser timing to a server trace for the same request.
How much of the wait can you account for, and where would you look for the rest?

## What can you do about a bottleneck?

### Field note — How much scalability do I design for?

For my personal projects, I’m confident that my usual architecture and technology choices will scale well beyond what I’m likely to need.
I rarely do any additional design work specifically for scalability.
The situation could be quite different in a commercial project with constraints of its own.

### Which work does the user need?

Suppose the feed can serve 150 reads per second while meeting its target, and you expect a peak of 100.
That leaves 50 reads per second of _headroom_ under the conditions you tested.
Would you still expect that margin if a single workspace doubled its history?

Imagine that opening the feed also generates a report nobody reads.
How much faster could you make the feed by leaving that report out?
Before adding capacity, use :ref[table:scaling-response-patterns] to identify at least two ways to address the same pressure.

| Strategy          | Example                                  | What would you check?                          |
| ----------------- | ---------------------------------------- | ---------------------------------------------- |
| Eliminate work    | Stop generating an unused report         | Does a downstream process still consume it?    |
| Reduce work       | Use an index to find the newest events   | How much more does each write cost?            |
| Reuse work        | Cache a public feed                      | How long can readers see an old result?        |
| Defer work        | [Queue](/concepts/#queue) a notification | How old is the oldest pending delivery?        |
| Distribute work   | Divide workspaces among databases        | Can one busy workspace exhaust its share?      |
| Increase capacity | Give the database more memory            | Do disk reads and user waiting time fall?      |
| Limit demand      | Restrict concurrent exports              | Can people still open the feed during a burst? |

::caption[Seven ways to respond to pressure, illustrated with the book’s tracker.]
::label[table:scaling-response-patterns]

Combine techniques only where the pressure requires them.
If a queue delivers the same job twice, a worker can send the same notification twice.
Clients that immediately retry rejected requests can also add load to a service that is already overloaded.

### Prepare one scaling decision

What if the team wants to speed up writes by moving work to a queue?
Suppose a task manager promises that marking a task complete also records the change in its history.
The application can save both together and update a dashboard count later.
If it queues the history entry instead, a reader can see a completed task with no record of who finished it.

In the staged event-driven architecture (SEDA), :citet[welsh2001seda] connected processing stages with explicit queues and controlled the resources available to each stage.
Suppose your dashboard receives 120 updates per second and can apply 100.
After a minute, another 1,200 updates are waiting, assuming every update is admitted and none are combined or dropped.
If arrivals then fall to 80 per second, how long will the dashboard take to catch up?
What should the interface tell readers in the meantime?

If a worker crashes just after sending a notification, can its replacement safely repeat the work?
The [durable workflows appendix](/appendices/durable-workflows/#audit-the-effect-boundary) follows that failure across the boundary between the worker and the receiving service.

% Web edition only
If you tried `http-cache/` or `persisted-retry/` in the [course workspace](/downloads/labs/course-workspace.zip), which of its checks would catch a regression after your change?

### Three documented cases of web scaling pressure

The three engineering teams in :ref[table:documented-scaling-cases] changed different parts of the request path.
Which team could eliminate work entirely, and which still owed its users a result?

| Operator’s account                                                                                                                                   | What changed?                                                                      | What did the team report?                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [Shopify flash sales](https://shopify.engineering/17489012-what-does-your-webserver-do-when-a-user-hits-refresh) (2013)                              | Discard abandoned requests before spending worker time rendering pages.            | Tenfold spikes, full queues and client disconnects logged as `499`.                                 |
| [GitHub Issues](https://github.blog/engineering/architecture-optimization/from-latency-to-instant-modernizing-github-issues-navigation-performance/) | Cache data in the browser, anticipate likely navigation and refresh stale entries. | The share of React navigations rendering primary content in under 200 ms rose from 4% to about 22%. |
| [Spotify video ingestion](https://engineering.atspotify.com/2026/7/content-ingestion-and-podcast-video-incident-report)                              | Stop a batch job, fix resource allocation and add processing capacity.             | Some episodes took hours instead of minutes to appear, and repeat uploads added load.               |

::caption[The linked operator reports describe a before-and-after measure for GitHub and the original pressure at Shopify and Spotify.]
::label[table:documented-scaling-cases]

Shopify checked whether the client was still connected before asking the application to render a page.
Would you make the same decision halfway through recording a payment?
For Spotify, what could you show a creator to prevent an unnecessary second upload?
For GitHub, how would you separate the effects of caching and prefetching when both changed?

## How much improvement is possible?

### Name the saturation boundary

A resource reaches [saturation](/concepts/#saturation) when it can’t absorb more work while meeting the goal.
Which resource reaches that point first as you increase the workload?
If requests are waiting for database connections, adding more application servers could send still more requests to the same database.
:ref[table:saturation-limit-categories] groups common limits by the evidence that reveals their approach.

| Limit category       | Examples                                                                           | What approaching saturation may look like                                                       |
| -------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Physical resources   | CPU, memory, disk space, storage I/O, network bandwidth                            | Growing wait time, swapping, failed allocations, full disks, or reduced throughput              |
| Virtual resources    | Connection and thread pools, file descriptors, bounded queues, quotas, rate limits | Pool wait, rejected work, `429` responses, queue growth, or quota errors                        |
| Dependency capacity  | Databases, identity providers, third-party APIs, provisioning systems              | Timeouts, blocked callers, correlated downstream errors, or delayed scaling                     |
| Operational capacity | On-call attention, deployment speed, diagnostic access, coordination               | Slow decisions, unsafe workarounds, competing responders, or recovery blocked by normal process |

::caption[The book’s examples of saturation signals at four different limits.]
::label[table:saturation-limit-categories]

Saturation can create reinforcing [feedback loops](/concepts/#feedback-loop): overload causes timeouts, timeouts cause retries, and retries add load.
If all workers block waiting for database connections, CPU use can stay low while the queue grows.
A CPU-based autoscaler may leave the worker count unchanged.
A resource leak may separate the causal change from the eventual failure by hours or months.
These dynamics explain why a locally sensible mechanism can worsen a system-wide incident and why a pressure test should identify both the first limit and what happens after it is reached :citep[hochstein2026saturation].

### Saturation boundary lab

Set a capacity for each of the four stages and follow the rates at which work is offered, admitted and completed.
The database can send the processors only as many events per second as it completes.
Increase demand until a boundary becomes binding, expand that limit, and observe which constraint becomes visible next.
Then enable [backpressure](/concepts/#backpressure) and distinguish the excess that queues from the excess explicitly rejected.
Name a real observation that could confirm the limiting stage; the model's entered capacities do not establish it.

{{ import "site/includes/saturation-boundary-demo.html" }}

{{ import "exercise:scaling-bottleneck" }}

Treat the rates as a reasoning aid rather than measured capacity.
The lab gives each event one visit per stage.
Outside the model, if ten of every hundred requests retry once, 100 original requests per second become 110 attempts per second.

### Use a formal model before choosing a technique

How long does a request count as work in progress?
A request waiting 300 ms and running for 5 ms counts toward the number in the system for all 305 ms.
It counts toward the waiting queue for only 300 ms.
Start with the question in :ref[table:scalability-model-questions] that best matches what you want to explain.

| Question                                                       | Model                                                                                        | Relationship                            |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------- |
| Do average occupancy, throughput and time in the system agree? | [Little's Law](/chapters/benchmarking/#check-measurements-against-a-model)                   | `L = λW`                                |
| How much speedup can the parallel part provide?                | [Amdahl's Law](/chapters/agent-fleets/#amdahl-s-law-and-the-sequential-bottleneck)           | `S(N) = 1 / ((1 − p) + p/N)`            |
| How do failures across critical steps combine?                 | [Series reliability](/appendices/scalability-models/#lusser-s-law-and-the-reliability-chain) | `R = R₁ × … × Rₙ`                       |
| Can coordination make added concurrency slower?                | [Universal Scalability Law](/appendices/scalability-models/#contention-curve-lab)            | `C(N) = N / (1 + α(N − 1) + βN(N − 1))` |

::caption[The book’s guide to the models developed in Chapters 3 and 7 and Appendix C.]
::label[table:scalability-model-questions]

**Little’s Law** relates long-run averages for a stable system.
Multiply the average arrival rate `λ` by the average time `W` an item spends waiting and being processed to get the average number of items in the system `L`.
Count the same items across the same boundary.
If every arrival eventually completes and the backlog stays stable, you can use the long-run completion rate for `λ`.
If the backlog keeps growing, the two rates can differ.

**Amdahl’s Law** bounds the speedup `S(N)` for a fixed task.
The fraction `p` of the original time can be divided evenly among `N` equally fast workers.
The remaining fraction `1 − p` stays fixed.
The bound assumes no extra coordination time.

**Series reliability** gives the probability `R` that every required step succeeds.
Multiply the individual success probabilities `R₁` through `Rₙ` only when the outcomes are independent.
Which steps depend on the same service?

In the **Universal Scalability Law**, `C(N)` is throughput with `N` concurrent workers divided by throughput with one worker.
The parameters `α` and `β` model contention and coordination costs respectively.
Fit them to measurements from one workload and configuration.
The curve alone can’t identify the cause of a slowdown.
[Appendix C](/appendices/scalability-models/#choose-a-model) develops these models and their limits.

% Web edition only
Before opening the concept references, choose between [Little's Law](/concepts/#little-law) and [Amdahl's Law](/concepts/#amdahl-law) for each question below.
Explain your choice before checking the arithmetic.

{{ import "exercise:scaling-model-choice" }}

What would you still need to measure before recommending more workers?
Connect the answer to [throughput](/concepts/#throughput), [latency](/concepts/#latency), and the assumptions of the chosen model.

Amdahl's fixed sequential share omits [coordination costs](/concepts/#contention) that grow with concurrency.
The [contention curve in Appendix C](/appendices/scalability-models/#contention-curve-lab) uses the Universal Scalability Law :citep[gunther2008scalability] to make that difference visible and examines a production case of limiting admitted work.
::label[contention-beyond-amdahl-s-bound]

### Would caching the feed help?

In :ref[table:feed-request-timings]{text="the opening comparison"}, request B spent 300 of its 400 ms running the query.
Suppose a cache hit eliminated all 300 ms and everything else took the same time.
Applying Amdahl’s reasoning :citep[amdahl1967validity], the remaining 100 ms puts an upper bound of `400 / 100 = 4×` on the speedup for that request.
What would that mean for the slowest requests?

Suppose 100 requests each took 400 ms before the change.
Now 90 hit the cache and take 100 ms each.
The other 10 miss and still take 400 ms each.
Sort the 100 times from shortest to longest.
Even ignoring lookup costs, the median falls to 100 ms while the 95th time, the 95th percentile (p95), stays at 400 ms.
Only 90% finished within 200 ms, short of the feed’s 95% target.
How many of the ten misses would have to meet the deadline too?
Even if all 100 met it, we’d still have to check the event IDs and order.

### Why does one slow response matter?

Imagine that opening a dashboard starts ten requests in parallel.
The dashboard waits for all ten before showing anything.
Each request has a 99% chance of finishing within its allotted time.
How often will someone wait longer than planned?

Following the example in :citet[dean2013tail], assume the requests start together, share a deadline and have independent delays.
All `N` requests meet the deadline with probability `0.99ᴺ`.
The probability that at least one misses it is `1 − 0.99ᴺ`.
For ten requests that’s about 9.6%. For a hundred it’s about 63.4%.

If every panel waits for the same database, delays may be correlated.
Check the distribution of whole dashboard times as well as individual requests.
Which panels could appear independently, and which must agree on the same version of the data?

## How do you scale the data?

### Can the database stop after 20 rows?

Request B spent 300 ms running the feed query.
Could an index help the database find the newest events with less work?
The following experiment uses a fresh SQLite database with ten workspaces and 10,000 synthetic events.
It gives groups of events the same timestamp so the query has to break ties.
Before running it, predict the newest ID in workspace 3 and the next three IDs.

```sql
CREATE TABLE event(id INTEGER PRIMARY KEY, workspace_id INT, occurred_at INT);
WITH RECURSIVE seq(i) AS (
  VALUES(0) UNION ALL SELECT i + 1 FROM seq WHERE i < 9999
)
INSERT INTO event SELECT i, i % 10, i / 40 FROM seq;
```

Run this block twice, once before creating the index below and once afterwards.
The first two statements report the page size in bytes and the number of pages in the database.
The [query plan](https://sqlite.org/eqp.html) describes how SQLite intends to find the rows.
The final statement returns the IDs so you can check the result independently.

```sql
PRAGMA page_size;
PRAGMA page_count;
EXPLAIN QUERY PLAN
SELECT id FROM event WHERE workspace_id = 3
ORDER BY occurred_at DESC, id DESC LIMIT 20;
SELECT id FROM event WHERE workspace_id = 3
ORDER BY occurred_at DESC, id DESC LIMIT 20;
```

```sql
CREATE INDEX feed ON event(workspace_id, occurred_at DESC, id DESC);
```

In our run with SQLite 3.55.0, the first plan showed `SCAN event` and `USE TEMP B-TREE FOR ORDER BY`.
SQLite scanned the table and sorted the matches.
With the index it reported `SEARCH event USING COVERING INDEX feed`.
The database could find the workspace, read the IDs in order from the index and stop after 20.
Both runs returned the same IDs, starting at 9993 and counting down by ten to 9803.

At 4,096 bytes per page, the database grew from 30 pages (120 KiB) to 66 (264 KiB).
The plan and storage figures are observations from this small experiment.
The 300 ms query in the opening story was hypothetical.
To find out whether the index helps your readers, repeat the workload and measure both query time and browser time.
What happens to write latency when every insert has to update the index too?

### Which work moves to the writer?

Reading thousands of rows to display a handful of events is an example of _read amplification_.
Updating a table and several indexes for one logical insert can cause _write amplification_.
Say whether you’re counting rows, page accesses or physical bytes when comparing designs.

Suppose a dashboard repeatedly counts active tasks over a long history.
You could store the result of that computation as a _materialized view_ and update it as tasks start and finish.
Updating the count in the same transaction makes writers compete for the same counter.
Updating it later lets the dashboard lag behind.
How would you rebuild the count and check it against the history after a worker failed?

### Scaling code intelligence

The [tracker’s code graph](/chapters/agent-fleets/#should-agents-share-their-understanding-of-the-codebase) works much like the dashboard count.
Instead of tracing calls through the source on every query, an indexer does that work ahead of time.
Ten developers with separate local indexes might repeat the same work ten times.
Publishing one graph for a common revision saves repeated indexing but adds a network request for each remote lookup and gives the team a shared service to maintain.

Suppose the team merges the bulk action at `10:00` and the next successful graph update finishes at `10:05`.
At `10:02` a reviewer asks for every caller of the completion rule.
Could a strongly consistent read from Spanner still miss the bulk action?

The database can return the latest committed graph even while the indexer is two minutes behind the source repository.
Compare the indexed commit with the revision under review.
If they differ, inspect the intervening changes or rebuild the index for that revision.
If they match, what evidence would distinguish a call the indexer failed to recognize from one that never existed?

### Do you need another copy or a smaller share?

**Replication** keeps copies of the same data.
A read replica could serve dashboard queries while the primary handles writes.
If replication falls behind, a reader can start a task and then see it listed as waiting.
Before choosing which reads can go to a replica, [measure how long it takes a confirmed change to appear](/chapters/architecture/#how-fresh-is-the-activity-summary) to the person who made it and to a teammate.

**Partitioning** divides the data.
Using the workspace ID as the partition key keeps a workspace’s feed together.
Suppose one workspace generates 80% of all writes.
Even with ten equal partitions, the partition serving that workspace must handle at least 80% of the writes.
This is a _hot partition_.
Splitting that workspace by time could help archive older events, but where would all of today’s writes go?

You can replicate each partition too.
Trace a request for the latest 20 events across all workspaces.
Who combines the results, how many partitions must answer and what should the reader see if one is unavailable?

## When should you add machines?

If the database repeatedly reads from disk because the working set no longer fits in memory, you could give the machine more memory.
Adding resources to one machine is **vertical scaling**, or scaling up.
Running more machines to share the work is **horizontal scaling**, or scaling out.
Which would you try first if every request still had to update the same counter?

In a study of eleven Hadoop analytics jobs, :citet[appuswamy2013scale] found that a single larger server was competitive with a cluster across the jobs they tested.
They modified the runtime to use the larger machine effectively.
For a web application you’d also have to consider what happens to interactive requests during a machine failure.
How would that change your comparison?

### Field note — When infrastructure makes the decision for me

For my own projects I use Cloudflare Workers.
That choice has taken the question of upgrading individual machines or adding more of them off my hands.
Workers have [resource limits](https://developers.cloudflare.com/workers/platform/limits/), but those haven’t been a concern for the kinds of applications I build.

### Can capacity arrive in time?

A service might sustain twice the demand with twice as many instances once they’re ready.
**Elasticity** concerns how closely automatic provisioning and removal of resources track changing demand :citep[herbst2013elasticity].
If a flash sale lasts two minutes and new instances take three minutes to become ready, who benefits from the extra capacity?
Compare the arrival rate, ready capacity, queue age and rejected requests on the same timeline.

### Orchestration maintains declared capacity

:citet[verma2015borg] describe how Google’s Borg cluster manager schedules, starts, monitors and restarts tasks according to declared requirements.
Separating the desired state from the work of maintaining it lets us ask two different questions.
How many replicas should we request, and what keeps that many running?

If you declare that three replicas should be running and one disappears, who notices?
An orchestrator repeatedly compares the state it observes with the desired state and acts to close the gap.
In Kubernetes, a Deployment declares a replica count and pod template, while a Service gives clients a stable route as individual pods change.

### Orchestration control-loop lab

The online lab uses Webernetes, a partial browser-based port of Kubernetes.
Change the desired replica count, send requests through a service, terminate a pod, and inspect a rolling update.
Watch for the distinction between the operator's instruction, the temporary mismatch, and the controller action that restores the declared state.
The deliberately broken release adds a second question: can the replica count converge while application requests fail?
Inspect the response evidence and roll back, keeping running replicas separate from accepted application outcomes.

{{ import "site/includes/orchestration-demo.html" }}

This is a mechanism demonstration, not a capacity benchmark or a production Kubernetes environment.
The browser runs compatible control logic and a simulated network, but it does not execute real container images or model persistent volumes, resource limits, autoscaling, and the full production networking stack.
Ask which component noticed the mismatch, what action it took, and which scaling problem remains unsolved.

**How would you check the simulator?** Sam Rose [describes porting Kubernetes to the browser](https://ngrok.com/blog/i-ported-kubernetes-to-the-browser).
His [shared readiness test](https://github.com/ngrok/webernetes/blob/ccf55325db72e644ad10df60a29e01c70aa8e2b0/src/client/tests/probe.test.ts) checks a pod in the simulator and on a real k3s cluster.
It checks that the pod and container start unready and become ready once the HTTP endpoint succeeds.
::label[shared-tests-created-a-behavioral-contrast]

Could a simulator pass both checks while marking the pod ready the instant its container starts running?
The first check could run while the container is still pending.
Keep the endpoint failing after the container starts and wait for a readiness probe.
Should the pod receive ordinary service traffic then?
Even the reference system deserves scrutiny: Rose [reported a probe ordering bug](https://github.com/kubernetes/kubernetes/issues/141155) that [Kubernetes maintainers fixed](https://github.com/kubernetes/kubernetes/pull/141342).

Replica orchestration cannot make every component horizontally scalable.
If each application instance depends on one saturated database, holds incompatible local state, or performs the same expensive downstream work, adding pods may move or amplify the bottleneck.
Treat the replica count as a response hypothesis and measure whether useful capacity or availability improves.

## How does geography affect scaling?

::label[latency-and-geography]

### Which part of the page needs to travel?

Think of the book’s chapter pages, interactive exercises and feedback forms.
An address lets a reader link directly to a chapter.
An intermediary can reuse a public response when its caching policy permits it.
A form can tell the browser where to send feedback and which inputs to supply.
These properties let the reading and feedback paths evolve separately :citep[fielding2000architectural].

Suppose an edge handler makes three sequential calls to a database 80 ms away by round trip.
That’s 240 ms of network waiting before counting query execution or the trip to the reader.
It already exceeds the feed’s 200 ms target.
Compare combining the calls with moving the handler closer to the database.
Which trips would each change remove?

A distant database can consume a request’s time budget.
Suppose a contract requires all advising records and backups to stay in Finland.
Which parts of a supervision dashboard could you still distribute internationally?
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

### What do you pay when the network is healthy?

:citet[abadi2012consistency] frames the choice for replicated databases as **PACELC**.
During a **partition**, consider **availability** and **consistency**.
**Else**, during ordinary operation, consider **latency** and **consistency**.

Reading seat availability from a nearby copy could save a round trip while showing a seat that has just been sold.
Confirming the reservation may require coordination with another region even when every link works.
Which promise would you make for the seat map, and which for the confirmation?
Would a newspaper publishing a correction need the same guarantees?

### Latency budget lab

Suppose the reservation handler makes three calls to a remote database, waiting for each reply before sending the next request.
Set **Sequential database round trips** to three and keep the network overhead multiplier at 1.4.
Leave execution times and the distance from the user to the application fixed.
Move the database from 1 km to 1,500 km away and compare the sequential time with the time for two database trips.
The lab uses hypothetical inputs unless you supply a sourced measurement.

{{ import "site/includes/latency-budget-demo.html" }}

At 1,500 km, a round trip covers 3,000 km.
The model assumes light travels 200 km per millisecond in fiber, giving `3,000 / 200 × 1.4 = 21 ms` per trip with overhead.
Three trips cost 63 ms in transit and two cost 42 ms.
Saving those 21 ms assumes you can combine calls without adding work or changing the reservation decision.
If the third query needs the result of the second, which calls could you still combine?

Distance sets a lower bound on travel time.
Actual latency also depends on routing, congestion, TLS, database load and query plans.

## What does scaling cost?

::label[trade-offs]

### What does one successful operation cost?

Buying servers is an example of **capital expenditure (CapEx)**.
Electricity, hosting fees and ongoing operations contribute to **operating expenditure (OpEx)**.
When comparing the **total cost of ownership**, choose a time horizon and include the work of building, running, maintaining and eventually retiring the system.
Which expenses would actually disappear if you moved the feed to a managed service tomorrow?

With provisioned capacity you can pay for idle machines between peaks.
With usage-based pricing, a burst of retries can increase your bill even when no additional work succeeds.
Count all the relevant charges in the numerator and only successful operations in the denominator.
For the feed, define success using the same correctness and timing checks across designs.

Suppose €100 a month buys ten million successful reads.
Doubling the volume requires a larger deployment costing €300 a month.
The cost per million successful reads rises from €10 to €15.
An agent proposes an index that would let you serve the same twenty million reads for €150 a month.
What would you have to measure to verify that estimate?

Suppose implementing and verifying the change costs €600.
At €150 saved each month, it would take four months to recover the investment if demand and prices stayed fixed.
If the change adds €50 a month in maintenance, which design would cost less over the remaining three months of the service?

Keeping the larger deployment costs `3 × €300 = €900`.
Adding the index costs `€600 + 3 × (€150 + €50) = €1,200`.
At a net saving of €100 a month, the two options cost the same after six months.
That comparison assumes both meet the same service goals and cost the same to retire.
If the larger deployment misses the deadline for reads, what else would you need to know before deciding?

### Can a more efficient system consume more resources?

Suppose the [activity feed](/chapters/benchmarking/#what-should-a-feed-read-return) returns the same 20 events in the same order with half the data: 10 kB per read instead of 20 kB.
At 10,000 reads a day, that cuts daily response traffic from 200 MB to 100 MB.
How much can demand grow before the saving disappears?

At 20,000 reads a day, the smaller responses add up to the original 200 MB.
At 30,000, they add up to 300 MB.
Each read still transfers half as much, even as the daily total rises by 50% over the original.
If cheaper or faster reads encourage more use, the extra demand can offset some or all of the saving, a _rebound effect_.
Traffic figures alone can’t establish why usage grew or [how much energy the system consumed](/appendices/reproducible-environments/#measure-the-energy-cost-of-a-change).

## Did your scaling response work?

### Field note — Optimizing this book with agents

I’ve found coding agents excellent at optimization tasks.
Take the website you’re reading.
At one point I could wait over four minutes for a production build to finish.
After a series of changes, I was typically waiting about a minute.

We discovered that we were generating the entire site twice during deployment.
Before asking how to make the build faster, we could ask why we were doing it again.

### Where did the time go?

The [deployment change on December 17](https://github.com/bebraw/scalability_book/commit/4e6fed3415e77dd34a2bfa757727608a66ba1e47) removed the duplicate build and left external link checking to a separate CI workflow.
We kept local link validation in the deployment path.
Later changes [ran concept layout alongside compilation](https://github.com/bebraw/scalability_book/commit/989c4db21c50f9ede4868df7fcd708966b6bf8d7) and [reused Markdown, layouts and images across builds](https://github.com/bebraw/scalability_book/commit/f7c237e2dffed51b80aae766cef7ae1ee47e579e).

Compare the two clocks in :ref[table:book-build-times].
The first starts when Cloudflare creates a build record, so it includes waiting and initialization.
The second starts when the build enters the running state.
Both stop when the job ends, including deployment.

| Median elapsed time    | December 15–17, 2026 | December 21, 2026 |
| ---------------------- | -------------------: | ----------------: |
| Creation to completion |                167 s |              58 s |
| Running to completion  |                138 s |              46 s |

::caption[The author’s Cloudflare Workers Builds records for this book, rounded to seconds. Each period covers 20 successful builds on main.]
::label[table:book-build-times]

We took the last 20 successful builds before the duplicate build was removed (`7d1b2b5` through `cc54a91`) and the 20 ending with the Chapter 7 revision (`5f82c60` through `5c20e96`).
The median wait from creation fell by about 65%.
The first group ranged from 131 to 279 seconds, the second from 46 to 85 seconds.
At `5c20e96` the site generator itself reported just 17.1 seconds.
Which of these measurements would you use to decide whether another optimization to the generator was worth pursuing?

These are historical observations across changing revisions.
Queueing, cache contents, the book itself and the checks on the deployment path could all change between runs.
The comparison excludes failures and can’t tell us how much time any one change saved.

To find the median time spent waiting and initializing, calculate that interval for each deployment first.
Subtracting the two medians in a column can give a different result.
Which timestamps would you pair for each deployment?

To isolate the effect of image reuse, ask an agent to run the same revision with an empty image cache and again with a populated one, keeping other inputs fixed.
Compare the generated images as well as elapsed time.
Then change one page title.
Which preview should be regenerated, and how would you detect a stale one?

### Implement the smallest justified response

Before redesigning an application, try one change that should move the limit you observed.
What would convince you to keep the simpler design?

Keep the workload, fixture and checks comparable across revisions.
If the change makes the application slower or harder to recover, that result can justify keeping the original design.

When a failure surprises the team, recovery depends on the options people can still exercise :citep[woods2018graceful].
Rehearse a rollback while the system is healthy.
Check that previously accepted events survive and that users can submit new ones.
::label[prepare-to-be-surprised]

### Field note — Updating one dashboard panel without a full reload

::label[field-note-thesis-journey-tracker]

[Thesis Journey Tracker](/case-studies/thesis-journey-tracker/) began as a dashboard for two people.
I needed to get it into use quickly and keep it easy to change as our supervision work evolved.
I deliberately chose a lightweight, server-rendered interface instead of a conventional single-page application.
The [first agent-generated version](https://github.com/bebraw/thesis-journey-tracker/commit/246884b5e84f99f09c63800b76d1ca6942548b29) rendered complete pages, but less than two hours later the agent introduced a narrow [HTML-fragment endpoint for the student panel](https://github.com/bebraw/thesis-journey-tracker/commit/e895c2ace4).
A small browser script replaced that panel without a full refresh and retained ordinary navigation as a fallback.
When switching students during supervision, an adviser could keep the list in view while the new panel loaded.
The commit times tell us how quickly the design changed; timing the switch would tell us how long the adviser waited.

### What if the cache stops working?

Return to the team that [cached the feed](#would-caching-the-feed-help).
They replay the same sequence of reads and writes on both revisions, checking the time and the returned event IDs.
Before stopping the cache, predict what the reader will see if the database is healthy: a slower feed with the same 20 events, or an error?

In this example, the feed returns an error even though a direct database query still returns the expected 20 event IDs in order.
The cache has become a requirement for serving reads.
Replay the original arrival schedule with the cache offline and the fallback enabled.
Send reads independently of earlier replies and count missed starts.
Four readers waiting for replies would send fewer requests as the fallback slowed.
Can the database sustain those reads, and do readers get the right events?

### Project artifact

In the [course project](/project/compare/), you build the same Work Activity Tracker with one large-model agent (A), one smaller-model agent (B) and a fleet of cooperating agents (C).
Repeat your primary pressure on C, using the same change in demand or data volume that you tested on A and B.
Compare all three under the same conditions.
If the fleet built more components, what evidence shows whether those components helped?
Use one formal model to guide an application decision and compare its prediction or bound with your measurements.
Choose one implementation and preserve its accepted revision and baseline before making a small change.
Repeat the walkthrough and pressure test with the same data, workload and checks.
Keep every run, including any regression, and compare latency, throughput, errors, correctness and resource use.
Did the change help enough to justify the extra work of operating it?
Test a failure the change could introduce, then deploy the selected post-experiment revision on a host your team chooses and rerun the team’s baseline.

The [Compare brief](/project/compare/#did-your-scaling-response-work) describes the before-and-after evidence, recovery check and deployed rerun for your chosen response.
Link those results from the third implementation’s evidence index for the [final Compare hand-in](/project/deadlines/#what-goes-in-each-hand-in).

## Summary

Of the 400 ms each feed request took, A spent 300 ms waiting for a connection and B spent 300 ms running the query.
For A, find out what kept the connections busy.
For B, inspect the query plan.
Shortening a query can also shorten the wait for a connection if that query was keeping connections busy.

Use a model to check how much of the delay your proposed change could remove.
Even a large saving on one request can leave the slowest requests untouched.
As one limit eases, another can become visible.
Before adding capacity, ask which work you could eliminate, reduce, reuse or defer.

Repeat the workload and check correctness, delays, errors and resource use.
Exercise a failure the change could introduce.
Who benefited, who still had to wait and what will the team have to do to keep the system running?

## References

::bibliography[]
