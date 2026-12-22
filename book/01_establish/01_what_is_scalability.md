# What does it mean to scale?

You build a work tracker for ten people.
It holds a few thousand events, and adding a new task state takes an afternoon.
A year later, ten thousand people use it and it holds millions of events.
The activity feed still opens in a fraction of a second.
Adding a task state now takes three weeks.

Has the tracker scaled well?
The answer depends on whether you’re waiting to read the feed or trying to change how the tracker works.
We’ll use the feed and the new task state to make a testable claim about each kind of work.

## Begin with the goal that must continue to hold

You mark a task complete and get an immediate confirmation.
Your teammate opens the feed and waits ten seconds to see what changed.
If the team promises a response within a second, which of you did it have in mind?

The tracker saves the task’s new state and a completion event together.
Timing the confirmation tells you how long you waited to save the change.
Your teammate cares about the time until the event appears on screen.
The tracker could meet the first goal on every attempt and miss the second just as often.

Even if we agree on whose wait to measure, we can still mean different things when we say the tracker “scales”.
Writing about multiprocessor computers, :citet[hill1990scalability] challenged researchers to say precisely what they meant by the term.
Consider two meanings that :citet[bondi2000scalability] distinguishes.
**Load scalability** concerns how well a system performs as traffic increases.
**Structural scalability** concerns how far it can expand in a chosen direction without major changes to its architecture.
A tracker might handle ten times the traffic today, yet need a redesign to accommodate the next customer because it assumes everyone belongs to one workspace.

Which kind of growth matters to the people using the tracker?
For the next customer, support for a second workspace might matter more than the ability to handle extra traffic.
:citet[duboc2009scalability] relates what can vary in a system’s environment or design to the qualities people care about.

