import type { GroupFormation } from "./course-formation.ts";
import type {
  EvidenceCheckpoint,
  PhaseReference,
} from "./course-requirements.ts";
// Runs pin the published rubric and requirement edition.
export const phases = ["establish", "challenge", "compare"] as const;
export type Phase = (typeof phases)[number];
export const legacyRubricVersion = "2026-10-solo-equivalence-v2";
export const submittedDiaryRubric = "2026-11-individual-evidence-v3";
export const nineLectureRubric = "2026-12-diary-credit-v4";
export const tenLectureRubric = "2026-12-ten-lectures-v5";
export const rubricVersion = "2026-12-project-evidence-v6";
export const hasTenLectures = (rubric: Course["rubric"]) =>
  rubric === tenLectureRubric || rubric === rubricVersion;
export const lectureCount = (rubric: Course["rubric"], phase: Phase) =>
  hasTenLectures(rubric) && phase === "compare" ? 4 : 3;
export const totalLectures = (rubric: Course["rubric"]) =>
  phases.reduce((n, phase) => n + lectureCount(rubric, phase), 0);
export const individualMaximum = (rubric: Course["rubric"], phase: Phase) =>
  lectureCount(rubric, phase) * 3 + (rubric === rubricVersion ? 0 : 12);
export const usesCourseMinimum = (rubric: Course["rubric"]) =>
  rubric !== legacyRubricVersion;
export const individualWorkMinimums = { lectures: 7 } as const;
const priorCommonCriteria = [
  ["Required behavior and correctness", 6],
  ["Reproducible setup and operation", 4],
  ["Scalability evidence and reasoning", 5],
  ["Architecture and change capacity", 3],
  ["Responsible development workflow", 2],
] as const;
const priorPhaseCriteria = {
  establish: [
    ["Single-agent workflow and project harness", 4],
    ["Baseline and bounded claims", 4],
    ["Ownership and reflection", 2],
  ],
  challenge: [
    ["Fresh and comparable implementation B", 3],
    ["Architecture, friction and pressure", 5],
    ["A–B interpretation", 2],
  ],
  compare: [
    ["Fleet, integration and trace", 3],
    ["Applied scaling and deployment", 5],
    ["Final engineering judgment", 2],
  ],
} as const;
const commonCriteria = [
  ["Working application", 5],
  ["Reproducible setup", 2],
  ["Scalability", 6],
  ["Architecture", 5],
  ["Development workflow", 2],
] as const;
const phaseCriteria = {
  establish: [
    ["Controlled development baseline", 2],
    ["Baseline and predictions", 5],
    ["Ownership and reflection", 3],
  ],
  challenge: [
    ["Comparable build", 2],
    ["Architecture under pressure", 5],
    ["A–B comparison", 3],
  ],
  compare: [
    ["Fleet and integration", 3],
    ["Scaling and deployment", 4],
    ["Final decision", 3],
  ],
} as const;
export const individualCriteria = [
  ["Evidence-based self-assessment", 3],
  ["Useful peer feedback", 3],
  ["Response and group reflection", 3],
  ["Reliable contribution and shared ownership", 3],
] as const;
export const lectureCriteria = [
  ["Live or equivalent remote participation", 1],
  ["Concrete idea in diary", 1],
  ["Connection to evidence or decision", 1],
] as const;
export function projectCriteria(phase: Phase, rubric: Course["rubric"]) {
  if (rubric !== rubricVersion)
    return [...priorCommonCriteria, ...priorPhaseCriteria[phase]];
  return [...commonCriteria, ...phaseCriteria[phase]];
}
export const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export interface Student {
  id: string;
  number: string;
  name: string;
  login: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  enrollment?: Enrollment;
}
export interface Enrollment {
  enrolledAt: string | null;
  lateAt: string | null;
  catchUp: string;
  reason: string;
  withdrawal?: {
    at: string;
    resolution: string;
    reviewedAt: string | null;
  };
}
export interface Group {
  id: string;
  members: string[];
  name?: string;
  exception?: string;
  proposal?: string;
  route?: "solo";
}
export interface PhaseSetup {
  freezeAt: string;
  auditAt: string;
  evidenceAt: string;
  groups: Group[];
  audits: { from: string; to: string }[];
  published: boolean;
  formation?: GroupFormation;
}
export interface Adjustment {
  student: string;
  phase: Phase;
  lectureMinimum: number;
  assessmentMinimum: number;
  contributionMinimum: number;
  availablePoints: number;
  reason: string;
}
export interface CourseAdjustment {
  student: string;
  phase: "course";
  lectureMinimum: number;
  availablePointsByPhase: Record<Phase, number>;
  reason: string;
}
export interface Course {
  requirements?: string;
  nextGroupNumber?: number;
  id: string;
  name: string;
  rubric:
    | typeof rubricVersion
    | typeof tenLectureRubric
    | typeof nineLectureRubric
    | typeof submittedDiaryRubric
    | typeof legacyRubricVersion;
  staff: string[];
  students: Student[];
  phases: Record<Phase, PhaseSetup>;
  adjustments: (Adjustment | CourseAdjustment)[];
}
export interface Envelope<T = unknown> {
  key: string;
  courseId: string;
  kind: string;
  value: T;
  revision: string;
  updatedAt: string;
  actor: string;
}
export type RecordHistory = Pick<
  Envelope,
  "key" | "value" | "revision" | "updatedAt" | "actor"
