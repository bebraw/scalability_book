# Course Development Environments

This file defines the operational choices that must be published for each course run.
Model and agent products change faster than the book's architectural and measurement concepts, so the current assignments belong here rather than in permanent chapter prose.

Establish uses an approved large model, Challenge an approved small model, and Compare a declared fleet of small models, large models, or a mixture.
Large and small are relative course assignments; publish the model identities and size basis where exposed rather than assume a universal parameter threshold or capability ranking.
Both models may be hosted by the department, and both may be foundation models.
Hosting, serving configuration, context, and orchestration are recorded separately from model size.

## Spring 2027: if the department model goes offline

Start with the model assigned in MyCourses.
If the departmental service goes offline during project work, you may manually switch to a model you already have access to, including one you run locally.
This is an approved fallback for the outage.
You don’t need individual permission or a new subscription.
Keep automatic provider switching off and return to the assigned route once it’s available.

1. **Choose the closest available match.** Aim for similar size and coding capability: large for A, small for B, and the planned model for each role in C.
   If the closest available model differs or its size is undisclosed, say so.
   You can still use it.
   Keep one agent at a time across the team in A and B, and preserve C’s declared handoffs and checks.
2. **Check the route before sending work.** Keep the same tool permissions, budget and data restrictions.
   Use only services permitted by Aalto for the material involved.
   Personal access alone does not grant permission to upload student work. [Aalto AI services](https://www.aalto.fi/en/services/ai-services)
   Keep credentials, private records and other teams’ submissions out of the fallback session.
3. **Record the switch once** under **Setup and provenance** in the existing evidence index.
   Give the outage period, assigned and actual model, version if known, local or hosted route, affected tasks or fleet roles, and why you chose that match.
   Link the usual usage and cost record, including failed attempts.
   Mark unknowns and explain how the switch limits your comparison.

**Example (fictional):** “B, 8 February, 14:10–14:45 Helsinki time.
The department gateway stopped responding for Small-A.
We used Local-B v2 on a team laptop for the feed filter, then returned to Small-A.
Both support the same coding tools.
Local-B’s size is unknown.
See session 4 for time and tokens, including the failed request.
We can’t attribute the shorter wait to the model alone because the hardware changed too.”

**No alternative access?** Continue by hand where possible and record that work as usual.
If required agent work or a deadline is at risk, contact staff privately in MyCourses for a course-provided route or an extension.
Nobody needs to buy access, share an account or supply their own hardware.

## November 2026 pilot: model assignments and setup

**Model assignments confirmed 16 November 2026.**

| Phase     | Assigned model          | Development arrangement           | Setup status                                           |
| --------- | ----------------------- | --------------------------------- | ------------------------------------------------------ |
| Establish | `zai-org/GLM-5.3-Flash` | One coding agent                  | Verified direct Codex setup linked below               |
| Challenge | `Qwen/Qwen3.8-27B-FP8`  | One coding agent                  | Verified direct Codex setup linked below               |
| Compare   | `Qwen/Qwen3.8-27B-FP8`  | Qwen coordinator and Qwen workers | Verified coordinator and two-worker setup linked below |

Use [configuration `aalto-glm-codex-2026-11-16`](../docs/course-environments/aalto-glm-codex-2026-11-16.md) for the pilot's Establish coding agent: exact model `zai-org/GLM-5.3-Flash` through the Aalto gateway, with Codex CLI 0.154.0 and native delegation disabled.
The guide provides installation, the credential-free profile, a file-and-command setup check, evidence guidance, shared-resource expectations and support paths.
The pilot has no fixed GLM quota; students must use the shared departmental infrastructure considerately.
Keep personal notes private and report general problems through [the book issue tracker](https://github.com/bebraw/scalability_book/issues).
These guides provide a supported beginner path, not a mandatory harness.
The [guided project launcher](https://scalableweb.dev/notebook/setup/#start-a-course-coding-project) in the published `@scalableweb/companion@0.4.1` package sets up Codex for your phase, checks its tools on a disposable task, and opens it in your project directory.
Students may use OpenCode or another preferred harness with the assigned model and phase rules, recording the actual configuration and verifying its tools before substantive work.
The coding-agent setup is separate from the optional book assistant, which currently has no project file-editing or command-execution tools.

Use [configuration `aalto-qwen-codex-2026-11-16`](../docs/course-environments/aalto-qwen-codex-2026-11-16.md) for the supported Challenge and Compare setups.
Direct single-agent and two-worker coding checks passed with Codex CLI 0.154.0 and `model_reasoning_effort="none"`, with zero reported reasoning tokens.
The Compare profile permits the coordinator plus two concurrent workers, disables native further delegation and retains attributed session traces; workers share one project directory.
An active-worker cancellation check also stopped its local command; cancellation at the upstream inference service remains unverified.
The guide records setup, accounting, workspace boundaries and verification limits.
The [earlier Qwen proxy experiment](../docs/course-tooling.md#department-model-configuration) remains a separate configuration that explicitly disabled native thinking; these direct runs do not establish identical serving behavior.
The gateway metadata checked on 16 November still advertises this exact Qwen model as 27B with FP8 quantization and a 262,144-token context; the exact weight revision and usable context length have not been independently established.

Using the same Qwen model and serving settings in Challenge and Compare keeps model choice fixed while investigating coordination.
The fresh full builds still differ in experience and implementation decisions.
The supplied matched traces offer an optional comparison with the task and model held fixed.
The tables below remain the publication template for each run, including actual student setup results, deviations and private operational details.

## Publication rule

The instructor must complete and publish the table below before the affected project begins.
Give each published configuration a version, date and stable retained snapshot; keep earlier versions available when a configuration changes.
Students may reference unchanged fields through that exact version, but must confirm the models, routes and environment actually used and record deviations.
A phase does not begin until every student has a supported access path, a declared fallback for service failure, and a cost policy that does not require unannounced personal spending or hardware.

| Phase     | Required assignment before launch                                                                                                                                                                                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Establish | Approved large model and departmental or other supported endpoint; resolved revision and size basis where exposed; serving configuration; single-agent harness; context and tool limits; cost basis and access allocation; data-boundary policy; fallback and support contact                         |
| Challenge | Approved small model and supported endpoint; model-size comparison hypothesis; resolved revision and serving configuration; single-agent harness and enforcement rule; cost basis and access allocation; data-boundary policy; tool limits; fallback and support contact                              |
| Compare   | Approved fleet harness and permitted small/large model set; reference small-model configuration; role/task assignments and routing/fallback policy; maximum concurrent agents and aggregate budget; cost basis; isolation and external-action policy; trace export path; fallback and support contact |

The instructor should publish one filled table per course run with the following fields:

| Field                                                 | Establish       | Challenge       | Compare         |
| ----------------------------------------------------- | --------------- | --------------- | --------------- |
| Model and resolved revision or declared route         | To be announced | To be announced | To be announced |
| Model size basis and serving configuration            | To be announced | To be announced | To be announced |
| Role/task model assignment and routing policy         | One large model | One small model | To be announced |
| Agent harness and version                             | To be announced | To be announced | To be announced |
| Orchestration rule                                    | Single agent    | Single agent    | To be announced |
| Supported execution environment                       | To be announced | To be announced | To be announced |
| Student cost limit and provided credit                | To be announced | To be announced | To be announced |
| Inference pricing or departmental resource-cost basis | To be announced | To be announced | To be announced |
| Project-data egress and retention                     | To be announced | To be announced | To be announced |
| Tool, network, and external-action limits             | To be announced | To be announced | To be announced |
| Fallback when the assigned service is unavailable     | To be announced | To be announced | To be announced |
| Support and exception path                            | To be announced | To be announced | To be announced |

## Publish the course workflow

Before each phase begins, publish the operational details for the [group and submission workflow](00_introduction.md#groups-submissions-and-access).
Use one group record per phase and one private individual portfolio per student and phase.
Recommend the [Obsidian diary starter](https://scalableweb.dev/diary/).
Students can use any editor and submit diary entries as text only.
The [diary criteria](00_introduction.md#personal-notes-and-learning-diaries) apply whichever tool a student chooses.
The book's Teaching assistant is optional.
State the actual submission route separately from note-taking tools and the assigned coding-agent setup.

| Detail         | Required course-run decision                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Groups         | Where to register, group numbers, membership and confirmation dates; groups stay together across phases and continue with fewer members after a withdrawal.                                   |
| Submissions    | Locations and deadlines for the frozen implementation, review report, completed evidence bundle, and private individual portfolio; late-work and correction rules.                            |
| Class browsing | Assigned-reviewer access after the implementation deadline, course-only submission index opening after the review window, source and evidence access, and handling of approved exceptions.    |
| Peer reviews   | Reviewer assignments, common tool policy, report destination, and fallback for missing reports or access.                                                                                     |
| Assessment     | Published rubric version, feedback timing, group and individual score breakdowns, lectures with diary entries, project minimum, total and passing-status calculation, and correction history. |

Set up cross-team reviews for Establish and Challenge only.
In Compare, collect frozen code and final evidence in one team assignment, give the TA access and open class browsing after the deadline.
For spring 2027, collect separate permissions for assigned exchange and enrolled-class browsing.
Share only files cleared for that audience and supply an alternative when needed. [Student sharing rules](https://scalableweb.dev/project/deadlines/#can-i-study-another-team-s-code)
Keep the class browsing index focused on technical submissions.
Give teaching staff access to the private records needed for assessment and each student access to their own results.
Publish the live and remote participation paths and the completion and correction arrangements for [mandatory individual work](grading.md#mandatory-individual-work).
Record approved changes to an individual requirement alongside any points adjustment.
For the [optional Lecture 6 exercise](https://scalableweb.dev/project/challenge/#benchmark-an-unfamiliar-implementation), specify which frozen builds and read-only agent setup are approved after the review closes.
Teams without access can use their own builds.
Approve solo participation once for the course.
Confirm the workload, schedule, instructor discussion, independent human reviewer and outgoing review arrangements for each phase.
Announce whether the student will review another group or a frozen reference, along with the access and timing rules.
Use a frozen reference for Compare.
Release the assigned source or reference only after the student's implementation is frozen and the review window opens.
Keep model access and budgets supported for the solo student, and distinguish a check-in from an announced equivalent lecture activity.
Before launch, test the access paths as an author, a classmate, and an instructor, including access to a frozen source revision.

## Verify the assigned workflow

Before launch, run one small task with the published configuration and retain its trace.
For Establish and Challenge, confirm that automatic delegation and unapproved model routes are disabled or fail closed; one visible chat window is not evidence of one agent.
For Compare, verify child-task attribution, cancellation, usage accounting, workspace isolation, and trace export with the selected harness version.
For a mixed-model fleet, also verify that task/attempt evidence identifies the model actually used, routing and fallback remain within the published model set, and aggregate accounting includes every worker and retry.
Repeat this check after a material tool or routing change and record the change date.

## Comparison rules

- Choose and preflight the large Establish and small Challenge configurations; publish the size basis and hypothesis without promising that the larger model always produces better results.
- Use the Challenge small model as the fleet reference; permit approved large-model and mixed-model fleets with declared assignments and quality, time, and cost hypotheses.
- Supply matched single-agent/fleet traces with the same small model and fixed routing policy, provenance, brief, checks, outcomes and accounting limits.
  Label synthetic teaching data and its evidential limits.
  Keep an optional student-run pair under those same matching rules and resource limits.
  An optional small-only/mixed-fleet pair holds the task graph fixed and varies one model assignment within the existing rehearsal budget.
- When B and C also differ in model assignment, describe their full builds as development-system cases rather than attribute the difference to orchestration alone.
- If a model, route, harness, or hardware allocation changes, record the actual configuration and narrow the comparison claim.
- Record departmental allocations, shared-service contention, and student hardware where relevant; avoid raw latency rankings across unequal serving conditions.
- Manual implementation remains legitimate and must be reported; access failure should not pressure students to conceal work or buy an unapproved service.
- When the assigned tool does not expose a requested configuration field, record it as unavailable rather than estimating it.

This operational sheet may change between course runs.
The behavioral specification, evidence categories, and assessment rubric should remain stable unless a revision is announced before students begin the affected phase.
