import {
  legacyRubricVersion,
  rubricVersion,
  tenLectureRubric,
  nineLectureRubric,
  submittedDiaryRubric,
  type Course,
  type Phase,
} from "./course.ts";

const peerReviewVersion = "2026-12-v9";
export const requirementVersion = "2026-12-v21";
export type RequirementDocument =
  | "introduction"
  | "common"
  | "procedures"
  | "solo"
  | "learning-diary"
  | Phase
  | "grading";
export interface RequirementEntry {
  id: string;
  title: string;
  detail: string;
  document: RequirementDocument;
  anchor: string;
}
export interface EvidenceCheckpoint {
  id: string;
  status: "unindexed" | "located" | "missing";
  location: string;
}
export interface PhaseReference {
  phase: "establish" | "challenge";
  group: string;
  frozenRevision: string;
}
const entry = (
  id: string,
  title: string,
  detail: string,
  document: RequirementDocument,
  anchor: string,
): RequirementEntry => ({ id, title, detail, document, anchor });
const common = [
  entry(
    "behavior",
    "Application behavior and acceptance",
    "Workspaces, the three-stage work-item lifecycle and event recording, feed ordering and filters, summary, validation/errors, and restart persistence. Index the twelve acceptance-scenario results, tests and known defects.",
    "common",
    "4-common-acceptance-scenarios",
  ),
  entry(
    "source",
    "Minimal reproducible source",
    "Source, relevant tests, synthetic fixtures, manifests/lockfiles, migrations, setup scripts, example configuration and curated technical evidence. Exclude installed dependencies, .git, caches, reproducible output, weights, secrets and personal data; document necessary vendored/generated exceptions.",
    "common",
    "9-5-package-the-source",
  ),
  entry(
    "harness",
    "Supported setup and project harness",
    "Explain unpacking, prerequisites and pinned versions, dependency installation, configuration, fixture initialization, running and automated validation. Include AI instructions, readable maintained-specification and evolving decision-log snapshots, their use in the representative task, and the architecture note.",
    "common",
    "6-minimum-project-harness",
  ),
  entry(
    "configuration",
    "Development setup and data paths",
    "Identify implementation/commit and stack/storage/deployment. Link the exact course-configuration version or snapshot, confirm actual models, assignments, routes and environment, and record deviations. Refer to unchanged tool, capability, orchestration, resource and data-path details; add material exposed settings and mark unavailable fields honestly.",
    "common",
    "9-1-development-setup",
  ),
  entry(
    "effort",
    "Effort and representative AI-assisted work",
    "Elapsed and active human time, usage/cost/resource observations and gaps, consequential failures and interventions. Index one task brief, configuration, compact trace/checks, correction and acceptance decision; do not use an uncurated transcript as the main evidence.",
    "common",
    "9-2-effort-and-execution",
  ),
  entry(
    "baseline",
    "Shared workload and resource baseline",
    "Index the fixed fixture, seeded operation mix, adapter/boundary, warm-up and both measured profiles with all repetitions. Record deadlines, valid latency/counts, expected rejections versus failures, censored/unfinished outcomes, reconciliation, correctness and the consistent resource proxy.",
    "common",
    "7-1-shared-baseline-workload",
  ),
  entry(
    "architecture",
    "Architecture and data flow",
    "Diagram and explanation of the core event workflow plus the standard six-field ownership card in the phase index: entry points, state authority, public contracts, dependency direction, excluded responsibilities, and validation/acceptance. Link maintained intent, evolving decisions, phase-specific status and the operational path.",
    "common",
    "9-4-engineering-explanation",
  ),
  entry(
    "pressure",
    "Cumulative pressure and bounded claims",
    "Index the same primary-pressure procedure across A/B/C, the bounded B correctness/recovery case and C scaling response. State conditions, procedure, evidence, limits, signal, response and recovery; preserve repetitions and failures. Further scenarios are optional; retain the arrival-controlled procedure for applicable claims.",
    "common",
    "7-2-progressive-pressure-analysis",
  ),
  entry(
    "friction",
    "Friction and engineering reflection",
    "Index one concrete development bottleneck per phase, supporting observations, response/rationale, and a checked improvement or justified follow-up. The eight categories are prompts; no exhaustive commentary is required. Preserve both audits and distinguish observed outcomes from proposed improvements.",
    "common",
    "9-4-engineering-explanation",
  ),
  entry(
    "shared-session",
    "Engineering session and independent challenge",
    "Group route: rotating operator/challenger/validator and non-operator acceptance. Approved solo route: prediction before agent use, explicit operator/challenger/validator passes and an instructor discussion per phase. Index checks, acceptance and remaining uncertainty in the existing evidence.",
    "common",
    "shared-engineering-sessions",
  ),
  entry(
    "audit-response",
    "Bounded audit and author response",
    "Retain the incoming independent audit and author response. Solo students also audit an instructor-supplied frozen reference or assigned group, with separate setup/probe times, prior exposure, tools, checks and findings. Keep private assessment material outside the technical bundle.",
    "common",
    "10-bounded-cross-team-audit",
  ),
];
const phaseEntries: Record<Phase, RequirementEntry[]> = {
  establish: [
    entry(
      "a-fresh-model",
      "Fresh A and approved large-model single agent",
      "Start cleanly under the transfer policy. Use only the approved large-model inference route, fail closed on other routes/fallbacks, and run one coding agent without delegation; disclose consequential manual work.",
      "establish",
      "development-system-constraint",
    ),
    entry(
      "a-scope",
      "Closed product loop and starter decisions",
      "Describe the first closed loop and deferred scope. If using a starter, identify source/revision, material changes and inherited assumptions, with consequential choices in the decision log; review removals. The detailed keep/replace/remove/decide inventory is optional.",
      "establish",
      "implement-the-common-core",
    ),
    entry(
      "a-stack",
      "Stack hypothesis and revisit condition",
      "Explain suitability, learning question, assigned-model understanding and setup/operation/change risks; identify reversible choices, hardening dependencies and evidence for review.",
      "establish",
      "record-the-stack-hypothesis",
    ),
    entry(
      "a-claims",
      "Runtime and contributor claims",
      "Give two bounded claims with goal, pressure, range, boundary, constraints, first limit/signal, response, trade-off, evidence and one excluded dimension. Define the repeatable primary pressure; label projections.",
      "establish",
      "analyze-initial-scalability",
    ),
    entry(
      "a-ownership",
      "Capability ownership card",
      "Index the ownership card for the main event workflow.",
      "establish",
      "what-to-do-and-submit",
    ),
    entry(
      "a-reflection",
      "Large-model workflow reflection",
      "What worked, what needed smaller tasks/context/correction/manual work, and which limits belong to model, harness, hardware/environment or project? Tie interpretations to evidence.",
      "establish",
      "what-to-do-and-submit",
    ),
  ],
  challenge: [
    entry(
      "b-fresh-model",
      "Fresh B and approved small-model single agent",
      "Start cleanly; do not copy A source, implementation tests or configuration. Declare the approved small model and inference route, one-agent boundary, substantial manual work, stable stack or approved change and its confounding effect.",
      "challenge",
      "starting-conditions",
    ),
    entry(
      "b-architecture",
      "Architecture hypothesis and ownership",
      "Index B's architecture hypothesis and updated ownership card for the event workflow.",
      "challenge",
      "what-to-do-and-submit",
    ),
    entry(
      "b-pressure",
      "Repeat primary and investigate correctness or recovery",
      "Repeat the baseline and A's primary transformation. Investigate one bounded correctness or recovery case, reusing the engineering session: prediction, challenged assumption, checked outcome and acceptance. Further scenarios are optional; preserve projections and limitations.",
      "challenge",
      "apply-runtime-pressure",
    ),
    entry(
      "b-little-law",
      "Little's Law over one conserved window",
      "Identify a queue/pool/path in A or B; report L, completion rate and W for the same window, balance assumptions and approximate coherence. Interpret the boundary without claiming an unobserved cause or stability.",
      "challenge",
      "apply-runtime-pressure",
    ),
    entry(
      "b-response",
      "Justified response and new obligations",
      "Connect a failed assumption or limit to a response pattern; name its correctness, failure, operational or recovery obligation even when the response remains a hypothesis.",
      "challenge",
      "apply-runtime-pressure",
    ),
    entry(
      "b-case",
      "Incident-transfer activity reference",
      "Link the chapter 6 activity entry with its source, failed assumption, signal, response and recovery lesson relevant to B. Assess it through existing activity/diary criteria; no additional detailed project incident pressure map or reproduction is required.",
      "challenge",
      "apply-runtime-pressure",
    ),
    entry(
      "b-comparison",
      "A–B case comparison",
      "Compare behavior, architecture, tests/defects, audit friction, human/model effort, intervention and scope. Separate observations, possible and alternative explanations, practice/configuration effects and what the evidence cannot establish.",
      "challenge",
      "compare-the-two-single-agent-workflows",
    ),
  ],
  compare: [
    entry(
      "c-fresh-fleet",
      "Fresh C with real delegated work",
      "At least two independent instances/delegated executions, responsibilities and outputs, a handoff/integration/parallel branch, and review before acceptance. Use B's small model as the reference; declare permitted small/large models, role/task assignments and routing/fallback. Keep the primary stack where practical; fictional perspectives do not count.",
      "compare",
      "what-counts-as-a-fleet",
    ),
    entry(
      "c-plan",
      "Fleet plan, authority and coordination",
      "Task graph, model assignments and quality/time/cost hypothesis, tools/files, shared-state writers/readers/lifetime, identity and policy/budget/trace handoffs, validation, dependencies, integration owner, approvals and stop conditions. Record parallel work, duplication, blocked time, failures, actual model/route per attempt, aggregate usage/cost and its declared basis, and human review/correction.",
      "compare",
      "fleet-plan",
    ),
    entry(
      "c-trace",
      "Actual fleet-run evidence and debugging findings",
      "A compact redacted record of the actual fleet run, with relevant tasks/actors, handoffs, validation, integration, failure, correction and human intervention supporting at least two debugging findings and their limits. Curated logs or a table suffice; trace transformation, import and application views are optional.",
      "compare",
      "analyze-the-actual-fleet-run",
    ),
    entry(
      "c-pair",
      "Supplied matched single-agent/fleet analysis",
      "Index B–C case analysis and the activity analysis of supplied matched traces: provenance, brief, configurations, checks/outcomes, controls, time, human effort, resources, corrections and gaps. Label synthetic data and limits; supplied observations are not your own results or general effects. Your own matched pair is optional under the published frozen-revision, small-model, equal time/resource and intervention controls.",
      "compare",
      "supplied-matched-single-agent-fleet-analysis",
    ),
    entry(
      "c-workflow-model",
      "Workflow model",
      "Apply a relevant scalability law/formal model to coordination, sequential work, review capacity or accepted throughput; name assumptions and limits.",
      "compare",
      "compare-one-agent-with-the-fleet",
    ),
    entry(
      "c-application-model",
      "Separate application model",
      "Apply a law/model to an architecture decision under the selected pressure; variables, assumptions, calculation/reasoning, runtime evidence and what the model misses. This is separate from the workflow model.",
      "compare",
      "analyze-the-three-applications",
    ),
    entry(
      "c-response",
      "Implemented scaling response",
      "Preserve the accepted revision/baseline, implement the smallest justified response in A, B or C, hold workload/fixture/checks constant, rerun acceptance and pressure with all repetitions, compare outcomes/resources, and exercise the new failure/recovery obligation. Preserve unsuccessful results.",
      "compare",
      "implement-and-evaluate-one-scaling-response",
    ),
    entry(
      "c-deployment",
      "Realistic deployment and workload",
      "Deploy the chosen post-experiment revision outside the author's development process in an approved environment; rerun the shared baseline and report configuration, operation, local/deployed differences, first constraint and limits.",
      "compare",
      "validate-one-realistic-deployment",
    ),
    entry(
      "c-index",
      "Four indexed bundles with A/B record links",
      "Use sections for C/common implementation, fleet evidence, scaling/deployment and final decision. Link earlier A and B submissions and their evidence; one artifact can satisfy several requirements without duplicate archives.",
      "compare",
      "what-to-do-and-submit",
    ),
    entry(
      "c-decision",
      "Conditional A–B–C engineering decision",
      "Evidence matrix, target architecture and scaling trade-offs; observation versus inference/proposal, optional scope and confounders, chosen architecture/workflow under stated constraints, rejected alternatives, remaining human/operational ownership and next saturation signal/revisit measurement.",
      "compare",
      "final-comparison",
    ),
  ],
};
const octoberChecklist = {
  common,
  phases: Object.fromEntries(
    Object.entries(phaseEntries).map(([phase, entries]) => [
      phase,
      [
        ...entries,
        entry(
          `${phase}-solo`,
          "Approved solo route (when allocated)",
          "If the instructor allocated the solo route, index the phase-specific solo work, instructor check-in, incoming independent audit, outgoing reference audit and portfolio under the published solo equivalents. Group-route students mark this entry as not applicable with their allocation reference.",
          phase as Phase,
          "solo-route",
        ),
      ],
    ]),
  ) as Record<Phase, RequirementEntry[]>,
  rubric: legacyRubricVersion,
} as const;

