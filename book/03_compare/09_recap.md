# What would you build differently next time?

If you could start again with everything you know now, what would you keep?

You may be happy with what the application does and reluctant to go through the same development process again.
You may also have enjoyed building something you’d hesitate to take responsibility for over the next five years.

## What needs to scale?

::label[it-s-monday-morning-again]

[Scalability](/chapters/what-is-scalability/) is the ability of a system to keep meeting a stated goal as a particular pressure grows or changes.
To judge how well a system scales, we need to know whose goal matters, how far the pressure can change and which resources are available.

Two pressures are familiar to anyone who operates a web application.
**Demand** determines how much work people ask the application to do in a given time.
The amount and distribution of **data** influence how much work each request entails.
Either can grow while the other stays much the same.

The development effort faces pressures of its own.
As the number of **contributors** grows, more people and agents need to coordinate their work.
As the pace of **change** increases, the team has less time to understand the consequences of one decision before making the next.

A system can keep up with growing demand long after its developers have begun to struggle with change.
How would you recognize that point in your own work?

## One system, three connected loops

We learn about a system by acting on it and observing what happens.
The diagram follows that feedback through the running application, the team developing it and the coding agents the team works with.
Follow one proposed cache change through the three loops.
An agent might pass the tests, the team might accept the patch and readers might still see yesterday’s events.
Which observation would tell each participant to try something different?

{{ import "site/includes/three-connected-loops-figure.html" }}

### The application loop: respond to pressure

Start with what a person using the application needs to accomplish.
What must remain correct, how long can it take and what happens if the operation fails?
Those answers determine what belongs in a [benchmark](/chapters/benchmarking/).
What you leave out of the measurement can change the conclusion as much as what you count.

Once you know where the application falls short, a [scaling model](/chapters/scaling/) can help you estimate how much improvement a change could deliver.
The assumptions behind that estimate tell you what to check when you repeat the measurement.
If the result surprises you, you’ve learned something about the limits of your explanation.

### The development loop: preserve the ability to change

You learn a great deal about an [architecture](/chapters/architecture/) when you try to change a decision it embodies.
Trace where that decision took effect.
How much of the system do you have to understand, and whose help do you need to change it safely?

The effort of answering those questions is part of the [friction of development](/chapters/friction/).
Pay attention to what the team has to rediscover each time.
Preserving the reasoning behind a decision gives the next contributor a chance to recognize when its assumptions no longer hold.

### The agentic loop: turn execution into accepted change

When you [delegate work to a coding agent](/chapters/scalable-development/), you decide which constraints it must respect and what it may do on its own.
The agent can generate a solution, check the result and revise it in light of what it learns.
How much of that loop you can entrust to it depends in part on how well you can express and check the intended outcome.

With [several agents](/chapters/agent-fleets/), more work can proceed at once.
The people responsible for the result still need time to guide the work, reconcile contributions and decide what to accept.
To judge whether delegation helped, follow the work through that decision and count the attention it required along the way.

### How the loops affect one another

An architectural decision changes what the application can handle.
It also changes what the team must monitor, what an agent needs to know before making an edit and what it takes to [recover from failure](/chapters/reality/).
Those obligations can outlast the pressure that prompted the decision.

An operation can become less expensive while the total cost of running the application grows.
How much useful work did the system accomplish, what did it consume in total and who took on the additional work of maintaining it?

## What did the comparison teach you?

::label[turn-comparison-into-a-decision]

You can start each build with an empty repository and still know where to look for yesterday’s bug.

Suppose your second build passed the same checks in half the time.
That’s an **observation** you can report along with the conditions of each build.
Attributing the gain to experience is an **inference**.
A different model or a simpler design could also explain it.
You can still make a **proposal**: give the next team your debugging notes and see whether they find the bug sooner.

::label[exercise-judgment-evidence]

Choose a decision from your project and separate the observations that supported it from the assumptions you made in interpreting them.
What evidence would convince you to make a different decision today?

% Web edition only
You can practise [distinguishing observations, inferences and proposals](/chapters/benchmarking/#exercise-judgment-evidence) in Chapter 3.

### Course reference — The evidence matrix

::label[build-the-evidence-matrix]

In the [course project](/project/compare/#final-comparison), teams build the same application three times: with one agent using a large model (A), one using a smaller model (B) and a fleet of agents (C).
Use :ref[table:final-evidence-matrix] as an example when designing your own comparison table.
Choose rows that help explain your decision, link to the relevant records for A, B and C and mark gaps as `not measured`.
Show which trade-offs you’d accept in your preferred design.

| Evidence dimension             | What the three builds can tell us                                             |
| ------------------------------ | ----------------------------------------------------------------------------- |
| Accepted browser behavior      | Which differences could a user see?                                           |
| Architecture and contracts     | Which responsibilities could change independently?                            |
| Pressure and saturation        | What limited each build under the shared pressure?                            |
| Measurement and recovery       | How could we tell when the application had recovered?                         |
| Development friction           | Where did the next change take the most effort?                               |
| Human–agent workflow           | Which handoffs, checks and corrections helped the team accept the work?       |
| Resource use and externalities | What did a useful result cost in computation, storage, traffic and attention? |

::caption[The book’s evidence matrix for the final decision in the Compare project.]
::label[table:final-evidence-matrix]

In your decision, name the alternative you rejected and explain which constraint tipped the balance.
Who would operate the system and correct a mistake?

One way to check your reasoning is to make the strongest case you can for the alternative.
For example, a team might accept a longer build time to reduce the hours it spends reviewing changes each week.
Use the same time horizon for both options.
Which observation would make you reconsider?

## What changes when implementation becomes inexpensive?

The less it costs to try an idea, the more alternatives you can afford to explore.
How quickly can you tell which ones are worth pursuing?

There’s a difference between recognizing a useful check and running it repeatedly.
Once you know what to check, you can often give an agent the means to do it, set a limit on the effort and agree on when it should ask for help.
Discovering what’s missing from those checks can take a deeper understanding of the people who will use the software.

Think of an instruction you’ve given an agent several times.
Where would you draw the line between what it can repeat on its own and what it should bring back to you for a decision?

## What would I build differently?

What surprised me most while writing this book was how deep the subject of scalability turned out to be, especially once I started exploring it in combination with agentic development.
I see scalability differently now.
The scalability of the development effort itself has become a substantial part of the subject for me.

I’d pay closer attention from the outset to how I expect to work on the software once it’s in use.
Which decisions will I need to revisit?
How will I find out whether a change helped?
How much of my own attention will it take to keep the project going?

### Field note — How much exploration could I delegate?

I was surprised by how much of the investigation I could leave to an agent.
Every so often, though, I still had to suggest where to look next.
I find myself drawing on what I know about scalability to recognize promising directions, question assumptions and notice when we’re pursuing the wrong question.

## Learning where to look

Writing this book often brought me to the edge of my own understanding.
I would think I understood how a system worked until I tried to explain what someone using it would see when something went wrong.

As in art, part of the skill is knowing where to look.

I expect requirements engineering and verification to become increasingly important over the coming years.
For many kinds of applications, we might eventually work at such a high level of abstraction that we seldom think explicitly about software architecture.
The software would still have an architecture, but we might leave the choice of it to agents.

If you could describe what a system should accomplish and reliably verify the result, how much of its implementation would you still need to understand?
Would your answer change if you were responsible for getting it working again after a failure?

What I hope is that you keep developing your own ways of working with agents and deepening your understanding of web engineering.
Both fields are still evolving.
There’s plenty left to discover.
