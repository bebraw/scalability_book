# What does it mean to scale?

As a web application grows, can it keep serving its users well?
Can the people who develop it still understand and change it?

In this chapter, we’ll turn both questions into claims about [scalability](/concepts/#scalability) that we can test.
We’ll examine four sources of [pressure](/concepts/#pressure): demand, data, contributors and change.
Then we’ll see how to identify what limits the system and judge whether a proposed change is worth its cost.

## Begin with the goal that must continue to hold

In this book, **scalability** means a system’s ability to keep meeting a stated goal as a particular pressure grows or changes.
Whose goal do we have in mind?

You mark a task complete and get an immediate confirmation.
Your teammate opens the activity feed and waits ten seconds to see what changed.
If the team promises a response within a second, which of you did it have in mind?

Suppose the task tracker checks that a task is active, then saves its new status and a completion event together.
Timing the confirmation tells you how long you waited to save the change.
For your teammate, measure the time from opening the feed until the event appears on screen.
To measure how quickly a saved change becomes visible in an already open feed, start at commit instead.

Different goals produce different scalability claims:

- If two people complete the same active task concurrently, one sees confirmation and the other learns it’s already complete.
  The history should contain one completion.
- Recent activity should remain useful as retained history grows.
- A bounded feature change should remain understandable and reviewable as more people or agents contribute.
- Clients on different release schedules should still be able to use the service as its HTTP or data contract changes.

State what will change, over what range, and which constraints stay fixed.
Then name the part of the system you’ll observe, the goal it must meet and the evidence you’ll accept.

Changing the goal changes the evidence you need.
A request timer measures the wait for a response.
To estimate how long the database takes to recover from failure, time a recovery rehearsal.
The [Benchmarking chapter](/chapters/benchmarking/) shows how to design a measurement around the claim.

### Worked claim — A growing activity feed

Suppose we want to keep the event tracker's recent-activity view useful as history grows.
The following is a hypothesis to test; its numbers are illustrative, not measured results or required project targets.

> With one application process and one database on the same machine, increase retained history from 1,000 to 10,000 events.
> At each size, four clients repeatedly request the latest 20 events for five minutes, each waiting for its previous response before requesting again.
> Stop sending at five minutes.
> Allow each request one second from dispatch to finish.
> Any failure or unfinished request at its deadline fails the run.
> Check every response for the expected events and order.
> At least 95% of all requests must also pass validation within 200 ms.

The pressure is **data volume**.
The four clients and the deployment are constraints.
The measurement boundary runs from dispatch to client validation, before rendering.
It leaves out the wait for a live update.
In a successful run the 95th percentile (**p95**, using nearest rank) is at most 200 ms.
If some requests never finish, [which ones count toward p95](/chapters/benchmarking/#which-requests-counted)?
Seed each history with known events so you can identify the latest 20 independently of the feed query.
Suppose Friday's last event records a completed task and 20 newer events all record tasks starting.
With the newest event first, Friday's completion is in position 21.
The first page should leave it out.
If the page includes it at the expense of a newer event, even a response in 10 ms fails the check.
A million events, a fifth client, or a database failure would each call for another test.

## Four pressures on a web application

::label[four-pressures-organize-the-course]

Would the feed slow down if twice as many people opened it at once?
What if the same people opened it after another year of activity?
The first question is about **demand**, the second about **data**.

Now imagine the traffic and history stay the same.
Twice as many **contributors** are editing the code, or the rules for who can see an event **change** every week.
Where would you first notice the strain?

| Pressure     | What grows or changes                                                                   | Goal that may need to hold                                             | Early signals in a web project                                                     |
| ------------ | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Demand       | Requests, concurrent actions, connected clients, traffic bursts, or geographic distance | Useful responses, accepted writes, latency, fairness, and correctness  | Tail latency, error rate, saturation, queue depth, browser responsiveness          |
| Data         | Stored events, tenants, relationships, event variety, or retention time                 | Durable writes, useful queries, integrity, recovery, and bounded cost  | Storage growth, write latency, query plans, replica lag, recovery time             |
| Contributors | Developers, teams, agents, parallel tasks, or handoffs                                  | Understandable ownership, reviewable changes, and reliable integration | Lead time, review queues, merge conflicts, rework, failed integrations             |
| Change       | Requirements, client versions, schemas, dependencies, policies, or deployment frequency | Compatible evolution, maintained behavior, and safe recovery           | Change fan-out, regression rate, migration effort, failed rollbacks, recovery time |

::caption[Four pressures used to form bounded scalability claims in this book.]
::label[table:web-scalability-pressures]

A single score could reward faster feed reads enough to hide a week of extra review time.
Would you still ship the change if the team already missed its release deadline?
More demand usually creates more data.
More contributors can increase the rate of change.
Frequent schema changes can increase data migration work even when traffic stays constant.
A design can therefore scale well along one axis while approaching a limit on another.

> **Sustainability angle**
>
> Meeting greater demand usually consumes more computation, storage, transfer, or human attention.
> A technically successful response may still be inefficient.
> If the browser picks 20 events from a full history, count bytes transferred and browser time and memory alongside server work.

### Demand changes the distribution of web behavior

Demand is not only a higher request count.
More consumers create more concurrency, more varied devices and networks, more retries after ambiguous responses, and more opportunities for rare paths to occur.
A browser may remain responsive while the origin [saturates](/concepts/#saturation), or the server may respond quickly while client rendering stalls on a growing activity view.

People are not the only consumers.
Integrations, crawlers, and authorized agents can call an interface repeatedly and faster than a person operating a screen.
Both need to know that the task and its completion event were saved together.
A person might see the completed task and its history; an integration could verify the item and event IDs in a receipt.

### Data changes paths as well as volume

Data pressure includes more than disk space.
At first, the latest 20 events and a report of all completions this year can both come from the same list.
If scanning a year slows down the feed, you might index recent events and build a separate daily count.
What does each extra update cost a writer?

The important questions are which state is authoritative, which views can be rebuilt, which results may be stale, and how long information should remain available.
Those choices determine which data goals must be maintained as volume and variety change.

### Contributors increase coordination pressure

A codebase that one person understands informally may become difficult to change when several people, teams, or agents work in parallel.
If the goal is improvements people can use, three merged patches for one unreleased feature count as zero.
Releasing it adds one.
[Review capacity](/concepts/#review-budget), integration, ownership, project memory, and the ability to diagnose failed work can become binding limits first.

Agents make this pressure especially visible because they can generate several plausible changes before a person could have implemented one.
Stable contracts, focused tasks, executable checks, and explicit ownership can let contributors work more independently.
They also require maintenance and can become harmful if they preserve rules that no longer serve the product.

### Change makes old commitments visible

A web application changes even when its traffic does not.
Browsers, APIs, integrations, event schemas, authentication rules, libraries, hosting platforms, and user expectations evolve on different schedules.
The first time a user saves a category, reverting the form still leaves a value in storage.
Can the old reader display it?

Change scalability is the ability to keep making justified changes without turning every release into a coordinated rewrite.
It depends on visible boundaries, useful tests, staged evolution, and recovery paths, but no design eliminates the need to understand what has already become a commitment.
Planning for [decision reversibility](/concepts/#decision-reversibility) makes explicit which choices remain cheap to revise and which now require coordinated change.

#### Check a decision's reversibility

For now, name what should go away and what must survive.
Suppose we want to stop accepting new categories.
Readers should still see categories on past events, and clients that omit the field should still be able to submit events.

On an isolated branch we can discard the synthetic records.
Once people rely on saved categories, we need a reader that understands them.
If other clients still send categories, keep accepting them until those clients migrate.
Then reject new category input explicitly.
What would a user lose if we simply restored yesterday’s backup?

In [Friction](/chapters/friction/#find-the-commitment-point) we’ll plan the transition, rehearse it and record the cost in a [decision log](/concepts/#decision-log).

#### Field note — When agent speed made me the bottleneck

Before AI-assisted development, I thought about scalability mainly through the conventional pressures of demand and data.
Working with agents shifted my attention toward contributors and change.

Agents can implement changes far faster than I can.
How much I let them change at once depends on the project.
If I’m building something for myself, I don’t mind if a few things break along the way.
When more is at stake, a large change can slow me down simply because there’s so much for me to review.
That’s when I try to keep the scope of each change small.

Even a small change can take a project in the wrong direction.
I think of the risk as **speed blindness**: I get so used to the pace that I stop asking whether the work still serves the goal.

To test the value of pausing, I could keep patch size and delivery pace comparable and alternate reviews with and without a pause to restate the user's goal.
I’d record the time spent and which accepted changes we later removed because nobody needed them.
Task difficulty and familiarity could still affect the comparison.

Writing this book puts my own review capacity to the test.
Agents help me research, draft, restructure, and check individual passages.
I am still responsible for deciding what my students need from the book and whether the chapters fit together.

## One pressure can cross the whole web system

Suppose several teams finish a shift at the same time and everyone records their last updates in the tracker.
Follow the burst of submissions from the screen to the activity feed.

1. The browser must keep the interaction responsive and communicate pending, accepted, or failed state.
2. The HTTP boundary must handle concurrency, timeouts, retries, authentication, and request limits.
3. Application execution may exhaust workers, connections, memory, or dependency quotas.
4. The authoritative store must preserve event and workflow invariants under concurrent writes.
5. Queries and cached activity views must expose an acceptable level of freshness.
6. When the feed shows two completions, operators can compare the displayed IDs with stored events for the transition.
   Does one saved event appear twice, or did the application save two?

If submissions are waiting for an application worker, another server may help.
If every worker is already waiting for the database, another server can add more requests to the same queue.
Trace the wait to the first limit that threatens the goal.
During development, that limit might be the person who reviews patches from several agents.
Giving the agents more tasks can lengthen the wait for review even if each agent finishes on time.

## Separate pressures, responses, and constraints

The earlier taxonomy deliberately names what varies.
Several other concerns shape the response:

- **Architecture** assigns responsibilities, authority, contracts, and allowed dependencies across the system.
- **Infrastructure** supplies execution, storage, networking, deployment, and operational capacity.
- **Product and business priorities** determine which user outcomes matter, which risks are tolerable, and when additional capacity or coordination is worth its cost.
- **Constraints** such as budget, energy use, privacy, regulation, geography, hardware, provider quotas, time, and team expertise narrow the acceptable design space.

These concerns explain why applications facing similar demand may choose different responses.

A **binding limit** is the condition currently preventing the system from maintaining its goal as pressure increases.
It may be a browser's main thread, network bandwidth, CPU, memory, a connection pool, database coordination, an external-service quota, a review queue, or missing expertise.
Increasing capacity somewhere else can add cost and complexity without moving that limit.

## Distinguish scalability from neighboring properties

Several useful properties are easy to conflate with scalability.
The difference lies in the condition being studied.

| Property    | Question                                                                | Example evidence from the event tracker                                       |
| ----------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Performance | How does the system behave under one stated set of conditions?          | Latency and resource use for one activity-view workload                       |
| Scalability | How does maintained behavior change as a named pressure changes?        | Latency, correctness, and resource curves across increasing concurrent writes |
| Elasticity  | Can supplied capacity expand and contract as demand changes over time?  | Provisioning delay, backlog, and cost during and after a traffic burst        |
| Resilience  | Can the system preserve or recover useful service when something fails? | Accepted events and recovery time when storage or a dependency is unavailable |
| Efficiency  | How much resource or coordination produces one useful outcome?          | Compute, transfer, storage, or review time per accepted event or change       |

::caption[Scalability and related system properties answer different questions.]
::label[table:scalability-related-properties]

A system can perform well at its current load but degrade sharply as demand grows.
It can add capacity automatically yet reproduce a correctness error on every instance.
It can survive a dependency failure through expensive overprovisioning.
No single metric establishes all five properties.

## Reason from pressure to evidence

When a run misses the goal, carry the same goal, measurement boundary and constraints into the investigation.
Use this chain to decide what to try next:

`pressure → binding limit → response → trade-off → evidence`

- **Pressure:** name what changes and the plausible range or scenario.
- **Binding limit:** identify what first prevents the maintained goal from holding.
- **Response:** change the application, architecture, infrastructure, workflow, or scope at that limit.
- **[Trade-off](/concepts/#trade-off):** state which cost, latency, complexity, consistency, autonomy, or recovery obligation moved elsewhere.
- **Evidence:** repeat a representative observation that could challenge the claim.

{{ import "site/includes/pressure-evidence-figure.html" }}

For a runtime example, concurrent event submissions may exhaust the database connection pool before CPU becomes scarce.
Admission control or buffering might protect accepted writes, but it can add waiting and require an explicit pending state.
A useful evaluation would inspect success, duplication, [tail latency](/concepts/#latency), queue age, and recovery as the workload changes rather than only count server instances.

For a development example, parallel agent tasks may produce changes faster than people can review them.
A check that races two completions can flag duplicate events while the agent is editing, saving a reviewer from reproducing the race by hand.
The team still has to maintain that check.
Evidence should cover accepted outcomes, review delay, rework, failed integrations, and human intervention rather than generated lines of code.

This chain does not guarantee the correct response.
It makes the hypothesis explicit enough to test and revise.

## Constraints prevent premature scaling

Scalability is not a requirement to prepare every component for unlimited growth.
An implementation that serves its likely demand, preserves its data, and remains understandable to its owners can be more appropriate than a distributed design built for a hypothetical future.
Every additional cache, queue, replica, service, region, contract, and automation layer creates a new operating and change obligation.

Premature scaling begins when a solution is selected before the pressure, goal, or limit is known.
Preparation is still valuable when it preserves a cheap path to learn: keep authority clear, avoid irreversible coupling without a reason, collect a baseline, and identify the signal that would justify the next move.
Use that evidence to decide when the current architecture needs to change.

The time, hardware and expertise available to a team constrain what it can operate.
If a single process and a local database meet the goal, they give you a baseline for judging whether a more complex design earns its cost.

## Connect a pressure to a scalability claim

Choose a pressure and predict which maintained goal it could threaten first.
The following mapping names possible boundaries and signals; it does not rank their importance for your implementation.
Use :ref[table:scalability-pressure-signals] to frame a check that could reject your prediction.

| Pressure                                | Boundary to investigate                 | Possible first signal                                |
| --------------------------------------- | --------------------------------------- | ---------------------------------------------------- |
| Concurrent work-item actions            | Request path and state-and-event commit | Accepted throughput, tail latency and queue depth    |
| Growing event history                   | Feed query, index and retention policy  | Query plan, rows examined and recovery time          |
| More developers or agents               | Ownership, review and integration       | Review delay, conflicting changes and rework         |
| Frequently changing filters or metadata | Contracts, migrations and tests         | Change fan-out, regression rate and migration effort |

::caption[Possible observations for four kinds of scalability pressure.]
::label[table:scalability-pressure-signals]

{{ import "exercise:scalability-contract" }}

:::details[Optional exercise — Two pressures change at once]

Suppose a team promises that the activity feed's p95 will stay below 150 ms.
With four readers and 1,000 stored events, p95 is 80 ms.
With eight readers and 10,000 events, it is 180 ms.
All responses are correct, and the requests and deployment are otherwise the same.
The team wants to cap the history at 1,000 events.
What do the two runs establish, and what do they leave open?

Now suppose eight readers with 1,000 events give a p95 of 105 ms.
Which combination would you run next to find out whether a larger history can miss the goal even with fewer readers?
Explain how your conclusion would change if that run passed or failed.

**Check your reasoning:** Try four readers with 10,000 events.
A miss there shows that eight readers were not necessary for the observed failure.
A pass would leave the combination of eight readers and the larger history as the only miss in these four runs.
Neither outcome identifies the slow operation or establishes where to set a permanent cap.
:::
::label[two-pressures-change-at-once]

## Project artifact

For the first version of the course project’s Work Activity Tracker (implementation A), make two predictions.
What will become difficult first as demand or data grows?
What will become difficult first as more people change the code?
For each, say what you expect to see and what would make you revise it. [Establish brief](/project/establish/#analyze-initial-scalability)

Put both predictions in A’s evidence index, or link to them there.
Your team submits that index with its [Establish evidence](/project/deadlines/#what-goes-in-each-hand-in).

## Summary

A useful scalability claim tells us **whose goal must still hold, what changes and how we’ll check**.
Performance at today’s workload gives us a starting point.
To find out how well the system scales, vary the pressure over a stated range and record what you keep fixed.

The four pressures can grow independently.
An application may cope with more demand and more data while its developers struggle to coordinate more contributors or keep up with changing requirements.

When a goal no longer holds, find out what limits the system before choosing a response.
Repeat the same checks after the change.
Did the change restore the behavior people depend on, and what did it cost?