const peerBenchmark = entry(
  "b-peer-benchmark",
  "Benchmark an unfamiliar implementation",
  "Link the Chapter 6 team entry comparing a released peer A or supplied reference with your own frozen A. Identify both revisions, matched workload, performance measure, completions and errors or timeouts. Include an explanation from the approved agent, the evidence you checked, remaining uncertainty and a next check for B.",
  "challenge",
  "benchmark-an-unfamiliar-implementation",
);
const novemberChecklist = {
  ...octoberChecklist,
  rubric: submittedDiaryRubric,
  common: common.map((item) =>
    item.id === "pressure"
      ? {
          ...item,
          detail:
            "Index the same primary-pressure procedure across A/B/C, the bounded B correctness or recovery case, and C's scaling response. Record conditions, evidence, limits, signal, response, and recovery. Keep all repetitions and failures. Further scenarios are optional. For claims about sustained demand, queue growth, or admission control, link the results from independently scheduled arrivals.",
        }
      : item,
  ),
  phases: {
    ...octoberChecklist.phases,
    challenge: octoberChecklist.phases.challenge.map((item) =>
      item.id === "b-case" ? peerBenchmark : item,
    ),
  },
} as const;
const procedureAnchors: Record<string, string> = {
  source: "package-the-source",
  harness: "set-up-a-reproducible-build",
  configuration: "development-setup",
  effort: "effort-and-execution",
  baseline: "shared-baseline-workload",
  architecture: "engineering-explanation",
  pressure: "investigate-one-pressure-across-builds",
  friction: "engineering-explanation",
  "shared-session": "shared-engineering-sessions",
  "audit-response": "audit-another-build",
};
const proceduresChecklist = {
  ...novemberChecklist,
  common: novemberChecklist.common.map((item): RequirementEntry => {
    if (item.id === "behavior") {
      return {
        ...item,
        anchor: "show-one-item-from-start-to-finish",
        detail:
          "Link a worked walkthrough or equivalent evidence showing how your design handles the work-item lifecycle, event recording, workspace and type filters, feed ordering, summary, errors and restart. Include your checks and known defects.",
      };
    }
    const anchor = procedureAnchors[item.id];
    if (!anchor) throw new Error(`Missing project procedure for ${item.id}`);
    return {
      ...item,
      document: "procedures",
      anchor,
      detail:
        item.id === "friction"
          ? "Link one observed development bottleneck, what you tried, the result or a justified next step. Retain the audits and distinguish observed outcomes from proposed improvements."
          : item.detail,
    };
  }),
} as const;
const phaseBriefChanges: Record<
  string,
  Partial<Pick<RequirementEntry, "title" | "detail">>
