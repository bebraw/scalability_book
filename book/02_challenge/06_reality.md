# Which web application assumptions fail under pressure?

The browser times out just after the server records an event.
Should it [retry](/concepts/#retry)?
The user sees the same timeout whether the request or the reply went missing.
To retry safely, the application has to account for what may already be in its [authoritative state](/concepts/#state-authority).

## Local correctness leaves production assumptions untested

In a local run, you may control the client, server, database, and workload all at once.
In production, any one of them can change while the others keep running.
Consider what can happen between a successful local test and the same operation in production.

- **Consumer behavior:** a browser, integration, or agent may retry after an ambiguous timeout or reconnect in a synchronized burst.
- **Network behavior:** a request can reach the authority even when its response never reaches the consumer.
- **Dependency behavior:** a slow identity, storage, payment, or messaging service can hold resources and spread waiting through otherwise healthy components.
- **Data behavior:** replicas can lag, writes can conflict, queues can age, and a restored endpoint can still return stale or incomplete state.
- **Operational behavior:** the dashboard, deployment system, credentials, status page, or rollback mechanism may depend on the service being repaired.

Trace one of these failures far enough to see what the user experiences, which component can detect it first, and what has to keep working for [recovery](/concepts/#recovery) to succeed.

> **Sustainability angle**
>
> Production pressure often exposes waste that local development hides: retry storms, polling, failed jobs, duplicated events, abandoned data, and oversized logs.
> Backoff, deduplication, retention, and load shedding can reduce both failure amplification and unnecessary resource use.

### Field note — When caching complexity became an availability risk

In a commercial Next.js project, GitHub effectively served as the backend for most of the site's meaningful data.
Two sections used Next.js [caching](/concepts/#cache) incorrectly, causing production page requests to repeatedly reach the GitHub API.
This remained invisible during local development because our traffic never approached the API quota.

Under high production load, the repeated requests exhausted the quota.
Because the site could not present useful content without GitHub, a rate limit on one external dependency became a site-wide outage.
During the incident, I debugged the behavior with LLM assistance and found one faulty caching path.
After the quota reset, traffic exposed a second path with the same problem, causing another period of downtime.

We eventually removed the GitHub dependency because it had also become unstable for our needs.
In retrospect, a load test could have shown whether the [cached copy](/chapters/architecture/#caching-coordinates-controlled-copies) was doing its job: how many GitHub API calls did each page request trigger, and how quickly would we exhaust the quota at production traffic levels?
An alert on the remaining quota could have given us time to act.

{{ import "site/includes/dependency-failure-figure.html" }}

The incident also reinforced my preference for simpler web primitives.
For this kind of site, I consider Next.js's interacting rendering and caching mechanisms more complex than the product warranted.
If rebuilding it today, I would use a [multi-page application with hypermedia-driven fragments](/chapters/architecture/#rendering-moves-work-across-time-and-place) and View Transitions for the interactive portions.

That alternative would still need caching, monitoring, fallbacks, and bounded external dependencies.
My hypothesis is that explicit page, fragment, and data-access paths would make this site's behavior easier to explain and operate.
The caching incident does not test that counterfactual.
I would compare a small implementation of the same journey under the same cache and dependency-failure checks, asking an unfamiliar maintainer to trace a response and diagnose a stale result.
If diagnosis remained equally difficult or required more coordination, that would challenge my preference.

## What documented web incidents reveal

The four accounts below were published by the organizations that experienced the incidents.
They provide concrete timelines, observations, and recovery choices, but they are not controlled experiments or independent audits.
Treat each reported number as evidence about that system and use the transfer question to decide what, if anything, applies to the event tracker.

:::::::details[Optional exercise — Investigate an incident before reading its outcome]

Pick a case before reading the comparison table. At each reveal, use the teaching assistant as a second investigator: offer a hypothesis or ask for a starting question. **Discuss** prepares a message with the clues so far. Review it in the assistant and send it when you’re ready.

Which observation would help you choose between two explanations? Open the next clue to test your reasoning. At the last decision, choose a recovery action and say how you would know it helped. Then compare your plan with the operator’s account.

::::::details[Discord · November 6, 2023]

**09\:16 PST, during a database upgrade.** Taking one zone offline for ten minutes had produced no visible degradation. Now, with that zone offline for the upgrade, latency and errors still look normal, but one node is rebuilding its disk array much more slowly than its partner. What might explain the difference? What would you want to see before taking the next zone offline?

:::::details[Reveal the next observation]

**10\:52.** Connections drain from the next zone. The share of HTTP requests returning a successful response immediately falls to about 25%. Which measurement would help separate a problem at the API from time spent waiting on authentication?

::::details[Reveal what the responders found]

The downstream timing graph points to authentication. Its database is saturated and queries are slow. The upgrade has already detached the disks; bringing the zone back will take about 45 minutes. What traffic could you shed while preserving sign-in? What would you measure before restarting a remaining node?

:::details[Compare your recovery plan with Discord’s]

Discord disabled typing events and read receipts. About half of users could then use the service, but the database was still overloaded. With five minutes left on the rebuild, responders waited rather than risk losing quorum with another restart. Once the zone returned, they restarted the two troubled nodes one at a time. Activity returned to normal at 11\:43. The earlier test had used warm caches; the restarted nodes had cold caches, one had a degraded disk, and retries added load. [Read Discord’s account](https://discord.com/blog/authentication-outage).
:::
::::
:::::
::::::

::::::details[GitHub · October 21–22, 2018]

**22\:52 UTC.** During network maintenance, a US East Coast data center loses connectivity to its network hub. The link returns after 43 seconds. Two minutes after the interruption began, fault alerts are coming in. What could have changed during those 43 seconds that restoring the link would not undo?

:::::details[Reveal the next observation]

**23\:02.** The database failover tool lists only West Coast servers in the replication topology. Before directing writes back east, what would you compare at the two sites? Which result would rule out a simple switch back?

::::details[Reveal what the responders found]

The East Coast databases contain writes that never reached the west. The new West Coast primaries have also accepted writes absent from the east. Leaving the applications in the east writing across the country makes many requests too slow. Which work would you pause, and what must your recovery plan preserve at *both* sites?

:::details[Compare your recovery plan with GitHub’s]

GitHub kept the new West Coast writes, captured logs for reconciling East Coast writes, and paused webhook deliveries and Pages builds. Responders rebuilt replicas and waited for them to catch up before restoring the original topology. Faster writes alone did not mean users were reading current data; GitHub also kept its status degraded while it processed the backlog. [Read GitHub’s account](https://github.blog/news-insights/company-news/oct21-post-incident-analysis/).
:::
::::
:::::
::::::

::::::details[Fastly · June 8, 2021]

**09\:47–09\:48 UTC.** A global disruption begins; Fastly’s monitoring detects it within a minute. What could make requests fail in many locations at nearly the same time? Name a competing explanation that doesn’t require every location to have failed independently.

:::::details[Reveal the scope]

Fastly reports that 85% of its network returned errors. If you could compare an affected location with an unaffected one, which deployment or configuration records would help narrow the search? What difference would you look for?

::::details[Reveal what the responders found]

**10\:27.** Engineers have identified a particular customer configuration. It is valid. Would you disable it, roll back platform software, or wait for a fix? Say what you expect to see if your first action isolates the trigger but leaves the underlying defect in place.

:::details[Compare your recovery plan with Fastly’s]

Fastly disabled the configuration. Services began recovering at 10\:36, well before deployment of a permanent fix began at 17\:25. The configuration had triggered a bug introduced in a software rollout that began on May 12. Recovery after disabling it supported the choice of mitigation; it did not show that customers had supplied invalid configurations. [Read Fastly’s account](https://www.fastly.com/blog/summary-of-june-8-outage).
:::
::::
:::::
::::::

::::::details[Cloudflare · October 30, 2023]

**18\:58–19\:40 UTC.** A progressive release of Workers KV begins. Alerts fire when the rollout advances. Is the new build failing while handling requests, or are requests going somewhere unintended? What would you compare before increasing the rollout percentage?

:::::details[Reveal the next observation]

**19\:54.** An attempted rollback is followed by failures at scale. KV operations return HTTP 401 instead of data. Existing Workers that do not use KV continue serving requests. Which build identifier and environment would you check against the actual production route? Why isn’t the 401 alone evidence that customers’ credentials changed?

::::details[Reveal the recovery constraint]

The dashboard and access to the continuous integration system depend on services that themselves use KV. The team has previously tested an automated rollback. What must still work to use it *now*? Propose a way to restore a known-good route and a check that a dependent application has also recovered.

:::details[Compare your recovery plan with Cloudflare’s]

The deployment tool had returned a staging build identifier among production builds. At 20\:15 engineers used an emergency access route to direct most traffic to the previous working build. KV errors returned to normal at 20\:29; affected services recovered within the following minute. A working rollback command had not guaranteed access to the tools needed to run it. [Read Cloudflare’s account](https://blog.cloudflare.com/cloudflare-incident-on-october-30-2023/).
:::
::::
:::::
::::::
:::::::
::label[investigate-an-incident]

| Incident                                                                                                  | Failure chain                                                                                           | Assumption exposed                                                                      | First useful signal and recovery                                                                                          | Transfer question for the tracker                                               |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [Discord authentication outage](https://discord.com/blog/authentication-outage)                           | Zonal maintenance, a degraded disk, cold row caches, limited capacity, timeouts, and retries compounded | Zonal redundancy and a successful short test provided enough margin to continue         | HTTP success collapsed; downstream-service time and saturation led to load shedding while capacity returned               | Which optional actions can stop before retries overwhelm a shared dependency?   |
| [GitHub database partition](https://github.blog/news-insights/company-news/oct21-post-incident-analysis/) | A network partition triggered failover, leaving writes in two data-center histories                     | Automated database failover would produce a topology the application could safely use   | Replication topology and faults exposed divergence; GitHub degraded features, failed forward, rebuilt, and drained queues | Which state must remain authoritative even if availability has to be reduced?   |
| [Fastly global outage](https://www.fastly.com/blog/summary-of-june-8-outage)                              | A valid customer configuration activated a latent software bug across the edge network                  | A valid configuration change could not trigger a platform-wide failure                  | Monitoring detected global disruption within one minute; disabling the triggering configuration restored most service     | How small is the blast radius of one valid configuration or deployment change?  |
| [Cloudflare Workers KV incident](https://blog.cloudflare.com/cloudflare-incident-on-october-30-2023/)     | Deployment automation selected the wrong build; KV and tools depending on KV failed together            | Tested rollback, authentication, and deployment tooling would remain usable during loss | Immediate alerting identified failure, but recovery required a break-glass route to the previous known-good build         | Can the application be recovered when its ordinary control path is unavailable? |

::caption[Documented web incidents interpreted as failed assumptions and recovery questions.]
::label[table:documented-web-reality-cases]

:citet[yuan2014failures] examined 198 severe, developer-confirmed failures in five distributed data systems, including 48 classified as catastrophic.
Incorrect handling of explicitly signaled errors featured in 92% of that catastrophic subset.
The percentage describes error handling in those 48 selected reports.
The authors examined separately which failures tests could have prevented.
In the existing pressure probe, follow one dependency error through the handler, retry or fallback, durable state, and user-visible result.
Checking that an error was detected establishes less than checking how the application recovered from it.

## Trace one failure across the web boundary

The [Architecture chapter](/chapters/architecture/) separated consumer, representation, execution, and authority.
A production failure becomes understandable when the same roles are traced over time rather than inspected as a static diagram.

{{ import "site/includes/event-retry-figure.html" }}

Consider a deliberately small event-tracker scenario:

1. A browser sends `POST /events` without a stable [idempotency key](/concepts/#idempotency).
2. The origin validates the request and commits the event to the authoritative store.
3. The response is lost after the commit, so the browser sees a timeout.
4. Client application logic retries because it cannot tell whether the action completed.
5. Another application instance accepts the retry and records a second event.
6. A cached activity view briefly shows neither event and later shows both.
7. Request-success metrics look healthy even though one user intent produced duplicate durable state.

The browser can tell you when it timed out.
The store can tell you which writes committed.
To connect those observations, you need to recognize two attempts at the same command.
Record the command ID in each [request trace](/concepts/#observability) and with each committed event so you can find all the records for that command.
To tell which attempt wrote an event, give each attempt its own ID and include that ID in its trace and in the event it commits.

If the activity view still shows no change after the retry, how would you tell whether the command succeeded?
Count the events committed for that command before checking the cache.
Refreshing a stale view can reveal a missing event.
If the store already contains two events for the same action, refreshing the view only makes the duplicate visible.

[Idempotency](/concepts/#idempotency) is a property of the intended effect: repeating one logical operation must have the same effect at the declared boundary as performing it once.
First name every outcome the application contract promises, then check whether repeating the operation preserves them together.
An unchanged work-item status is insufficient when the same command also promises one activity event for that transition.
The [retry exercise](#exercise-pressure-retries) asks you to inspect both; [Appendix B](/appendices/advanced-web-boundaries/#distinguish-http-method-semantics-from-domain-retry-safety) develops the specific HTTP method semantics.

Give each logical operation its own idempotency key and reuse that key on retry.
Have the authority record the key, the mutation, and the result in one transaction.
If the first reply is lost, the receiver can return the recorded result when the consumer tries again.
Until the consumer gets confirmation, the interface can show the operation as pending.

## From failed assumptions to useful signals

A resource reaches [saturation](/concepts/#saturation) when it has no capacity left to absorb more work while meeting the goal.
If every database connection is busy, the next request must wait or fail, even when the application server has CPU to spare.
The people operating a system can also reach their limit :citep[hochstein2026saturation].
If several incidents need one responder, which recovery action has to wait?

A useful incident view needs several kinds of evidence:

- **User outcome:** success rate, error state, latency, duplication, stale data, or unavailable capability.
- **Binding limit:** CPU, disk, connection pool, database quorum, dependency quota, queue capacity, or responder attention.
- **Amplification:** retries, reconnects, fan-out, cache misses, synchronized jobs, or backlog replay.
- **Integrity:** authoritative write result, replication position, invariant violation, or reconciliation status.
- **Recovery:** rollback state, restored capacity, backlog age, replica lag, and whether user-visible behavior has settled.

This framing turns “Will it scale?” into four more useful questions:

1. Which limit is the pressure approaching?
2. Which signal reveals that the remaining margin is shrinking?
3. What failure or feedback loop begins at saturation?
4. Which prepared recovery actions can return the system to a useful state?

### Use runtime evidence during repair

The [request traces in Appendix E](/appendices/observability/) show how a successful request can hide a failed attempt.
Which parts of that history would help an agent repair the application?
TeleGen links browser actions to runtime observations and summarizes those observations in a repair brief for the agent :citep[luo2026telegen].
The authors report gains on two web-generation benchmarks with different success measures.
Whether such briefs reduce the cost of maintaining a production application remains open.

% Web edition only
The [optional repair-evidence investigation](/explore/telemetry-guided-repair/) compares task feedback alone, raw telemetry, and a brief for the same failure.
Start by checking what the supplied save-and-reload packet establishes.
Keep independent acceptance cases and a plan for comparing the three repair conditions in existing notes; a paper plan is sufficient.

## Connect failed assumptions to response patterns

For a duplicate event, comparing the command identity and the committed effects can show where a retry went wrong.
For a delay, first ask whether the amount of waiting is consistent with the work you see in the system.
Use Little's Law from the [Benchmarking chapter](/chapters/benchmarking/#check-measurements-against-a-model) to check one [queue](/concepts/#queue) or one stage of in-flight work.
If a stable event-processing stage contains an average of 120 waiting or active events and completes an average of 8 events per second, the implied average time in the stage is `W = L / λ = 120 / 8 = 15 seconds`.
If a dashboard reports that the same events finished in two seconds on average, check where its timer starts.
It may omit time spent waiting.
Record how much work was unfinished at the start and end of the window.
Even in a stable system, a short window can count a request’s arrival and miss its completion.
If arrivals outnumber completions, check whether the backlog keeps growing under sustained demand before concluding that the stage is overloaded.

For the [Challenge project](/project/challenge/#apply-runtime-pressure), select one queue, pool, request path, or other conserved-work boundary in either A or B.
Over the same observation window, estimate or measure average work in progress, completion rate, and average time inside that boundary.
Explain whether the three averages fit `L = λW` and what the relationship leaves unexplained.
[Chapter 8's response guide](/chapters/scaling/#start-with-the-pressure) connects the pressure you identify to the operating obligations of each response.

## Recovery is part of the architecture

Before choosing how to recover, find out what the system has already committed and what users have already seen.

| Recovery mode         | What it protects                                        | Required preparation                                                                              | Main risk                                                                                  |
| --------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Reject or shed load   | Remaining capacity and core operations                  | [Admission rules](/concepts/#backpressure), retry guidance, and an explicit non-critical boundary | Rejected work may be retried immediately or lost silently                                  |
| Degrade functionality | Data integrity or one essential user path               | Features that can be paused independently and clear user states                                   | Hidden dependency means the supposedly optional work is still required                     |
| Roll back             | A known-good code or configuration path                 | Compatible state, retained artifact, health gate, and reachable control                           | Durable writes or migrations may make [reversal](/concepts/#decision-reversibility) unsafe |
| Fix forward           | Accepted state that cannot safely be discarded          | Reconciliation plan, bounded change, and strong observation                                       | Recovery takes longer while the system remains degraded                                    |
| Rebuild and replay    | Authoritative history and deferred effects              | Backups, logs, replayable work, ordering, and deduplication                                       | Backlog load can trigger another saturation cycle                                          |
| Break glass           | Recovery when the ordinary control plane is unavailable | Independent access, narrow authority, audit, and regular testing                                  | Emergency power can bypass normal safeguards                                               |

::caption[Recovery modes and the preparation each requires before an incident.]
::label[table:web-recovery-modes]

If the normal deployment tool depends on the service that just failed, how will the operator reach a known-good build?
An operator can report **service restored** once requests succeed again, even while users see old data or wait for notifications.
Before declaring **recovery complete**, check replica lag, cache freshness, queued work, and outstanding reconciliation.
An empty queue tells you the backlog has cleared; it doesn’t tell you why processing stopped or whether it could stop again.

### Follow a fix through affected deployments

A team can merge a fix, publish a release, and still have users running the affected version.
Project Zero distinguishes installing a patch from activating it.
A device may have the new version on disk while the old version keeps running until a restart. [How to fix a bug in a fix](https://projectzero.google/2026/10/emergency-patching.html)
% Web edition only
Trace one fix from release to deployment.
Where does it wait, who owns the update, and how can they tell which systems are running the fix?
Give your agent the [remediation starting point](/explore/verify-remediation/agent.md), or [inspect the runtime inventory yourself](/explore/verify-remediation/).

### Investigate an incident evidence packet

:ref[table:incident-evidence-packet]{text="This authored packet"} describes a conference check-in service with an authoritative event store and derived dashboard.
The values are invented observations for reasoning practice, not measured deployment capacity or predicted effects of a scaling technique.
Read each record as evidence with a boundary; do not assume it establishes the cause on its own.

| Time    | Record                                                                                                                                  | Boundary and unresolved question                                                                                                       |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `09:02` | Offered demand rose from 75 to 140 events/s; completed throughput flattened near 110 events/s.                                          | Are these the same population and observation window?                                                                                  |
| `09:02` | API CPU is 44%; database pool occupancy is 100%; p95 pool wait is 180 ms.                                                               | Work waits for a connection; is the pool too small, or is slow downstream work holding connections?                                    |
| `09:08` | Four logical check-in IDs appear in fourteen physical attempts; the effect ledger contains fourteen applied effects for those four IDs. | Ten effects are duplicates; which receiver operation failed to preserve logical identity?                                              |
| `09:10` | After atomic receiver deduplication is enabled, twelve new attempts with four new logical IDs produce four effects.                     | No new duplicate is seen in this cohort; the ten earlier duplicate effects still exist and need reconciliation.                        |
| `09:14` | Importer work is 94 s old; interactive work is 12 s old and rising; global worker CPU is 58%.                                           | Per-class waiting differs; what service-rate or scheduler evidence would distinguish unfair scheduling from a shared downstream limit? |

::caption[An incident packet separating workload, waiting, attempts and applied effects.]
::label[table:incident-evidence-packet]

Choose one point in the packet and write four short statements in your existing notes: a hypothesis, its supporting record, a plausible alternative, and the next observation that would distinguish them.
Then propose one bounded response and name its new obligation.
For example, limiting admitted work makes some rejection explicit; it does not create capacity or establish which requests should receive priority.
Deduplication can prevent another duplicate under its key and transaction contract; it does not undo damage already committed.

% Web edition only
For optional execution, use `persisted-retry/README.md` in the [course workspace](/downloads/labs/course-workspace.zip) to inspect a failure after the effect but before the worker records completion.
That experiment addresses the retry boundary; it does not reproduce the invented service's load or tenant scheduling.

{{ import "exercise:pressure-retries" }}

% Web edition only
Before revealing the worked answer, explain which promised effect your verdict depends on.
Then change one assumption: suppose the second record is only a diagnostic request log, while the contract's activity event is recorded once.
Would your verdict change, and what makes those records different?

## Challenge assumptions without changing the common core

Implementation B should not be framed as “make the app bigger” or as an extension of implementation A.
Repeat A's primary pressure against B using the same workload and procedure where practical, and investigate one bounded correctness or recovery case.
Keep the required behavior stable across the two independent implementations.
The broader catalog offers optional investigations within the phase budget:

- many concurrent tenants, projects, groups, locations, or other domain instances,
- tens or hundreds of thousands of users,
- high and bursty event volume,
- client retries and dependency failure,
- eventual correctness where immediate accuracy is unnecessary,
- and a deployment or configuration change that must be stopped or reversed.

Explain which assumptions differ between implementations A and B and which remain shared.
Use that diagnosis to choose and test a response in the [Scaling chapter](/chapters/scaling/).

## Activity and project evidence

**How does another team’s tracker behave under the same workload as yours?** During Challenge, revisit the frozen Establish build your team audited and your own frozen A.
Use separate checkouts for these investigations and keep both codebases out of your fresh B implementation.
If the assigned build is unavailable or cannot run, record the blocker and ask staff for another frozen build or a runnable reference.

1. Pick one operation, such as reading a workspace summary.
   Run it on both builds with the same fixture, request count, concurrency and measurement boundary.
   Use the same machine where practical.
   Record the two revisions, successful responses, errors or timeouts, and a measure such as latency.
   Note any setup differences that could affect the result.
2. Use an agent under the course’s tool and data policy to trace that operation in the unfamiliar code, read-only.
   Check the agent’s explanation yourself against the cited code, a query trace or a focused rerun.
   For example, an agent might say a workspace summary is slow because its handler scans every work item.
   Check the query plan or trace for that request.
   Did it read all items, only that workspace’s items, or a stored count?
   Even a confirmed scan leaves open how much of the measured delay it explains.
   Similar timings also deserve explanation.
   What can the measurement distinguish, and what remains uncertain?
3. Write one short team entry in B’s evidence index, or link it there. Include the index in the team’s [final Challenge evidence](/project/deadlines/#what-goes-in-each-hand-in).
   Include the benchmark conditions and results, the explanation you checked, and one question or decision this raises for B.
   For your individual lecture reflection, you can cite the team entry in your private diary and explain which observation changed or supported your own judgment. [Challenge brief](/project/challenge/#benchmark-an-unfamiliar-implementation)

In the existing A–B project pressure record, repeat the primary pressure and investigate one bounded correctness or recovery case, reusing the engineering session where appropriate.
Apply Little's Law to one declared conserved-work boundary and connect a failed assumption or limit to a justified response and its new obligation.
Use the same required acceptance core; further pressure scenarios are optional explorations.

## Summary

Trace a failure from trigger and latent condition through propagation, user effect, and recovery.
Use the first useful signal to locate the broken assumption and evaluate a response with its new obligations.
Recovery must protect authoritative state and remain possible when ordinary tools fail; successful requests can resume before reconciliation and deferred work are complete.
