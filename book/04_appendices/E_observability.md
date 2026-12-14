# Observability and request tracing

Suppose the slowest event submissions now take twice as long.
Are those requests waiting for a database connection, or does the write itself take longer?
Observability is the ability to investigate questions like this, even when you didn't anticipate the failure.
Traces, metrics and logs provide the evidence.

[OpenTelemetry](https://opentelemetry.io/docs/what-is-opentelemetry/) helps generate, process and export telemetry to a backend for storage and visualization.
Before opening a trace, which two durations would you compare to distinguish the explanations above?

## Simulated OpenTelemetry trace lab

The explorer traces the same operation as the [benchmark demonstration](/chapters/benchmarking/#simulated-benchmark-lab).
Here, request B took 286 ms at the server.
Select a span to inspect one timed step.
Each span has its own ID and shares a trace ID with the other steps in the request.
The [HTTP server span](https://opentelemetry.io/docs/specs/semconv/http/http-spans/#http-server-span) measures this server's handling of the request; it does not include the complete client-observed request or browser interaction.
It is the root in this simulation because no incoming parent context is modeled; in a distributed trace it may be a child of an upstream span.
An SDK can batch several spans into one export request to a Collector.

{{ import "site/includes/otel-trace-demo.html" }}

In B, acquiring a connection took 67 ms and storing the event took 184 ms.
Storage is worth investigating first, but the duration alone tells us neither why it was slow nor how much time a fix would save.
In request C's trace, find the failed attempt to store the event and the retry that succeeded.
Then check the outcome of the whole request in the HTTP server span.

:::details[Optional exercise — Trace a delay or failed attempt]

Ask your model to instrument one operation in your own project and export spans to a local console or file.
Keep the accepted behavior and workload fixed, then add one controlled delay or one fail-once dependency in a disposable setup.
Retain the original and changed records, including the failed attempt, and check shared trace IDs, parent-child links and the timer boundary.
Use an independent acceptance check to establish the operation's final outcome.
A telemetry backend is unnecessary for this bounded check; the local delay does not establish the cause of an unrelated production incident.
:::
::label[trace-a-delay-or-failed-attempt]

Generic HTTP spans can often be produced automatically.
To distinguish waiting for a connection from writing an event, instrument those operations separately.
[Chapter 6](/chapters/reality/#use-runtime-evidence-during-repair) considers which observations can help an agent repair a failure.
