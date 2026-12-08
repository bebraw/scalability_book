# ADR-001: initial stack hypothesis

**Decision status:** Proposed; the student has not yet adopted a stack.

**Date:** _fill in_  
**Owner:** _group or solo author_  
**Applies to:** Initial A stack choice, normally retained and reconsidered in B and C.

## Context and alternatives

The supplied default is a small Node HTTP server with a static page and no external runtime dependencies.
It does not choose application storage, persistence semantics, domain modules, or a full web framework.

_What do we want to learn?
Which application constraints matter?
Compare this default with one credible alternative.
What might a stack we rarely use help us learn?_ [Example stacks and questions](https://scalableweb.dev/parts/establish/#choose-an-implementation-direction)

## Decision and rationale

_Which language and framework or rendering approach did we choose?
Record the initial storage choice when we make it.
Which project constraint does this stack address?
What are we assuming about the stack?
Why do we expect the assigned model to work well with it?
Link the starter manifest or identify the original source and version.
Record significant changes we made to the starter in the phase evidence._

## Risks, consequences, and reversibility

_Identify setup, deployment, scalability, and maintainability risks.
What is cheap to revise now?
What would make it costly later?
Which assumptions still need checking?_

## Evidence and revisit condition

_What observation would support or challenge the choice?
What result would make us reconsider the stack?
Link results as they become available.
Running the stub checks our setup.
We still need application evidence to assess the architecture._

## Phase implementation and review

| Phase | Retain, revise, or reject; why                              | Implementation status, revision, and evidence                 |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| A     | _Initial decision to make._                                 | _Only the supplied stub exists; application not implemented._ |
| B     | _Revisit with A's written lessons and fresh B evidence._    | _Not started._                                                |
| C     | _Revisit with A/B evidence and the fleet/scaling question._ | _Not started._                                                |

Normally keep the primary language and framework family stable across builds.
Get instructor approval before changing the stack between phases.
Explain how the change limits the conclusions you can draw from the comparison.
Preserve earlier rationale, phase snapshots, and any replacement decision links here.
