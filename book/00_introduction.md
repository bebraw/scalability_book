# Elements of Scalable Web Development

_Architecture, measurement, scaling pressure, and agentic workflows_

We often take [scalability](/concepts/#scalability) for granted when we use web applications.
When a service works well, we rarely stop to wonder how many other people are using it at the same time or what it takes to serve them all.

A fast fiber connection at home can hide how much data a page downloads.
Try opening the same page on a train where the connection comes and goes.
You may find yourself waiting for a long time just to read a few lines of text.
How much of that data did you need?
And how much does it cost the service to send it a million times?

There’s another side to scalability that we seldom see as users.
As an application grows, how easy is it for the people developing it to understand and change it?
In the past few years, we’ve begun to delegate more programming tasks to [coding agents](/concepts/#agent).
Even when that lets us build an application faster, we still have to understand what we’ve built well enough to maintain it.

In this book you’ll explore both sides of scalable web development.
You’ll work with coding agents, measure how applications behave as demand grows and compare what it takes to change them.
Practices for working with agents are still taking shape.
By the end, I hope you’ll have formed your own ideas about what it takes to keep a web application running and evolving over the years.

## Why this book now

If I had written this book a few years ago, I would have focused on web technologies.
Coding agents changed that.
An agent can implement a feature, leaving the developer to decide what it should do, where it belongs, and whether the result is fit to maintain.
An agent can also be a user of that feature, reaching it through a browser, an API, or a tool.

Suppose it’s Monday morning and you open your team’s activity feed to see what changed since Friday.
To keep the feed fast as the history grows, a developer has cached the latest 20 entries.
Now the team wants to see completed tasks above newly started ones within those same 20 entries.
Your coding agent changes the query, but your browser test still finds a start above a completion.
Is the query wrong, or are you seeing a cached copy?

You decide whether to give the agent the failing page and cache logs for another attempt or pause for a person's decision.
The same questions recur when several agents work on a change that someone must review and accept.

> **Sustainability angle**
>
> Serving a quick, accurate feed takes computation, storage, and network traffic.
> As demand grows, how much of each does it take to serve one useful result?

While developing this book, I built projects whose complexity would previously have kept me from attempting them.
With [Slideotter](/case-studies/slideotter/), I could generate and export slide decks before I knew which authoring workflow was worth pursuing.
In [Kirjolab](/case-studies/kirjolab/), tests could tell me whether the editor worked.
They gave me less help deciding where the next change belonged.
With [Thesis Journey Tracker](/case-studies/thesis-journey-tracker/), I kept the scope small enough to put a tool to work in my own thesis supervision.

I wrote the chapters so you can consult them independently.
If you’re wondering why the feed still shows the old order, start with [where the application keeps copies of the data](/chapters/architecture/).
If you’re wondering how to tell whether the cache was worth adding, start with [benchmarking](/chapters/benchmarking/).

Terminology around coding agents and harnesses is still developing.
The [concept reference](/concepts/) gives working definitions and sources.
Its “Usage in this book” notes explain where a term has a particular meaning in the course.

## How this book was made

Writing this book and building its interactive demonstrations gave me a chance to try the human–agent workflow it describes.
I worked with GPT-5.5 and GPT-5.6 early on and used GPT-6.3 Astra extensively during revision.

What I had to watch most closely was the spine of the book.
I like to decide how the argument unfolds and how one passage leads into the next.
An agent’s suggestion could read well on its own and still interrupt that flow.

### Field note — Letting readers try the argument

Working with agents made me more ambitious about how to present the material and how to teach it.
Take the question of what happens when you add more workers.
I could have drawn a curve showing where throughput starts to fall.
In the [contention curve lab](/appendices/scalability-models/#contention-curve-lab), you can change the assumptions yourself and see whether the curve still turns down.
Even the wording of the exercise matters. “Find the peak” assumes you can see one.
What should you report if throughput is still rising at the last worker count you can try?

## How the argument develops

### [Establish — Build and measure a baseline](/parts/establish/)

1. [What does it mean to scale?](/chapters/what-is-scalability/) Specify how quickly a growing feed must return the right entries and what evidence would convince you that it does.
2. [Where do coding agents help?](/chapters/scalable-development/) Follow an agent's change from the first instructions through review and correction.
3. [What can a benchmark tell you?](/chapters/benchmarking/) See how a load generator can hide the slowdown you set out to measure, and how counting completed tasks can mislead you about a development workflow.

### [Challenge — Expose architectural assumptions](/parts/challenge/)

4. [Where should work happen and state live?](/chapters/architecture/) Trace a request from the browser to the service that decides which data is current.
5. [Why are simple changes sometimes so hard?](/chapters/friction/) Follow one optional category field from a browser form through storage, filtering, and deployment.
6. [What breaks in production?](/chapters/reality/) Work through a lost response.
   The user may be about to retry a write that already succeeded.

### [Compare — Evaluate workflows and scaling responses](/parts/compare/)

7. [When are multiple agents better than one?](/chapters/agent-fleets/) Split a feature among agents and check that their changes work together.
8. [Which bottleneck should you tackle first?](/chapters/scaling/) Find the first limit under load, try one response, and measure the cost it introduces.
9. [What would you build differently next time?](/chapters/recap/) Compare three ways to build the same application and decide which design and workflow you would use next.
   Identify the result that would make you reconsider.

The main chapters provide the shortest path through the argument.
Let your current task or question guide deeper exploration through the [concept graph](/concepts/) and [curated starting points](/explore/).
Each starting point has a URL you can give directly to your agent, with a scenario to investigate one question at a time; you can also work through it yourself.
The [appendices](/parts/appendices/) preserve deeper evaluation methods, implementation details, security controls, and formal models for readers who need them.

## One application, three development systems

In the [course project](/project/introduction/) I run at Aalto University, you build the same [Work Activity Tracker](/project/) three times.
What users must be able to do through the browser stays much the same.
You choose how to represent their work, where to store it, and how to serve it.
Each phase starts with a fresh implementation.

1. **Establish.** Build A with one agent using an approved large model.
   Record how the application behaves and what it took to build.
2. **Challenge.** Build B with one agent using an approved small model.
   Test an architectural assumption from A and see which development practices carry over.
3. **Compare.** Build C with a fleet and declare which models it uses.
   Compare the three applications and the work it took to produce them.

{{ import "site/includes/course-progression-figure.html" }}

“Large” and “small” are relative to the models assigned for your course.
The department may host both.
Before each phase, the instructor publishes the model identities, the basis for the size comparison, and the access arrangements and limits.
Use the completed [environment sheet](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md) for your run.
A fleet may use approved small models, large models, or a mixture.
Whether coordination or model choice improves the quality of the accepted work, saves time, or reduces cost is something to investigate.

By the third build, you know things about the application that you had to discover during the first.
If a change comes more easily this time, experience is one possible explanation.
Your design, model, or tools may also have changed.
If C took half as long as A to pass the same checks, you can report that difference.
Which of those changes caused it?
Three successive builds alone can’t tell you.

How much of what you learned could someone else discover from the repository?
In each phase, your team [audits another team’s frozen revision](/project/procedures/#audit-another-build) and receives an independent review of its own.
You time setup separately.
Once you have a running application and the change request, you have 30 minutes to try the change without the authors’ help.
If the edit takes two minutes but finding the right test takes twenty, what would you tell the authors?

### What do I hand in?

**Optional demos and exercises** are for practice.
You can skip them or keep your answers to yourself.
If your instructor assigns an activity, follow their submission instructions.
In the team’s audit report, record the two minutes editing and twenty minutes looking for the test.
Link the report from the phase evidence index.
In your own diary, explain where you looked first and what you would change in your repository to help the next reviewer.
In Aalto CS-E4770, one teammate submits the group’s technical work in MyCourses.
Each student submits their own diary entries and assessment in a private portfolio.
The [hand-in guide](/project/deadlines/#what-goes-in-each-hand-in) lists what goes in each submission.
