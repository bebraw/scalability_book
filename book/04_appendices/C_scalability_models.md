# Formal scalability and reliability models

A team lets more requests use the database at once, yet fewer queries finish each second.
Where did the extra work go?
[Little’s Law](#derive-averages-from-one-observation-window) can help you check how long queries spend in the system.
The [contention curve](#contention-curve-lab) shows how workers competing for the same resources can slow one another down.

## Author perspective — Use models to see the limits

I do not use these laws directly in my everyday development work.
I include them because they have educational value: they make the limits behind scalability visible.

Parallelization cannot remove work that must remain sequential.
Additional workers still share resources and require coordination.
Longer workflows accumulate more opportunities for failure.
These constraints exist regardless of how quickly code can be generated or how much infrastructure can be provisioned.

The purpose of the models and labs is therefore not formula memorization or precise prediction.
It is to make relationships concrete enough to challenge claims such as “more agents will make the work proportionally faster” or “adding capacity will continue increasing throughput.”

Use the equations to recognize the shape of a limit and identify what should be measured.
Real decisions still require evidence from the actual system.

## Choose a model

Use the question to select a model, then check that its assumptions fit the observation.
:ref[table:scalability-laws]{text="The table below"} collects the relationships introduced across the main chapters and this appendix.

| Law                                                              | Exact relationship                                                                                                                | Main assumptions                                                                                 | Useful when                                                                                         | Cannot establish                                                            |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [Little's Law](/concepts/#little-law) :citep[little1961proof]    | `L = λW`, where `L` is average work in progress, `λ` is average throughput or arrival rate, and `W` is average time in the system | Stable long-run averages, one consistent system boundary, and conserved work                     | Relating queue or review backlog, throughput, and elapsed time                                      | The cause of delay, tail latency, or stability from one snapshot            |
| [Amdahl's Law](/concepts/#amdahl-law) :citep[amdahl1967validity] | `S(N) = 1 / ((1 - p) + p/N)`, where `p` is the parallelizable fraction and `N` is the parallel capacity                           | Fixed workload and fractions, with no added parallel overhead in the bound                       | Bounding speedup for request paths, batch work, deployments, or agent workflows                     | Contention, coordination cost, load growth, or the actual parallel fraction |
| Lusser's Law :citep[tait1995lusser]                              | `R_system = ∏ R_i` for independent components that must all succeed in a series system                                            | Every named step is critical and step failures are independent                                   | Checking whether a request, deployment, or agent workflow can meet an end-to-end reliability target | Correlated failures, recovery behavior, or omitted dependency paths         |
| Universal Scalability Law :citep[gunther2008scalability]         | `C(N) = N / (1 + α(N - 1) + βN(N - 1))`, where `α` models contention and `β` coordination or coherency cost                       | One workload and configuration, with parameters fitted to representative throughput measurements | Describing capacity that rises, flattens, and then falls as concurrency grows                       | The causal mechanism or safe extrapolation beyond the measured range        |

::caption[Formal scalability models, their assumptions, and suitable application boundaries.]
::label[table:scalability-laws]

For each use, identify the variables, calculation, observation boundary, and what remains unexplained.
The [Benchmarking chapter](/chapters/benchmarking/#check-measurements-against-a-model) introduces Little's Law, and the [Agent Fleets chapter](/chapters/agent-fleets/#amdahl-s-law-and-the-sequential-bottleneck) introduces Amdahl's bound.

## Derive averages from one observation window

Little's Law relates three averages: work in progress (`L`), arrival rate (`λ`) and time in the system (`W`).
How can we measure each one independently and check whether `L = λW`?

:ref[table:queue-observation-record]{text="The record below"} is an authored example with one arrival and one terminal completion per event, no retries and no work present before time zero.
Times are seconds on the same clock; the boundary includes both waiting and processing.

| Event | Arrives | Completes |
| ----- | ------: | --------: |
| A     |       0 |         2 |
| B     |       1 |         3 |
| C     |       2 |         4 |
| D     |       3 |         5 |

::caption[An event cohort with explicit arrival and completion times.]
::label[table:queue-observation-record]

For the window from 0 inclusive to 6 exclusive, calculate the arrival rate, each event's time inside the boundary, and the time-weighted number of unfinished events.
Pick a one-second interval in the figure and count the event bars above it.
How does that count compare with the column below?

{{ import "site/includes/little-law-figure.html" }}

The successive one-second occupancy intervals contain `1, 2, 2, 2, 1, 0` events: eight event-seconds in total.
Thus `L = 8/6` events, `λ = 4/6` events/s and mean `W = 2` seconds agree.
This exact accounting for an empty-to-empty cohort does not establish that a running service has reached a stable long-run regime.

Now shorten the window to 0 inclusive through 3 exclusive.
B finishes at exactly 3. Does its completion count?
How many seconds between 1 and 3 contribute to occupancy?
Now account for C separately.
How much of its stay from 2 to 4 falls inside the window?
The occupancy area is five event-seconds, while the only completion strictly inside the window is A.
Multiplying the arrival rate by A's two-second residence time does not recover `5/3` events.
Explain the incomplete population before interpreting that mismatch as overload.
Finally, state what would change if the timer measured only processing but occupancy included queued events.

### Field note — Which requests still reached the Worker?

On JSter, a catalogue of JavaScript libraries, I made two changes that look similar from the browser.
I changed the Cloudflare Worker to [serve prebuilt category pages](https://github.com/jsterlibs/website-v2/commit/357612cb705a76764c956b67e5afebf32094a4fb) instead of rendering them on request.
The Worker still handled each category request.
Then I [changed the routing rules](https://github.com/jsterlibs/website-v2/commit/9c13d164f1dbcb99d4cb8bf42f2b214bb475f441) so the site could serve files such as images and stylesheets without running the Worker at all.

Imagine replaying the same requests after each change.
In the first case, the Worker has less to do for each category page.
In the second, it sees fewer requests even though the site receives just as many.
If I wanted to use Little’s Law to estimate how many requests were in flight inside the Worker, I’d need the arrival rate at the Worker, not the rate at the site.
If the fastest requests now bypass the Worker, could its average response time rise even if none of the remaining requests got slower?

## Lusser's Law and the reliability chain

A workflow whose accepted result depends on every critical step has the structure of a series system.
If every step is critical and the step outcomes are independent, with step `i` having reliability `r_i`, the workflow reliability is:

`R_workflow = ∏ r_i`

When `n` independent critical steps have the same reliability `r`, this reduces to `R_workflow = r^n`.
This product rule is commonly called [Lusser's Law](/concepts/#lusser-law) or the product law for series reliability :citep[tait1995lusser].
It explains why a small per-step failure probability can dominate a long workflow even when no individual step looks especially risky.

Within one step, a check can catch an incorrect prediction and stop it from propagating.
Count that attempt as a correct completion only when the workflow also repairs the error.
Let `C` be the probability that the initial result is correct, `D` the probability of detecting an initial error, and `K` the probability of repairing a detected error.
Counting initially correct results and successful repairs gives the probability of a correct completion in one step.

`r = C + (1 - C)DK`

This example builds on Jason Gorman's model of errors caught before they spread. [_Agentic Horizons_](https://codemanship.wordpress.com/2026/08/27/agentic-horizons-when-the-wheels-start-to-wobble/)

### Estimate from all eligible attempts

Fix the [task population and step boundary](/concepts/#measurement-boundary) before collecting outcomes.
Independently adjudicate initial and final correctness for every eligible attempt, including rejected, stopped, and failed attempts; the workflow's own acceptance label cannot reveal its missed errors.
For the one-step model, suppose every attempt produces a prediction:

- `C = initially correct attempts / all eligible attempts`;
- `D = detected initial errors / all initial errors`;
- `K = successfully repaired initial errors / detected initial errors`.

Consider 100 fully adjudicated attempts: 80 start correct, 20 start incorrect, 15 of those errors are detected, and 12 of the detected errors are repaired.
Then `C = 80/100 = 0.8`, `D = 15/20 = 0.75`, and `K = 12/15 = 0.8`.
Of the 20 initial errors, 12 reach a correct completion, so `D × K = 12/20 = 0.6`.
Substitution gives `r = 0.8 + 0.2 × 0.75 × 0.8 = 0.92`: 92 correct completions, three detected but unrepaired errors, and five undetected errors.
The three unrepaired attempts count as safe stops only if the workflow actually prevents their effects from propagating.

What if a 101st call times out with no prediction and the workflow stops?
Report one no-output failure, 80 initially correct and 92 correct completions across 101 attempts.
Detection still covers the 20 incorrect predictions.
Keep the model above conditional on producing an output, or add a branch for missing output before applying it to the whole workload.

This decomposition assumes initially correct results remain correct and that an initial error reaches correctness only through the modeled detection-and-repair path.
If review can damage a correct result or a later stage can repair an undetected error, record those transitions and revise the model.
With no initial errors, `D` is unestimated; with no detected errors, `K` is unestimated.
Do not replace a zero-denominator rate with 100% or multiply an undefined estimate: report the observed terminal counts directly.
Missing adjudication leaves unknown outcomes, which must remain visible and limit any reliability estimate.

### Test the independence assumption

Suppose we evaluate both steps on every input, even after a failure.
Each is correct on 90 of 100 runs, but the same ten runs fail both steps because they share a faulty input.
Their marginal reliabilities are both 0.9, yet both succeed on 90 runs, not the 81 predicted by multiplying the marginals.
The general relationship is `P(S₁ and S₂) = P(S₁) × P(S₂ | S₁)`; here the second factor is 1, not 0.9.
If instead the two ten-run failure sets are disjoint, both steps succeed on 80 runs, below the independent prediction of 81.
Other dependence structures give different results, so the product of marginal rates is not a safe upper or lower bound without further assumptions.
If the workflow stops at the first failure, you observe step two only on the 90 successes of step one.
You can measure its conditional rate there.
To estimate its rate over all 100 inputs, you’d also need its outcomes on the ten skipped cases.

## Reliability chain lab

The first preset starts with 100 independent critical steps, each with a 95% chance of being correct on the first attempt.
It detects 90% of initial errors and repairs every error it detects.
Before changing the controls, predict whether the workflow remains above 50% correct completion.
Check your prediction against the initial display.
About 60.6% clears the halfway mark but misses the lab’s 95% target.
What would have to change to meet that higher standard?
Then select **Caught, not repaired** and compare correct completion with safe stopping.
The lab compares the unrounded probability with the 95% target and recommends the lowest whole-percent repair setting that reaches it, if one exists.

{{ import "site/includes/lusser-law-demo.html" }}

The model assumes identical independent steps, treats every step as necessary, and assigns the first terminal outcome to the whole run.
If step two silently corrupts the result and step three stops safely, the lab counts an undetected error.
It assumes the first error has already escaped and later steps cannot contain it.
Real agent workflows can share model blind spots, context, tools, and upstream state; steps can have different reliabilities; and later validation can sometimes repair earlier failures.
Use the curve as a design probe, not a reliability forecast.
Estimate `C`, `D`, and `K` from all eligible attempts using the denominators above.
Use `∏ r_i` for differing step reliabilities only when the independence assumption is defensible; replacing them with one average does not resolve dependence.

## Contention curve lab

Amdahl's Law models a fixed sequential share but does not describe the way shared resources and coordination can become more expensive as concurrency grows.
The Universal Scalability Law models relative capacity as:

`C(N) = N / (1 + α(N - 1) + βN(N - 1))`

Here `α` represents contention or serialization cost and `β` represents coherency or coordination cost.
The curve can rise, flatten, and eventually fall: adding workers may reduce total capacity when coordination grows faster than useful work.

{{ import "site/includes/usl-demo.html" }}

At the default settings (`α = 0.03`, `β = 0.002`), eight workers give `C(8) = 8 / (1 + 0.03 × 7 + 0.002 × 8 × 7) ≈ 6.05` times single-worker capacity.
The next-worker verdict compares capacities before rounding; a small gain can leave the displayed value unchanged.
Two adjacent worker counts can also share the peak: with `α = 0.01` and `β = 0.009`, both 10 and 11 workers give the same capacity (`100/19` times single-worker capacity).
First set both costs to zero and inspect the ideal linear curve.
Then add contention and coherency cost.
Find the first decline, or report “no decline observed through 32 workers” if the curve is still rising.
Try `α = 0.03`, `β = 0.0005`.
The parameters should ultimately be fitted from measured throughput at several concurrency levels; arbitrary sliders illustrate the model's shape but do not predict a real deployment.

> **Case study: limiting concurrency to protect throughput**
>
> [PlanetScale describes a Vitess and MySQL production incident](https://planetscale.com/blog/concurrency-vs-throughput-vitess-mysql) in which a long-running transaction, immediate application retries, and a transaction pool raised to about 10,000 allowed more than 10,000 requests to accumulate inside the storage engine.
> Snapshot reads grew more expensive as the long transaction preserved an increasingly long version history; more requests exceeded their latency limit and retried.
> Work in progress rose while completed query throughput fell.
> Increasing the pool had silenced pool-full errors but weakened the boundary protecting the database.
>
> The team later reduced the pool to roughly 1,000 and changed full-pool behavior so requests could wait for a slot within a bounded timeout.
> During a later burst on another shard, demand peaked around 25,000 slot requests per second while reported query throughput stayed near 60,000 per second and fewer than 200 statements executed inside MySQL at once.
> A slot request and a completed statement count different things.
> Those rates alone don’t tell us how many statements used each slot.
> If the 60,000 completions per second count those same statements over the same stable interval, Little's Law gives their mean time inside MySQL as `W < 200 / 60,000` seconds, about 3.3 milliseconds at most.
> A client can also spend time waiting for a slot before its statement enters MySQL.
> The important separation is between clients seeking work, work admitted to the constrained resource, and useful work completed.
>
> A queue does not create capacity; it moves waiting to a boundary where it can be observed and limited.
> This report changed pool size and waiting behavior together, the later burst did not reproduce the original incident, and no tail-latency distribution was reported.
> It also uses the Universal Scalability Law as an explanatory lens rather than fitting its parameters from measurements.
> Treat the numbers as evidence for this workload, not as a universal pool target.
> The durable lesson is that admission control can raise throughput when in-flight requests slow one another down, provided waiting is bounded, overload remains visible, and the underlying long transaction and retry behavior are still addressed.

## Treat the model as a challenge to the design

Suppose you reduce the connection pool and queries finish sooner inside the database.
Did the application get faster, or did the wait move outside the database?
Compare the time spent waiting for a connection with the time spent running the query, then check the full request from the client’s point of view.
Which of those observations could change your decision about the pool size?
