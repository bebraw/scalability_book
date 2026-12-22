# Reproducible experiments

Your checks pass locally, but a teammate can’t run them from a fresh checkout.
Follow the advice in the [Friction chapter](/chapters/friction/): declare the environment your project supports and test it from a fresh checkout.

Once both of you can run the application, use the [browser measurement procedures](#reproduce-browser-measurements) to repeat a comparison from the [Benchmarking chapter](/chapters/benchmarking/).
Use the [energy comparison](#measure-the-energy-cost-of-a-change) to weigh the cost of developing an optimization against the savings each time someone uses it.

## Treat the environment as a versioned input

A dependency lockfile does not describe the whole development environment.
Your workstation may already have the right runtime, package manager, system packages, browser and command-line tools.
It may also have test hooks installed and local services running before the first check starts.

On the machine where the checks fail, compare the installed versions with the project’s requirements.
Trace how each service starts and signals that it’s ready.
Check assumptions about the operating system, processor architecture and available resources, then look for external dependencies that may be temporarily unavailable.

Resource limits can even change how an agent solves a task.
In an internal Anthropic experiment that held the Claude model, agent harness, and Terminal-Bench 2.0 task set constant, reported infrastructure-error rates fell from 5.8% under strict enforcement to 0.5% with uncapped resources across six configurations; above roughly three times the benchmark specification, additional headroom was also associated with solution strategies that could not succeed under tighter limits :citep[segato2026infrastructure].
For example, an agent might load an entire archive into memory where a teammate’s machine would need to process it in batches.
Record memory and CPU limits, how they’re enforced and any time limit.

Keep four related claims separate:

- **Setup automation** provides a bootstrap path, but that path may still be unpinned, stateful, or dependent on the network.
- A **[declared environment](/concepts/#reproducible-environment)** records and, where possible, pins the toolchain, dependencies, service definitions, configuration schema, seed-data revision, and supported platform and resource scope needed to reconstruct setup and run the baseline checks.
- **Hermetic execution** isolates an action from undeclared host state and external services and restricts it to declared inputs and controlled tools; running inside a container does not establish this by itself.
- A **[reproducible build](https://reproducible-builds.org/docs/definition/)** means that, given the same source, build environment, and build instructions, independent builders produce bit-for-bit identical copies of the specified artifacts.

Declare which secrets are required and how they are supplied, but inject their values at runtime rather than pinning or committing them in the environment definition.
Name host kernels, hardware, networks, mutable service data, and external APIs that remain non-reproducible boundaries; prefer local or demonstration substitutes for the baseline and never require production credentials.
Mutable downloads still need a lock, checksum, digest, or explicit freshness policy.
Strict pins need an update and security-review policy; reproducibility should not turn an old dependency into an invisible permanent dependency.

If setup is the decision you want to explore in your peer review, you can test it as follows:

1. Start from a fresh checkout on another supported machine or container.
   Remove project caches, generated files, and project-owned service state from the starting conditions.
2. Record the host prerequisites already present, then run the documented setup and baseline validation.
3. Capture the setup time and outcome, any undocumented intervention or retry, the failure stage, and relevant host, resource, or network conditions.
   Record required configuration names, but never secret values.
4. Replay the repaired instructions on a clean machine or image.
   If a reviewer installed a missing package by hand, start without it and check that setup installs it or identifies it as a prerequisite.

The result supports a bounded claim about the declared setup, not that production is identical or that a stochastic agent will produce the same patch.

## Choose the required strength

For course comparisons, document a setup another team can run and declare the environment, pinning the versions that matter to the result.
These promises can vary independently.
A setup script can fetch a different dependency tomorrow.
Even an isolated build can stamp its output with the time supplied for that run.
Check isolation when host state could change the result, and compare artifact bytes when independent builders need identical files.

### Field note — Make validation local and proportional

In my agent-assisted projects, remote CI has usually been too slow for the primary [feedback loop](/concepts/#feedback-loop): an agent can produce several changes during one cycle.
I use local validation during iteration and retain clean, independent CI where the acceptance risk justifies it.

If a change affects only one feature, I start with its tests.
When I can’t tell which features depend on the change, I run the full suite.
What would a clean build catch that running the suite in my existing checkout could miss?

## Reproduce browser measurements

Suppose a page opens faster after a redesign, but readers still wait just as long to filter a list.
Where would you start and stop the clock to check each claim?

### Benchmark browser journeys with Playwright and Lighthouse

Use [Playwright](https://playwright.dev/) to check which events remain after filtering.
Use a [Lighthouse navigation audit](https://developer.chrome.com/docs/lighthouse/overview/) to investigate the initial load.
For the delay between selecting a filter and seeing the right rows, decide which two events to time with the browser’s [Performance APIs](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API).

### Read two durations from one operation

How long does it take to create a work item in a seeded workspace with no other clients active?
The illustrative checkpoints in :ref[table:operation-timer-boundaries] use the same browser clock.
The invented times show how the choice of stopping point affects the answer. They set no project targets.

| Checkpoint                                                        | Time since activation |
| ----------------------------------------------------------------- | --------------------: |
| The user activates Create                                         |                  0 ms |
| The browser sends the creation request                            |                 20 ms |
| The browser receives and validates the accepted response          |                 80 ms |
| The browser check finds both the item and event in the page’s DOM |                160 ms |

::caption[Two timer boundaries within one authored work-item creation journey.]
::label[table:operation-timer-boundaries]

From request dispatch to response validation, the operation took `80 − 20 = 60 ms`.
From the click until the browser check found the new item and its event, it took `160 − 0 = 160 ms`.
Of the extra 100 ms, 20 came before dispatch and 80 after validation.
To explain what occupied either interval, you would need more detailed timing.

At 160 ms the nodes existed.
An overlay might still hide the item or block a click.
Check visibility and try the next action to measure that wait.
To see how much that wait varies under these conditions, repeat the workload, retain failed checks, and report the distribution of durations.
Persistence and uniqueness need separate checks.

### Browser performance workbench

Imagine clicking a button while a page is building a long event list.
The JavaScript that adds rows and the JavaScript that handles the click share the page's **main thread**.
The click handler has to wait until the running code gives control back to the browser.

The workbench builds a list in the DOM, the browser's tree of page elements.
At the default setting, both strategies create the same 1,000 event rows and apply the same filter.

- **One task** builds, filters, and adds all 1,000 rows in one pass before returning control to the browser.
- **Yield between batches** adds 100 rows at a time.
  After each group, including the last, the code waits for an animation-frame callback.
  Between groups the browser has a chance to handle input or draw.

Which strategy do you predict will finish the whole list sooner?
Which will keep the main thread busy for a shorter stretch at a time?
Keep the event count at 1,000.
Choose **Run five trials** and record two readings before switching strategies and repeating.

- **Median total** is the middle of the five elapsed times, including waits.
- **Longest JS slice (median)** starts with the longest measured stretch of row-building JavaScript in each trial.
  Sort those five durations and take the middle one.

{{ import "site/includes/browser-performance-workbench.html" }}

Increase the event count and check whether your comparison still holds on this device.
The total includes any waits between batches and after the last batch.
Both strategies then read the list’s height to bring layout up to date and wait for two more animation-frame callbacks before stopping the clock.
Those callbacks give the browser opportunities to draw.
They cannot tell us exactly when the new rows appeared on screen ([HTML rendering algorithm](https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering)).

A batch can occupy the main thread for less time even when the complete list takes longer.
The slice timer covers the code that builds, filters, and adds rows.
It excludes the layout calculation that follows.
To find out how long a user's click actually waits, measure input delay during an interaction on the devices of interest.

### From page metrics to product metrics

Suppose a banner is the largest visible element on the page.
It appears a second earlier after a redesign, but the list underneath still takes five seconds to become usable.
Which improvement would [Largest Contentful Paint](https://web.dev/articles/lcp) capture?
What would you measure to check whether a reader can find an event sooner?

Use the [Web Vitals guide](https://web.dev/articles/vitals) to choose a metric for loading, responsiveness or visual stability.
Keep results from real visits separate from measurements in a controlled browser run.
For instance, a navigation audit can report [Total Blocking Time](https://web.dev/articles/tbt) even when no reader has tried to use the filter.

### Audit a representative page

Choose a task, a page and a metric you expect to change.
Run the same Lighthouse audit five times on the unchanged page, keeping the browser, machine and profile fixed.
Record the median and range.
:citet[hericko2021representative] found that taking the median of five consecutive runs reduced variability in their experiment.

Make one change and repeat the comparison.
If the median improves but the worst run gets slower, alternate the two versions and inspect the individual results before deciding whether to ship.
What evidence would show that the reader’s task got easier?

### Study a repeatable Playwright journey

Playwright automates a browser so you can repeat the same actions and check what a reader sees.
The standalone lab opens a local test page with three event rows.
[Study the source](https://github.com/bebraw/scalability_book/tree/main/labs/playwright-journey) or [download the standalone lab](/downloads/labs/playwright-journey.zip).

The test types `retry` in “Filter events”.
Of the three fixture rows, only `storage.retry` should remain visible.
Inspect the trace for both missing matches and rows that should have disappeared.
An empty list hides every unwanted row and still fails the check.

To adapt the test, replace the fixture URL with your project’s route and use the names your controls expose to assistive technology.
Choose rows with known matches and nonmatches.
Record a fast but incorrect result as a failure and keep its trace so you can see which row first differed from your prediction.

## Measure the energy cost of a change

Suppose an agent rewrites the event filter so the browser can update just the rows that changed.
The agent may try several patches and run the browser tests after each one.
Once you ship the change, every reader who filters the list runs the new code.
How often would readers have to use the filter for the energy savings to cover the work of changing it?

### What did it take to produce the change?

In the SWEnergy study, :citet[tripathy2026swenergy] ran four agent frameworks with two small language models on the same hardware.
They measured CPU and GPU energy above idle during attempts to resolve software issues.
With Gemma 3 4B, AutoCodeRover used about 9.4 times as much energy per run on average as OpenHands.
Across the study, the agents resolved almost none of the issues.
How useful is a low energy cost per attempt if you rarely get a working patch?

For your own comparison, record the attempts, including failed ones, from the first request through acceptance.
Include the builds and tests and say which machines your measurements cover.
If a remote model provider reports only tokens and fees, keep those figures alongside the local energy readings.
The energy used for remote inference remains unknown.

### What does it cost to run the code?

Two implementations can pass the same checks and use different amounts of energy.
In a preprint covering 878 LeetCode problems, :citet[islam2025energy] found that correct model-generated solutions often used more energy than the human-written reference solutions.
Those programming problems tell us little about the cost of updating a list in a browser.
For that, we can measure the interaction itself.

Cache state matters even before a reader applies the filter.
In a study of 100 websites across five countries, :citet[kalliola2026frontend] used Firefox Profiler on a MacBook with an M3 Pro chip.
For a visitor who accepts cookies and scrolls partway down the front page, they estimated an average of 4.36 milliwatt-hours (mWh) for a fresh load and 3.23 mWh for a subsequent load.
Those estimates cover front-end CPU energy on that machine.
To estimate energy across the whole system, you would also need evidence about the network and servers :citep[kalliola2025energy].

On supported hardware, select **Power** in [Firefox Profiler](https://profiler.firefox.com/) and record a visit with an empty cache.
Repeat with the cache warm, keeping the page, cookie choices and scrolling behavior the same.
Inspect the [power track](https://www.thegreenwebfoundation.org/news/carbon-emissions-in-browser-devtools-firefox-profiler-and-co2-js/) from navigation to the same visible milestone and record which components it covers.
Compare energy over that interval in mWh.
Peak power in watts tells you how quickly energy was used at one instant.

:::details[Optional exercise — Measure a frontend optimization]

1. Record a filter interaction on the original revision, then ask an agent to reduce the work needed to update the list.
2. Use the same event list and filter on both revisions.
   Check that the expected rows appear and the other rows disappear.
3. If one filter action is too short to measure reliably, replay a fixed sequence of filter and reset actions.
   Measure energy over the whole sequence in mWh.
4. Alternate revisions, keeping the browser, cache state, machine and background activity as consistent as possible.
   Start with five runs per revision and compare the medians and ranges.
   If you can measure only CPU time or transferred bytes, report that quantity and leave energy savings open.

If the browser transfers fewer bytes on the second run, what would the network record show if the browser reused a cached copy?
How would you check whether the edit itself shrank an asset?
:::
::label[measure-a-frontend-optimization]

### How often will people use the change?

Suppose the extra development work used 2 Wh and the change saves 0.1 mWh per completed filter action.
These are illustrative figures.
At 2,000 mWh divided by 0.1 mWh per action, it takes 20,000 actions to break even.
At 1,000 actions a day, that takes 20 days.
Would you expect the filter to stay in use that long?

That calculation assumes the saving holds across visits and other energy costs stay the same.
If the new filter sends a request to the server on every keystroke, what else would you need to measure?
