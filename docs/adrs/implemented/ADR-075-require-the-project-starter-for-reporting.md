# ADR-075: Require the project starter for reporting

**Status:** Implemented in the repository

**Date:** 2026-12-04

## Context and decision

When the [three-project starter](ADR-062-provide-a-course-starter-with-independent-phase-stubs.md) was optional, each team could organize its reports differently.
The instructor wants students to know where to record their work and graders to find the same evidence in the same place across teams.

Starting with requirement edition `2026-12-v8`, teams use the starter’s shared specifications and decision log and keep a README, architecture note and evidence index in each fresh phase directory.
Graders open `projects/<phase>/evidence/index.md` and follow its links to the evidence for the submitted revision.
Teams may link supporting material in any readable format.

A pilot student also asked how reviewers could tell which parts of a submission students wrote themselves.
The team includes one authorship note in its phase index, and each student includes one in their private phase portfolio.
Students identify exceptions beside a particular section or artifact when its authorship differs.
This lets a grader distinguish who drafted a claim from who checked it against evidence. [Authorship convention and examples](../../../specifications/project_procedures.md#authorship)

Teams can replace the Node stub, dependencies and tests when choosing their stack in Establish.
From `2026-12-v18`, teams can change stacks between builds without instructor approval.
The existing decision log captures their learning question, and the comparison explains which differences the switch might account for. [Common project contract](../../../specifications/00_common_project.md#where-your-design-can-differ)

## Alternatives and consequences

Continuing to accept a team-designed report layout would leave graders to locate the same records in different places.
Requiring the supplied Node implementation as well would restrict which technologies students can investigate.
A shared reporting structure gives reviewers a consistent starting point while preserving that choice.

## Implementation and verification

The [project procedures](../../../specifications/project_procedures.md#submit-one-evidence-bundle-per-phase) define the required layout.
The [rubric](../../../specifications/grading.md) applies the existing criteria to the linked evidence.
The [edition checks](../../../tests/course-requirements.test.ts) verify the archived contracts and the links from each checklist to its assigned edition.
