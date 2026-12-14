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

## Implementation B — Work Activity Tracker

In the course project, build a second tracker from scratch with one agent using an approved small model.
Compare its behavior and the effort it took to build with your first implementation, A.
Use the [Challenge specification](/project/challenge/) and [shared transfer policy](/project/procedures/#start-each-implementation-fresh).
Rotate the operator, challenger, and validator responsibilities using the [Challenge team guidance](/project/challenge/#team-focus-in-this-phase) to examine assumptions and compare B with A.
Keep the common behavior, pressures, and reporting categories stable while testing a revised architecture hypothesis.
Record what you learned from A's public discussion and distinguish that practice effect from model or workflow differences where the evidence permits.

## Technical debt reduces optionality

[Technical debt](/concepts/#technical-debt) names earlier choices that make later change harder.
A shortcut can be rational while a team is learning or time is limited; the problem begins when its future cost stays invisible, unpriced, or allowed to compound.
A system with high debt may still run, pass tests, and satisfy users today while giving the team fewer safe choices tomorrow.

Architecture makes those commitments visible, friction reveals their daily cost, and production pressure shows which ones restrict recovery or growth.
Challenge therefore treats debt as one supporting lens for comparing the two implementations rather than as a synonym for defects or for every simple design.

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
