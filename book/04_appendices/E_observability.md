# Observability and request tracing

Two people check in at a conference.
The server takes 48 ms to record one check-in and 286 ms to record the other.
Did the second request spend the extra time waiting for a database connection or writing the event?

[Observability](/concepts/#observability) is the ability to investigate questions like this, even when you didn’t anticipate the problem.
A latency metric can tell you how often check-ins are slow.
A **trace** shows the steps recorded for one request.
A log entry with the same trace ID can tell you what the application reported during one of those steps.

## Simulated OpenTelemetry trace lab

The explorer simulates three requests to `POST /events`.
Where the [benchmark demonstration](/chapters/benchmarking/#simulated-benchmark-lab) summarizes many requests, here you can inspect one at a time.
Each bar represents a **span**, a timed operation with its own ID.
The [HTTP server span](https://opentelemetry.io/docs/specs/semconv/http/http-spans/#http-server-span) covers the time the server spent handling the request.
The shorter bars beneath it are child spans for work done during that interval.

Compare **Request A** with **Request B**.
Select **acquire connection** and **store event** in each trace.
How much of the extra 238 ms can you account for with those two spans?

{{ import "site/includes/otel-trace-demo.html" }}

### Where did the extra time go?

Acquiring a connection took 5 ms in A and 67 ms in B, an increase of 62 ms.
Storing the event took 24 ms in A and 184 ms in B, an increase of 160 ms.
Together those steps account for 222 of the extra 238 ms, leaving 16 ms elsewhere in the request.
Publishing took 5 ms in A and 8 ms in B.
Validation took the same time in both.
How much of the 16 ms can you assign to publishing, and how much lies between or outside the recorded child spans?

We can add those two differences because the steps ran one after the other in both requests.
Adding a parent span to its children would count the same time twice.
For child spans that run in parallel, check the timeline for overlap before adding their durations.

I’d look at the write first.
Before changing the database, I’d compare more traces to see whether slow writes and long waits for connections tend to occur together.
B waited before its own write.
Did the pool have any free connections during that wait?
Look for another request whose holding interval overlaps the wait and whose release let B proceed.

### Can a successful request contain a failure?

Select **Request C** and inspect the two attempts to store the event.
What would you have missed if you had recorded only the HTTP response code?

The first attempt reports `connection_timeout` after 82 ms.
The second succeeds in 48 ms, and the server reports `201 Created` for the request as a whole.
The trace shows two attempts.
Give both attempts the same logical check-in ID.
Count all stored events for that ID in the same workspace.
Looking up just the event ID returned on success could miss a second event with a different ID.

### What should you instrument?

[OpenTelemetry](https://opentelemetry.io/docs/what-is-opentelemetry/) provides tools for collecting and exporting traces, metrics and logs.
Automatic HTTP instrumentation can give you the server span.
To separate waiting for a connection from writing an event, instrument those operations separately.
To measure how long someone at the door waits for confirmation, [time the interaction in the browser](/appendices/reproducible-environments/#read-two-durations-from-one-operation).

:::details[Optional exercise — Trace a delay or failed attempt]

Choose an operation in your own project and export its spans to a local console or file.
Capture a normal run first.
Choose one step to delay or fail once in a disposable setup.
Which span do you expect to change, and what should the user see?
Write down your prediction, introduce the fault and repeat the same workload.
Compare the traces.
Within each trace, use the shared trace ID and the parent span IDs to follow the work.
Check the final result independently of the trace.
:::
::label[trace-a-delay-or-failed-attempt]

If you asked a coding agent to investigate the retry, which observation would you give it first?
[Chapter 6](/chapters/reality/#use-runtime-evidence-during-repair) considers how that evidence can guide a repair.

### Field note — How much of the build could we skip?

When I looked at how long each stage took to build this book’s website, I was surprised by how much work we could leave out.
The time added up across several parts of the build.

For example, numbering the tables in a chapter meant parsing the whole chapter again, even if it had no tables.
We could skip that pass when there were no tables to number.
Elsewhere, a local rebuild could reuse the preview images for unchanged pages instead of drawing them again.

Knowing the total build time let me tell whether a change helped.
Looking at the individual stages gave me a different question to ask at each one: what work does this build actually need to do?