> = {
  "a-scope": {
    detail:
      "Describe the first working change and what you deferred. If you used a starter, identify its source, revision, material changes and inherited assumptions, and record consequential choices.",
  },
  "b-comparison": {
    title: "One consequential A–B difference",
    detail:
      "Identify one difference between your own A and B. Link evidence from both builds, explain why the difference matters, and give a plausible alternative explanation and a limit on the conclusion.",
  },
  "c-plan": {
    detail:
      "Show the task graph, outputs and checks, who may change what, model assignments and routing, integration owner and stop conditions. Explain shared-state or access-control handoffs where your fleet uses them. Link actual routes, resource costs and human review from the run.",
  },
  "c-pair": {
    detail:
      "Link the activity on the supplied single-agent and fleet traces. Identify provenance, what was controlled, checks and outcomes, effort, resources, corrections and gaps. Identify synthetic evidence and the limits of the comparison.",
  },
  "c-index": {
    title: "One evidence index with four sections",
    detail:
      "Link your implementation, fleet evidence, scaling and deployment experiment, and final decision. Reference the frozen A and B submissions and their evidence.",
  },
};
function revisedPhaseEntries(phase: Phase): RequirementEntry[] {
  return proceduresChecklist.phases[phase].map((item) => ({
    ...item,
    ...phaseBriefChanges[item.id],
  }));
}
const phaseBriefChecklist = {
  ...proceduresChecklist,
  phases: {
    establish: revisedPhaseEntries("establish"),
    challenge: revisedPhaseEntries("challenge"),
    compare: revisedPhaseEntries("compare"),
  },
} as const;
const compareCoreEntries: Record<string, RequirementEntry> = {
  "c-fresh-fleet": entry(
    "c-fresh-fleet",
    "Fresh C with two independent agent runs",
    "Start C fresh. Show the output and handoff from two independent runs, the integration check and human acceptance. Sequential runs qualify. Use B's small model as the reference and declare your actual assignments.",
    "compare",
    "what-counts-as-a-fleet",
  ),
  "c-plan": entry(
    "c-plan",
    "Fleet plan",
    "Name each task, approved model, permitted changes and expected output. Show who checks the handoff, when to stop and any fallback. Explain shared-state or access-control handoffs where they apply.",
    "compare",
    "fleet-plan",
  ),
  "c-trace": entry(
    "c-trace",
    "One checked fleet correction",
    "Link a redacted record showing the handoff, actual models and routes, what went wrong, the correction, the rerun and who accepted the result.",
    "compare",
    "analyze-the-actual-fleet-run",
  ),
  "c-workflow-model": entry(
    "c-workflow-comparison",
    "Measured B–C workflow comparison",
    "Compare accepted outcomes, elapsed time, human effort and model usage or cost. Include retries and review, state the accounting basis and gaps, and consider another explanation for the difference.",
    "compare",
    "compare-one-agent-with-the-fleet",
  ),
  "c-application-model": entry(
    "c-application-model",
    "Application model",
    "Apply a law or formal model to an application design decision. Show its variables, assumptions and reasoning alongside the measurements, and explain its limits.",
    "compare",
    "analyze-the-three-applications",
  ),
};
const compareCoreChecklist = {
  ...phaseBriefChecklist,
  phases: {
    ...phaseBriefChecklist.phases,
    compare: phaseBriefChecklist.phases.compare.map(
      (item) => compareCoreEntries[item.id] ?? item,
    ),
  },
} as const;
const starterChecklist = {
  ...compareCoreChecklist,
  common: compareCoreChecklist.common.map((item) => {
    if (item.id === "harness")
      return {
        ...item,
        detail:
          "Use the course project starter’s shared specifications, decision log and phase evidence index. In the phase README, explain setup and automated checks for your chosen stack. Link the agent instructions, specification and decision snapshots, their use in the representative task, and the phase architecture note.",
      };
    if (item.id === "effort")
      return {
        ...item,
        detail:
          "Include the team’s authorship note in the phase evidence index. Record elapsed and active human time, usage, costs or resource observations, gaps and consequential failures. For one task, link the brief, configuration, trace, checks, corrections and acceptance decision.",
      };
    return item;
  }),
  phases: {
    ...compareCoreChecklist.phases,
    establish: compareCoreChecklist.phases.establish.map((item) =>
      item.id === "a-scope"
        ? {
            ...item,
            detail:
              "Describe the first working change and what you deferred. Identify the course starter’s source and revision, material changes and inherited assumptions. Record why you kept or replaced its application stack.",
          }
        : item,
    ),
  },
} as const;
function peerReviewEntry(item: RequirementEntry): RequirementEntry {
  if (item.id === "audit-response")
    return {
      ...item,
      title: "Peer reviews and author response",
      anchor: "review-another-team-s-application",
      detail:
        "Link your comparison of one of your own ADRs with the frozen build, the evidence behind it and what you learned. Link the review you received and your response. Keep individual assessment private.",
    };
  return { ...item, detail: item.detail.replaceAll("audit", "review") };
}
const peerReviewChecklist = {
  ...starterChecklist,
  adrReview: true,
  common: starterChecklist.common.map(peerReviewEntry),
  phases: {
    establish: starterChecklist.phases.establish.map(peerReviewEntry),
    challenge: starterChecklist.phases.challenge.map(peerReviewEntry),
    compare: starterChecklist.phases.compare.map(peerReviewEntry),
  },
};
function sharedPhaseEntries(phase: Phase) {
  return peerReviewChecklist.phases[phase].filter(
    (item) => item.id !== `${phase}-solo`,
  );
}
const soloGuideChecklist = {
  ...peerReviewChecklist,
  soloGuide: true,
  common: peerReviewChecklist.common.map((item) =>
    item.id === "shared-session"
      ? {
          ...item,
          detail:
            "Link your prediction, the challenge to your reasoning, the check, your acceptance decision and any remaining uncertainty.",
        }
      : item,
  ),
  phases: {
    establish: sharedPhaseEntries("establish"),
    challenge: sharedPhaseEntries("challenge"),
    compare: sharedPhaseEntries("compare"),
  },
};
const teamReviewEntries = soloGuideChecklist.common.filter(
  (item) => item.id === "audit-response",
);
const earlierEditions = {
  "2026-10-v2": octoberChecklist,
  "2026-11-v1": octoberChecklist,
  "2026-11-v2": novemberChecklist,
  "2026-12-v1": novemberChecklist,
  "2026-12-v2": proceduresChecklist,
  "2026-12-v3": phaseBriefChecklist,
  "2026-12-v4": phaseBriefChecklist,
  "2026-12-v5": phaseBriefChecklist,
  "2026-12-v6": compareCoreChecklist,
  "2026-12-v7": compareCoreChecklist,
  "2026-12-v8": starterChecklist,
  [peerReviewVersion]: peerReviewChecklist,
  "2026-12-v10": soloGuideChecklist,
  "2026-12-v11": { ...soloGuideChecklist, textDiary: true },
  "2026-12-v12": {
    ...soloGuideChecklist,
    textDiary: true,
    rubric: nineLectureRubric,
  },
  "2026-12-v13": {
    ...soloGuideChecklist,
    textDiary: true,
    rubric: tenLectureRubric,
    taInspectsCompare: true,
    common: soloGuideChecklist.common
      .filter((item) => item.id !== "audit-response")
      .map((item) =>
        item.id === "friction"
          ? {
              ...item,
              detail:
                "Link one observed development bottleneck, what you tried, the result or a justified next step. Distinguish observed outcomes from proposed improvements.",
            }
          : item,
      ),
    phases: {
      establish: [...soloGuideChecklist.phases.establish, ...teamReviewEntries],
      challenge: [...soloGuideChecklist.phases.challenge, ...teamReviewEntries],
      compare: soloGuideChecklist.phases.compare.filter(
        (item) => item.id !== "c-pair",
      ),
    },
  },
} as const;
const projectEvidenceEdition = {
  ...earlierEditions["2026-12-v13"],
  rubric: rubricVersion,
} as const;
const archivedEditions = {
  ...earlierEditions,
  "2026-12-v14": projectEvidenceEdition,
  "2026-12-v15": {
    ...projectEvidenceEdition,
    common: projectEvidenceEdition.common
      .filter((item) => item.id !== "shared-session")
      .map((item) => {
        if (item.id === "architecture")
          return {
            ...item,
            detail:
              "Link your architecture note and diagram. Trace a real change, explain who keeps the item and events consistent and link the decision and check.",
            anchor: "explain-your-architecture",
          };
        if (item.id === "effort")
          return {
            ...item,
            title: "Effort, representative task and engineering session",
            detail:
              "Link phase time, human effort, usage or cost and gaps. One entry can cover the task and session: brief, configuration, roles, predictions, challenge, checks, failures or corrections, acceptance and remaining doubt. If recorded separately, link both here.",
          };
        return item;
      }),
    phases: {
      ...projectEvidenceEdition.phases,
      establish: projectEvidenceEdition.phases.establish.filter(
        (item) => item.id !== "a-ownership",
      ),
      challenge: projectEvidenceEdition.phases.challenge.map((item) =>
        item.id === "b-architecture"
          ? {
              ...item,
              title: "Architecture hypothesis",
              detail:
                "Link your prediction for B and the pressure test that checked it.",
            }
          : item,
      ),
    },
  },
} as const;
const previous = archivedEditions["2026-12-v15"];
const challengeFriction = previous.common.filter(
  (item) => item.id === "friction",
);
const updatedDetails: Record<string, string> = {
  configuration:
    "Link the course setup, confirm actual models and routes, and note deviations, fallbacks and relevant unknowns.",
  pressure:
    "Link your repeatable change to the workload, predictions, results and limits. Keep failed runs and label projections.",
  "a-claims":
    "Predict a runtime limit and a contributor difficulty. What would reveal each, and what would a response cost?",
  "b-little-law":
    "Use one boundary in A, B or the supplied example. Compare L and λW over the same window and check whether flow was balanced.",
  "b-comparison":
    "Link one A–B difference, a possible cause, an alternative and what you checked against code, a trace or another run. Explain what remains uncertain.",
  "c-decision":
    "Use one table to compare A, B and C. Explain your choice, a rejected alternative, operating responsibilities and what would change your mind.",
};
function simplifyEvidence(item: RequirementEntry): RequirementEntry {
  const detail = updatedDetails[item.id];
  return detail ? { ...item, detail } : item;
}
const checkedComparison = {
  ...previous,
  common: previous.common
    .filter((item) => item.id !== "friction")
    .map(simplifyEvidence),
  phases: {
    establish: previous.phases.establish.map(simplifyEvidence),
    challenge: [
      ...challengeFriction,
      ...previous.phases.challenge.filter(
        (item) => item.id !== "b-peer-benchmark",
      ),
    ].map(simplifyEvidence),
    compare: previous.phases.compare.map(simplifyEvidence),
  },
} as const;
const flexibleStack = {
  ...checkedComparison,
  phases: {
    ...checkedComparison.phases,
    challenge: checkedComparison.phases.challenge.map((item) =>
      item.id === "b-fresh-model"
        ? {
            ...item,
            detail:
              "Start cleanly; do not copy A source, implementation tests or configuration. Declare the approved small model and inference route, one-agent boundary and substantial manual work. If you switched stacks, link your learning question and explain how the switch affects the comparison.",
          }
        : item,
    ),
  },
} as const;
const flexibleHosting = {
  ...flexibleStack,
  phases: {
    ...flexibleStack.phases,
    compare: flexibleStack.phases.compare.map((item) =>
      item.id === "c-deployment"
        ? {
            ...item,
            detail:
              "Deploy the selected post-experiment revision outside your development process on a host your team chooses. Rerun the shared baseline and report configuration, operation, local/deployed differences, first constraint and limits.",
          }
        : item,
    ),
  },
} as const;
const flexibleGroups = {
  ...flexibleHosting,
  allowPairs: true,
  courseWideSoloApproval: true,
} as const;

