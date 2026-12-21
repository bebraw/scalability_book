# What would you build differently next time?

It's Monday morning again.
You open the [activity feed](/parts/establish/) to see what changed since Friday.
It appears almost instantly, but a task you finished on Friday is missing.
At the start of the book, where would you have looked first?
Where would you look now?

## One system, three connected loops

The missing task gives us a way to revisit what [scalability](/concepts/#scalability) means.
As the history grows, the feed still has to answer the reader's question.
As the rules change, the team still has to understand the answer well enough to tell when it's wrong.

{{ import "site/includes/three-connected-loops-figure.html" }}

### The application loop: respond to pressure

In [Chapter 1](/chapters/what-is-scalability/#worked-claim-a-growing-activity-feed), we asked whether the feed could still return the right 20 events on time when the history grew from 1,000 to 10,000 events.
The word _right_ did a lot of work.
If 20 other events happened after you finished the task, a perfectly accurate page of recent activity could leave it out.
“What changed since Friday?” and “What happened most recently?” were different questions all along.

[Benchmarking](/chapters/benchmarking/) gave us another reason to look twice at a fast response.
A dashboard improved when the slowest requests timed out and disappeared from the calculation.
In both cases, the first clue was what the result left out.

### The development loop: preserve the ability to change

Suppose the team asks for completed work first.
Should Friday's completion now appear at the top, or should the application reorder only the 20 events already on the page?
Suppose the entire history is one completion followed by twenty starts.
Prioritizing completions across the history puts Friday first and the newest start second. [Filtering for completions only](/chapters/benchmarking/) leaves no second row.

The [architecture](/chapters/architecture/) determines where that decision takes effect.
A query can return the new order while a cache still serves the old one.
The [friction](/chapters/friction/) becomes apparent when the next developer tries to reproduce what the reader saw.
A small example the team can run again saves someone from having to rediscover the distinction.

### The agentic loop: turn execution into accepted change

An [agent](/chapters/scalable-development/) could implement any of these rules and write passing tests for it.
Giving a second agent the same ambiguous instruction might buy us two implementations and leave us with the original question.

Once the team agrees on the expected events, a [second agent](/chapters/agent-fleets/) can check what a reader sees with the old page still in the cache.
The useful contribution might be a single failing check.
We can see its value in the mistake it caught and the work it took to correct it.

## How the loops affect one another

The [failure and recovery chapter](/chapters/reality/) showed why a successful request can leave work unfinished.
Consider a tracker that commits the item and its activity event together, then puts the summary update on a [queue](/concepts/#queue).
The person who made the change could get confirmation sooner while a teammate waited longer to see the count change.
One might say the application got faster, the other that it got slower.
Both could be right.

What if the server stopped after committing the event but before putting the update on the queue?
The event would survive, but the worker could have nothing to process.
A mismatch tells us the summary is behind.
Trace the event ID through the enqueue record, pending jobs and worker checkpoint.
Is the job still waiting, or did the commit leave no job and no process to recreate it?

The queue also gave the team a worker to maintain.
Someone had to decide what a retry could safely repeat, how to spot a growing backlog, and when to call the system recovered.
Those decisions became part of the instructions and checks needed to delegate the next change.
This is how a choice about a reader's wait becomes a question about a team's capacity to review and operate its software.

The same shift matters for sustainability.
A short request can leave a worker recomputing a count after every event, even when nobody opens the summary.
Count work per up-to-date summary actually viewed.
With no views, report the worker cost and zero views separately; there’s no per-view ratio.

## Turn comparison into a decision

In the [course project](/chapters/introduction/#one-application-three-development-systems), teams build the same application three times from scratch.
They work first with one agent using a large model, then with one using a smaller model, and finally with a fleet of agents.
The code starts fresh each time, but the people don’t.

Think of a change you’ve had to make twice.
What did you know to check the second time?
Once you’ve seen a completion disappear from a feed, you might think to put one just outside the first page before an agent writes a line of code.
That makes it hard to credit a faster change to the model, the fleet, or the architecture alone.

If the ordering rules changed every month and the query alone still served readers on time, I’d keep the simpler design.
There would be one fewer place for an old rule to survive.

What if traffic doubled instead?
I’d try the same mix of reads and writes at twice the rate before adding a cache.
Recall the [two requests that each took 400 ms](/chapters/scaling/#where-did-the-feed-request-spend-its-400-ms).
One spent most of that time running the query, the other waiting for a database connection.
If the same expensive query kept running for many readers, I’d try reusing its result.
If requests held connections while waiting for another service, I’d first ask whether they could release those connections sooner.

The same caution applies to choosing how to work.
Suppose the team chose to put completions first across the entire history and fill the remaining slots with starts.
In the third build the second agent found twenty starts and no Friday completion.
That’s an **observation** we could check against the review record.
Crediting the fleet for making the mistake easier to find is an **inference**.
Keeping an independent reviewer for the next change is a **proposal**.
I can act on that proposal and still be curious about what a single agent with the same example would have caught.

{{ import "exercise:judgment-evidence" }}

### Course reference — The evidence matrix

::label[build-the-evidence-matrix]

The [Compare brief](/project/compare/#final-comparison) uses the matrix in :ref[table:final-evidence-matrix] to bring together the team's existing evidence.
Each row can link to the relevant records for the large-model agent (A), the small-model agent (B) and the fleet (C), with `not measured` where evidence is missing.
Use those records to show the trade-offs of your preferred design in the matrix.
For example, one illustrative row could read: **Feed p95, 10,000 events, four readers** — A: 180 ms; B: `not measured`; C: 120 ms with a stale first page. **Proposal:** try C’s index on A without the cache and repeat the freshness check.

| Evidence dimension             | What the three builds can tell us                                             |
| ------------------------------ | ----------------------------------------------------------------------------- |
| Accepted browser behavior      | Which differences could a reader see?                                         |
| Architecture and contracts     | Which responsibilities could change independently?                            |
| Pressure and saturation        | What limited each build under the shared pressure?                            |
| Measurement and recovery       | How could we tell when the application had recovered?                         |
| Development friction           | Where did the next change take the most effort?                               |
| Human–agent workflow           | Which handoffs, checks and corrections helped the team accept the work?       |
| Resource use and externalities | What did a useful result cost in computation, storage, traffic and attention? |

::caption[Evidence matrix for comparing the three implementations.]
::label[table:final-evidence-matrix]

In your decision, name the alternative you rejected and explain which constraint tipped the balance.
Who would operate the system and correct a mistake?
What observation would make you reconsider?

### Field note — How much exploration could I delegate?

What surprised me most while writing this book was how much of the exploration I could leave to a coding agent.
Every so often, though, I still had to suggest where to look next.

I find myself using what I know about scalability differently.
Rather than working through every possibility myself, I can use that knowledge to recognize promising directions, question assumptions and notice what an agent has overlooked.

I still need to understand the terms and concepts well enough to spot when we’re pursuing the wrong question.
That’s the part I’m not ready to delegate yet.

## Learning where to look

As in art, part of the skill is knowing where to look.
Writing this book often brought me to the edge of my own understanding.
I would think I understood how a system worked until I tried to explain what someone using it would see when something went wrong.
Take Friday’s completion.
Describing the first row makes a filter and a change of order sound identical.
Asking what the reader sees in the second row changes the explanation.

We began with two questions about scale.
Can an application keep serving people well as demand grows?
Can the people responsible for it still understand and change it as it grows more complex?
Over the course of the book, we have seen how closely the answers depend on each other.
A design that handles more traffic today can make tomorrow's change harder.
An agent that helps us make that change in an afternoon can leave us with code we will need to understand for years.

The tools we use will change, and so will our ideas about what is worth building.
What I hope stays with you is the habit of looking beyond the first sign of success to see who benefited, where the work went, and what it will take to change course.
