# Elements of Scalable Web Development

_Architecture, measurement, scaling pressure, and agentic workflows_

We often take [scalability](/concepts/#scalability) for granted when we use web applications.
When a service works well, we rarely stop to wonder how many other people are using it at the same time or what it takes to serve them all.

A fast fiber connection at home can hide how much data a page downloads.
Try opening the same page on a train where the connection comes and goes.
You may find yourself waiting for a long time just to read a few lines of text.
How much of that data did you need?
And how much does it cost the service to send it a million times?

Now imagine you’re the developer asked to make that page usable on the train.
As the application grows, how easy is it to understand and change the way it delivers those few lines of text?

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

While developing this book, I built projects whose complexity would previously have kept me from attempting them.
In [Kirjolab](/case-studies/kirjolab/), tests could tell me whether the editor worked.
They gave me less help deciding where the next change belonged.
With [Thesis Journey Tracker](/case-studies/thesis-journey-tracker/), I kept the scope small enough to put a tool to work in my own thesis supervision.

I wrote the chapters so you can consult them independently.
If you’re deciding where to run part of your application, start with [architecture](/chapters/architecture/).
If you’re wondering how to tell whether a change helped, start with [benchmarking](/chapters/benchmarking/).

Terminology around coding agents and harnesses is still developing.
The [concept reference](/concepts/) gives working definitions and sources.
Its “Usage in this book” notes explain where a term has a particular meaning in the course.

## How this book was made

Writing this book and building its interactive demonstrations gave me a chance to try the human–agent workflow it describes.
I worked with GPT-5.5 and GPT-5.6 early on and used GPT-6.3 Astra extensively during revision.

During revision, I paid particular attention to how the argument unfolds from one passage to the next.
An agent’s suggestion could read well on its own and still interrupt that flow.

### Field note — Letting readers try the argument

Working with agents made me more ambitious about how to present the material and how to teach it.
Take the question of what happens when you add more workers.
I could have drawn a curve showing where throughput starts to fall.
In the [contention curve lab](/appendices/scalability-models/#contention-curve-lab), you can change the assumptions yourself and see whether the curve still turns down.
Even the wording of the exercise matters.
If I ask you to “find the peak”, I’m assuming you can see one.
If throughput is still rising at the last worker count you can try, how would you describe what you’ve learned about the limit?
Someone reading your answer should be able to tell where you stopped testing and whether you saw throughput fall.

## How the argument develops

### [Establish — Build and measure a baseline](/parts/establish/)

1. [What does it mean to scale?](/chapters/what-is-scalability/) Decide what your application must keep doing as demand grows and what evidence would convince you that it does.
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
The [appendices](/parts/appendices/) cover reproducible experiments, application boundaries, formal models and durable workflows.

## One application, three development systems

In the [course project](/project/) I run at Aalto University, you build the same [Work Activity Tracker](/project/contract/) three times.
What users must be able to do through the browser stays much the same.
You choose how to represent their work, where to store it, and how to serve it.
Each phase starts with a fresh implementation.
As you follow the three builds, notice what the team can carry forward even when it leaves the code behind.

1. **Establish.** Build A with one agent using a larger model.
   Record how the application behaves and what it took to build.
2. **Challenge.** Build B with one agent using a smaller model.
   Test an architectural assumption from A and see which development practices carry over.
3. **Compare.** Build C with a fleet of agents.
   Compare the three applications and the work it took to produce them.

{{ import "site/includes/course-progression-figure.html" }}

If you lost a workspace after restarting the first build, you already know to test that case in the next two.
If a change comes more easily this time, experience is one possible explanation.
Your design, model, or tools may also have changed.
If C took half as long as A to pass the same checks, you can report that difference.
Three successive builds alone can’t tell you how much each change contributed.

In Establish and Challenge, you [review another team’s application](/project/procedures/#review-another-team-s-application).
Choose a decision you recorded and see how the other team solved the same problem.
What did their approach make easier, and what did it cost?

In Compare, a teaching assistant inspects your submitted code.
Optional demos and exercises are for practice.
For Aalto CS-E4770, see the [hand-in guide](/project/deadlines/#what-goes-in-each-hand-in) for team and individual submissions.
::label[what-do-i-hand-in]
