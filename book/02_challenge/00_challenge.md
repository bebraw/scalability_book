# Challenge — Expose architectural assumptions

Your team changes the activity feed to show completed work first.
The database query returns the right entries, but some readers still see the old order.
Where would you look before changing the query again?

## From hidden assumptions to comparable evidence

1. [How does web architecture shape scalability?](/chapters/architecture/) Follow a request from the browser to the database.
   Which cache could answer it before it reaches the new query?
2. [How does development friction limit web projects?](/chapters/friction/) Trace a small change through the code, tests and deployment.
   Where could the old rule survive a release?
3. [Which web application assumptions fail under pressure?](/chapters/reality/) Suppose a reader marks an item complete and the reply never arrives.
   How would you distinguish a lost update from a stale view?

## Technical debt reduces optionality

[Technical debt](/concepts/#technical-debt) names earlier choices that make later change harder.
Suppose the first version of the feed let readers sort a short list in the browser.
When the server began returning one page at a time, it took over sorting the full history.
The browser still sorts each page by the old rule.

Sorting in the browser made sense when it had the whole list.
Now every change to the ordering rule means finding and updating two copies of it.
If you removed the browser sort, which views would you check before releasing the change?

### Field note — Codify the development system

Earlier in my agentic-development work, agents produced changes faster than I could evaluate them.
I have since codified recurring lessons in [Vibe Template](https://github.com/bebraw/vibe-template): initialization, architecture rules, specifications, [decision records](/concepts/#decision-log), instructions, and layered validation.
The [Kirjolab experience](/case-studies/kirjolab/) added earlier structural feedback when functional progress began hiding architectural confusion.

Build your own equivalent by turning repeated mistakes and useful practices into reviewable guidance and commands.
Revise those controls as the projects, models, and your judgment change.

> **Sustainability angle**
>
> Inefficient design can become sustainability debt.
> Unbounded logs, poor retention policies, N+1 queries, heavy dependencies, and wasteful background jobs may not break the system immediately, but they compound infrastructure cost and resource use over time.

## Implementation B — Work Activity Tracker

In the [Challenge project](/project/challenge/), build a second tracker from scratch with one agent using an approved small model.
Carry forward [written lessons and specifications](/project/procedures/#start-each-implementation-fresh) from your first build (A).
The two comparisons in this phase answer different questions.

**Your A and another team’s A: what can you learn from an unfamiliar design?**
After the Establish audit closes, [benchmark one operation](/project/challenge/#benchmark-an-unfamiliar-implementation) on your frozen A and the frozen A you audited.
Use the same data, workload and time window.
In a separate checkout and agent session, ask the agent to explain a result you observed in the unfamiliar build.
Check its explanation against the code, a log or another run.
What did you learn that you could test in B?

**Your A and your B: what changed the second time?**
Repeat the baseline and [apply the same pressure](/project/challenge/#apply-runtime-pressure) to see whether B behaves as you predicted.
In your [engineering session](/project/challenge/#team-focus-in-this-phase), have each teammate predict the outcome of a correctness or recovery check before testing the assumption behind it.
When you [compare the two workflows](/project/challenge/#compare-the-two-single-agent-workflows), consider what you already knew on the second attempt.
If a change went faster, how much could you explain by knowing where to look?