export const requirementEditions = {
  ...archivedEditions,
  "2026-12-v16": checkedComparison,
  "2026-12-v17": checkedComparison,
  "2026-12-v18": flexibleStack,
  "2026-12-v19": flexibleHosting,
  "2026-12-v20": flexibleGroups,
  [requirementVersion]: {
    ...flexibleGroups,
    common: flexibleGroups.common.map((item) => {
      switch (item.id) {
        case "behavior":
          return {
            ...item,
            anchor: "what-must-a-reviewer-be-able-to-check",
            detail:
              "Link your specification and acceptance examples. Show a change and its history, selection across contexts, an independently checked overview, restart and safe failure. Include known defects.",
          };
        case "architecture":
          return {
            ...item,
            detail:
              "Link the architecture note and diagram. Trace a change, identify who keeps state and history consistent and show what a check confirmed or changed in your ADR.",
          };
        case "baseline":
          return {
            ...item,
            title: "Team benchmark and results",
            anchor: "measure-the-application",
            detail:
              "Link the workload decision, reproducible inputs, boundary and checks. Show repeated baseline and pressure results, variation, latency, throughput, resource use and unsuccessful outcomes. Explain changes in method and limits on comparison.",
          };
        default:
          return item;
      }
    }),
    phases: {
      ...flexibleGroups.phases,
      challenge: flexibleGroups.phases.challenge.map((item) =>
        item.id === "b-pressure"
          ? {
              ...item,
              detail:
                "Repeat A’s baseline and pressure. Challenge an assumption in the method and justify keeping or revising it. Link a bounded correctness or recovery case, your prediction, checked outcome and acceptance.",
            }
          : item,
      ),
      compare: flexibleGroups.phases.compare.map((item) =>
        item.id === "c-deployment"
          ? {
              ...item,
              detail:
                "Deploy the selected post-experiment revision on an external host you choose. Repeat your team’s baseline locally and on the host. Report configuration, operation, differences, first constraint and limits.",
            }
          : item,
      ),
    },
  },
} as const;
type RunEdition = Partial<Pick<Course, "requirements" | "rubric">>;
export function standardGroupSize(course: RunEdition, size: number) {
  return size === 3 || (size === 2 && "allowPairs" in requirementsFor(course));
}
export function usesPeerReview(course: RunEdition) {
  return "adrReview" in requirementsFor(course);
}
export function hasCrossTeamReview(course: RunEdition, phase: Phase) {
  return (
    phase !== "compare" || !("taInspectsCompare" in requirementsFor(course))
  );
}
export function requirementsFor(course: RunEdition) {
  const version =
    course.requirements ??
    (course.rubric === rubricVersion
      ? requirementVersion
      : course.rubric === tenLectureRubric
        ? "2026-12-v13"
        : course.rubric === nineLectureRubric
          ? "2026-12-v12"
          : course.rubric === legacyRubricVersion
            ? "2026-11-v1"
            : "2026-11-v2");
  const edition =
    requirementEditions[version as keyof typeof requirementEditions];
  if (!edition) throw new Error(`Unsupported requirement edition: ${version}`);
  return { version, ...edition };
}
export function checklistEntries(course: RunEdition, phase: Phase) {
  const edition = requirementsFor(course);
  return [...edition.common, ...edition.phases[phase]];
}
export const emptyChecklist = (
  course: RunEdition,
  phase: Phase,
): EvidenceCheckpoint[] =>
  checklistEntries(course, phase).map((r) => ({
    id: r.id,
    status: "unindexed",
    location: "",
  }));
export const requirementUrl = (
  version: string,
  document: RequirementDocument,
  anchor = "",
) =>
  `/project/requirements/${version}/${document}/${anchor ? `#${anchor}` : ""}`;

export function soloInstructionsUrl(course: RunEdition, phase: Phase) {
  const edition = requirementsFor(course);
  return "soloGuide" in edition
    ? requirementUrl(edition.version, "solo", phase)
    : requirementUrl(edition.version, phase, "solo-route");
}
