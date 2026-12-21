# Three-project starter

Starting with requirement edition `2026-12-v8`, use this starter for all three course projects.
If your run uses an earlier edition, follow its project brief.
Build the Work Activity Tracker in Establish, then build it afresh in Challenge and Compare.
Keep the shared specifications and decision records in their supplied locations.
Graders use each phase's README, architecture note and evidence index to run your submission and review its results.
The supplied Node server serves a static page.
You may replace the application code and tests with your chosen stack inside each phase directory.

## Start here

1. Unpack the starter into a directory you own and keep the original ZIP unchanged outside your working repository.
   The download's `starter-manifest.json` records source and contract revisions, working-tree changes, and file hashes.
   Keep it with your evidence; if a dirty flag is true, the named Git revision alone does not reproduce that draft download.
   When starting from a source checkout instead, record its full commit and any uncommitted starter changes before editing.
2. For a downloaded copy, initialize your repository at the extracted starter root before editing.
   Install Git if needed.

   ```sh
   git init
   git add .
   git commit -m "Start three fresh course projects"
   ```

   This records your pristine baseline.
   You can run these commands without a hosted Git account.

3. Read the [project introduction](https://scalableweb.dev/project/introduction/), [common contract](https://scalableweb.dev/project/), and [Establish brief](https://scalableweb.dev/project/establish/).
   If you have approval to work alone, see [Solo projects](https://scalableweb.dev/project/solo/).
   Record the requirement edition assigned to your course run in [the shared specification](specifications/application.md).
   The starter's contract revision identifies its preparation context; the instructor's assigned edition remains authoritative.
4. If you want to run the supplied stub, install the Node version in `projects/01-establish/.nvmrc` (24.22.1).
   Node includes npm.
   From the starter root, run these commands.

   ```sh
   cd projects/01-establish
   node --version
   npm test
   npm start
   ```

   Open <http://127.0.0.1:4177> and confirm that the starter page loads.
   Stop the server with Ctrl+C.
   `npm test` checks the supplied HTTP stub only; passing it does not establish any Work Activity Tracker behavior.
   If you choose a different stack, put its setup, run and validation commands in the [Establish README](projects/01-establish/README.md).

5. Before AI-assisted project work, obtain your run's published model and harness assignment from the instructor through the [course environment sheet](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md).
   The November 2026 Aalto pilot used GLM for Establish and Qwen for Challenge and Compare. [Establish setup](https://github.com/bebraw/scalability_book/blob/main/docs/course-environments/aalto-glm-codex-2026-11-16.md) · [Challenge and Compare setup](https://github.com/bebraw/scalability_book/blob/main/docs/course-environments/aalto-qwen-codex-2026-11-16.md)
   For spring 2027, use those guides or the companion launcher only if the published model, endpoint and agent setup match the pilot profile for your phase.
   Otherwise, follow your instructor’s setup instructions. [Companion launcher](https://scalableweb.dev/notebook/setup/#start-a-course-coding-project)
   You may keep OpenCode or another preferred harness with the assigned model and phase rules; record its actual configuration and verify its tools before substantive work.
   Verify the approved large-model route and one-agent configuration, with unapproved fallback and automatic delegation disabled or failing closed.
   A missing assignment is not permission to choose another model or pay for a service.

Record why you chose your stack in [the initial stack decision](docs/adrs/ADR-001-stack.md).
As behavior grows, adapt or replace the supplied smoke checks for the chosen routes and stack, and add the application acceptance checks.

## Use a project skill

In the active phase workspace, send your assigned agent one of the prompts below.
If the agent cannot find the named skill, open its link below and paste the instructions into the same chat with the relevant shared brief or record.

- [brief-task](.agents/skills/brief-task/SKILL.md): “Use `brief-task` with the restart requirement and our task list.
  Which brief should I hand off, and how can I check it?”
- [record-decision](.agents/skills/record-decision/SKILL.md): “Use `record-decision` to help me record why we chose this store.
  Does ADR-001 already cover it?”
- [check-behavior](.agents/skills/check-behavior/SKILL.md): “Use `check-behavior` to check T2 on this revision and record what happened.”
- [review-change](.agents/skills/review-change/SKILL.md): “Use `review-change` to review this diff against T2.
  Give me a case to check without editing files.”

These skills are optional.
Keep the same phase workspace and assigned model.
Note the skills you used with the phase's other agent configuration.

## Work together in Obsidian

Each teammate can clone the group's private project repository and choose **Open folder as vault** in Obsidian.
Select the starter root containing `projects/`.
If this is your first time using Obsidian, the diary tutorial shows how to open a folder and edit a note. [First-time setup with screenshots](https://scalableweb.dev/diary/#start-with-the-first-lecture)
Keep your personal diary and peer assessments in a separate vault.
This works with ordinary Markdown and Git, including a graphical Git client.

1. Pull the latest changes and open the evidence index for [Establish](projects/01-establish/evidence/index.md), [Challenge](projects/02-challenge/evidence/index.md) or [Compare](projects/03-compare/evidence/index.md).
2. Pick a question for the session.
   In Challenge, for example, what will happen if two clients try the same work-item transition at once?
   Each person predicts the outcome before the operator consults the agent.
   The challenger proposes a competing explanation.
   The validator runs the agreed check and explains whether the result supports the group's decision.
   Rotate roles as you work. [Shared engineering sessions](https://scalableweb.dev/project/procedures/#shared-engineering-sessions)
3. Have one teammate record the responsibilities, prediction, check, result and decision in the [decision log](docs/adrs/README.md) or AI-use log.
   Link that record from the phase evidence index. The recorder commits and pushes the changes so teammates can pull them and follow the evidence.

If the team changes between phases, give the new group its own private repository from the starter and bring over the permitted specifications and written reasoning.
Keep the previous group's repository with its original members.

At the source deadline, [package your current phase](#package-one-phase-for-submission) from the commit your team has agreed to submit.

**Aalto, spring 2027.** One teammate submits the frozen source archive and initial evidence through the group assignment for the current phase.
Each student submits their own portfolio through the separate individual assignment. [CS-E4770 in MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783)

## Your first working session

Aim for one checked result before attempting the whole application.
Work in `projects/01-establish`; open that directory as your coding-agent workspace and deliberately supply the shared specification and decision context.

1. Open your first Architecture Decision Record, [ADR-001](docs/adrs/ADR-001-stack.md).
   Write why you chose the stack, one risk and what would make you reconsider.
   A provisional choice is enough to begin.
   When a small task raises a design question, ask the agent, “What later work depends on this choice, and what other option could we take?” You decide what to record. [Worked example from the restart task](docs/adrs/README.md#does-this-task-need-an-adr)
2. Read the workspace requirements in the common contract and clarify the intended behavior in [application.md](specifications/application.md).
   The shared [tasks.md](tasks.md) shows how to split the first session into two agent handoffs: create and list a workspace, then keep it across a restart.
   To try a skill here, give the agent the two briefs from `tasks.md` and the [brief-task prompt](#use-a-project-skill).
   Look for a task ID and a check you can run yourself.
   Adapt and commit the briefs you plan to use.
   You can reuse the same task IDs in Challenge and Compare and record the order each build actually followed.
   Keep the rest of the required application visible as unfinished work.
3. Before you send the first brief, find your agent’s usage report.
   If it shows a running total, take an opening reading. [How to record token usage](#record-token-usage)
   Give the approved single agent the first brief and its check.
   Ask it to explain the intended behavior and proposed state owner before changing code, then add a focused check and update the setup instructions.
   Use a spare port and a fresh disposable store.
   For the restart task, restart the server with that same store.
4. Inspect the change and run the first check yourself before handing off the restart task.
   When you check persistence, enter a new name so a hardcoded fixture cannot pass.
   Ask for or make a correction if the result fails; preserve that failure in the task record.
5. In [A's evidence index](projects/01-establish/evidence/index.md), link the brief and record the actual model/harness, commands, observed result, correction, acceptance decision, and remaining limits.
   Record the input and output tokens you used up to that decision, including any retry.
   If your reading covers both T1 and T2, label it that way.
   Update [A's architecture note](projects/01-establish/architecture.md) to match the state owner you actually built.

This milestone is deliberately smaller than the complete product loop required by Establish.
Next, implement the work-item lifecycle and its activity events.
When checking the feed, create an item and start it so both events appear.
Choose the creation event type in the browser and confirm the creation stays visible and the transition disappears.
Finish the remaining common behavior and validation before collecting the required baseline measurements.
When you reach the workspace summary, try [clarifying a shift lead’s request](https://scalableweb.dev/chapters/scalable-development/#clarify-a-handover-request) before writing the agent brief.

### Record token usage

When you finish or stop a task, put the usage beside the check result in that phase’s evidence index.
Use the input and output counts from your agent’s session report when it provides them.
In OpenCode, you can run `opencode stats --project . --cost` before and after the task.
The difference measures that task if it was the only work in the project during that interval. [OpenCode CLI reference](https://opencode.ai/docs/cli/commands#stats)
If you only have a project or phase total, give its scope.
Don’t multiply a displayed generation rate by the task’s elapsed time: that includes time spent waiting for tools or review.
Mark missing counts as unavailable.
If the reported total excludes a retry, label it as a subtotal and say which attempt is missing.
If departmental pricing is unavailable, you can still report tokens.
In Compare, count each response once across the coordinator and all workers, including retries.

For example, in the course’s single-agent Qwen repair check, Codex reported **52,051 input tokens and 970 output tokens across 7 completed responses**.
The first assertion failed.
After the repair, the independent checks passed. [Recorded run and accounting details](https://github.com/bebraw/scalability_book/blob/e078f9c1e69b9bd70901d8316b242dd83106449a/docs/course-environments/aalto-qwen-codex-2026-11-16.md#verification-and-limits)

## Where work belongs

| Location                                                  | What it owns                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [specifications/](specifications/README.md)               | Shared behavioral intent, acceptance, clarifications, and course-contract references. |
| [tasks.md](tasks.md)                                      | Reusable agent briefs and checks, with the steps actually used in each build.         |
| [docs/adrs/](docs/adrs/README.md)                         | Consequential reasoning and its history, with phase-specific implementation evidence. |
| [projects/01-establish/](projects/01-establish/README.md) | Fresh A: approved large model, one coding agent at a time.                            |
| [projects/02-challenge/](projects/02-challenge/README.md) | Fresh B: approved small model, one coding agent at a time.                            |
| [projects/03-compare/](projects/03-compare/README.md)     | Fresh C: declared fleet, then the final comparison.                                   |

Each phase owns its code, configuration, tests, data, architecture note, and evidence.
The three runtime stubs start identically and import no shared application implementation.
There is no root npm workspace: run commands inside the selected phase.
The default port is 4177; use `npm start -- 4178` for a different port, or set `PORT` in your environment.
Run one stub at a time unless you deliberately assign different ports.

## Begin B and C cleanly

Leave the later phase directories untouched until their phases begin.
Compare them with the same retained starter ZIP before starting; if they changed during A, restore only the unused phase from that original ZIP after reviewing the differences.
Do not initialize B or C by copying the evolved A or B directory, its application tests, or its configuration.
If you use a generic scaffold or framework generator, record its version and use that version afresh inside each phase directory, keeping the course reporting files in place.

Carry forward behavioral specifications, decision history, written lessons, and permitted generic tooling under the [transfer policy](https://scalableweb.dev/project/procedures/#start-each-implementation-fresh).
While constructing a fresh implementation, keep agents focused on the active phase and share earlier reasoning without earlier source or implementation-specific tests.
The [agent instructions](AGENTS.md) document this boundary; they are not a filesystem sandbox.

Compare's required scaling and deployment experiment may select frozen A, B, or C.
Work in a separately identified experimental copy or branch, preserve the submitted baseline and its evidence, and follow the declared Compare configuration.
The [optional matched-pair probe](https://scalableweb.dev/project/procedures/#run-a-matched-single-agent-and-fleet-probe) likewise permits experimental copies of a frozen revision under its specific controls.
Neither exception permits using earlier application source to initialize fresh C.

The [packaging example below](#package-one-phase-for-submission) includes the shared specification and decision records at the frozen commit.
Open the phase evidence index in the extracted ZIP and follow its relative links to check that reviewers can read both.
Those files are your snapshots; you don’t need separate copies in `evidence/`.
For documents stored elsewhere, use a link reviewers can open at a specific commit or a dated export with its revision.
A link to `main` alone can show later changes.
Link each required result once and add the review and your response at the final evidence stage.
Add the team’s authorship note to the phase evidence index and your own note to your private portfolio. [Authorship examples](https://scalableweb.dev/project/procedures/#authorship)
Private diaries and individual portfolios stay outside the technical bundle.

## Package one phase for submission

Commit the phase’s source, setup instructions, tests and initial evidence.
From the starter root, choose `01-establish`, `02-challenge` or `03-compare`.
This example packages Compare with the shared tasks, specifications and decisions as they stood at the same commit.

```sh
phase=03-compare
revision=$(git rev-parse HEAD)
archive="../$phase-$revision.zip"
git archive --format=zip -o "$archive" "$revision" -- \
  "projects/$phase" tasks.md specifications docs/adrs README.md AGENTS.md starter-manifest.json
unzip -l "$archive"
```

Add any other committed files your phase needs, such as a root lockfile, a shared test fixture or an evidence attachment.
If you started from a source checkout, omit `starter-manifest.json` and include your recorded starter revision.
Check the listing for the chosen implementation and its evidence.
Keep credentials, private diaries and peer assessments out of the archive.

Unpack the ZIP in an empty directory and follow the setup instructions a reviewer will receive.
For the supplied Node stub, run:

```sh
review_dir=$(mktemp -d)
unzip -q "$archive" -d "$review_dir"
(cd "$review_dir/projects/$phase" && npm test)
```

For your implemented tracker, run its documented installation and acceptance checks from the extracted copy.
Give the full frozen commit ID with the ZIP.
In Compare, link to the submitted A and B records from your evidence index. [Source packaging requirements](https://scalableweb.dev/project/procedures/#package-the-source)
