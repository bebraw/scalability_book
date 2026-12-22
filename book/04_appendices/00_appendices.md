# Appendices

The main chapters give you the shortest path through the book.
Open an appendix when its question matches the decision in front of you.

Suppose visitors at the door are waiting for the check-in screen to respond.
Start with Appendix A to measure the time from a tap to confirmation.
If the browser spends most of that time waiting for the server, [inspect the request trace in Chapter 6](/chapters/reality/#simulated-opentelemetry-trace-lab).

- [**A · Reproducible experiments**](/appendices/reproducible-environments/) — Can a teammate reproduce your setup and browser measurements from a fresh checkout?
- [**B · State, contracts and failure boundaries**](/appendices/advanced-web-boundaries/) — Which guarantees belong in the store, the browser, or the HTTP contract?
- [**C · Scalability models**](/appendices/scalability-models/) — How do failures across several steps or contention for a shared resource change what your system can deliver?
- [**D · Durable workflows**](/appendices/durable-workflows/) — A worker crashes after an external service has acted.
  How can it resume safely?

For help deploying the course tracker and checking that its data survives a restart, see the [optional hosting guide](/appendices/hosting/).
