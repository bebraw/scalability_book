# Reproducible development environments

Use this appendix when setup failures, hidden host state, inconsistent resource limits, or environmental drift make a project difficult to run or evaluate.
The [Friction chapter](/chapters/friction/) keeps the essential project rule—declare the supported environment and test it from a fresh checkout—while this appendix develops the distinctions and setup procedure in depth.
The [browser measurement procedures](#reproduce-browser-measurements) support the measurement principles introduced in the [Benchmarking chapter](/chapters/benchmarking/).
Use the [energy comparison](#measure-the-energy-cost-of-a-change) to weigh the cost of developing an optimization against the savings each time someone uses it.

## Treat the environment as a versioned input

A dependency lockfile does not describe the whole development environment.
Runtime and package-manager versions, system packages, local services, process startup and readiness, test hooks, browser or command-line tools, and supported operating-system, architecture, and resource assumptions can remain hidden on one workstation.
When another contributor, CI worker, or agent sandbox receives the same repository but cannot run its checks, the failure may reveal an implicit input, an incorrect support boundary, or an external or transient dependency.

For an agent, this state is part of the task rather than neutral background.
In an internal Anthropic experiment that held the Claude model, agent harness, and Terminal-Bench 2.0 task set constant, reported infrastructure-error rates fell from 5.8% under strict enforcement to 0.5% with uncapped resources across six configurations; above roughly three times the benchmark specification, additional headroom was also associated with solution strategies that could not succeed under tighter limits :citep[segato2026infrastructure].
For example, an agent might load an entire archive into memory where a teammate’s machine would need to process it in batches.
Record memory and CPU limits, how they’re enforced and any time limit.

Keep four related claims separate:

- **Setup automation** provides a bootstrap path, but that path may still be unpinned, stateful, or dependent on the network.
- A **[declared environment](/concepts/#reproducible-environment)** records and, where possible, pins the toolchain, dependencies, service definitions, configuration schema, seed-data revision, and supported platform and resource scope needed to reconstruct setup and run the baseline checks.
- **Hermetic execution** isolates an action from undeclared host state and external services and restricts it to declared inputs and controlled tools; running inside a container does not establish this by itself.
- A **[reproducible build](https://reproducible-builds.org/docs/definition/)** means that, given the same source, build environment, and build instructions, independent builders produce bit-for-bit identical copies of the specified artifacts.

[devenv](https://devenv.sh/) is one Nix-based example: it can declare packages, languages, tasks, services, processes, tests, hooks, profiles, and containers, while its lock file records external inputs.
It is an implementation example rather than evidence that one tool or Nix fits every project.
Across 17 historical Nixpkgs snapshots covering 709,816 package builds, :citet[malka2025functional] successfully rebuilt more than 99% of packages in each snapshot.
The share that produced bit-for-bit identical results ranged from 69% to 91% except in June 2020, when it fell to about 63% (Figure 7 in the study).
That result concerns package builds, not interactive development workflows or cross-platform equivalence, and shows that declared inputs alone do not guarantee bitwise-identical outputs.
Native setup scripts, development containers, and other environment managers can support the same project contract.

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

I value a development environment that is easy to bootstrap and safe to bootstrap again.
Setup should be idempotent: rerunning it should converge on the supported project state or report a clear incompatibility instead of accumulating hidden changes.
Without that property, stale dependencies and one-off repairs can eventually leave a project insecure or unable to run.

In my agent-assisted projects, remote CI has usually been too slow for the primary [feedback loop](/concepts/#feedback-loop): an agent can produce several changes during one cycle.
I use local validation during iteration and retain clean, independent CI where the acceptance risk justifies it.

I have tried to encode this approach in [Vibe Template](https://github.com/bebraw/vibe-template), whose [affected-guardrail decision](https://github.com/bebraw/vibe-template/blob/4428c4351b98769c4ba839d55bc32672ffe02c8b/docs/adrs/implemented/ADR-026-run-affected-guardrails-when-possible.md) documents the focused path and its fallbacks to broader validation.
The validation loop has several strengths:

1. **Run focused checks during ordinary iteration.** Select tests, diagnostics, and mutation targets from the affected files where the dependency information is reliable.
2. **Run a broader gate before accepting substantial work.** Use the project's baseline validation when a change crosses boundaries or the affected-file analysis may be incomplete.
3. **Reserve expensive checks for justified cases.** A full mutation run can be too costly for every iteration, so use it for high-risk changes, explicit audits, or scheduled validation.
4. **Retain CI where independence matters.** Larger projects still benefit from a clean remote environment before merge or deployment.
5. **Use containers when isolation earns its cost.** A container-based local run is safer when setup requires difficult system dependencies or could otherwise disturb the developer's machine.
   Simpler projects may not need that boundary.

Affected validation introduces its own obligation: the selector must recognize configuration changes, deleted files, shared dependencies, and other cases that should widen the check.
When the selector cannot tell which checks a change affects, run the project's baseline validation.

Give agents fast, trustworthy local feedback, and widen validation when the change's risk or scope requires it.

## Reproduce browser measurements

Suppose a page opens faster after a redesign, but readers still wait just as long to filter a list.
Where would you start and stop the clock to check each claim?

### Benchmark browser journeys with Playwright and Lighthouse

Server latency does not describe the whole user experience.
A browser still has to download resources, parse and execute JavaScript, calculate styles, lay out the page, paint it, and respond to input.
Three related tools expose different parts of that work:

- The browser's [Performance APIs](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API) can measure marks, durations, resources, and selected rendering events in the page itself.
- [Playwright](https://playwright.dev/) drives a real browser through a repeatable user journey and checks whether the expected behavior occurred.
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) audits a page in a controlled lab setup and reports performance metrics and diagnostics.

A Playwright test can check that filtering the event list produces the expected rows.
Its timer covers whatever steps the test runs.
To report a Web Vital, collect it using that metric's measurement rules.
A Lighthouse navigation audit can help explain a slow initial load.
To audit later interactions, Lighthouse user flows require automation with browser-control privileges outside the page.
If the question is when the reader can use a correctly filtered list, measure that interval and check the rows.

### Read two durations from one operation

Consider an invented observation of creating a work item in a seeded workspace, with no other clients active.
The checkpoints in :ref[table:operation-timer-boundaries] use the same browser clock.
These are illustrative values, not measured results or project targets.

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
Persistence and uniqueness would need separate checks.
To see how much that wait varies under these conditions, repeat the workload, retain failed checks, and report the distribution of durations.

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
**Median total** is the middle of the five elapsed times, including waits.
For **Longest JS slice (median)**, the workbench takes the longest measured stretch of row-building JavaScript in each trial and reports the middle of those five times.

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

Suppose the largest element on the page is a banner above the list.
Compressing the banner image might improve the page’s loading score without changing when readers can use the filter.
Which of the metrics in :ref[table:browser-vitals] would you expect the smaller image to affect?

| Reader’s question                             | Metric                                                          | What it measures                                                                                                |
| --------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| When did the largest eligible element appear? | [Largest Contentful Paint (LCP)](https://web.dev/articles/lcp)  | Time from navigation until the browser renders the largest eligible image, video or text block in the viewport. |
| Did the page move under my finger?            | [Cumulative Layout Shift (CLS)](https://web.dev/articles/cls)   | The highest unitless score for a burst of unexpected layout shifts during the visit.                            |
| How quickly did the page react to input?      | [Interaction to Next Paint (INP)](https://web.dev/articles/inp) | Time from input to the next paint for one of the slowest qualifying interactions during the visit.              |

::caption[Three Core Web Vitals and the questions they help investigate.]
::label[table:browser-vitals]

You can collect these metrics during real visits with the [web-vitals library](https://github.com/GoogleChrome/web-vitals).
A standard Lighthouse navigation audit has no reader clicking the filter.
Instead, [Total Blocking Time (TBT)](https://web.dev/articles/tbt) adds up the part of each long main-thread task that exceeds 50 ms during the measurement window.
For example, a 120 ms task contributes 70 ms to TBT.
Those 70 ms count even if nobody clicked during the task.

Even a quick response to a click can be misleading.
The browser might paint a spinner immediately and display the filtered rows a second later.
To measure the reader’s wait, start when they apply the filter and stop when the expected rows are visible and usable.
[Element Timing](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceElementTiming) can report when a supported, annotated element renders.
Check the rows and try opening a result to verify that the filter worked.

### Audit a representative page

For a public page, [PageSpeed Insights](https://pagespeed.web.dev/) runs Lighthouse remotely.
For a private page or a development server at `localhost`, open the page in Chrome and select **Developer Tools → Lighthouse**.
Use the same tool for both sides of the comparison.

1. Choose a page and name the task a reader wants to complete there.
2. Select the mobile profile and run the same URL five times without changing the application.
3. Record LCP, TBT, CLS, transferred bytes, and the overall performance score for every run.
4. Compare the median and range of each metric across the five runs.
5. If you control the page, choose one diagnostic, predict which metric should change and make one change.
   Repeat the five runs under the same conditions.
6. Did the result stand out from the variation between runs?
   If the median improves but the ranges overlap and the worst run comes after the change, report the lower median and the slower extreme.
   Repeat with the order alternated if the decision depends on a consistent improvement.
   What would you still need to measure to tell whether the reader’s task got easier?

The PageSpeed Insights result can include Lighthouse lab data and, for sufficiently popular public pages, field data derived from real Chrome visits.
Keep those sources separate: lab and field measurements use different populations and conditions.

For local audits, close unrelated applications where practical, run one audit at a time and keep the browser version, profile, URL and machine consistent.

Performance values vary even when the application has not changed because the browser, client hardware, resource contention, network, and server introduce noise.
:citet[hericko2021representative] found that five consecutive Lighthouse runs aggregated with the median greatly reduced variability in their experiment.

### Study a repeatable Playwright journey

PageSpeed Insights is convenient for navigation audits, but it cannot exercise a private or multi-step project flow.
The standalone Playwright lab separates a small event-filter fixture from the browser journey that exercises it, so you can inspect locators, interaction, assertions, and trace collection without first adapting the example to a framework.
[Study the source](https://github.com/bebraw/scalability_book/tree/main/labs/playwright-journey) or [download the standalone lab](/downloads/labs/playwright-journey.zip).

The test types `retry` in “Filter events”.
Of the three fixture rows, only `storage.retry` should remain visible.
It does not measure application loading, network behavior, or Web Vitals because it opens a local fixture.
After it passes, replace the fixture URL with the project's real route and adapt the accessible names.
Check which matching rows remain visible and which other rows disappear.
Inspect the trace to verify what was acted on and rendered, then use Lighthouse or another suitable performance tool separately; the flow can be correct but slow, or appear fast because it failed to perform the intended work.

For a repeatable CI gate, [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) can collect runs and assert a budget; measure the runner's normal variation before choosing its threshold.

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