> & { reason: string };
export interface Submission {
  requirements?: string;
  checklist?: EvidenceCheckpoint[];
  finalEvidence?: {
    index: string;
    files: string[];
    checklist: EvidenceCheckpoint[];
    references: PhaseReference[];
  };
  phase: Phase;
  group: string;
  members: string[];
  repository: string;
  commit: string;
  archive: string;
  setup: string;
  evidence: string;
  response: string;
  frozenAt: string | null;
  frozenRevision: string | null;
  submittedAt: string | null;
}
export interface Portfolio {
  authorship?: string;
  phase: Phase;
  student: string;
  lectures: {
    mode: "live" | "remote" | "missing";
    participation: string;
    idea: string;
    connection: string;
  }[];
  self: string;
  peers: string;
  reflection: string;
  contribution: string;
  files: string[];
  submittedAt: string | null;
}
export const hasDiaryEntry = (entry: Portfolio["lectures"][number]) =>
  Boolean(entry.idea.trim() || entry.connection.trim());
export const hasAssessmentEvidence = (portfolio: Portfolio) =>
  Boolean(
    portfolio.self ||
    portfolio.peers ||
    portfolio.reflection ||
    portfolio.contribution,
  );
export interface Audit {
  phase: Phase;
  from: string;
  to: string;
  targetRevision: string;
  report: string;
  submittedAt: string;
  reference?: {
    repository: string;
    commit: string;
    setup: string;
    probe: string;
  };
}
export interface Grade {
  phase: Phase;
  subject: string;
  scores: number[];
  feedback: string;
  evidenceRevision: string | null;
  missing: boolean;
  reason?: string;
  reviewRevision?: string | null;
  auditRevision?: string | null;
}
export interface CourseFile {
  purpose?: "source" | "evidence";
  id: string;
  phase: Phase;
  scope: "technical" | "private";
  owner: string;
  name: string;
  bytes: number;
  sha256: string;
  uploadedAt: string;
}
export interface Result {
  provisional?: number;
  explanation?: string;
  earned: number;
  available: number;
  percentage: number;
  pending: string[];
  unmet: string[];
  grade: number | null;
  status: "pending" | "fail" | "pass" | "withdrawn";
  breakdown: {
    phase: Phase;
    project: number | null;
    lecture: number | null;
    completed: number | null;
    assessment: number | null;
    contribution: number | null;
    published: boolean;
  }[];
}
export const recordKey = (
  course: string,
  kind: string,
  phase = "",
  subject = "",
) => [course, kind, phase, subject].filter(Boolean).join(":");
export const emptyPortfolio = (
  phase: Phase,
  student: string,
  rubric: Course["rubric"] = rubricVersion,
): Portfolio => ({
  phase,
  student,
  lectures: Array.from({ length: lectureCount(rubric, phase) }, () => ({
    mode: "missing",
    participation: "",
    idea: "",
    connection: "",
  })),
  self: "",
  peers: "",
  reflection: "",
  contribution: "",
  files: [],
  submittedAt: null,
});
export function groupFor(
  course: Course,
  phase: Phase,
  student: string,
  submissions: Submission[] = [],
) {
  return (
    submissions.find(
      (s) => s.phase === phase && s.frozenAt && s.members.includes(student),
    )?.group ??
    course.phases[phase].groups.find((g) => g.members.includes(student))?.id
  );
}
const sum = (scores: number[]) => scores.reduce((a, b) => a + b, 0);
function countedLectures(
  rubric: Course["rubric"],
  grade?: Grade,
  portfolio?: Portfolio,
) {
  if (!grade) return null;
  if (usesCourseMinimum(rubric)) {
    if (!portfolio?.submittedAt) return 0;
    return portfolio.lectures.filter((entry, index) => {
      if (!hasDiaryEntry(entry)) return false;
      if (rubric === submittedDiaryRubric) return true;
      const [, idea, connection] = grade.scores.slice(index * 3, index * 3 + 3);
      return idea === 1 || connection === 1;
    }).length;
  }
  return [0, 3, 6].filter((i) => sum(grade.scores.slice(i, i + 3)) === 3)
    .length;
}
export function adjustmentFor(course: Course, student: string, phase: Phase) {
  return course.adjustments.find(
    (a) =>
      a.student === student &&
      a.phase === (usesCourseMinimum(course.rubric) ? "course" : phase),
  );
}
export function availableIndividualPoints(
  adjustment: Adjustment | CourseAdjustment | undefined,
  phase: Phase,
  rubric: Course["rubric"],
) {
  return adjustment?.phase === "course"
    ? adjustment.availablePointsByPhase[phase]
    : (adjustment?.availablePoints ?? individualMaximum(rubric, phase));
}
export function calculateResult(
  course: Course,
  student: string,
  submissions: Submission[],
  portfolios: Portfolio[],
  projects: Grade[],
  individuals: Grade[],
  includeUnpublished = false,
  final?: { submitted: boolean; decision?: { grade: number; reason: string } },
): Result {
  const pending: string[] = [],
    unmet: string[] = [];
  let earned = 0,
    available = 90;
  const pooled = usesCourseMinimum(course.rubric);
  const breakdown = phases.map((phase) => {
    const published = course.phases[phase].published;
    const group = groupFor(course, phase, student, submissions);
    const project =
      published || includeUnpublished
        ? projects.find((g) => g.phase === phase && g.subject === group)
        : undefined;
    const individual =
      published || includeUnpublished
        ? individuals.find((g) => g.phase === phase && g.subject === student)
        : undefined;
    const portfolio = portfolios.find(
      (p) => p.phase === phase && p.student === student,
    );
    const adjustment = adjustmentFor(course, student, phase);
    available += availableIndividualPoints(adjustment, phase, course.rubric);
    const offset = lectureCount(course.rubric, phase) * 3;
    const projectPoints = project ? sum(project.scores) : null;
    const lecture = individual ? sum(individual.scores.slice(0, offset)) : null;
    const completed = countedLectures(course.rubric, individual, portfolio);
    const assessment =
      individual && course.rubric !== rubricVersion
        ? sum(individual.scores.slice(offset))
        : null;
    const contribution =
      assessment === null ? null : (individual?.scores[offset + 3] ?? null);
    earned += (projectPoints ?? 0) + (lecture ?? 0) + (assessment ?? 0);
    if (projectPoints === null)
      pending.push(`${title(phase)} project assessment`);
    else if (projectPoints < 10)
      unmet.push(`${title(phase)} project: ${projectPoints}/30; needs 10`);
    if (individual === undefined)
      pending.push(`${title(phase)} individual assessment`);
    else if (!pooled && adjustment?.phase !== "course") {
      if ((completed ?? 0) < (adjustment?.lectureMinimum ?? 2))
        unmet.push(
          `${title(phase)}: ${completed}/3 completed lecture activities; needs ${adjustment?.lectureMinimum ?? 2}`,
        );
      if (
        !portfolio?.submittedAt ||
        (assessment ?? 0) < (adjustment?.assessmentMinimum ?? 6)
      )
        unmet.push(
          `${title(phase)} self/peer assessment: submitted work and ${adjustment?.assessmentMinimum ?? 6}/12 required`,
        );
      if ((contribution ?? 0) < (adjustment?.contributionMinimum ?? 1))
        unmet.push(
          `${title(phase)} contribution: needs ${adjustment?.contributionMinimum ?? 1}/3`,
        );
    }
    return {
      phase,
      project: projectPoints,
      lecture,
      completed,
      assessment,
      contribution,
      published,
    };
  });
  const percentage = (100 * earned) / available;
  if (course.students.find((s) => s.id === student)?.enrollment?.withdrawal)
    return {
      earned,
      available,
      percentage,
      pending: [],
      unmet: [],
      grade: null,
      status: "withdrawn",
      breakdown,
    };
  if (pooled && breakdown.every((row) => row.completed !== null)) {
    const adjustment = course.adjustments.find(
      (a) => a.student === student && a.phase === "course",
    );
    const lectures = breakdown.reduce(
      (total, row) => total + (row.completed ?? 0),
      0,
    );
    const lecturesRequired =
      adjustment?.lectureMinimum ?? individualWorkMinimums.lectures;
    if (lectures < lecturesRequired)
      unmet.push(
        `Diary entries: ${lectures}/${totalLectures(course.rubric)}; needs ${lecturesRequired} across the course`,
      );
  }
  if (!pending.length && percentage < 50)
    unmet.push("Total below 50% of available points");
  const provisional = pending.length
    ? null
    : unmet.length
      ? 0
      : percentage >= 90
        ? 5
        : percentage >= 80
          ? 4
          : percentage >= 70
            ? 3
            : percentage >= 60
              ? 2
              : 1;
  const calibrate = course.rubric === rubricVersion;
  const options =
    calibrate && provisional
      ? calibrationOptions(earned, available, provisional)
      : [];
  const decision = final?.decision;
  const applied =
    options.length === 2 &&
    final?.submitted &&
    decision &&
    options.includes(decision.grade)
      ? decision
      : undefined;
  if (calibrate) {
    if (!final?.submitted) pending.push("Final self- and peer-assessment");
    else if (options.length === 2 && !applied)
      pending.push("Instructor boundary review");
  }
  const status = pending.length ? "pending" : unmet.length ? "fail" : "pass";
  return {
    earned,
    available,
    percentage,
    pending,
    unmet,
    ...(calibrate && provisional !== null ? { provisional } : {}),
    ...(applied ? { explanation: applied.reason } : {}),
    grade: pending.length ? null : (applied?.grade ?? provisional),
    status,
    breakdown,
  };
}
export function calibrationOptions(
  earned: number,
  available: number,
  grade: number,
) {
  const options = [grade];
  if (grade > 0)
    for (const upper of [2, 3, 4, 5]) {
      const threshold = Math.ceil((available * (upper + 4)) / 10);
      if (
        Math.abs(earned - threshold) <= 2 &&
        (grade === upper || grade === upper - 1)
      )
        options.push(grade === upper ? upper - 1 : upper);
    }
  return options;
}
export const ratingCategories = [
  "Reliability",
  "Initiative",
  "Contribution",
  "Engineering judgment",
  "Collaboration",
] as const;
export interface FinalAssessment {
  student: string;
  proposal: number;
  self: string;
  reviews: {
    student: string;
    ratings: number[];
    strength: string;
    improvement: string;
  }[];
}
export interface Calibration {
  responseOffered: boolean;
  student: string;
  basis: string;
  grade: number;
  reason: string;
}
export function reviewSubjects(course: Course, student: string) {
  return [
    ...new Set([
      student,
      ...phases.flatMap(
        (p) =>
          course.phases[p].groups.find((g) => g.members.includes(student))
            ?.members ?? [],
      ),
    ]),
  ];
}
// RFC 4180 quoting and spreadsheet formula neutralisation, including leading whitespace.
export function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^\s*[=+@-]/.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}
