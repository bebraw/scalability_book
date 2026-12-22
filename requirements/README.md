# Versioned course requirements

The common contract, phase briefs, introduction and rubric in `specifications/` own the requirements.
The course interface's authored checklist in `shared/course-requirements.ts` summarizes where students should index their evidence; it does not replace those documents or determine grades.

Each course run stores a requirement edition on creation.
The instructor confirmed on 22 October 2026 that no existing course runs need preservation; `2026-10-v2` was the pre-course edition, with large-model Establish, small-model Challenge, and declared small/large or mixed-model fleets in Compare.
The `2026-10-solo-equivalence-v2` rubric retains standard group scoring and individually approved solo exceptions with the same numeric scoring and passing rules.
The public grading page covers the standard group criteria; [staff guidance](../docs/course-system.md#solo-assessment-equivalents) owns the exception assessment arrangements.
The pre-course scope review revises this unused edition in place: maintained specifications and an evolving decision log, focused pressure and friction evidence, required actual-run and supplied matched-trace analysis, and optional trace import, live pairs and additional pressures.
Students may use a supplied or custom benchmark runner under the same protocol and reference exact retained course configurations with actual-use confirmation and deviations.
Earlier unused requirement and rubric contracts have been removed.
Edition `2026-11-v1` updates the introduction to recommend a private Obsidian diary.
It retains the October deliverables, checklist and rubric.
Runs pinned to October keep their original introduction and setup link.
Edition `2026-11-v2` uses rubric `2026-11-individual-evidence-v3`.
It counts entries for seven distinct lectures across the course for the individual passing requirement.
Earlier editions retain their published rubric and scoring rules.
Before the first run, that edition was revised in place so the Chapter 6 team entry compares a released peer’s frozen Establish implementation with the team’s own.
The team benchmarks both builds and checks an approved agent’s explanation against evidence.
Edition `2026-12-v1` describes how to prepare and hand in the same work through the submission route announced by the instructor.
It shares the checklist, scoring and passing rules of `2026-11-v2`.
Edition `2026-12-v2` publishes a short common contract and a separate [project procedures](../specifications/project_procedures.md) reference for sessions, measurements, audits and submission.
Its checklist accepts a worked walkthrough or equivalent evidence of the required behavior in the team's design.
It retains the existing scoring and passing rules.
Edition `2026-12-v3` shortens the three phase briefs and groups the optional Compare experiments in the project procedures.
Teams explain one consequential difference between their own A and B, using evidence from both, an alternative explanation and a limitation.
The Chapter 6 benchmark still compares two frozen Establish builds.
The scoring and passing rules carry forward from `2026-12-v2`.
Edition `2026-12-v4` invites teams to consider an unfamiliar stack when choosing their Establish implementation and links to examples in the book.
It shares the evidence checklist and rubric of `2026-12-v3`.
Edition `2026-12-v5` reorganizes the student grading brief around passing, team project points and individual points.
It carries forward the assessment criteria, point allocations, passing rules and evidence checklist from `2026-12-v4`.
Edition `2026-12-v6` puts a first agent session in Establish and grades Compare on one checked fleet correction, a measured B–C workflow comparison and an application model.
A second debugging finding and a separate formal workflow model are optional.
The point allocations and passing thresholds carry forward from `2026-12-v5`.
Edition `2026-12-v7` clarifies how to test Establish with disposable data, check the feed filter in the browser and choose one repeatable runtime pressure after the shared baseline.
It carries forward the evidence checklist and rubric from `2026-12-v6`.
Edition `2026-12-v8` requires teams to use the course project starter for all three builds.
Reviewers begin at each phase’s evidence index, which links the team’s records and results for that revision.
Teams choose their application stack in Establish and can replace the supplied Node implementation.
Teams add an authorship note to the evidence index, and each student includes one in their private phase portfolio.
The scoring criteria and point allocations carry forward from `2026-12-v7`.
Edition `2026-12-v9` replaces the timed change task with a peer review based on one of the reviewing team’s own ADRs.
A trial change is optional.
The scoring rules carry forward from `2026-12-v8`.
Edition `2026-12-v10` collects the solo exceptions in a dedicated guide and removes the separate solo item from the shared evidence checklist.
The phase assignments and scoring rules stay the same.
Edition `2026-12-v11` requires text-only learning-diary entries and introduces one group meeting with the assigned TA per phase.
The introduction and its navigation omit the solo option.
The introduction summarizes the four hand-ins.
The procedures guide covers evidence updates, corrections and class access.
Students stay in their confirmed group across all three phases.
Groups continue with fewer members after a withdrawal.
The scoring rules and project checklist stay the same.
Edition `2026-12-v12` adds the [learning diary guide](../specifications/learning_diary.md).
Rubric `2026-12-diary-credit-v4` counts a submitted lecture only when the idea or connection earns a point.
Participation still earns its own point.
Edition `2026-12-v13` shortens the introduction and distinguishes the optional supplied trace exercise from the required correction in the team's own fleet run.
Teams exchange reviews in Establish and Challenge only.
In Compare, a TA inspects the frozen source and teams submit final evidence without an author response.
The approved solo route uses a supplied reference in Compare.
Rubric `2026-12-ten-lectures-v5` adds Lecture 10 to Compare.
Any seven lectures with writing credit count toward the minimum; the course maximum is 156.
Edition `2026-12-v14` uses rubric `2026-12-project-evidence-v6` to award project points for specific evidence.
It retains the v13 project checklist and diary minimum.
One confidential final assessment replaces the three scored assessments; the ordinary pass threshold is 60/120.
Edition `2026-12-v15` combines the representative task and open-ended engineering session in one checklist entry.
The architecture note and diagram replace the separate ownership card across all three builds.
It retains the v14 point allocations and measurement protocol.
Edition `2026-12-v16` makes the Lecture 6 peer benchmark exploratory and assesses a checked explanation of the team’s own A–B difference instead.
It allows a supplied Little’s Law example, limits the development bottleneck entry to B and distinguishes the C source freeze from the final experiment and deployment evidence.
Point allocations and passing rules are unchanged.
Edition `2026-12-v17` makes Lecture 9 a work-in-progress discussion and combines frozen C and final evidence in one team hand-in on the day of Lecture 10.
The evidence checklist and scoring rules carry forward from `2026-12-v16`.
Edition `2026-12-v18` lets teams change stacks between builds without approval.
They explain the learning question in the existing decision log and account for the switch in their comparison.
The application requirements, shared workload and scoring rules stay the same.
Edition `2026-12-v19` lets teams select their own deployment host without instructor approval.
The deployed baseline rerun, interpretation and scoring rules stay the same.
Edition `2026-12-v20` allows documented benchmark timeout changes and pairs after allocation or withdrawal without prior approval.
An initial solo approval carries forward for the same student.
Independent review arrangements remain phase-specific.
Edition `2026-12-v21` gives teams responsibility for their domain rules, acceptance examples and benchmark design.
The shared properties and assessment questions support different workloads.
Teams can reuse portable black-box checks and benchmarks across fresh builds.
The numerical rubric is unchanged.
Once a real run begins, its snapshots and checklist are immutable and later changes require a new edition.
The site builds readable archived briefs and Markdown downloads under `/project/requirements/<edition>/<document>/`.
Links among the briefs stay within their edition; links to supporting book concepts may follow the current book.

The build checks SHA-256 digests of every archived document and the serialized checklist.
It also checks the current edition against its owning documents, including the procedures reference.
A changed owner or archived checklist therefore fails the build instead of silently changing a run's contract.
The digests detect drift; they do not establish the quality or semantic completeness of an authored checklist.

To revise requirements:

1. Edit the owning documents and review the common and phase checklist against their complete deliverables and rubric.
2. Add the edition in `shared/course-requirements.ts` and make it `requirementVersion`.
   Retain earlier editions and their checklists.
3. Run `node scripts/snapshot-course-requirements.ts <edition>`.
   It creates a new directory and refuses to overwrite an existing edition.
   For an authorized pre-course revision, remove only the unused edition directory before regenerating it; never do this for an edition used by a real run.
4. Verify types, requirement/checklist tests, the affected course browser flow, build and HTML validation.
   Inspect the archived pages and their evidence links.
5. Commit the owner changes, new checklist and snapshots together before creating runs on that edition.

A change to the numerical rubric needs its own supported grading version; changing a checklist does not change scoring rules.
After the course begins, do not update an old manifest to bless edits to a run's contract.
