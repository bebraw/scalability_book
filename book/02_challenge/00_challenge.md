# Challenge — Expose architectural assumptions

Your team changes the activity feed to show completed work first.
The database query returns the right entries, but some readers still see the old order.
Where would you look before changing the query again?

## From hidden assumptions to comparable evidence

1. [Where should work happen and state live?](/chapters/architecture/) Follow a request from the browser to the database.
   Which cache could answer it before it reaches the new query?
2. [Why are simple changes sometimes so hard?](/chapters/friction/) Trace a small change through the code, tests and deployment.
   Where could the old rule survive a release?
3. [What breaks in production?](/chapters/reality/) Suppose a reader marks an item complete and the reply never arrives.
   How would you distinguish a lost update from a stale view?

## Technical debt reduces optionality

[Technical debt](/concepts/#technical-debt) names earlier choices that make later change harder.
Suppose the first version of the feed let readers sort a short list in the browser.
When the server began returning one page at a time, it took over sorting the full history.
The browser still sorts each page by the old rule.

That extra sort now ties the two releases together.
Whenever the server changes the order, the team has to update the browser code too, or an older client can undo the new sort.
If you removed the browser sort, which views would you check before releasing the change?

### Field note — Codify the development system

Earlier in my agentic-development work, agents produced changes faster than I could evaluate them.
I have since codified recurring lessons in [Vibe Template](https://github.com/bebraw/vibe-template): initialization, architecture rules, specifications, [decision records](/concepts/#decision-log), instructions, and layered validation.

In [Kirjolab](/case-studies/kirjolab/), editor actions became hard to trace through one coordinator even while browser tests passed.
I added cognitive-complexity analysis to the template.
Run it while the agent is editing and you can question a new tangle of branches before the next feature depends on it.

Which mistake have you had to correct more than once in your tracker?
Turn what you learned into guidance a teammate can review or a check they can run.
Revisit it as the project, the models and your judgment change.

> **Sustainability angle**
>
> Inefficient design can become sustainability debt.
> Unbounded logs, poor retention policies, N+1 queries, heavy dependencies, and wasteful background jobs may not break the system immediately, but they compound infrastructure cost and resource use over time.

## Implementation B — Work Activity Tracker

In the [Challenge project](/project/challenge/), build a second tracker from scratch with one agent using an approved small model.
Carry forward [written lessons and specifications](/project/procedures/#start-each-implementation-fresh) from your first build (A).
Your project compares your own A and B.
You can also explore another team’s design in class.

**Explore in Lecture 6: what can you learn from an unfamiliar design?**
After the Establish review closes, you can [benchmark one operation](/project/challenge/#benchmark-an-unfamiliar-implementation) on your frozen A and the frozen A you reviewed.
This optional exercise has no hand-in.
Use the same data, workload and time window.
In a separate checkout and agent session, ask the agent to explain a result you observed in the unfamiliar build.
Check its explanation against the code, a log or another run.
What did you learn that you could test in B?

**Your A and your B: what changed the second time?**
Repeat your own A baseline and [primary pressure](/project/challenge/#apply-runtime-pressure) on B.
If you varied feed history on A, vary it again here, even if you benchmarked a peer’s summary endpoint.
Have each teammate predict the outcome of a correctness or recovery check before testing the assumption behind it.
You can use your [engineering session](/project/procedures/#shared-engineering-sessions) for this.
When you [compare the two workflows](/project/challenge/#compare-the-two-single-agent-workflows), consider what you already knew on the second attempt.
If a change went faster, how much could you explain by knowing where to look?
