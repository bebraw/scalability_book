# ADR-071: Investigate performance in an unfamiliar codebase

**Status:** Implemented

Required hand-in: **Superseded by [ADR-090](ADR-090-assess-the-teams-own-comparison.md)** from `2026-12-v16`.

**Date:** 2026-12-01

## Context and decision

The original Challenge activity asked students to take a lesson from a published incident report and apply it to their tracker.
The instructor wanted students to practise taking over an unfamiliar project, measuring how it behaves and using an agent to help explain what they observe.
This changes the Chapter 6 activity defined in [ADR-049](ADR-049-focus-required-pressure-investigations-and-offer-extensions.md).

Starting with the spring 2027 run, teams use their frozen Establish build and a peer’s frozen Establish build.
Both implement the same tracker and are available by Lecture 6, after the Establish audit closes.
When a peer submission is unavailable, staff supply a frozen unfamiliar reference.

Teams compare a bounded workload under recorded conditions, use an approved agent to trace the relevant code and check its explanation against code or a further observation.
Similar results can support a finding.
Teams record the evidence, its limits and a next check for their own tracker in the existing Challenge evidence index.
They inspect peer source in a separate checkout under the course’s tool and data-sharing policy and carry their findings into fresh build B.
Individual reflections belong in the private diary. [Challenge brief](../../../specifications/02_challenge.md#benchmark-an-unfamiliar-implementation)

## Alternatives and consequences

Published incident reports remain optional examples of failures at production scale.
Using the peer tracker gives students both source they can inspect and a result they can try to reproduce.

Benchmarking during the audit’s thirty-minute change probe would mix time spent measuring performance with time spent attempting a code change.
The comparison fits the subsequent Challenge activity, when both frozen revisions can be revisited. [Audit protocol](../../../specifications/project_procedures.md#change-probe-protocol)

## Implementation and verification

The first-run Challenge brief and starter evidence index ask teams to record their benchmark and the explanation they checked.
Staff assess the activity with the existing lecture activity and diary criteria. [Challenge evidence index](../../../course-tools/project-starter/projects/02-challenge/evidence/index.md) · [Assessment rubric](../../../specifications/grading.md)
