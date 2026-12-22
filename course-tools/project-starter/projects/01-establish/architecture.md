# Establish architecture

**Phase:** A  
**Revision explained:** _fill in the actual revision_  
**Current state:** Supplied HTTP stub only; no course application or persistent domain state.

## Supplied boundary

`server.mjs` starts the loopback HTTP server and serves the static `index.html` and health endpoint.
The stub has no application storage, work-item lifecycle, event recording, or dependency on another phase.
The source and tests in this directory are independent of the shared documentation and the other stubs.

## Our running system

_Draw a small diagram and trace a real change through it.
Which component keeps the item and its events consistent?
Explain why you chose this design and what might change as demand grows.
Link your decision and a check that shows what works or where it breaks._

[Example questions](/project/procedures/#explain-your-architecture) · [Evidence index](evidence/index.md)

The [shared specification](../../specifications/application.md) describes intended behavior; it is not evidence that this phase implements it.
