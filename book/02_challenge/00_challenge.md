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

That extra sort ties the two releases together: even if the server puts completed work first, an older browser can undo the new order within each page.

To distinguish sorting the visible page from sorting the whole history, start with the only completed task on page two and ask for completed work first.
Predict where it belongs under each rule.
Compare the first page the server sends with what the browser displays.
If the task arrives first but appears farther down the page, inspect the browser’s sort.
If it never arrives on page one, sorting that page alone can’t bring it into view.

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
> A feed can meet its timing goal while wasting resources on every page.
> Suppose one query fetches 20 events and the tracker then sends a separate query for the author of each event.
> For `N` events that’s `N + 1` queries, or 21 for this page.
> If the team fetches the authors together, compare the database work per page and the total work over a day as readership grows.

## Implementation B — Work Activity Tracker

In the [Challenge project](/project/challenge/), build a second tracker from scratch with one agent using an approved small model.
Carry forward [written lessons and specifications](/project/procedures/#start-each-implementation-fresh) from your first build (A).
The project comparison uses your own A and B.

**Optional exploration in Lecture 6 — An unfamiliar design**
After the Establish review closes, you can [benchmark one operation](/project/challenge/#benchmark-an-unfamiliar-implementation) on your frozen A and the frozen A you reviewed.
There’s no hand-in.
Use the same data, workload and time window.
In a separate checkout and agent session, ask the agent to explain a result you observed in the unfamiliar build.
Check its explanation against the code, a log or another run.
What did you learn that you could test in B?

**Compare your own builds**
Repeat your own A baseline and [primary pressure](/project/challenge/#apply-runtime-pressure) on B.
If you varied feed history on A, vary it again here, even if you benchmarked a peer’s summary endpoint.
Have each teammate predict the outcome of a correctness or recovery check before testing the assumption behind it.
You can use your [engineering session](/project/procedures/#shared-engineering-sessions) for this.
When you [compare the two workflows](/project/challenge/#compare-the-two-single-agent-workflows), consider what you already knew on the second attempt.
If a change went faster, how much could you explain by knowing where to look?
