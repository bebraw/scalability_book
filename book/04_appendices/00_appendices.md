# Appendices

Choose an appendix by the question you need to answer.
For example, if visitors are waiting at the door, use Appendix A to measure the time from a tap on the check-in screen to confirmation.
If the browser spends most of that time waiting for a response, [inspect the request trace in Chapter 6](/chapters/reality/#simulated-opentelemetry-trace-lab).
A short server trace leaves part of the wait unexplained.
Before blaming the network, check when the browser sent the request and when the server started timing it.

- [**A · Reproducible experiments**](/appendices/reproducible-environments/) — Can a teammate reproduce your setup and browser measurements from a fresh checkout?
- [**B · State, contracts and failure boundaries**](/appendices/advanced-web-boundaries/) — Which guarantees belong in the store, the browser, or the HTTP contract?
- [**C · Scalability models**](/appendices/scalability-models/) — How do failures across several steps or contention for a shared resource change what your system can deliver?
- [**D · Durable workflows**](/appendices/durable-workflows/) — A worker crashes after an external service has acted.
  How can it resume safely?

For help deploying the course tracker and checking that its data survives a restart, see the [optional hosting guide](/appendices/hosting/).
