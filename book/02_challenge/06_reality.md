# What breaks in production?

You’ve found the caching mistake that took a website offline.
You fix it, the external service resets your quota and visitors can read the site again.
What would you check before telling everyone the incident is over?

## Why did the site go down twice?

::label[local-correctness-leaves-production-assumptions-untested]

### Field note — When caching complexity became an availability risk

In a commercial Next.js project, GitHub effectively served as the backend for most of the site's meaningful data.
We’d made a mistake with Next.js [caching](/concepts/#cache) that caused page requests to repeatedly reach the GitHub API.
This remained invisible during local development because our traffic never approached the API quota.

Under high production load, the repeated requests exhausted the quota.
Because the site could not present useful content without GitHub, a rate limit on one external dependency became a site-wide outage.
During the incident, I used an LLM to help me debug the problem.
I found the caching mistake by reading the code for one section of the site.
It didn’t occur to me to look for the same mistake elsewhere in the codebase.
We’d made the same mistake in a second section.
After the quota reset, requests to that section exhausted it again and the site went down a second time.

We eventually removed the GitHub dependency because it had also become unstable for our needs.

{{ import "site/includes/dependency-failure-figure.html" }}

The incident also reinforced my preference for simpler web primitives.
For this kind of site, I consider Next.js's interacting rendering and caching mechanisms more complex than the product warranted.
If rebuilding it today, I would use a [multi-page application with hypermedia-driven fragments](/chapters/architecture/#rendering-moves-work-across-time-and-place) and View Transitions for the interactive portions.

That alternative would still need caching, monitoring, fallbacks, and bounded external dependencies.
My hypothesis is that explicit page, fragment, and data-access paths would make this site's behavior easier to explain and operate.
The caching incident does not test that counterfactual.
I would compare a small implementation of the same journey under the same cache and dependency-failure checks, asking an unfamiliar maintainer to trace a response and diagnose a stale result.
If diagnosis remained equally difficult or required more coordination, that would challenge my preference.

### Field note — How I would investigate the incident today

Today I’d ask a coding agent to examine the source locally, run the application and come up with a hypothesis.
I think current models could solve this problem.
I’d want to see how the agent established which other parts of the site were affected.

The second outage told us exactly what our first check had missed.
Looking back, I wish we’d turned that discovery into a set of load tests during the investigation.

### Would the quota last until the next reset?

Try designing that test.
Run a production build locally against a substitute for GitHub that counts requests.
Find the pages and background jobs that share the quota.
Warm one page in each section, then repeat the same requests while the [cached copies](/chapters/architecture/#caching-coordinates-controlled-copies) should still be fresh.
Group outgoing calls by the page or job that triggered them.
What would you expect to see if the first repair worked in only one section?

Suppose the second section receives ten page requests per second and each triggers one API call.
There are 6,000 calls left and the quota resets in twenty minutes.
At that rate, even with no other callers, the site runs out in ten minutes.
How would you distinguish a sudden increase in visitors from a change in the number of API calls per visit?

Repeat the workload after the repair and keep a check for each section.
Include a run in which the substitute refuses requests.
What can visitors still read?

## What does it mean for a system to fail?

GitHub could be enforcing its quota exactly as promised while our website was failing its visitors.
To explain what went wrong, first say whose service you’re evaluating.

Following :citet[avizienis2004taxonomy], we can distinguish three parts of the incident:

- The **fault** was the mistake in how the site used the cache.
- The **error** was the resulting incorrect internal state.
  For example, a page that should have a reusable copy might have no usable entry.
- The **failure** occurred when the site could no longer deliver the content visitors requested.

The missing entry is one possible explanation to investigate.
The repeated calls alone wouldn’t tell us whether the site failed to store the entry or looked it up under the wrong key.
And if a second copy had allowed the site to keep serving pages, visitors might never have experienced a failure.

**Availability** concerns readiness to provide correct service when needed.
**Reliability** concerns continuity of correct service over time.
Would a successful request to the home page tell you whether a reader could finish a ten-minute session in the affected section?

### Who can see the failure?

Suppose you can read this chapter but can’t submit feedback.
That’s a **partial failure**.
One capability is unavailable while another still works.
Now suppose the monitor checks only whether it can fetch the chapter.
It reports that the site is healthy even as readers repeatedly lose their comments.

:citet[huang2017gray] describe this disagreement between an application experiencing a problem and an observer responsible for detecting it as a characteristic of **gray failure**.
Which check would let a monitor discover that a comment acknowledged by the service disappears on reload?

**Resilience** includes the ability to adapt when a disruption pushes the system beyond the conditions its designers anticipated :citep[woods2018graceful].
Keeping the chapter readable buys time.
How would you help a reader preserve a draft while you restore feedback?

## What can we learn from production incidents?

::label[what-documented-web-incidents-reveal]

Which assumptions in these four incidents does your own application rely on?
Each organization published its own account of what happened and how it recovered.
Treat each reported number as evidence about that system.
These first-hand accounts lack the controls of an experiment and the independence of an outside audit.

:::::::details[Optional exercise — Investigate an incident before reading its outcome]

Pick a case before reading the comparison table.
At each reveal, use the teaching assistant as a second investigator: offer a hypothesis or ask for a starting question. **Discuss** prepares a message with the clues so far.
Review it in the assistant and send it when you’re ready.

Which observation would help you choose between two explanations?
Open the next clue to test your reasoning.
At the last decision, choose a recovery action and say how you would know it helped.
Then compare your plan with the operator’s account.

::::::details[Discord · November 6, 2023]

**09\:16 PST, during a database upgrade.** Taking one zone offline for ten minutes had produced no visible degradation.
Now, with that zone offline for the upgrade, latency and errors still look normal, but one node is rebuilding its disk array much more slowly than its partner.
What might explain the difference?
What would you want to see before taking the next zone offline?

:::::details[Reveal the next observation]

**10\:52.** Connections drain from the next zone.
The share of HTTP requests returning a successful response immediately falls to about 25%.
Which measurement would help separate a problem at the API from time spent waiting on authentication?

::::details[Reveal what the responders found]

The downstream timing graph points to authentication.
Its database is saturated and queries are slow.
The upgrade has already detached the disks; bringing the zone back will take about 45 minutes.
What traffic could you shed while preserving sign-in?
What would you measure before restarting a remaining node?

:::details[Compare your recovery plan with Discord’s]

Discord disabled typing events and read receipts.
About half of users could then use the service, but the database was still overloaded.
Both nodes in zone C were still offline.
Restarting one of the four remaining nodes would leave some reads without a quorum.
Responders waited the remaining five minutes for the zone to return.
Once the zone returned, they restarted the two troubled nodes one at a time.
Activity returned to normal at 11\:43.
The earlier test had used warm caches; the restarted nodes had cold caches, one had a degraded disk, and retries added load. [Read Discord’s account](https://discord.com/blog/authentication-outage).
:::
::::
:::::
::::::

::::::details[GitHub · October 21–22, 2018]

**22\:52 UTC.** During network maintenance, a US East Coast data center loses connectivity to its network hub.
The link returns after 43 seconds.
Two minutes after the interruption began, fault alerts are coming in.
What could have changed during those 43 seconds that restoring the link would not undo?

:::::details[Reveal the next observation]

**23\:02.** The database failover tool lists only West Coast servers in the replication topology.
Before directing writes back east, what would you compare at the two sites?
Which result would rule out a simple switch back?

::::details[Reveal what the responders found]

The East Coast databases contain writes that never reached the west.
The new West Coast primaries have also accepted writes absent from the east.
Leaving the applications in the east writing across the country makes many requests too slow.
Which work would you pause, and what must your recovery plan preserve at _both_ sites?

:::details[Compare your recovery plan with GitHub’s]

GitHub kept the new West Coast writes, captured logs for reconciling East Coast writes, and paused webhook deliveries and Pages builds.
Responders rebuilt replicas and waited for them to catch up before restoring the original topology.
Faster writes alone did not mean users were reading current data; GitHub also kept its status degraded while it processed the backlog. [Read GitHub’s account](https://github.blog/news-insights/company-news/oct21-post-incident-analysis/).
:::
::::
:::::
::::::

::::::details[Fastly · June 8, 2021]

**09\:47–09\:48 UTC.** A global disruption begins; Fastly’s monitoring detects it within a minute.
What could make requests fail in many locations at nearly the same time?
Name a competing explanation that doesn’t require every location to have failed independently.

:::::details[Reveal the scope]

Fastly reports that 85% of its network returned errors.
What difference in deployment or configuration records would help explain why one location failed while another kept working?

::::details[Reveal what the responders found]

**10\:27.** Engineers have identified a particular customer configuration.
It is valid.
Would you disable it, roll back platform software, or wait for a fix?
Say what you expect to see if your first action isolates the trigger but leaves the underlying defect in place.

:::details[Compare your recovery plan with Fastly’s]

Fastly disabled the configuration.
Services began recovering at 10\:36, well before deployment of a permanent fix began at 17\:25.
The configuration had triggered a bug introduced in a software rollout that began on May 12. Recovery after disabling it supported the choice of mitigation; it did not show that customers had supplied invalid configurations. [Read Fastly’s account](https://www.fastly.com/blog/summary-of-june-8-outage).
:::
::::
:::::
::::::

::::::details[Cloudflare · October 30, 2023]

**18\:58–19\:40 UTC.** A progressive release of Workers KV begins.
Alerts fire when the rollout advances.
Is the new build failing while handling requests, or are requests going somewhere unintended?
What would you compare before increasing the rollout percentage?

:::::details[Reveal the next observation]

**19\:54.** An attempted rollback is followed by failures at scale.
KV operations return HTTP 401 instead of data.
Existing Workers that do not use KV continue serving requests.
Which build identifier and environment would you check against the actual production route?
Why isn’t the 401 alone evidence that customers’ credentials changed?

::::details[Reveal the recovery constraint]

The dashboard and access to the continuous integration system depend on services that themselves use KV.
The team has previously tested an automated rollback.
What must still work to use it _now_?
Propose a way to restore a known-good route and a check that a dependent application has also recovered.

:::details[Compare your recovery plan with Cloudflare’s]

The deployment tool had returned a staging build identifier among production builds.
At 20\:15 engineers used an emergency access route to direct most traffic to the previous working build.
KV errors returned to normal at 20\:29; affected services recovered within the following minute.
A working rollback command had not guaranteed access to the tools needed to run it. [Read Cloudflare’s account](https://blog.cloudflare.com/cloudflare-incident-on-october-30-2023/).
:::
::::
:::::
::::::
:::::::
::label[investigate-an-incident]

Choose an incident in :ref[table:documented-web-reality-cases] and trace how the first failure reached users.

| Operator’s account                                                                     | What complicated recovery?                                                                   | Question for your application                               |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Discord](https://discord.com/blog/authentication-outage)                              | Cold caches, a degraded disk and retries compounded the loss of capacity during maintenance. | Which optional actions could you pause to preserve sign-in? |
| [GitHub](https://github.blog/news-insights/company-news/oct21-post-incident-analysis/) | Both sites held writes missing from the other after failover.                                | How would you identify the writes to reconcile?             |
| [Fastly](https://www.fastly.com/blog/summary-of-june-8-outage)                         | A valid configuration triggered a latent defect across the network.                          | How many users could one configuration change affect?       |
| [Cloudflare](https://blog.cloudflare.com/cloudflare-incident-on-october-30-2023/)      | The failing service also supported the tools needed to restore it.                           | Can you reach a working build without the usual dashboard?  |

::caption[The book’s interpretation of the four incident reports linked in the first column.]
::label[table:documented-web-reality-cases]

:citet[oppenheimer2003failures] found that configuration errors were the largest category of operator errors in their study of three internet services.
Consider Fastly before classifying a new incident.
What would you need to establish before describing the customer’s configuration as a mistake?

:citet[yuan2014failures] examined 198 severe, developer-confirmed failures in five distributed data systems, including 48 classified as catastrophic.
Incorrect handling of explicitly signaled errors featured in 92% of that catastrophic subset.
The percentage describes error handling in those 48 selected reports.
The authors examined separately which failures tests could have prevented.

Consider a task tracker that shows a feed of recent changes.
If you’ve tested one under load, trace a dependency error from the handler through any retry to stored state and the screen.
If you have no failure to investigate, you can try the [optional local experiment](#challenge-your-production-assumptions) later in this chapter.
Checking that an error was detected establishes less than checking how the application recovered from it.

## How does failure spread?

Suppose the tracker calls an identity service to check each visitor’s permissions.
The service slows down.
Requests waiting for permission occupy every available connection.
Now even a visitor whose check would take a millisecond has to wait for a connection.
What happens if each browser starts another request while the original is still running?

### How many attempts can one click trigger?

Imagine that a browser calls the tracker, the tracker calls the identity service and that service queries a directory.
At each of the three steps, the caller makes up to three attempts, including the first.
Each attempt starts a fresh sequence downstream.
If the directory keeps failing and every caller exhausts its allowance, how many queries reach it?

The browser sends three requests to the tracker.
Those can generate nine calls to the identity service and up to `3 × 3 × 3 = 27` directory queries.
That’s an upper bound under these assumptions.
Which caller can tell that all 27 queries came from one click?

A [retry](/concepts/#retry) can help after a brief interruption.
When the directory is already overloaded, the extra work can keep it overloaded.
Google’s [account of cascading failures](https://sre.google/sre-book/addressing-cascading-failures/) describes ways to limit this amplification.

Start with one deadline for the whole operation and pass the remaining time downstream.
Choose which layer should retry and limit the extra attempts with a retry budget.
For a transient failure, **exponential backoff** increases the delay between attempts.
Adding **jitter** varies that delay so clients are less likely to return together.
Would waiting a few milliseconds help if the quota resets in ten minutes?

A **circuit breaker** can temporarily stop calls to a failing dependency and later let a few probes through.
**Load shedding** rejects or drops selected work to protect the remaining capacity, as Discord did with typing events.
These decisions also affect how much computation the system spends on requests nobody can use.
What could the tracker safely show while it can’t verify permission to read a private workspace?

### Trace one failure across the web boundary

Suppose one click should create one event.
The browser times out and retries once.
Follow the request from browser to store using the roles from the [Architecture chapter](/chapters/architecture/).
Compare losing the first request with losing its reply.
At what point do the records in the store begin to differ?

{{ import "site/includes/event-retry-figure.html" }}

First trace the case where the reply gets lost:

1. A browser sends `POST /events` with command ID `C7` and request ID `R1`.
2. The origin validates the request and commits the event with both IDs to the [authoritative store](/concepts/#state-authority).
3. The response is lost after the commit, so the browser sees a timeout.
4. The browser retries with the same command ID `C7` and a new request ID `R2`.
5. Another application instance records a second event with `C7` and `R2`.
   The store allows both events to carry the same command ID.
6. A cached activity view briefly shows neither event and later shows both.
7. The origin counts each committed request for which it generated a success response.
   It reports two successes.
   The browser received one confirmation.

Now suppose the first _request_ never reached the server.
The browser still sees a timeout, and the cached feed still looks empty after the retry.
Which events would you find in the store?

Look up `C7` in the store and match each event to its [request trace](/concepts/#observability).
If the reply was lost, you’ll find events from both `R1` and `R2`.
If the request was lost, only `R2` wrote an event.
Recording `C7` lets you spot a duplicate.
What would prevent it?

[Idempotency](/concepts/#idempotency) is a property of the intended effect: repeating one logical operation must have the same effect at the declared boundary as performing it once.
First name every outcome the application contract promises, then check whether repeating the operation preserves them together.
An unchanged work-item status is insufficient when the same command also promises one activity event for that transition.
The [retry exercise](#exercise-pressure-retries) asks you to inspect both; [Appendix B](/appendices/advanced-web-boundaries/#distinguish-http-method-semantics-from-domain-retry-safety) develops the specific HTTP method semantics.

For this receiver, scope `C7` to the authenticated caller and workspace.
The same key in another workspace is a separate command.
In the same scope, reject reuse with a different operation or arguments.
Record the key, the mutation, and the result in one transaction.
For a matching retry, check the caller’s current permission to read the saved result before returning it.
Until the consumer gets confirmation, the interface can show the operation as pending.

## How can we tell what happened?

::label[from-failed-assumptions-to-useful-signals]

In the retry example the server reports two successes, the browser receives one and the user may see an empty feed.
All three observations can be accurate.
**[Observability](/concepts/#observability)** concerns what you can infer about the system’s internal behavior from the evidence it produces.

A **log** might record that request `R1` committed command `C7`.
A **metric** might tell you how often requests time out.
A distributed **trace** can show where a request waited as it crossed services.
**Product analytics** might reveal that visitors repeatedly click the same control and then leave.
Which evidence would help you distinguish an impatient visitor from a browser retrying automatically?

### Field note — How much monitoring do I need?

For my own projects I use basic Cloudflare logs.
I haven’t set up alerts because the consequences of downtime are fairly limited for me.
Even so, I think a weekly summary might be worthwhile.

I’ve used [PostHog](https://posthog.com/) to great effect in another context.
[Sentry](https://sentry.io/) is another tool I’d consider.

### What deserves an interruption?

A weekly summary could show which pages started making more API calls per visit after a deployment.
It would arrive too late to prevent the outage in our ten-minute example.
If someone can switch to a cached version in five minutes, how much warning do they need?

An alert should tell the recipient what needs attention and why it matters now.
Repeated interruptions that require no action can lead to _alert fatigue_: the next urgent warning is easier to overlook.
For each alert, ask who can act and what they can do before users lose service.

A resource reaches [saturation](/concepts/#saturation) when it has no capacity left to absorb more work while meeting the goal.
If every database connection is busy, the next request must wait or fail, even when the application server has CPU to spare.
The people operating a system can also reach their limit :citep[hochstein2026saturation].
If several incidents need one responder, which recovery action has to wait?

### Where did the time go?

::label[connect-failed-assumptions-to-response-patterns]

When events take longer than expected, does the reported delay agree with the amount of work in the system?
For a stable [queue](/concepts/#queue) or processing stage, [Little’s Law](/chapters/benchmarking/#check-measurements-against-a-model) relates three long-run averages: `L = λW`.
Count the same work throughout: `L` is the number of items waiting or active, `λ` is the rate at which they arrive and `W` is the time each spends in the stage.
In a stable stage where every arrival eventually leaves, the long-run departure rate equals the arrival rate.

If a stable event-processing stage contains an average of 120 waiting or active events and completes an average of 8 events per second, the implied average time in the stage is `W = L / λ = 120 / 8 = 15 seconds`.
If a dashboard reports that the same events finished in two seconds on average, check where its timer starts.
It may omit time spent waiting.
If the dashboard starts timing when a worker picks up an event, which earlier timestamp would let you check whether the other thirteen seconds went into waiting?

The observation window can also explain a mismatch.
Even in a stable system, a short window can count a request’s arrival and miss its completion.
Record how much work was unfinished at the start and end of the window.
If arrivals outnumber completions, check whether the backlog keeps growing under sustained demand before concluding that the stage is overloaded.

The [scaling response guide](/chapters/scaling/#what-can-you-do-about-a-bottleneck) connects the pressure you identify to the operating obligations of each response.

### Simulated OpenTelemetry trace lab

In this optional lab, two people check in at the door.
The server takes 48 ms to record Request A and 286 ms for Request B.
Did B spend the extra time waiting for a connection or writing the event?

Each bar in an [OpenTelemetry trace](https://opentelemetry.io/docs/what-is-opentelemetry/) represents a timed operation called a **span**.
The server span covers the whole request.
Select **acquire connection** and **store event** in each trace.
How much of the extra 238 ms do these child spans explain?

{{ import "site/includes/otel-trace-demo.html" }}

**Where did the extra time go?** Acquiring a connection took 5 ms in A and 67 ms in B.
Storing the event took 24 ms in A and 184 ms in B.
Together the increases account for 62 + 160 = 222 ms.
Publishing took 5 ms in A and 8 ms in B, and validation took the same time in both.
How much of the difference lies outside those spans?

These steps ran one after another.
When spans overlap, adding their durations counts the overlap twice.
The parent span already includes the time spent in its children.

B waited for a connection before its own write began.
To find out whether another request held the last connection, which interval in its trace would you compare with B’s wait?
To measure the wait at the door, [time the interaction in the browser](/appendices/reproducible-environments/#read-two-durations-from-one-operation).

**Can a successful request contain a failure?** Select Request C.
What would you miss if you recorded only the HTTP response code?

The first attempt to store the event reports `connection_timeout` after 82 ms.
The second succeeds in 48 ms, and the server returns `201 Created`.
To check whether both attempts wrote an event, count all events for the logical check-in ID in that workspace.
Looking up only the event ID returned on success could miss a duplicate with a different ID.

:::details[Optional exercise — Trace a delay or failed attempt]

Capture a normal trace for one operation in a disposable setup.
Choose a step to delay or fail once.
Predict which span will change and what the user will see, then repeat the workload with that fault.
Use the trace ID and parent span IDs to follow the work.
Check the stored result independently.
:::
::label[trace-a-delay-or-failed-attempt]

### Investigate an incident evidence packet

The illustrative incident in :ref[table:incident-evidence-packet] concerns a conference check-in service with an authoritative event store and derived dashboard.
The values are invented observations for reasoning practice, not measured deployment capacity or predicted effects of a scaling technique.
A 95th percentile (p95) pool wait of 180 ms means that at least 95% of the recorded waits for a database connection lasted 180 ms or less.
Read each record as evidence with a boundary; do not assume it establishes the cause on its own.

| Time    | Record                                                                                                  | Boundary and unresolved question                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `09:02` | Offered demand rose from 75 to 140 events/s; completed throughput flattened near 110 events/s.          | Are these the same population and observation window?                                               |
| `09:02` | API CPU is 44%; database pool occupancy is 100%; p95 pool wait is 180 ms.                               | Work waits for a connection; is the pool too small, or is slow downstream work holding connections? |
| `09:08` | Four check-ins generate fourteen attempts, leaving 4, 4, 3 and 3 events for the four IDs.               | If each check-in should produce one event, how many extra events were stored?                       |
| `09:10` | After duplicate detection is enabled, twelve attempts for four new IDs produce four events in total.    | Could the total be right even if one check-in is missing?                                           |
| `09:14` | Oldest queued import: 94 s; oldest queued interactive request: 12 s and rising; global worker CPU: 58%. | What evidence would distinguish unfair scheduling from a shared downstream limit?                   |

::caption[The book’s fictional check-in incident, separating demand, waiting, attempts and stored events.]
::label[table:incident-evidence-packet]

At `09:10`, the organizer asks whether the attendance count is safe to use again.
What would you say?

Start with the four new IDs from the requests and count the stored events for each, including zeros.
Both `1, 1, 1, 1` and `2, 1, 1, 0` add up to four.
In the second case, one person is counted twice and another is missing.

Even if each new ID appears once, the earlier four check-ins still account for fourteen events.
A dashboard counting every event would overstate attendance by ten for those check-ins.
One counting distinct check-in IDs would show four.
Compare the IDs behind the dashboard total with the expected check-ins before declaring recovery complete.

At `09:14`, a correct count could still leave people waiting at the door.
For one check-in ID, compare the time of the tap, enqueue, commit and first appearance on the dashboard.
Which interval kept that person waiting?

% Web edition only
If you tried the [worker restart exercise](/chapters/architecture/#check-what-survives-a-worker-restart), reuse the records from just before the restart.
Would you count that operation as complete from the receiver’s point of view?
What evidence was the worker still missing?

{{ import "exercise:pressure-retries" }}

% Web edition only
Before revealing the worked answer, explain which promised effect your verdict depends on.
Then change one assumption: suppose the second record is only a diagnostic request log, while the contract's activity event is recorded once.
Would your verdict change, and what makes those records different?

## How can agents help during an incident?

### Field note — Giving agents access to production evidence

I’ve used coding agents to investigate problems in deployed applications many times.
I’ve found it useful to give an agent access to production logs through tools such as Cloudflare’s Model Context Protocol (MCP) server.
The agent can examine the code locally and compare what it expects to happen with what actually happened in production.

### What would distinguish two explanations?

Imagine asking an agent why the check-in count is wrong.
Give it the expected IDs and the time window.
Ask for two explanations that fit the dashboard and one observation that would distinguish them.
For example, the receiver might have stored duplicates, or the dashboard might count one stored event several times when joining it to other records.
Which explanation does the `09:08` evidence support?
Could both be true?

Start with read-only access to the relevant evidence.
Use synthetic IDs in a reproduction, keep personal data and credentials out of prompts and treat text supplied by visitors in logs as untrusted input.
When you ask an agent to investigate a failure, include the attempts that preceded recovery.
As [Request C](#simulated-opentelemetry-trace-lab) shows, a successful request can hide a failed attempt.
::label[use-runtime-evidence-during-repair]

Check the repair against the user’s original goal.
As [studies of agent-assisted repairs](/chapters/benchmarking/#does-runtime-evidence-improve-repairs) illustrate, a passing check can miss a defect outside its scope.
For a [missing edit](/explore/telemetry-guided-repair/), reload the page and check that the edit survives.
::label[compare-evidence-for-an-agent-repair]

### From diagnosis to action

:citet[roy2024agents] evaluated an agent with retrieval tools on records of production incidents at Microsoft.
They reported improved factual accuracy in its explanations compared with the baselines they studied.
They also worked with one team to give the agent access to diagnostic services.
Suppose the agent correctly identifies a failing service.
How would you test whether it can choose a safe intervention?

In the R2Act preprint, :citet[qi2026recovery] studied 302 incidents created by injecting faults into a Kubernetes test environment.
One configuration, Qwen-RAG, identified the service responsible for the failure in 99% of cases.
Only 146 of its 302 proposals passed the benchmark’s validity check and restored service in replay.
These results describe a particular experiment with predefined actions and targets.
What additional evidence would you want before letting an agent act on a live system?

### Field note — Trusting agents with production

My attitude towards giving agents operational authority has changed over time.
I’m now somewhat comfortable letting agents make changes to production.

The models have improved, I’ve gained experience working with them and I’ve invested in the infrastructure around them.
Projects such as [Vibe Template](https://github.com/bebraw/vibe-template) reflect what I’ve learned about checking the software an agent produces.
All three have contributed to my confidence.

### Which actions would you delegate?

Consider an agent that proposes clearing the entire cache to get rid of an incorrect page.
How many requests would reach GitHub while the cache filled again?
Could you test the proposal on one page first?

Separate permission to investigate from permission to prepare a repair and permission to deploy it.
For each action, specify the target, who can authorize it, what would make you stop and how to undo it.
Record what ran and check its effect independently.
A change reaches its [commitment point](/chapters/friction/#find-the-commitment-point) when reverting the code alone can no longer preserve what users rely on.
If a faulty release wrote duplicate attendance records, what would still need repair after a rollback?

## When has the system recovered?

::label[recovery-is-part-of-the-architecture]

“We’re accepting check-ins again.
The attendance count still includes duplicates.
Keep checking names at the door.”

That message gives the organizer a way to keep the conference running.
What would you have to establish before asking staff to rely on the dashboard again?

### Field note — How much should work without JavaScript?

For websites I prefer **progressive enhancement**.
I start with a useful HTML page and add capabilities as I need them.
You can read this chapter and follow its links even if the script for the retry exercise fails to load.

For web applications I find the question more debatable.
They often depend heavily on JavaScript.
How much effort would you put into building a second way to use a collaborative editor?

### What can people still do?

**Graceful degradation** means preserving useful behavior when some capabilities become unavailable.
Even an editor that requires JavaScript can keep a local draft when synchronization fails.
What should the editor display if the draft is safe on this device but your collaborators can’t see it yet?

Compare a few [application holotypes](/chapters/architecture/#what-kind-of-application-are-you-building), representative kinds of applications with different needs.
A portfolio might remain fully readable from static files.
A newspaper might show the last published edition with its timestamp.
A storefront could keep the catalog open while pausing checkout, and a social network could pause posting while serving a feed if it can still enforce access rules.
For a shared drawing, pausing edits during a disconnection can prevent conflicting changes at the cost of interrupting the artist.
Keeping a local draft lets the artist continue but leaves two versions to reconcile.
Suppose one artist deletes a layer while another edits it offline.
Which policy would you choose, and what would each artist see when the connection returns?

### How much time and data can you afford to lose?

Two [recovery objectives](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_objective_defined_recovery.html) help you plan before a disruption:

- The **recovery time objective (RTO)** sets a target for how quickly you must restore a specified service after interruption.
- The **recovery point objective (RPO)** sets how far back in time you can afford to go when restoring data.

Suppose check-ins stop at 09:00.
The team aims to resume accepting them within ten minutes and to lose at most one minute of records.
At 09:08 staff can accept new check-ins again, but the latest restored records are from 08:55.
Judge each objective separately before reading on.

The eight-minute interruption meets the recovery time objective.
The restored data is five minutes behind the point of failure, outside the one-minute recovery point objective.
If a separate log covers the gap, compare the check-in IDs in the log with the restored records.
Which entries could you replay without counting anyone twice?

Use :ref[table:web-recovery-modes] to choose a response for the check-in service.
Which choices would you still have if the normal deployment tool depended on the failing service?

| Response              | What must be ready?                                            | What could go wrong?                                                    |
| --------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Shed load             | [Admission rules](/concepts/#backpressure) and retry guidance  | Rejected clients return immediately.                                    |
| Degrade functionality | A way to pause optional features independently                 | Check-in still depends on the paused feature.                           |
| Roll back             | A reachable, tested build compatible with current data         | A migration makes [reversal](/concepts/#decision-reversibility) unsafe. |
| Fix forward           | A repair you can verify on a small batch                       | New duplicates accumulate during repair.                                |
| Rebuild and replay    | Backups, ordered logs and duplicate detection                  | Replay overloads the recovering store.                                  |
| Use emergency access  | An independently accessible, tested and audited recovery route | Excess privileges allow unrelated changes.                              |

::caption[The book’s examples of recovery choices applied to the fictional check-in service.]
::label[table:web-recovery-modes]

Before declaring [recovery](/concepts/#recovery) complete, check replica lag, cache freshness, queued work and outstanding reconciliation.
Suppose the notification queue shows zero messages waiting.
[Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html), for example, reports separate estimates for messages available to workers and messages already in flight.
A worker may have picked up the last message and still be waiting for the delivery service to respond.
What evidence would distinguish a notification the service accepted from one the recipient received?

### Follow a fix through affected deployments

A team can merge a fix, publish a release, and still have users running the affected version.
Project Zero distinguishes installing a patch from activating it.
A device may have the new version on disk while the old version keeps running until a restart. [How to fix a bug in a fix](https://projectzero.google/2026/10/emergency-patching.html)

:::details[Optional exercise — Which servers are running the fix?]

The release passed its checks and every server reports that it’s healthy.
Would you close the incident?
Inspect the [runtime inventory](/explore/verify-remediation/) or give your agent the [remediation starting point](/explore/verify-remediation/agent.md).
Which observation would change your decision?
:::
::label[which-servers-are-running-the-fix]

## Challenge your production assumptions

:::details[Optional experiment — What if the store becomes unavailable?]

Use a disposable local copy of your tracker with synthetic records, a local test store and no connections to shared services.
If you can’t isolate the experiment, walk through it on paper.

1. Create one event and confirm it survives a reload.
   Record its ID and the count.
2. Predict what the user will see if the next write fails before reaching storage.
   How many attempts do you expect, and which state should survive?
3. Configure a local substitute for the store to reject every write attempt for the next operation.
   Submit once.
   Stop the application if retries exceed your chosen limit or any request leaves the test environment.
4. Restore the normal local store connection.
   Compare the screen, request traces and stored events with your prediction.
   Did the application retry on its own?
5. Check the original event, then submit a fresh operation and verify that it appears exactly once after reload.
   Remove the test configuration and discard the test data.

How would your prediction change if the store committed the write and only the reply was lost?
This experiment tests one failure path.
Keep its results separate from the load benchmark.
:::

### Activity and project evidence

**Required for Challenge: compare your own A and B.**
Check one explanation of the difference against code, a trace or a focused rerun.
::label[challenge-assumptions-without-changing-the-common-core]

**What changed between your two builds?**
In the [Challenge project](/project/challenge/#apply-runtime-pressure), you build a second Work Activity Tracker with a smaller-model agent (B) after using a large-model agent for the first (A).
Repeat your primary pressure on B, using the same change in demand or data volume that you tested on A.
Keep the workload and procedure the same where practical and explain any differences.
Test one assumption about B with a correctness or recovery check.
You can use your engineering session for this.

For one queue, pool or request path in A or B, measure average work in progress (`L`), completion rate (`λ`) and average time in the system (`W`) for the same work and time window.
If you lack these measurements, use the [supplied queue example](/project/challenge/#apply-runtime-pressure).
Check whether `L ≈ λW`.
Were arrivals and completions balanced enough for the comparison?
For your own application, propose one response to a limit you found and explain what you would now have to monitor or recover.

**Explore in Lecture 6.** How does another team’s tracker behave under the same workload as yours?
After the Establish review closes, revisit your frozen A and the frozen A you reviewed.
Use separate checkouts and keep both codebases out of your fresh B implementation.
If the other build is unavailable or your applications have no comparable operation, try the comparison on your own A and B or skip this exercise.

1. Pick one operation, such as reading a workspace summary.
   Check that success means the same thing on both builds. Use equivalent synthetic data and match the request count, concurrency and measurement boundary.
   Use the same machine where practical.
   Record the two revisions, successful responses, errors or timeouts, and a measure such as latency.
   Note any setup differences that could affect the result.
2. In a separate session, ask the approved Challenge agent to trace that operation in the unfamiliar code, read-only, under the course’s tool and data policy.
   Check the agent’s explanation yourself against the cited code, a query trace or a focused rerun.
   For example, an agent might say a workspace summary is slow because its handler scans every work item.
   Check the query plan or trace for that request.
   Did it read all items, only that workspace’s items, or a stored count?
   Even a confirmed scan leaves open how much of the measured delay it explains.
   Similar timings also deserve explanation.
   What can the measurement distinguish, and what remains uncertain?
3. Discuss what you would check in B.
   You can use an observation in your diary.
   The [peer exercise](/project/challenge/#benchmark-an-unfamiliar-implementation) has no team hand-in.

## Summary

Restoring service gives you a chance to check whether the cause of the failure persists.
A quota reset can bring a site back online even while it continues to make too many calls.
Measure the rate of consumption across everyone sharing the quota before declaring the repair complete.

A timeout leaves the outcome uncertain.
The request may have been lost, or the reply may have gone missing after the change was saved.
Before retrying, establish how the application recognizes the same operation and prevents a duplicate effect.

Recovery covers both new requests and work accepted before the failure.
Check individual outcomes for missing or duplicate effects, account for work still in flight and verify that the fix is active where users need it.

What test, signal or recovery procedure would you leave behind so the next person or agent could recognize the problem sooner?

## References

::bibliography[]