In this book, **[scalability](/concepts/#scalability)** means a system’s ability to keep meeting a stated goal as a particular [pressure](/concepts/#pressure) grows or changes.
We’ll apply that definition both to the running application and to the way people develop it.
In each case, we need to say how far the pressure changes and what resources we can use.

## Scaling the application

The activity feed shows the 20 most recent events in your workspace, newest first.
Four people open it at the start of the day.
What would you expect to happen if eight opened it together?
What if the same four came back after another year of activity?

### Demand changes the distribution of web behavior

Take the same eight readers.
Spread their visits over an hour and the server may finish each request before the next arrives.
Have them all follow a meeting link at nine and some may have to wait for a database connection.
An automated client that refreshes the feed every second changes the pattern again.
Counting users alone tells us little about **demand**.

Follow one reader through the rush.
The browser sends an HTTP request, the application checks workspace access, the database finds the events and the browser draws the list.

A fast response can show yesterday’s news.
If the feed reads a separate copy of recent activity, that copy can fall behind as people complete tasks.
To investigate your teammate’s ten-second wait, first check whether the response already contained the completion.
If it did, you have a reason to look at the browser.
If it didn’t, check when the event became available to the feed.

An average can hide the experience of the few readers who wait longest.
Suppose the page needs results from several services before it can display anything.
Any one slow reply can delay the whole page.
At large scale, occasional delays in individual components can come to dominate the experience of a service :cite[dean2013tail].
How often do readers wait a full second even when the average stays well below it?

### Data changes paths as well as volume

Keep the four readers and grow the history from 1,000 to 10,000 events.
The screen still shows 20.
How many events does the tracker have to examine to find them?

One implementation sends the entire history to the browser, which sorts it and keeps the first 20.
Another asks the database for 20 events and sends only those.
Both screens can look identical.
You can tell the implementations apart by inspecting the response, but a small response leaves a question open.
Did the database read 20 entries in order or sort thousands of rows to find them?
Its query plan can help you find out.

How the tracker’s **data** is distributed across workspaces also affects how many events a query might have to examine.
Ten thousand events spread evenly over a hundred workspaces give each workspace a hundred events.
Put almost all of them in one workspace and its readers may face a very different wait.

### What do more servers buy us?

So far we’ve kept the computers fixed.
Now suppose we can rent more identical application servers while sharing the same database.
Define **capacity** as the highest sustained request rate at which the feed meets our timing and correctness goals.
Keep the mix of requests and the history fixed, and spread the requests evenly across the servers.
In :ref[table:feed-capacity], compare the extra requests per second with the number of servers added at each doubling.

| Application servers | Capacity (requests per second) | Capacity per server |
| ------------------- | ------------------------------ | ------------------- |
| 1                   | 1,000                          | 1,000               |
| 2                   | 1,800                          | 900                 |
| 4                   | 2,800                          | 700                 |
| 8                   | 3,200                          | 400                 |

::caption[Illustrative feed capacity with one shared database. Each server costs the same per hour.]
::label[table:feed-capacity]

Going from four to eight servers doubles the application server bill and buys another 400 requests per second.
If we need 3,000 next week, those servers might be worth renting.
If we need 5,000, none of these configurations has demonstrated it can do the job.

The second server adds 800 requests per second.
The last four add only 100 each on average.
Why does each additional server buy us less?

All eight servers depend on one database.
As traffic rises, requests might spend more time waiting for the database to run their queries.
They might also queue on a shared network link carrying the responses.
What would you measure to tell where the requests spend the extra time?

## Scaling development

Your team asks for a way to mark a task `blocked` while it waits for someone else.
Should that task count as active in the weekly report?
Can someone finish it while it’s blocked?
What will a colleague see in the activity feed?

### Contributors increase coordination pressure

Suppose the team agrees that a blocked task must return to active before anyone can finish it.
One developer changes the interface, another changes the service and a third updates the report.
The interface hides the Finish button, but an older client can still send the request.
Who checks that the service refuses it and that no completion appears in the feed?

Three finished patches can still leave the team a long way from releasing `blocked`.
Someone has to check that the patches work together and resolve any disagreements about the rule.
In a study of distributed software development by human teams, :citet[herbsleb2003speed] found that work spanning sites tended to involve more people and that the number involved was strongly associated with time to completion.

Even if three agents produce the patches in parallel, someone still has to review how they fit together.
To review the interface, you have to remember what the service allows, what the older client can send and what the report counts.
Keeping those decisions in mind while switching between patches adds to the reviewer’s **cognitive load**.
We can investigate that human limit without assuming that agents experience the same strain.
For example, ask a reviewer to trace a forbidden transition across the patches.
Where do they have to stop and reconstruct a decision someone else made?

Here’s a prediction we could check:

> With one reviewer, moving from one contributor to three working in parallel will make comparable state changes wait longer for review.
> We expect the team to keep releasing each change within two working days of starting it, with every forbidden transition still rejected.

For each change, record when work starts, when it’s ready for review, when review begins and when it ships.
Try the forbidden transition through the older client and inspect the history.

If the changes miss the deadline but review starts promptly, look at the time spent resolving disagreements or reworking code.
A harder set of changes could also explain a longer wait.
One walkthrough can expose a missed rule; it takes observations across comparable changes to support a claim about typical delivery time.

### Field note — When agent speed made me the bottleneck

Before AI-assisted development, I thought about scalability mainly through the conventional pressures of demand and data.
Working with agents shifted my attention toward contributors and change.

Agents can implement changes far faster than I can.
That gives me room to explore more alternatives.
When I’m designing a user interface, I often generate several variants.
Seeing them side by side helps me decide which ideas are worth pursuing.

How much I let them change at once depends on the project.
If I’m building something for myself, I don’t mind if a few things break along the way.
When more is at stake, a large change can slow me down simply because there’s so much for me to review.
That’s when I try to keep the scope of each change small.

Small changes add up, though.
At one point I realized this book had grown too big.
Agents had helped me research, draft and revise individual passages.
I had to step back and cut the scope of the book.
A passage can explain an idea well and still leave me wondering: do my students need to learn this here?

I think of this as **speed blindness**.
I get so used to the pace of the work that I stop asking whether it still serves the goal.

When I’m tired, I’m more willing to accept what I’d call slop: work I’d send back for another pass if I were fresh.
If I lower my standards, I can get through more pages in an hour.
That makes it easy to overestimate how much I can review.

For me, one of the hardest parts of writing with agents is curating the book.
Even on a good day, when I can spot a weak explanation, I still have to decide which good ones to leave out.

### Change makes old commitments visible

Suppose one developer can add the `blocked` state to the tracker in an afternoon.
What would it take to release that change safely?
The mobile client, the weekly report and a customer’s export script all assume that every task is in one of the original three states.
Getting the customer to update the script might take weeks.

Which decisions about task states do clients need to make for themselves?
One way to limit the reach of a change is to put a decision likely to change behind a module interface :cite[parnas1972criteria].
For example, the service can tell the mobile client which actions are available for a task and enforce the same rule when an action arrives.
The client can then offer those actions without reconstructing the transition rules.

The export script still has to handle an unfamiliar state, and the report still needs a decision about what counts as active.
Which parts of the next change could the team now make independently?

## Four pressures on a web application

::label[four-pressures-organize-the-course]

The two examples give us four ways into a scalability question.
These are the book’s working categories.
Each pressure in :ref[table:web-scalability-pressures] suggests a different comparison we can make on the same small application.

| Pressure     | What could we vary?                          | What would we check?                                  |
| ------------ | -------------------------------------------- | ----------------------------------------------------- |
| Demand       | Staggered visits or a burst of readers       | Waiting time and correct responses during the burst   |
| Data         | History size or distribution by workspace    | Rows examined and bytes sent for the same 20 events   |
| Contributors | One contributor or three working in parallel | Review delay and time to release a correct change     |
| Change       | One supported client version or several      | Which clients can still read and act on a task safely |

::caption[Four pressures and possible observations for the tracker.]
::label[table:web-scalability-pressures]

The categories overlap.
Suppose the team speeds up reads by storing a separate list of recent events for each workspace.
Now the developer adding `blocked` has to make sure that list includes the new event.
If an old copy omits it, the team may have to rebuild the list from history.
The more history it keeps, the longer that repair could take.
The decision that saved a reader time has changed the work of the next release.

## What limits scalability?

Suppose two people try to finish the same active task at once.
One should see confirmation and the other should learn that the task is already finished.
The history should contain exactly one completion.
Adding a server might shorten the wait for a response.
It could also let two requests check the old state before either saves a change.
What protects the rule when the requests reach different servers?

The simultaneous requests are the **pressure**.
Adding servers is a possible **response**.
The budget and the requirement to keep using the existing database are **constraints**.

A **binding limit** is what actually prevents us from meeting the goal under those conditions.
If the database already spends most of its time making competing writes wait for one another, extra application servers may just send more work into that queue.

### Distinguish scalability from neighboring properties

In cloud computing, :citet[herbst2013elasticity] use scalability in the narrower sense of sustaining more work by adding hardware.
They distinguish this from **elasticity**, how closely automatic provisioning and removal of resources track demand over time.
We can see the difference during the morning rush.
Eight servers might handle the peak easily once they’re running.
If the system starts them automatically as the rush begins and startup takes ten minutes, the extra capacity arrives too late for a five-minute rush.
Testing eight servers that are already running would miss that delay.

Suppose you know only how long one reader waited this morning.
Choose a question in :ref[table:scalability-related-properties] and identify the additional observation you’d need to answer it.

| Property    | Question for the tracker                                                |
| ----------- | ----------------------------------------------------------------------- |
| Performance | How long do four readers wait for the feed today?                       |
| Scalability | As we increase the number of readers, when do we miss the goal?         |
| Elasticity  | How closely does available capacity follow the rise and fall in visits? |
| Resilience  | If a server fails, can readers continue or recover their work?          |
| Efficiency  | How much server time or network traffic does one correct read take?     |

::caption[Five questions we can ask about the same morning rush.]
::label[table:scalability-related-properties]

For elasticity, compare the incoming request rate with the capacity ready to serve those requests, both in requests per second.
If capacity arrives late, check when the system requested more servers and when they began taking traffic.
That separates a late decision from a slow startup.

## Reason from pressure to evidence

Suppose the feed slows down just as the team starts keeping a longer history.
Someone proposes deleting everything older than the most recent 1,000 events.
What would you want to know before agreeing?

### Two pressures change at once

For this example, the team wants 95% of requests to finish in **less than 150 milliseconds**.
Sort the times from shortest to longest.
For 100 requests, the 95th time is the **95th percentile**, or **p95**.
It gives us a way to talk about the slower end of the distribution, the [latency tail](/concepts/#latency).

In both illustrative runs, the request type and deployment stay the same and all responses are correct and complete.

- Four readers, 1,000 events: p95 is **80 ms**.
- Eight readers, 10,000 events: p95 is **180 ms**.

The second run misses the goal.
Can we blame the extra history?
Before reading on, choose a third run that would help you decide.

Suppose eight readers with 1,000 events give **105 ms**.
At eight readers the larger history made a difference in these runs.
We still don’t know whether the longer history would miss the goal with only four readers.
That’s the missing comparison.

Try four readers with 10,000 events.
If they miss the goal, eight readers weren’t necessary for a miss.
If they pass, the combination of eight readers and the larger history is the only miss among the four runs.
Either way, we still need to locate the slow operation, check whether the result repeats and find out what users would lose if we deleted their history.

### Worked claim — A growing activity feed

Let’s turn the comparison with four readers into a test someone else can repeat.
For this example on your own machine, we’ll use a new target of **200 ms**.
The course project has its own workload.
To repeat the test, another team needs to know how to send requests, when to stop and how to count failures.

> With one application process and one database on the same machine, increase retained history from 1,000 to 10,000 events.
> At each size, four clients repeatedly request the latest 20 events for five minutes, each waiting for its previous response before requesting again.
> Stop sending at five minutes.
> Allow each request one second from dispatch to finish.
> Any failure or unfinished request at its deadline fails the run.
> Check every response for the expected events and order.
> At least 95% of all requests must also pass validation within 200 ms.

The clock starts at dispatch and stops when the client has checked the response.
That leaves out rendering and the wait for a live update.
What would you change to measure your teammate’s original ten-second wait?

Seed each history with known events so you can work out the expected answer independently of the feed query.
Suppose Friday’s last event records a completed task and 20 newer events all record tasks starting.
Friday’s completion is in position 21.
If the first page includes it at the expense of a newer event, even a response in 10 ms fails the check.
The [Benchmarking chapter](/chapters/benchmarking/#which-requests-counted) returns to the question of which requests count when some never finish.

### Test a suspected limit

Use the following chain to keep track of an investigation:

`pressure → binding limit → response → trade-off → evidence`

You can start with evidence anywhere along it.
As you follow the chain, look for a result that would make you reconsider the proposed limit.

{{ import "site/includes/pressure-evidence-figure.html" }}

For the feed, suppose the database sorts the entire workspace history on each read.
Try an index that lets it find the newest entries in order.
Check the query plan and repeat the same runs.
If the database now examines only 20 rows but readers wait just as long, where else does the request spend its time?
The [trade-off](/concepts/#trade-off) already matters: every new event has to update the index.

For the team, suppose reviewers spend much of each review checking forbidden transitions by hand.
Automate the attempt to finish a blocked task through an older client.
Do comparable changes now reach release sooner with the same protection?
If review takes minutes but a patch waits two days for a reviewer to become available, the team has learned something useful about where to try next.

Pick a row from :ref[table:web-scalability-pressures].
Name an observation that would make you abandon your first explanation.
::label[connect-a-pressure-to-a-scalability-claim]

{{ import "exercise:scalability-contract" }}

## When is scaling worth it?

Suppose the feed meets its goal at every history size the team expects this year.
The projected cost of keeping the history fits the budget.
You could keep the current design and record when to reconsider it.
For example, repeat the check when the largest workspace reaches 10,000 events or when customers start importing old records.
An import might take you past a year’s expected growth in a morning.

> **Sustainability angle**
>
> Moving the sort into the browser might make the server look more efficient.
> Count the bytes transferred and the work each reader’s device repeats.
> How much work would you save across a hundred visits if the server sent only the 20 events each reader needed?

### Check a decision's reversibility

Some choices need attention before they become expensive to undo.
Imagine the first task marked `blocked` has just been saved.
The team discovers a bug and restores the previous release.
Can that release read the task?

:citet[pokkunuri2019rollback] describes a deployment practice at Amazon: teach readers to understand a new representation before writers start producing it.
For the tracker, first deploy a version that can safely read blocked tasks while the action to block one remains disabled.
Check the report and the export script against a sample blocked task.
Only enable writes once the readers you depend on can cope.
If you later disable the action, the tasks already marked `blocked` still need a reader that understands them.

That extra release takes time.
Compare it with the cost of finding and repairing every incompatible record during an incident.
The same team might reasonably postpone a faster feed and invest in compatibility today.

### Field note — What I keep from a prototype

When I solve a recurring problem in one project, I like to carry the solution into the next.
I’ve moved many of my technical decisions into [Vibe Template](https://github.com/bebraw/vibe-template).
I use Cloudflare because it has the features I need and more than enough capacity for my purposes.
That leaves me free to concentrate on the parts of the application people see and use.

From a prototype, what I most want to keep is a clear idea of what worked and what didn’t.
Ideally, I can turn what I’ve learned into a specification.
An agent can help me rebuild an interface from what it sees on screen or by inspecting the source.
If I want to carry forward the reasons I discarded the other variants, I need to record those too.

Two questions help me decide what to keep.
Suppose I’m comparing ways to show blocked tasks.
For **validation**, I might ask someone to use each version to find the tasks that need their help.
For **verification**, I might check that each version shows every blocked task in a known workspace exactly once.
All the variants could pass that check while leaving people unsure which tasks need their attention.

For a prototype, learning that distinction might be enough to decide what to try next.
Before putting the tracker into production, I’d also want to know what happens when two people change a task at once or when the service restarts halfway through a change.

## Project artifact

In the [course project](/project/), you’ll build the same Work Activity Tracker three times from scratch.
You’ll work with one coding agent using a large model (A), one using a smaller model (B) and a group of cooperating agents (C).
As you move from one implementation to the next, ask what you’ve learned about the behavior worth keeping and which technical decisions you’d like to reconsider.

For implementation A, make two predictions:

1. **Demand or data.** What will become difficult first under a workload change you can repeat in B and C?
2. **Contributors or change.** Where might a teammate need help to make a change safely?
   Walk through the change or use a peer review to check your prediction.

Use the [pressure questions](/project/procedures/#explain-your-pressure-test) to guide your predictions.
State the goal, what changes and what stays fixed.
Name the suspected limit, its first signal, a possible response and its cost.
Show the evidence you have, label projections and say what would make you revise your prediction.
The `blocked` state is an example for discussion.
You can use the existing transitions in your tracker.

Put both predictions in A’s evidence index, or link to them there.
See the [Establish brief](/project/establish/#analyze-initial-scalability) and [hand-in instructions](/project/deadlines/#what-goes-in-each-hand-in).

## Summary

To judge whether a system scales, name the goal it must keep meeting, the pressure you expect to grow and the resources available.
State the range you’ve tested and what would count as failure anywhere in that range.

Demand and data give us ways to investigate the running application.
Contributors and change give us ways to investigate development.
A fast activity feed tells us little about why adding a task state took three weeks.
Trace the work through implementation, review and adoption to find out where that time went.

The [next chapter](/chapters/scalable-development/) asks how to check work when an agent can produce changes faster than you can review them.
[Benchmarking](/chapters/benchmarking/) takes up the corresponding problem for the application: how do you know your measurement tests what you promised?

## References

::bibliography[]
