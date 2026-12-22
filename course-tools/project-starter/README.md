# Three-project starter

Build the **Work Activity Tracker** three times from scratch.
Choose one action with two plausible meanings. Decide what it should do and how to verify it after a restart.
The supplied server only serves a static page.

Use this starter from requirement edition `2026-12-v8` onward.
For earlier editions, follow your assigned brief.
Read the [project introduction](https://scalableweb.dev/project/), [common contract](https://scalableweb.dev/project/contract/) and [Establish brief](https://scalableweb.dev/project/establish/).
Approved to work alone?
See [Solo projects](https://scalableweb.dev/project/solo/).

## Start here

1. [Download the starter](https://scalableweb.dev/downloads/project/project-starter.zip) and keep the original ZIP unchanged outside your repository.
   Unpack it and open the directory containing `projects/`.
2. Before editing, save the original starter in Git.
   No hosted account is needed.

   ```sh
   git init
   git add .
   git commit -m "Start three fresh course projects"
   ```

3. Keep `starter-manifest.json` with your evidence.
   It records file hashes, source and contract revisions and any uncommitted changes.
   A dirty revision alone cannot reproduce the download.
   If starting from a source checkout, record the full commit and local changes instead.
4. Record your instructor’s assigned edition in [specifications/application.md](specifications/application.md).
   It takes precedence over the manifest’s contract revision.

### Try the supplied server

From the starter root, use Node.js 24.22.1 (see `.nvmrc` in each phase).
No dependency installation is needed.

```sh
cd projects/01-establish
node --version
npm test
npm start
```

Open <http://127.0.0.1:4177>.
Stop with Ctrl+C.
For another port, use `npm start -- 4178`.
The smoke test checks only the stub.
You can replace the stack and tests inside each phase.
Document your actual setup, run and acceptance checks in that phase’s README.

### Before using an agent

Get your instructor’s [model and harness assignment](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md).
If it’s missing, ask before proceeding.
Use the assigned model by default.
If the departmental service goes offline, the [spring outage policy](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md#spring-2027-if-the-department-model-goes-offline) allows a manual switch to an available model within the course data rules.
Match size and capability where possible.
Record when, why, which model and route, affected work, usage and comparison limits under **Setup and provenance**.
You can continue manually and ask staff for help.
No purchase is required.
Use the [companion launcher](https://scalableweb.dev/notebook/setup/#start-a-course-coding-project) or pilot guides ([Establish](https://github.com/bebraw/scalability_book/blob/main/docs/course-environments/aalto-glm-codex-2026-11-16.md), [Challenge and Compare](https://github.com/bebraw/scalability_book/blob/main/docs/course-environments/aalto-qwen-codex-2026-11-16.md)) only if the model, endpoint and setup match your assignment.
You may use OpenCode or another permitted harness.
Verify the actual route and tools, and disable unapproved fallback and delegation.

## Where work belongs

Open only the active phase as your agent workspace.
Run commands there.
The root npm commands only help prepare submissions. Each application has its own setup.

| Phase                                            | Agent setup                           | Evidence                                           |
| ------------------------------------------------ | ------------------------------------- | -------------------------------------------------- |
| [A · Establish](projects/01-establish/README.md) | Large model, one agent at a time      | [A index](projects/01-establish/evidence/index.md) |
| [B · Challenge](projects/02-challenge/README.md) | Small model, one agent at a time      | [B index](projects/02-challenge/evidence/index.md) |
| [C · Compare](projects/03-compare/README.md)     | Declared fleet, then final comparison | [C index](projects/03-compare/evidence/index.md)   |

Keep each phase’s code, configuration, tests, data, README, architecture note and evidence in its own directory.
Share [behavioral specifications](specifications/README.md), [task briefs](tasks.md) and [decision records](docs/adrs/README.md) deliberately.
Leave all reporting files in their supplied locations.

## Your first working session

Work in `projects/01-establish` with the approved single agent.

1. In [ADR-001](docs/adrs/ADR-001-stack.md), record your provisional stack choice, why you chose it, one risk and what would make you reconsider. [When does a task need an ADR?](docs/adrs/README.md#does-this-task-need-an-adr)
2. Describe your user, rule and acceptance example in [application.md](specifications/application.md).
   Record the alternative and its consequences in your decision log.
   Adapt and commit the two briefs in [tasks.md](tasks.md).
   Find your agent’s usage report and [record the starting counts](#record-token-usage) if it shows cumulative totals.
3. **T1: Try your chosen change.** Give the agent the first brief and check.
   Ask it to explain the behavior and where state will live before editing, then add a focused test and update setup instructions.
   Use a spare port and a fresh disposable store.
   Inspect the change and run the check yourself.
4. **T2: Keep it across a restart.** Give the second brief after checking T1.
   Restart with the same store and check the promised state and history.
   Preserve failures, corrections and reruns.
5. In [A’s evidence index](projects/01-establish/evidence/index.md), link the briefs and record the actual model, harness, commands, results, corrections, acceptance decision, token counts and remaining limits.
   Update the [architecture note](projects/01-establish/architecture.md) with the actual state owner.

One session can cover the representative task, the team's check and the decision to accept or revise the change.
See the [worked Establish index](docs/establish-example.md) and [good and excellent entries](/chapters/scalable-development/#what-makes-a-good-evidence-entry).

Complete your acceptance examples. Then [design a benchmark](https://scalableweb.dev/project/procedures/#measure-the-application) for a promise your users rely on.
Record why you chose that workload, run it under ordinary and increased pressure, and keep the checks and results.

### Record token usage

Record input and output tokens through acceptance or stopping, including retries.
In C, count each response once across the coordinator and workers.
For cumulative totals, subtract the opening reading only if no other work ran in that scope.
In OpenCode, use [`opencode stats --project . --cost`](https://opencode.ai/docs/cli/commands#stats) before and after the task.

Label combined totals (such as T1 and T2 together), partial counts and missing attempts.
Mark unavailable counts explicitly.
Never estimate from generation speed and elapsed time.
[Example: 52,051 input and 970 output tokens across seven responses, including a failed check and repair](https://github.com/bebraw/scalability_book/blob/e078f9c1e69b9bd70901d8316b242dd83106449a/docs/course-environments/aalto-qwen-codex-2026-11-16.md#verification-and-limits).

## Use a project skill

Optional: ask the assigned agent to use a skill, or paste its instructions into the same phase session if it can’t find them.
Record the skills used with your agent configuration.

- [brief-task](.agents/skills/brief-task/SKILL.md): “Use `brief-task` to turn the restart requirement into a brief and a check.”
- [record-decision](.agents/skills/record-decision/SKILL.md): “Use `record-decision` to check whether ADR-001 covers our storage choice.”
- [check-behavior](.agents/skills/check-behavior/SKILL.md): “Use `check-behavior` to check T2 and record the result.”
- [review-change](.agents/skills/review-change/SKILL.md): “Use `review-change` to review T2 without editing files.
  Give me a case to check.”

## Work together in Obsidian

Clone the team’s private repository and [open the starter root as a vault](https://scalableweb.dev/diary/#start-with-the-first-lecture).
Keep personal diaries and peer assessments separate.
You can also use any Markdown editor and Git.

Pull changes and open the phase evidence index. In [shared sessions](https://scalableweb.dev/project/procedures/#shared-engineering-sessions), everyone predicts the result before the operator consults the agent.
The challenger suggests another explanation and the validator runs the check.
Rotate roles.
Record responsibilities, prediction, check, result and decision in the index or link an existing log.
Commit and push.

## Begin B and C cleanly

Leave unused phases untouched.
Compare each with the original ZIP before starting.
Review differences and restore only the unused phase if needed.
Generate any generic scaffold afresh with the same recorded version.
Carry over permitted specifications, portable black-box checks and benchmarks, reasoning and generic tools under the [transfer policy](https://scalableweb.dev/project/procedures/#start-each-implementation-fresh).
Never copy earlier application code, implementation-specific tests or configuration. [Agent instructions](AGENTS.md) don’t enforce filesystem isolation.

If teammates change, start a new private repository from the starter and transfer only permitted context.
The original team keeps its repository.

For Compare’s scaling and deployment experiment, use a separate branch or copy of frozen A, B or C.
Preserve the baseline and use the declared Compare configuration.
The [optional matched probe](https://scalableweb.dev/project/procedures/#run-a-matched-single-agent-and-fleet-probe) also permits experimental copies.
Neither exception lets you seed fresh C with earlier source.

## Package one phase for submission

Commit source, setup instructions, tests and initial evidence.
One teammate prepares the ZIP and reviews it with the team before submitting.
Use **either** the optional helper or the manual steps below. Both work with any application stack.

### Check and prepare with the helper

From the starter repository root, use Node.js 24, npm, Git and `unzip` with `-Z1` support. No dependency installation is needed.
Choose `01-establish`, `02-challenge` or `03-compare`. Both commands read committed files at `HEAD`.
To select another commit, append its hash after the phase in both commands.

```sh
npm run submission:check -- 01-establish
npm run submission:prepare -- 01-establish
```

**Check** writes no files. Review warnings about uncommitted changes, unchanged templates, unfinished prompts and missing files linked from your Markdown reports.
Fix what you can, describe remaining gaps in the index, commit changes and check again.
The helper checks ordinary inline relative file links. Check headings, reference links and external evidence yourself.

**Prepare** repeats the checks and creates a new folder under `submissions/` each time:

- The **ZIP** contains the selected phase, shared specifications and ADRs, root README, agent instructions, task briefs, worked example and starter manifest when present.
- **preview.txt** lists the files, review notes and evidence index for your teammates.
- **manifest.json** records the full commit, ZIP size and SHA-256 digest, plus sizes and digests for each file.

Keep the preview and manifest for your own review. Nothing is uploaded.
Missing required reports, suspicious filenames, likely secrets and unsupported entries such as symlinks stop preparation.
Inspect any flagged file privately. If a real credential was committed, revoke it and consult staff before sharing the repository.
These checks can miss sensitive content and flag legitimate files. They cannot establish evidence quality or run your application.
If you need extra files outside the selected paths, use the manual route. The helper is intended for small archives and limits each command’s buffered output to 128 MiB.

### Package manually

From the starter root, set `phase` to `01-establish`, `02-challenge` or `03-compare`.
Include any additional committed files needed to run or review the phase.
For a source checkout, replace `starter-manifest.json` with your recorded starter revision file.

```sh
phase=03-compare
revision=$(git rev-parse HEAD)
archive="../$phase-$revision.zip"
git archive --format=zip -o "$archive" "$revision" -- \
  "projects/$phase" tasks.md specifications docs/adrs docs/establish-example.md README.md AGENTS.md starter-manifest.json
unzip -l "$archive"
```

### Verify either ZIP before submission

If you used the helper, set `archive` to the path of its ZIP. Inspect the file list and unpack into a fresh directory:

```sh
review_dir=$(mktemp -d)
unzip -q "$archive" -d "$review_dir"
```

In the extracted phase, run the documented installation and acceptance checks (`npm test` for the stub).
Follow links from the evidence index. The archive already includes shared records at the frozen revision.
Use commit-specific links or dated exports for external evidence.
Exclude secrets, private diaries, individual portfolios and peer assessments.

Submit the ZIP and full commit ID under the [packaging rules](https://scalableweb.dev/project/procedures/#package-the-source).
Add the [team authorship note](https://scalableweb.dev/project/procedures/#authorship) to the index and your own to your private portfolio.
For A and B, add the review and response at the final evidence stage.
For C, link the submitted A and B records and tie final results to the frozen submission.

**Aalto, spring 2027:** one teammate submits the group archive with initial evidence for A and B and with final evidence for C.
Each student submits their own portfolio separately in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).
