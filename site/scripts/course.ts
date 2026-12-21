import { e, option, field, input, localDate } from "./course-ui.ts";
import { finalForm, finalPayload, finalReview } from "./course-final.ts";
import {
  rubricVersion,
  type FinalAssessment,
  type Calibration,
} from "../../shared/course.ts";
import {
  requirementUrl,
  hasCrossTeamReview,
  requirementsFor,
  soloInstructionsUrl,
  usesPeerReview,
} from "../../shared/course-requirements.ts";
import {
  arrangementForm,
  arrangementPayload,
  arrangementSummary,
} from "./course-assessment.ts";
import { courseSignIn } from "./course-signin.ts";
import { safeReturnTo } from "../../shared/site-account.ts";
import { rememberCourse } from "./account-client.ts";
import {
  courseApiUrl,
  initializeSimulation,
  offerSimulation,
  refreshSimulation,
  returnToSimulationInstructor,
  simulationMode,
} from "./course-simulation.ts";
import {
  soloGroup,
  soloStudent,
  soloGradeCurrent,
  assessmentCriteriaFor,
  type SoloReview,
} from "../../shared/course-solo.ts";
import { soloReviewForm, referenceAudit } from "./course-solo.ts";
import { studentGroups } from "./course-formation.ts";
import {
  sourceGuidance,
  checklistMarkup,
  checklistPayload,
  earlierReferences,
  referencePayload,
  referenceLinks,
} from "./course-evidence.ts";
import {
  catchUpQueue,
  withdrawalQueue,
  loadEnrollment,
  ownEnrollment,
} from "./course-enrollment.ts";
import {
  activeStudent,
  activeStudents,
  activeGroups,
} from "../../shared/course-enrollment.ts";
import {
  groupLabel,
  type WorkingAgreement,
} from "../../shared/course-formation.ts";
import { rosterHeaders } from "../../shared/course-roster.ts";
import {
  administrationSections,
  type AdministrationRevisions,
  type RosterPreview,
  type AccessActivity,
} from "../../shared/course-administration.ts";
import {
  administrationNavigation,
  renderAdministration,
  administrationPayload,
  groupRow,
  previewMarkup,
  mappingMarkup,
} from "./course-administration.ts";
import {
  phases,
  title,
  projectCriteria,
  lectureCriteria,
  lectureCount,
  totalLectures,
  nineLectureRubric,
  emptyPortfolio,
  hasTenLectures,
  usesCourseMinimum,
  individualWorkMinimums,
  adjustmentFor,
  type Phase,
  type Course,
  type Envelope,
  type RecordHistory,
  type Submission,
  type Portfolio,
  type Audit,
  type Grade,
  type CourseFile,
  type Student,
  type Result,
} from "../../shared/course.ts";
interface View {
  config: Envelope<Course>;
  administration?: AdministrationRevisions;
  access?: AccessActivity[];
  staff: boolean;
  user: { id: string; login: string };
  now: string;
  submissions: Envelope<Submission>[];
  portfolios: Envelope<Portfolio>[];
  audits: Envelope<Audit>[];
  soloReviews: Envelope<SoloReview>[];
  projects: Envelope<Grade>[];
  individuals: Envelope<Grade>[];
  files: Envelope<CourseFile>[];
  agreements: Envelope<WorkingAgreement>[];
  finals: Envelope<FinalAssessment>[];
  decisions: Envelope<Calibration>[];
  results: { student: Student; result: Result; basis?: string }[];
}
interface Listing {
  canCreate: boolean;
  user?: { id: string; login: string };
  courses: { id: string; name: string; staff: boolean }[];
}
const root = document.querySelector<HTMLElement>("[data-course-app]")!;
const content = root.querySelector<HTMLElement>("[data-course-content]")!;
const notice = root.querySelector<HTMLElement>("[data-course-notice]")!;
let listing: Listing = { canCreate: false, courses: [] };
let view: View | null = null;
let phase: Phase = "establish";
let tab = "overview";
let selectedGroup = "";
let selectedStudent = "";
let referenceGroup = "";
let dirty = false;
let pending = false;
type Control =
  | HTMLButtonElement
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;
let contentLocks = 0;
const disabledControls = new Map<Control, boolean>();
function applyContentLock() {
  if (!contentLocks) return;
  content
    .querySelectorAll<Control>("button,input,select,textarea")
    .forEach((control) => {
      if (!disabledControls.has(control))
        disabledControls.set(control, control.disabled);
      control.disabled = true;
    });
}
function lockContent() {
  contentLocks++;
  content.setAttribute("aria-busy", "true");
  applyContentLock();
  return () => {
    if (--contentLocks) return;
    disabledControls.forEach((wasDisabled, control) => {
      control.disabled = wasDisabled;
    });
    disabledControls.clear();
    content.removeAttribute("aria-busy");
  };
}
let local = false;
let githubLoginUrl: string | null = null;
let loginToken = new URLSearchParams(location.hash.slice(1)).get("login");
if (loginToken)
  history.replaceState(null, "", location.pathname + location.search);
const when = (date: string) =>
  new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
const route = (action: string, subject = "") =>
  courseApiUrl(
    `/api/courses/${view!.config.value.id}/${action}/${phase}${subject ? `/${encodeURIComponent(subject)}` : ""}`,
  );
const revision = (r?: Envelope) => r?.revision ?? null;
const fileLink = (f: CourseFile) =>
  `<a href="${route("files", f.id)}">${e(f.name)}</a> <small>${(f.bytes / 1024).toFixed(0)} KiB · SHA-256 <code>${e(f.sha256)}</code></small>`;
const historyButton = (record?: Envelope) =>
  view!.staff && record
    ? `<button type="button" class="course-quiet" data-history="${e(record.key)}">Record history</button>`
    : "";
function tell(message: string, error = false) {
  notice.textContent = message;
  notice.classList.toggle("course-error", error);
}
window.addEventListener("hashchange", () => {
  const token = new URLSearchParams(location.hash.slice(1)).get("login");
  if (!token) return;
  loginToken = token;
  history.replaceState(null, "", location.pathname + location.search);
  if (notice.hidden) {
    void start();
    return;
  }
  if (!allowNavigation()) {
    tell(
      "The sign-in link is ready. Finish your changes, then choose Email sign-in.",
    );
    return;
  }
  dirty = false;
  content.innerHTML = courseSignIn("", githubLoginUrl, local, loginToken);
  tell("Confirm the sign-in link to open your course.");
});
async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(courseApiUrl(url), {
    method,
    credentials: "same-origin",
    ...(body
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data as T;
}
function allowNavigation() {
  if (pending) {
    tell("Wait for the current save or upload to finish.");
    return false;
  }
  return !dirty || window.confirm("You have unsaved changes. Leave this form?");
}
async function openCourse(id: string) {
  const ownsPending = !pending;
  pending = true;
  const unlock = lockContent();
  try {
    view = await api<View>(`/api/courses/${id}`);
    const listed = listing.courses.find((course) => course.id === id);
    if (listed) listed.name = view.config.value.name;
    const url = new URL(location.href);
    url.searchParams.set("course", id);
    history.replaceState(null, "", url);
    const config = view.config.value;
    const myGroup = config.phases[phase].groups.find((g) =>
      g.members.includes(view!.user.id),
    );
    if (!view.staff) selectedGroup = myGroup?.id ?? "";
    else if (!config.phases[phase].groups.some((g) => g.id === selectedGroup))
      selectedGroup =
        (view.staff ? config.phases[phase].groups[0] : myGroup)?.id ?? "";
    if (!view.staff) selectedStudent = view.user.id;
    else if (!config.students.some((s) => s.id === selectedStudent))
      selectedStudent =
        (view.staff ? config.students[0]?.id : view.user.id) ?? "";
    dirty = false;
    render();
    await refreshSimulation(
      view.staff ? null : { course: config.id, student: view.user.id },
    );
  } finally {
    unlock();
    if (ownsPending) pending = false;
  }
}
function header() {
  const course = view!.config.value;
  const edition = requirementsFor(course);
  return `<div class="course-toolbar"><label>Course run <select data-course-select>${listing.courses.map((c) => option(c.id, c.name, course.id)).join("")}</select></label><a href="${requirementUrl(edition.version, "introduction")}">Project guide ↗</a><a href="${requirementUrl(edition.version, "grading")}">Published rubric ↗</a><button type="button" class="course-quiet" data-refresh>Refresh records</button><button type="button" class="course-quiet" data-back>All courses</button><button type="button" class="course-quiet" data-email-login>Email sign-in</button><button type="button" class="course-quiet" data-course-logout>${simulationMode ? "Return to instructor" : "Sign out"}</button></div>
  <div class="course-heading"><div><p class="course-eyebrow">${view!.staff ? "Instructor workspace" : "Student workspace"}${local ? " · Local development" : ""}</p><h2>${e(course.name)}</h2></div><p class="course-identity">Signed in as <strong>${e(view!.user.login)}</strong></p></div>
  <div class="course-phases" role="group" aria-label="Project phase">${phases.map((p, i) => `<button type="button" data-phase="${p}" aria-pressed="${phase === p}"><span>0${i + 1}</span> ${title(p)} <small>${course.phases[p].published ? "Results released" : "Results pending"}</small></button>`).join("")}</div>
  <nav class="course-tabs" aria-label="Course workspace">${[
    ["overview", view!.staff ? "Review queue" : "My progress"],
    ...(!view!.staff ? [["formation", "Groups"]] : []),
    ["submission", "Group submission"],
    ["portfolio", view!.staff ? "Private portfolios" : "My portfolio"],
    ...(course.rubric === rubricVersion && phase === "compare"
      ? [["final", "Final assessment"]]
      : []),
    ...(hasCrossTeamReview(course, phase)
      ? [["audit", "Peer review"]]
      : soloGroup(course, phase, selectedGroup)
        ? [["audit", "Reference review"]]
        : []),
    ["gallery", "Class submissions"],
    ...(view!.staff
      ? [
          ["gradebook", "Gradebook"],
          ["students", "Administration"],
        ]
      : []),
  ]
    .map(
      ([id, label]) =>
        `<button type="button" data-tab="${id}" ${tab === id || (id === "students" && administrationSections.includes(tab as (typeof administrationSections)[number])) ? 'aria-current="page"' : ""}>${label}</button>`,
    )
    .join(
      "",
    )}</nav>${view!.staff && administrationSections.includes(tab as (typeof administrationSections)[number]) ? administrationNavigation(tab) : ""}`;
}
function resultMarkup(result: Result, student: string) {
  if (result.status === "withdrawn")
    return '<aside class="course-note"><strong>Withdrawn · no final grade</strong><p>Saved evidence and assessment history are retained. This enrollment is excluded from grading and result-release requirements.</p></aside>';
  const course = view!.config.value;
  const courseWide = usesCourseMinimum(course.rubric);
  const calibrated = course.rubric === rubricVersion;
  const entries = result.breakdown.reduce(
    (total, row) => total + (row.completed ?? 0),
    0,
  );
  const minimum =
    adjustmentFor(course, student, phase)?.lectureMinimum ??
    individualWorkMinimums.lectures;
  const requirements = courseWide
    ? `<strong>Diary entries counted so far: ${entries} of ${totalLectures(course.rubric)}.</strong> ${hasTenLectures(course.rubric) || course.rubric === nineLectureRubric ? "Each entry needs a point for the idea or connection. " : ""}You need ${minimum} across the course, at least 10/30 on each project and 50% of available points. ${calibrated ? "Grade confirmation requires the confidential assessment in Compare → Final assessment." : "Self- and peer-assessment earns up to 36 points toward your total."}`
    : "<strong>Each phase requires</strong> 10 project points, two complete lecture activities, a submitted individual assessment earning 6 points, and 1 contribution point. Approved arrangements appear below.";
  return `<div class="course-result"><div><span class="course-score">${result.earned}<small> / ${result.available}</small></span><p>${result.percentage.toFixed(1)}% · ${result.status === "pending" ? "Assessment pending" : result.status === "fail" ? "Passing requirements unmet" : `Grade ${result.grade}`}</p></div><div><p>${requirements}</p>${result.provisional !== undefined ? `<p>Provisional grade: ${result.provisional}. ${e(result.explanation ?? "")}</p>` : ""}${result.pending.length ? `<p class="course-muted">Pending: ${e(result.pending.join("; "))}.</p>` : ""}${result.unmet.length ? `<ul class="course-unmet">${result.unmet.map((s) => `<li>${e(s)}</li>`).join("")}</ul>` : ""}</div></div>
  <div class="course-table-scroll" tabindex="0" role="region" aria-label="Scrollable assessment table"><table class="course-table"><caption>Points and mandatory work by phase</caption><thead><tr><th>Phase</th><th>Project /30</th><th>Lecture points</th><th>${courseWide ? "Diary entries" : "Complete"}</th>${calibrated ? "" : `<th>Assessment /12</th><th>Contribution /3</th>`}</tr></thead><tbody>${result.breakdown.map((b) => `<tr><th>${title(b.phase)}${!b.published ? " · unreleased" : ""}</th><td>${b.project ?? "Pending"}</td><td>${b.lecture ?? "Pending"} /${lectureCount(course.rubric, b.phase) * 3}</td><td>${b.completed ?? "Pending"} /${lectureCount(course.rubric, b.phase)}</td>${calibrated ? "" : `<td>${b.assessment ?? "Pending"}</td><td>${b.contribution ?? "Pending"}</td>`}</tr>`).join("")}</tbody></table></div>`;
}
const lectureNumber = (phase: Phase, index: number) =>
  phases.indexOf(phase) * 3 + index + 1;

function assessmentCriteria(
  phase: Phase,
  project: boolean,
  student = selectedStudent,
) {
  return project
    ? projectCriteria(phase, view!.config.value.rubric)
    : [
        ...Array.from(
          { length: lectureCount(view!.config.value.rubric, phase) },
          (_, i) => i,
        ).flatMap((index) =>
          (hasTenLectures(view!.config.value.rubric)
            ? ([
                lectureCriteria[0],
                ["Specific idea, observation, question or expectation", 1],
                ["Significance for understanding or decisions", 1],
              ] as const)
            : lectureCriteria
          ).map(
            (c) =>
              [
                `Lecture ${lectureNumber(phase, index)}: ${c[0]}`,
                c[1],
              ] as const,
          ),
        ),
        ...(view!.config.value.rubric === rubricVersion
          ? []
          : assessmentCriteriaFor(view!.config.value, phase, student)),
      ];
}
function feedbackCard(record: Envelope<Grade>, project: boolean) {
  const g = record.value;
  const evidence = (project ? view!.submissions : view!.portfolios).find(
    (r) =>
      r.value.phase === g.phase &&
      (project
        ? (r.value as Submission).group
        : (r.value as Portfolio).student) === g.subject,
  );
  const stale =
    g.evidenceRevision !== (evidence?.revision ?? null) ||
    !soloGradeCurrent(
      view!.config.value,
      g,
      project,
      view!.soloReviews,
      view!.audits,
    );
  return `<details><summary>${title(g.phase)} ${project ? "group" : "private"} assessment${stale ? " · previous evidence; reassessment pending" : ""}</summary><p class="course-muted">Assessed ${e(when(record.updatedAt))}. ${g.missing ? "Missing work was explicitly assessed." : ""}</p><div class="course-table-scroll" tabindex="0" role="region" aria-label="Scrollable assessment table"><table class="course-table"><caption>${project ? "Project" : "Individual"} criterion scores</caption><thead><tr><th>Criterion</th><th>Score</th></tr></thead><tbody>${assessmentCriteria(
    g.phase,
    project,
    g.subject,
  )
    .map(
      ([label, max], i) =>
        `<tr><th>${e(label)}</th><td>${g.scores[i]} / ${max}</td></tr>`,
    )
    .join(
      "",
    )}</tbody></table></div><h4>Feedback and reasons</h4><p class="course-evidence">${e(g.feedback)}</p>${g.reason ? `<p>Assessment record reason: ${e(g.reason)}</p>` : ""}</details>`;
}
function overview() {
  const v = view!,
    course = v.config.value,
    schedule = course.phases[phase];
  const peerReview = hasCrossTeamReview(course, phase);
  if (!v.staff) {
    const r = v.results[0];
    return `<section class="course-section"><h3>My course progress</h3>${ownEnrollment(course.students.find((s) => s.id === v.user.id))}${r ? resultMarkup(r.result, v.user.id) : "<p>Your instructor has not added your assessment record.</p>"}${course.adjustments
      .filter((a) => a.student === v.user.id)
      .map(arrangementSummary)
      .join(
        "",
      )}${v.projects.map((g) => feedbackCard(g, true)).join("")}${v.individuals.map((g) => feedbackCard(g, false)).join("")}</section>`;
  }
  const requiredGroups = new Set(activeGroups(course, phase).map((g) => g.id)),
    requiredStudents = new Set(activeStudents(course).map((s) => s.id));
  const frozen = v.submissions.filter(
    (r) =>
      r.value.phase === phase &&
      r.value.frozenAt &&
      requiredGroups.has(r.value.group),
  ).length;
  const submitted = v.portfolios.filter(
    (r) =>
      r.value.phase === phase &&
      r.value.submittedAt &&
      requiredStudents.has(r.value.student),
  ).length;
  const graded =
    v.projects.filter(
      (r) => r.value.phase === phase && requiredGroups.has(r.value.subject),
    ).length +
    v.individuals.filter(
      (r) => r.value.phase === phase && requiredStudents.has(r.value.subject),
    ).length;
  return `<section class="course-section"><div class="course-section-heading"><h3>${title(phase)} review queue</h3><button type="button" data-tab="schedule" class="course-quiet">Manage this phase</button></div>
  <div class="course-metrics"><div><strong>${frozen}<span> / ${requiredGroups.size}</span></strong><p>Implementations frozen</p></div><div><strong>${submitted}<span> / ${requiredStudents.size}</span></strong><p>Private portfolios submitted</p></div><div><strong>${graded}<span> / ${requiredGroups.size + requiredStudents.size}</span></strong><p>Assessments recorded</p></div></div>
  <div class="course-deadlines"><p><strong>Implementation</strong>${when(schedule.freezeAt)}</p>${peerReview ? `<p><strong>Review closes / class access opens</strong>${when(schedule.auditAt)}</p>` : "<p>TA inspection of frozen code. Class access opens at the evidence deadline.</p>"}<p><strong>Evidence & portfolios</strong>${when(schedule.evidenceAt)}</p></div>
  ${!course.students.length ? '<aside class="course-note">Start in Students: import the roster, then form groups and prepare phase deadlines and reviews.</aside>' : ""}
  ${catchUpQueue(course)}${withdrawalQueue(course)}
  ${
    activeStudents(course).some(
      (s) => !schedule.groups.some((g) => g.members.includes(s.id)),
    )
      ? `<aside class="course-note"><strong>Students awaiting a group</strong><p>${e(
          activeStudents(course)
            .filter(
              (s) => !schedule.groups.some((g) => g.members.includes(s.id)),
            )
            .map((s) => s.name)
            .join(", "),
        )}</p><button type="button" data-tab="groups" class="course-quiet">Allocate groups</button></aside>`
      : ""
  }
  ${peerReview && activeGroups(course, phase).some((g) => !soloGroup(course, phase, g.id) && (!schedule.audits.some((a) => a.from === g.id) || !schedule.audits.some((a) => a.to === g.id))) ? '<aside class="course-note"><strong>Review arrangements incomplete</strong><p>Each group needs an incoming and outgoing review, or a staff-arranged fallback.</p><button type="button" data-tab="schedule" class="course-quiet">Arrange reviews</button></aside>' : ""}
  ${
    activeGroups(course, phase).some((g) => {
      if (!soloGroup(course, phase, g.id)) return false;
      const review = v.soloReviews.find(
        (r) => r.value.phase === phase && r.value.group === g.id,
      );
      return (
        !review ||
        (!schedule.audits.some((a) => a.from === g.id) &&
          !review.value.reference.commit)
      );
    })
      ? `<aside class="course-note"><strong>Solo review arrangements incomplete</strong><p>Arrange an independent human reviewer and an outgoing review of ${peerReview ? "another course group or a supplied reference" : "a supplied reference"}. Record the plan in Group submission before the phase starts.</p><button type="button" data-tab="submission" class="course-quiet">Arrange solo review</button></aside>`
      : ""
  }
  <div class="course-table-scroll" tabindex="0" role="region" aria-label="Scrollable assessment table"><table class="course-table"><caption>Group review status</caption><thead><tr><th>Group</th><th>Implementation</th><th>${peerReview ? "Incoming review" : "Reviewer"}</th><th>${peerReview ? "Author response" : "Final evidence"}</th><th>Assessment</th><th>Review</th></tr></thead><tbody>${schedule.groups
    .map((g) => {
      const s = v.submissions.find(
          (r) => r.value.phase === phase && r.value.group === g.id,
        ),
        a = v.audits.find(
          (r) => r.value.phase === phase && r.value.to === g.id,
        ),
        grade = v.projects.find(
          (r) => r.value.phase === phase && r.value.subject === g.id,
        );
      const reviewer = !peerReview
        ? "TA"
        : a ||
            v.soloReviews.some(
              (r) =>
                r.value.phase === phase &&
                r.value.group === g.id &&
                r.value.report,
            )
          ? "Submitted"
          : "Missing";
      return `<tr><th>${e(g.id)}</th><td>${s?.value.frozenAt ? "Frozen" : s ? "Draft" : "Missing"}</td><td>${reviewer}</td><td>${s?.value.submittedAt ? "Submitted" : "Pending"}</td><td>${!requiredGroups.has(g.id) ? "No active students" : grade ? (grade.value.evidenceRevision !== (s?.revision ?? null) || !soloGradeCurrent(course, grade.value, true, v.soloReviews, v.audits) ? "Needs reassessment" : `${grade.value.scores.reduce((a, b) => a + b, 0)}/30`) : "Ungraded"}</td><td><button type="button" data-review-group="${e(g.id)}">Review</button></td></tr>`;
    })
    .join("")}</tbody></table></div>
  <div class="course-table-scroll" tabindex="0" role="region" aria-label="Scrollable assessment table"><table class="course-table"><caption>Individual review status · private to staff</caption><thead><tr><th>Student</th><th>Portfolio</th><th>Assessment</th><th>Course status</th><th>Review</th></tr></thead><tbody>${course.students
    .map((s) => {
      const p = v.portfolios.find(
          (r) => r.value.phase === phase && r.value.student === s.id,
        ),
        g = v.individuals.find(
          (r) => r.value.phase === phase && r.value.subject === s.id,
        ),
        r = v.results.find((r) => r.student.id === s.id)?.result;
      return `<tr><th>${e(s.name)}<small>${e(s.number)}</small></th><td>${p?.value.submittedAt ? "Submitted" : p ? "Draft" : "Missing"}</td><td>${!activeStudent(s) ? "Not required · withdrawn" : g ? (g.value.evidenceRevision !== (p?.revision ?? null) || !soloGradeCurrent(course, g.value, false, v.soloReviews, v.audits) ? "Needs reassessment" : "Recorded") : "Ungraded"}</td><td>${e(r?.status ?? "pending")}</td><td><button type="button" data-review-student="${e(s.id)}">Review</button></td></tr>`;
    })
    .join("")}</tbody></table></div></section>`;
}
function groupPicker() {
  return view!.staff
    ? `<label class="course-inline-field">Group <select data-group-select>${view!.config.value.phases[phase].groups.map((g) => option(g.id, groupLabel(g), selectedGroup)).join("")}</select></label>`
    : `<p class="course-eyebrow">Group ${e(selectedGroup)}</p>`;
}
function studentPicker() {
  return view!.staff
    ? `<label class="course-inline-field">Student <select data-student-select>${view!.config.value.students.map((s) => option(s.id, `${s.name} · ${s.number}`, selectedStudent)).join("")}</select></label>`
    : "";
}
function upload(
  scope: "private" | "technical",
  purpose: "source" | "evidence" = "source",
) {
  const label =
    scope === "private"
      ? "Attach supporting evidence"
      : purpose === "evidence"
        ? "Attach final technical evidence"
        : "Upload source archive";
  const hint = `course-upload-${scope}-${purpose}`;
  return `<label class="course-field">${label}<input type="file" aria-label="${label}" aria-describedby="${hint}" data-upload="${scope}" data-purpose="${purpose}" ${scope === "technical" && purpose === "source" ? 'accept=".zip,.tar,.tgz,.gz"' : ""}><small id="${hint}">Maximum 20 MiB per file. ${scope === "private" ? "Visible only to you and course staff." : purpose === "evidence" ? "Technical work only. Submitted attachments follow review/class access; exclude private portfolios and peer reports." : "Archive should match the full commit hash; include setup and evidence."} Upload first, then save the form.</small></label>`;
}
function gradeForm(
  kind: "project-grade" | "individual-grade",
  subject: string,
) {
  const g = (
    kind === "project-grade" ? view!.projects : view!.individuals
  ).find((r) => r.value.phase === phase && r.value.subject === subject);
  const p = kind === "project-grade";
  const required = p
    ? activeGroups(view!.config.value, phase).some(
        (group) => group.id === subject,
      )
    : activeStudents(view!.config.value).some(
        (student) => student.id === subject,
      );
  if (!required)
    return `<aside class="course-note"><strong>${p ? "No active students in this group" : "Withdrawn · no individual assessment"}</strong><p>Historical evidence and feedback are retained; no assessment is required for release.</p>${g ? feedbackCard(g, p) + historyButton(g) : ""}</aside>`;
  const criteria = assessmentCriteria(phase, p, subject);
  return `<form data-form="${kind}" class="course-grade-form"><h4>${p ? "Group project assessment" : "Private individual assessment"}</h4><p>Use the <a href="${requirementUrl(requirementsFor(view!.config.value).version, "grading")}">published rubric</a>. Participation needs recorded live or remote evidence.</p>
  <fieldset class="course-score-grid"><legend>Criterion scores</legend>${criteria.map(([label, max], i) => `<label>${e(label)}<span><input type="number" name="score-${i}" min="0" max="${max}" step="1" value="${g?.value.scores[i] ?? ""}" required aria-label="${e(label)} score"> / ${max}</span></label>`).join("")}</fieldset>
  <label class="course-check"><input type="checkbox" name="missing" ${g?.value.missing ? "checked" : ""}> Explicitly record missing work (all scores must be zero)</label>
  ${field("feedback", "Criterion reasons, feedback and missing evidence", g?.value.feedback ?? "", 8000, true)}
  ${input("reason", g ? "Reason for this assessment correction" : "Assessment record reason", "")}
  <div class="course-form-actions"><button type="submit">${g ? "Save corrected assessment" : "Record assessment"}</button>${historyButton(g)}<small>Scores are private until the phase is released.</small></div></form>`;
}
function submission() {
  const v = view!;
  if (!selectedGroup)
    return '<section class="course-section"><h3>Group submission</h3><p>Your phase group has not been assigned yet.</p></section>';
  const record = v.submissions.find(
      (r) => r.value.phase === phase && r.value.group === selectedGroup,
    ),
    s = record?.value;
  const solo = soloGroup(v.config.value, phase, selectedGroup);
  const needsResponse = solo || hasCrossTeamReview(v.config.value, phase);
  const soloReview = v.soloReviews.find(
    (r) => r.value.phase === phase && r.value.group === selectedGroup,
  );
  const incoming = v.audits.find(
    (a) => a.value.phase === phase && a.value.to === selectedGroup,
  );
  const archives = v.files.filter(
    (f) =>
      f.value.phase === phase &&
      f.value.scope === "technical" &&
      f.value.owner === selectedGroup,
  );
  return `<section class="course-section">${groupPicker()}<div class="course-section-heading"><h3>${s?.frozenAt ? "Frozen implementation" : "Prepare implementation"}</h3>${historyButton(record)}</div><p>Implementation deadline: ${when(v.config.value.phases[phase].freezeAt)}. One member submits for the whole group.</p>${
    solo
      ? `<aside class="course-note"><strong>Approved solo route</strong><p>Keep the common application and phase evidence. Complete the instructor discussion, incoming independent review and outgoing review. <a href="${soloInstructionsUrl(v.config.value, phase)}">${title(phase)} solo instructions ↗</a></p></aside>${
          v.staff
            ? soloReviewForm(
                soloReview,
                usesPeerReview(v.config.value),
                v.config.value.phases[phase].audits.some(
                  (a) => a.from === selectedGroup,
                ),
              )
            : ""
        }`
      : ""
  }
  ${
    s?.frozenAt
      ? `<aside class="course-note">Frozen ${when(s.frozenAt)} · <code>${e(s.commit)}</code><p>Registered members: ${s.members.map((id) => e(v.config.value.students.find((x) => x.id === id)?.name ?? id)).join(", ")}</p></aside>${s.repository ? `<p><a href="${e(s.repository)}" target="_blank" rel="noopener noreferrer">Repository ↗</a></p>` : ""}<p>${archives
          .filter((f) => f.value.id === s.archive)
          .map((f) => fileLink(f.value))
          .join(
            "",
          )}</p><h4>Setup and validation</h4><p class="course-evidence">${e(s.setup)}</p><h4>Initial evidence and limitations</h4><p class="course-evidence">${e(s.evidence)}</p><details><summary>Frozen initial checklist</summary>${checklistMarkup(v.config.value, phase, s.checklist)}</details>
  ${needsResponse ? `<h4>Incoming review</h4>${incoming || soloReview?.value.report ? `<p class="course-evidence">${e(incoming?.value.report ?? soloReview?.value.report ?? "")}</p>` : '<p class="course-muted">No review submitted yet. Contact staff if a fallback is needed.</p>'}` : "<p>A TA will inspect your frozen code. No cross-team review or response is due.</p>"}
  <h4>Complete technical evidence</h4><p>Evidence deadline: ${when(v.config.value.phases[phase].evidenceAt)}. ${s.submittedAt ? `Submitted ${when(s.submittedAt)}.` : "Final evidence is private to the group and staff until submitted."}</p><form data-form="evidence"><div class="course-evidence-layout"><div>${field("finalIndex", "Completed technical evidence index and limitations", s.finalEvidence?.index ?? "", 8000)}${needsResponse ? field("response", "Author response: findings, corrections and evidence links", s.response, 8000, true) : ""}${upload("technical", "evidence")}${archives
    .filter((f) => f.value.purpose === "evidence")
    .map(
      (f) =>
        `<label class="course-check"><input type="checkbox" name="evidence-file" value="${e(f.value.id)}" ${s.finalEvidence?.files.includes(f.value.id) ? "checked" : ""}> ${e(f.value.name)}</label>`,
    )
    .join(
      "",
    )}${earlierReferences(phase, v.submissions, s.finalEvidence?.references)}${referenceLinks(s.finalEvidence?.references)}${v.staff ? input("reason", "Staff submission reason", "") : ""}</div>${checklistMarkup(v.config.value, phase, s.finalEvidence?.checklist ?? s.checklist, true)}</div><div class="course-form-actions"><button type="submit" value="evidence-draft" class="course-secondary" formnovalidate>Save evidence draft</button><button type="submit" value="evidence">${s.submittedAt ? "Resubmit" : "Submit"} technical evidence${needsResponse ? " and response" : ""}</button><small>Initial source, setup, evidence, checklist and membership remain frozen. Drafts and submissions are retained as revisions.</small></div></form>`
      : `${sourceGuidance()}<form data-form="submission"><div class="course-evidence-layout"><div>${input("repository", "Repository URL (optional HTTPS context)", s?.repository ?? "", false, "url")}${input("commit", "Full implementation commit hash", s?.commit ?? "")}${upload("technical")}<label class="course-field">Source archive<select name="archive">${option("", "Choose an uploaded archive", s?.archive ?? "")}${archives
          .filter((f) => f.value.purpose !== "evidence")
          .map((f) => option(f.value.id, f.value.name, s?.archive ?? ""))
          .join(
            "",
          )}</select></label>${field("setup", "Supported setup, demo data and validation commands", s?.setup ?? "", 8000, true)}${field("evidence", "Initial evidence, conditions and known limitations", s?.evidence ?? "", 8000, true)}${v.staff ? input("reason", "Staff submission reason", "") : ""}</div>${checklistMarkup(v.config.value, phase, s?.checklist, true)}</div><div class="course-form-actions"><button type="submit" name="stage" value="draft" class="course-secondary">Save draft</button><button type="submit" name="stage" value="freeze">Freeze implementation</button></div><p class="course-muted">Freezing preserves this archive, commit, setup, initial evidence, checklist and membership. The system records an archive hash; you attest that it matches the commit. A repository link is optional; the archive is the course copy.</p></form>`
  }
  ${v.staff ? gradeForm("project-grade", selectedGroup) : ""}</section>`;
}
function finalAssessment() {
  const v = view!,
    student = v.staff ? selectedStudent : v.user.id;
  if (!student) return "<p>Add students to the roster first.</p>";
  const own = v.finals.find((r) => r.value.student === student);
  const decision = v.decisions.find((r) => r.value.student === student);
  const course = v.config.value;
  const form = v.staff
    ? finalReview(
        course,
        student,
        v.finals,
        v.results.find((r) => r.student.id === student)!.result,
      ) +
      historyButton(own) +
      historyButton(decision)
    : v.now < course.phases.compare.freezeAt
      ? "<p>Complete your final assessment after Lecture 10.</p>"
      : finalForm(course, student, own?.value);
  return `<section class="course-section">${studentPicker()}${form}</section>`;
}
function portfolio() {
  const v = view!,
    student = v.staff ? selectedStudent : v.user.id;
  if (!student)
    return '<section class="course-section"><h3>Private portfolios</h3><p>Add students to the roster first.</p></section>';
  const record = v.portfolios.find(
      (r) => r.value.phase === phase && r.value.student === student,
    ),
    p = record?.value ?? emptyPortfolio(phase, student, v.config.value.rubric);
  const solo = soloStudent(v.config.value, phase, student);
  const legacyRequired = !usesCourseMinimum(v.config.value.rubric);
  const calibrated = v.config.value.rubric === rubricVersion;
  const reflective = hasTenLectures(v.config.value.rubric);
  const ideaLabel = reflective
    ? "One concrete idea, observation, question or expectation"
    : "One concrete idea, failure, model or trade-off";
  const connectionLabel = reflective
    ? "How does this shape your understanding or a decision you might make?"
    : "Connection to project evidence, an assumption or a decision";
  const diaryHint = reflective
    ? `Choose any seven of ten lectures. We strongly recommend the opening and closing reflections, but both are optional. You can earn both writing points without attending. Submit text only. <a href="${requirementUrl(requirementsFor(v.config.value).version, "learning-diary")}">Learning diary guide</a>`
    : v.config.value.rubric === nineLectureRubric
      ? `Submit each entry as text. It counts when you earn a point for the idea or connection. <a href="${requirementUrl(requirementsFor(v.config.value).version, "learning-diary")}">Learning diary guide</a>`
      : "textDiary" in requirementsFor(v.config.value)
        ? "Submit diary entries as text only. Write your idea or connection in the fields below."
        : "For a lecture to count toward your diary requirement, submit an idea or connection for that lecture. You can also put a reference to your audio or video entry in either field.";
  const attachments = v.files.filter(
    (f) =>
      f.value.phase === phase &&
      f.value.scope === "private" &&
      f.value.owner === student,
  );
  return `<section class="course-section">${studentPicker()}<div class="course-section-heading"><h3>${title(phase)} private portfolio</h3>${historyButton(record)}</div><p>Visible to the student and course staff. ${p.submittedAt ? `Submitted ${when(p.submittedAt)}.` : "Not submitted yet."}</p>
  ${
    v.staff
      ? `<div class="course-portfolio-read">${p.lectures.map((l, i) => `<details open><summary>Lecture ${lectureNumber(phase, i)} · ${e(l.mode)}</summary><h4>Participation evidence</h4><p class="course-evidence">${e(l.participation || "Missing")}</p><h4>Concrete idea</h4><p class="course-evidence">${e(l.idea || "Missing")}</p><h4>Connection</h4><p class="course-evidence">${e(l.connection || "Missing")}</p></details>`).join("")}${(calibrated
          ? [["Authorship note", p.authorship]]
          : [
              ["Self-assessment", p.self],
              [
                solo
                  ? "Independent implementation review"
                  : "Private peer feedback",
                p.peers,
              ],
              ["Response and reflection", p.reflection],
              ["Decision challenged, tested or reviewed", p.contribution],
            ]
        )
          .map(
            ([label, value]) =>
              `<h4>${label}</h4><p class="course-evidence">${e(value || "Missing")}</p>`,
          )
          .join("")}<h4>Attachments</h4>${
          attachments
            .filter((f) => p.files.includes(f.value.id))
            .map((f) => `<p>${fileLink(f.value)}</p>`)
            .join("") || "<p>None</p>"
        }</div>${gradeForm("individual-grade", student)}`
      : `<form data-form="portfolio">${legacyRequired ? "" : `<p>${diaryHint}</p>`}${p.lectures.map((l, i) => `<fieldset class="course-lecture"><legend>Lecture ${lectureNumber(phase, i)}</legend><label class="course-field">Participation<select name="mode-${i}" aria-label="Participation">${["missing", "live", "remote"].map((mode) => option(mode, mode === "missing" ? "Not completed" : mode === "live" ? "Live participation" : "Announced remote equivalent", l.mode)).join("")}</select></label>${field(`participation-${i}`, "Participation or equivalent activity evidence", l.participation, 1000)}${field(`idea-${i}`, ideaLabel, l.idea, 1800)}${field(`connection-${i}`, connectionLabel, l.connection, 1800)}</fieldset>`).join("")}${calibrated ? field("authorship", "Authorship note: what you wrote or verified and how you used AI", p.authorship ?? "", 2000) : `${field("self", "Self-assessment: contributions, commitments, learning and next improvement", p.self, 2500, legacyRequired)}${field("peers", solo ? "Independent implementation review: evidence, useful feedback and limitations" : "Private peer feedback: specific feedback for each teammate", p.peers, 2500, legacyRequired)}${field("reflection", solo ? "Response to independent feedback, one adjustment and a solo working condition" : "Response to feedback, one adjustment and a groupworking condition", p.reflection, 2500, legacyRequired)}${field("contribution", "One consequential decision you challenged, tested or reviewed: link evidence and explain the outcome", p.contribution, 2500, legacyRequired)}`}${upload("private")}${attachments.map((f) => `<label class="course-check"><input type="checkbox" name="file" value="${e(f.value.id)}" ${p.files.includes(f.value.id) ? "checked" : ""}> ${e(f.value.name)}</label>`).join("")}<div class="course-form-actions"><button type="submit" name="stage" value="draft" class="course-secondary" formnovalidate>Save draft</button><button type="submit" name="stage" value="submit">${p.submittedAt ? "Resubmit portfolio" : "Submit portfolio"}</button></div></form>`
  }</section>`;
}
function audit() {
  const v = view!,
    assignment = v.config.value.phases[phase].audits.find(
      (a) => a.from === selectedGroup,
    );
  const record = v.audits.find(
    (r) => r.value.phase === phase && r.value.from === selectedGroup,
  );
  if (!assignment && soloGroup(v.config.value, phase, selectedGroup)) {
    const review = v.soloReviews.find(
      (r) => r.value.phase === phase && r.value.group === selectedGroup,
    );
    return `<section class="course-section">${groupPicker()}${referenceAudit(review, record?.value.report ?? "", v.staff, usesPeerReview(v.config.value))}</section>`;
  }
  const target = v.submissions.find(
    (r) =>
      r.value.phase === phase &&
      r.value.group === assignment?.to &&
      r.value.frozenAt,
  );
  return `<section class="course-section">${groupPicker()}<h3>Assigned peer review</h3>${assignment ? `<p><strong>${e(assignment.from)} → ${e(assignment.to)}</strong> · Closes ${when(v.config.value.phases[phase].auditAt)}.</p>` : "<p>No review assigned. Contact course staff.</p>"}
  <p>${usesPeerReview(v.config.value) ? `Run the frozen build and compare one of your own ADRs with the other team’s approach. Try a change if useful. <a href="${requirementUrl(requirementsFor(v.config.value).version, "procedures", "review-another-team-s-application")}">Peer review instructions</a>` : "Record prior inspection, setup time, tools and policy. Begin the 30-minute change probe once setup works and you have the prompt."}</p>
  ${
    target
      ? `<details open><summary>Assigned frozen implementation · ${e(target.value.group)}</summary><p><code>${e(target.value.commit)}</code></p>${v.files
          .filter((f) => f.value.id === target.value.archive)
          .map((f) => `<p>${fileLink(f.value)}</p>`)
          .join(
            "",
          )}<p class="course-evidence">${e(target.value.setup)}</p><p class="course-evidence">${e(target.value.evidence)}</p>${checklistMarkup(v.config.value, phase, target.value.checklist)}</details>`
      : '<aside class="course-note">The frozen implementation will be available when the review window opens. If it is missing during the window, ask staff for a fallback.</aside>'
  }
  ${assignment ? `<form data-form="audit">${field("report", usesPeerReview(v.config.value) ? "Peer review: decision, evidence and what you learned" : "Report: setup, timing, change probe and findings", record?.value.report ?? "", 10000, true)}${v.staff ? input("reason", "Staff review reason", "") : ""}<div class="course-form-actions"><button type="submit" ${!target ? "disabled" : ""}>${record ? "Resubmit review" : "Submit peer review"}</button>${historyButton(record)}</div></form>` : ""}</section>`;
}
function technicalCard(record: Envelope<Submission>) {
  const v = view!,
    s = record.value;
  const audit = v.audits.find(
    (r) => r.value.phase === s.phase && r.value.to === s.group,
  );
  const fileIds = [s.archive, ...(s.finalEvidence?.files ?? [])];
  return `<article><p class="course-eyebrow">${title(s.phase)} · ${e(s.group)}</p><h4>${e(s.group)} implementation</h4>${s.repository ? `<p><a href="${e(s.repository)}" target="_blank" rel="noopener noreferrer">Repository context ↗</a></p>` : ""}<p><code>${e(s.commit)}</code></p><p class="course-muted">Frozen revision ${e(s.frozenRevision)}</p>${v.files
    .filter((f) => fileIds.includes(f.value.id))
    .map((f) => `<p>${fileLink(f.value)}</p>`)
    .join(
      "",
    )}<details><summary>Setup & validation</summary><p class="course-evidence">${e(s.setup)}</p></details><details><summary>Initial evidence</summary><p class="course-evidence">${e(s.evidence)}</p>${checklistMarkup(v.config.value, s.phase, s.checklist)}</details><details><summary>Completed technical evidence</summary><p class="course-evidence">${e(s.finalEvidence?.index || "Final evidence pending")}</p>${s.finalEvidence ? checklistMarkup(v.config.value, s.phase, s.finalEvidence.checklist) : ""}${referenceLinks(s.finalEvidence?.references)}</details>${hasCrossTeamReview(v.config.value, s.phase) || soloGroup(v.config.value, s.phase, s.group) ? `<details><summary>Review & author response</summary><p class="course-evidence">${e(audit?.value.report ?? v.soloReviews.find((r) => r.value.phase === s.phase && r.value.group === s.group)?.value.report ?? "Review pending")}</p><p class="course-evidence">${e(s.response || "Author response pending")}</p></details>` : ""}</article>`;
}
function referencedSubmission() {
  const record = view!.submissions.find(
    (r) =>
      r.value.phase === phase &&
      r.value.group === referenceGroup &&
      r.value.frozenAt,
  );
  return `<section class="course-section"><h3>Earlier ${phase === "establish" ? "A" : "B"} submission</h3>${record ? technicalCard(record) : "<p>This frozen record is not available to your account yet.</p>"}<button type="button" data-tab="gallery" class="course-quiet">Open class catalogue</button></section>`;
}
function gallery() {
  const v = view!,
    open = v.now >= v.config.value.phases[phase].auditAt;
  return `<section class="course-section"><h3>Class submission catalogue</h3><p>Technical evidence only. Portfolios, individual reports and grades stay private.</p>${
    !open && !v.staff
      ? `<aside class="course-note">${hasCrossTeamReview(v.config.value, phase) ? `Class access opens after the review window closes: ${when(v.config.value.phases[phase].auditAt)}. Your assigned review is available in Peer review.` : `Class access opens at the final evidence deadline: ${when(v.config.value.phases[phase].evidenceAt)}.`}</aside>`
      : `${!open ? `<aside class="course-note">Staff preview. Students can browse this catalogue from ${when(v.config.value.phases[phase].auditAt)}.</aside>` : ""}<div class="course-gallery">${
          v.submissions
            .filter((r) => r.value.phase === phase && r.value.frozenAt)
            .map(technicalCard)
            .join("") || "<p>No frozen submissions yet.</p>"
        }</div>`
  }</section>`;
}
function gradebook() {
  const v = view!,
    course = v.config.value,
    selected = v.results.find((r) => r.student.id === selectedStudent);
  const schedule = course.phases[phase];
  return `<section class="course-section"><div class="course-section-heading"><h3>Course gradebook</h3><a class="course-button" href="${courseApiUrl(`/api/courses/${course.id}/export`)}">Export released grades (CSV)</a></div><p>Instructor view includes provisional scores. Exports use released assessments; pending work has a blank final grade. Missing work must be explicitly assessed.</p><div class="course-table-scroll" tabindex="0" role="region" aria-label="Scrollable assessment table"><table class="course-table"><caption>Instructor totals · provisional until release</caption><thead><tr><th>Student</th><th>Points</th><th>Percentage</th><th>Result</th><th>Requirements</th></tr></thead><tbody>${v.results.map(({ student, result }) => `<tr><th><button type="button" data-grade-student="${e(student.id)}">${e(student.name)}</button><small>${e(student.number)}</small></th><td>${result.status === "withdrawn" ? "—" : `${result.earned}/${result.available}`}</td><td>${result.status === "withdrawn" ? "—" : `${result.percentage.toFixed(1)}%`}</td><td>${result.status === "withdrawn" ? "Withdrawn" : result.grade === null ? "Pending" : result.grade === 0 ? "Fail" : `Grade ${result.grade}`}</td><td>${result.status === "withdrawn" ? "No final grade" : e([...result.pending, ...result.unmet].join("; ") || "All met")}</td></tr>`).join("")}</tbody></table></div>
  <form data-form="publish" class="course-note"><h4>${title(phase)} results: ${schedule.published ? "released" : "private drafts"}</h4><p>Groups with active members and active students need current assessment records before release. Withdrawn students receive no final grade and do not block release. Record zero scores for active students’ missing work, with reasons.</p>${input("reason", "Reason for releasing or withdrawing results", "")}<button type="submit">${schedule.published ? "Withdraw phase results" : "Release phase results"}</button></form>
  ${studentPicker()}${selected ? `<h4>${e(selected.student.name)}: points and passing requirements</h4>${resultMarkup(selected.result, selected.student.id)}${selected.result.status !== "withdrawn" ? arrangementForm(course, selected.student.id, phase) : ""}` : ""}</section>`;
}
function render() {
  renderContent();
  if (
    view &&
    !view.staff &&
    view.config.value.students.find((s) => s.id === view!.user.id)?.enrollment
      ?.withdrawal
  )
    for (const form of content.querySelectorAll<HTMLFormElement>(
      "form[data-form]",
    )) {
      if (form.dataset.form?.startsWith("email-")) continue;
      form
        .querySelectorAll<Control>("button,input,select,textarea")
        .forEach((control) => (control.disabled = true));
    }
  applyContentLock();
}
function renderContent() {
  if (!view) {
    const identity =
      listing.user && !listing.courses.length && !listing.canCreate
        ? `<aside class="course-note"><p>Signed in as <strong>${e(listing.user.login)}</strong>. Your numeric GitHub ID is <code>${e(listing.user.id.replace(/^github:/, ""))}</code>.</p><p>Share this ID with your instructor for roster registration.</p></aside>`
        : "";
    content.innerHTML = `<div class="course-course-list">${listing.courses.map((c) => `<button type="button" class="course-run" data-open="${c.id}"><span>${c.staff ? "Instructor" : "Student"} workspace</span><strong>${e(c.name)}</strong><span>Open course →</span></button>`).join("") || "<p>No courses assigned yet. Your instructor must add your GitHub numeric ID to the roster.</p>"}</div>${listing.canCreate ? `<form data-form="create" class="course-section"><h2>Create a course run</h2><p>Each run has its own roster, groups, submissions and assessment history.</p>${input("name", "Course name", "", true)}<button type="submit">Create course</button></form>` : ""}`;
    content.insertAdjacentHTML("afterbegin", identity);
    return;
  }
  if (
    tab === "audit" &&
    !hasCrossTeamReview(view.config.value, phase) &&
    !soloGroup(view.config.value, phase, selectedGroup)
  )
    tab = "submission";
  const screens: Record<string, () => string> = {
    overview,
    formation: () =>
      studentGroups(
        view!.config.value,
        phase,
        view!.user.id,
        view!.now,
        view!.agreements,
      ),
    submission,
    portfolio,
    final: finalAssessment,
    audit,
    gallery,
    reference: referencedSubmission,
    gradebook,
    ...Object.fromEntries(
      administrationSections.map((section) => [
        section,
        () =>
          renderAdministration(
            view!.config,
            phase,
            section,
            view!.access,
            local,
            view!.now,
          ),
      ]),
    ),
  };
  if (
    tab === "final" &&
    (phase !== "compare" || view.config.value.rubric !== rubricVersion)
  )
    tab = "overview";
  if (!view.staff && ["gradebook", ...administrationSections].includes(tab))
    tab = "overview";
  content.innerHTML =
    header() +
    (screens[tab] ?? overview)() +
    '<dialog data-history-dialog><h3>Record history</h3><div data-history-content></div><form method="dialog"><button>Close history</button></form></dialog>';
  for (const scroll of content.querySelectorAll<HTMLElement>(
    ".course-table-scroll",
  )) {
    const summary =
      scroll.closest("details")?.querySelector("summary")?.textContent ?? "";
    const caption =
      scroll.querySelector("caption")?.textContent ?? "Assessment table";
    scroll.setAttribute("aria-label", `${summary} ${caption}`.trim());
  }
}
content.addEventListener("input", (event) => {
  const target = event.target as HTMLElement;
  if (target.closest("form")) dirty = true;
  const enrollmentForm = target.closest<HTMLFormElement>(
    'form[data-form="enrollment"]',
  );
  if (enrollmentForm && !target.matches("[data-enrollment-select]"))
    enrollmentForm.dataset.dirty = "true";
  if (target.matches('[name="roster"],[name^="map-"]')) {
    const preview = target
      .closest("form")
      ?.querySelector("[data-roster-preview]");
    if (preview) preview.textContent = "";
  }
});
window.addEventListener("beforeunload", (event) => {
  if (dirty) {
    event.preventDefault();
    event.returnValue = true;
  }
});
content.addEventListener("change", async (event) => {
  const el = event.target as HTMLInputElement;
  let ownsPending = false;
  try {
    if (el.matches("[data-enrollment-select]")) {
      const form = el.closest("form")!;
      if (
        form.dataset.dirty &&
        !confirm("Discard the unsaved enrollment arrangement?")
      )
        el.value = form.dataset.currentStudent!;
      else loadEnrollment(form, view!.config.value, el.value);
      return;
    }
    if (el.matches("[data-course-select]")) {
      if (allowNavigation()) await openCourse(el.value);
      else el.value = view!.config.value.id;
    }
    if (el.matches("[data-group-select]")) {
      if (allowNavigation()) {
        selectedGroup = el.value;
        dirty = false;
        render();
      } else el.value = selectedGroup;
    }
    if (el.matches("[data-student-select]")) {
      if (allowNavigation()) {
        selectedStudent = el.value;
        dirty = false;
        render();
      } else el.value = selectedStudent;
    }
    if (el.matches("[data-upload]")) {
      if (pending) {
        tell("Wait for the current upload or save to finish.");
        return;
      }
      const file = el.files?.[0];
      if (!file) return;
      if (file.size < 1 || file.size > 20 * 1024 * 1024)
        throw new Error("Choose a file from 1 byte to 20 MiB.");
      const scope = el.dataset.upload!,
        owner = scope === "technical" ? selectedGroup : view!.user.id;
      const reason =
        (
          el
            .closest("form")
            ?.elements.namedItem("reason") as HTMLInputElement | null
        )?.value ?? "";
      pending = true;
      ownsPending = true;
      const response = await fetch(
        `${route("files", owner)}?scope=${scope}&purpose=${el.dataset.purpose ?? "source"}&name=${encodeURIComponent(file.name)}&reason=${encodeURIComponent(reason)}`,
        { method: "POST", body: file, credentials: "same-origin" },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      const record = data as Envelope<CourseFile>;
      view!.files.push(record);
      if (scope === "technical" && el.dataset.purpose !== "evidence") {
        const select = content.querySelector<HTMLSelectElement>(
          'select[name="archive"]',
        )!;
        select.add(new Option(file.name, record.value.id, true, true));
      } else {
        const label = document.createElement("label");
        label.className = "course-check";
        const check = document.createElement("input");
        check.type = "checkbox";
        check.name = scope === "technical" ? "evidence-file" : "file";
        check.value = record.value.id;
        check.checked = true;
        label.append(check, document.createTextNode(" " + file.name));
        el.closest("label")!.after(label);
      }
      dirty = true;
      tell(
        "File uploaded. Save or submit the form to attach it to the record.",
      );
    }
  } catch (error) {
    tell((error as Error).message, true);
  } finally {
    if (ownsPending) pending = false;
  }
});
content.addEventListener("click", async (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
    "button",
  );
  if (!button) return;
  if (
    pending &&
    button.matches(
      "[data-add-group],[data-remove-group],[data-reuse-groups],[data-match],[data-allocate-proposal]",
    )
  ) {
    tell("Wait for the current save or upload to finish.");
    return;
  }
  try {
    if (button.dataset.referencePhase && button.dataset.referenceGroup) {
      if (!allowNavigation()) return;
      phase = button.dataset.referencePhase as Phase;
      referenceGroup = button.dataset.referenceGroup;
      tab = "reference";
      await openCourse(view!.config.value.id);
      return;
    }
    if (button.dataset.version && button.dataset.history) {
      const data = await api<{ history: RecordHistory[] }>(
        `/api/courses/${view!.config.value.id}/history?key=${encodeURIComponent(button.dataset.history)}&revision=${encodeURIComponent(button.dataset.version)}`,
      );
      const pre = document.createElement("pre");
      pre.textContent = JSON.stringify(data.history[0]?.value, null, 2);
      button.replaceWith(pre);
      return;
    }
    if (button.dataset.history) {
      const data = await api<{ history: RecordHistory[] }>(
        `/api/courses/${view!.config.value.id}/history?key=${encodeURIComponent(button.dataset.history)}`,
      );
      const dialog = content.querySelector<HTMLDialogElement>(
        "[data-history-dialog]",
      )!;
      dialog.querySelector("[data-history-content]")!.innerHTML = data.history
        .map(
          (r) =>
            `<details><summary>${e(when(r.updatedAt))} · ${e(r.reason)}</summary><p>Actor: ${e(r.actor)} · Revision: ${e(r.revision)}</p><button type="button" data-history="${e(r.key)}" data-version="${e(r.revision)}">Load this revision</button></details>`,
        )
        .join("");
      dialog.showModal();
      return;
    }
    if (button.hasAttribute("data-roster-columns")) {
      const form = button.closest("form")!;
      const source = (form.elements.namedItem("roster") as HTMLTextAreaElement)
        .value;
      form.querySelector("[data-roster-mapping]")!.innerHTML = mappingMarkup(
        rosterHeaders(source),
      );
      form.querySelector("[data-roster-preview]")!.textContent = "";
      dirty = true;
      return;
    }
    if (button.dataset.enrollmentStudent) {
      if (tab !== "students") {
        if (!allowNavigation()) return;
        tab = "students";
        dirty = false;
        render();
      }
      const form = content.querySelector<HTMLFormElement>(
        'form[data-form="enrollment"]',
      )!;
      if (
        form.dataset.dirty &&
        !confirm("Discard the unsaved enrollment arrangement?")
      )
        return;
      loadEnrollment(
        form,
        view!.config.value,
        button.dataset.enrollmentStudent,
      );
      return;
    }
    if (button.dataset.editStudent) {
      const student = view!.config.value.students.find(
        (s) => s.id === button.dataset.editStudent,
      )!;
      const form = content.querySelector<HTMLFormElement>(
        'form[data-form="student"]',
      )!;
      const fields = {
        identity: student.id,
        number: student.number,
        firstName: student.firstName ?? "",
        lastName: student.lastName ?? "",
        email: student.email ?? "",
        login: student.login,
      };
      for (const [key, value] of Object.entries(fields))
        (form.elements.namedItem(key) as HTMLInputElement).value = value;
      form.closest("details")!.open = true;
      form.querySelector("[data-student-edit-label]")!.textContent =
        `Correcting ${student.name}. Existing submissions and grades remain attached.`;
      (form.elements.namedItem("number") as HTMLInputElement).focus();
      return;
    }
    if (button.hasAttribute("data-mock-inbox")) {
      const data = await api<{
        messages: { to: string; url: string; expiresAt: string }[];
      }>(`/api/course-auth/mock-inbox?course=${view!.config.value.id}`);
      content.querySelector("[data-mock-messages]")!.innerHTML = data.messages
        .length
        ? data.messages
            .map(
              (m) =>
                `<p><strong>${e(m.to)}</strong> · expires ${e(when(m.expiresAt))}<br><a href="${e(m.url)}" target="_blank" rel="noopener noreferrer">Follow mock sign-in link</a></p>`,
            )
            .join("")
        : "<p>No mock messages yet. Request a student sign-in link first.</p>";
      return;
    }
    if (button.hasAttribute("data-add-group")) {
      const form = button.closest("form")!;
      const list = form.querySelector<HTMLElement>("[data-group-rows]")!;
      const index = Number(form.dataset.nextGroup ?? "0");
      list.insertAdjacentHTML(
        "beforeend",
        groupRow(view!.config.value, { id: "", members: [] }, index),
      );
      form.dataset.nextGroup = String(index + 1);
      dirty = true;
      return;
    }
    if (button.dataset.allocateProposal) {
      const p = view!.config.value.phases[phase].formation!.proposals.find(
        (p) => p.id === button.dataset.allocateProposal,
      )!;
      const form = content.querySelector<HTMLFormElement>(
        'form[data-form="groups"]',
      )!;
      const index = Number(form.dataset.nextGroup ?? "0");
      form
        .querySelector("[data-group-rows]")!
        .insertAdjacentHTML(
          "beforeend",
          groupRow(
            view!.config.value,
            { id: "", members: p.members, name: p.name, proposal: p.id },
            index,
          ),
        );
      form.dataset.nextGroup = String(index + 1);
      button.disabled = true;
      dirty = true;
      tell(
        "Proposal added to this unsaved allocation. Complete any partial group, then save and publish.",
      );
      return;
    }
    if (button.hasAttribute("data-remove-group")) {
      button.closest("[data-group-row]")!.remove();
      dirty = true;
      return;
    }
    if (button.hasAttribute("data-reuse-groups")) {
      const form = button.closest("form")!;
      const list = form.querySelector<HTMLElement>("[data-group-rows]")!;
      const active = new Set(
        activeStudents(view!.config.value).map((s) => s.id),
      );
      const groups = view!.config.value.phases.establish.groups
        .map((g) => {
          const members = g.members.filter((id) => active.has(id));
          return {
            ...g,
            members,
            exception:
              members.length === g.members.length ? (g.exception ?? "") : "",
          };
        })
        .filter((g) => g.members.length);
      list.innerHTML = groups
        .map((g, i) => groupRow(view!.config.value, { ...g, proposal: "" }, i))
        .join("");
      form.dataset.nextGroup = String(groups.length);
      dirty = true;
      return;
    }
    if (button.dataset.match) {
      const form = button.closest("form")!;
      const groups = view!.config.value.phases[phase].groups.map((g) => g.id);
      if (groups.length < 2)
        throw new Error("Save at least two groups before assigning reviews.");
      (form.elements.namedItem("audits") as HTMLTextAreaElement).value = groups
        .map((g, i) => `${g} > ${groups[(i + 1) % groups.length]}`)
        .join("\n");
      dirty = true;
      return;
    }
    if (
      !button.matches(
        "[data-tab],[data-phase],[data-open],[data-back],[data-refresh],[data-review-group],[data-review-student],[data-grade-student],[data-email-login],[data-course-logout]",
      )
    )
      return;
    if (button.dataset.phase === phase) return;
    if (!allowNavigation()) return;
    dirty = false;
    if (button.hasAttribute("data-email-login")) {
      content.innerHTML = courseSignIn(
        view!.config.value.id,
        githubLoginUrl,
        local,
        loginToken,
      );
      return;
    }
    if (button.hasAttribute("data-course-logout")) {
      if (simulationMode) {
        await returnToSimulationInstructor();
        location.reload();
        return;
      }
      await api("/api/course-auth/logout", "POST", {});
      await api("/api/auth/logout", "POST", {});
      location.reload();
      return;
    }
    if (button.hasAttribute("data-refresh")) {
      await openCourse(view!.config.value.id);
      tell("Course records refreshed.");
      return;
    }
    if (button.dataset.open) {
      await openCourse(button.dataset.open);
      return;
    }
    if (button.hasAttribute("data-back")) {
      view = null;
      const url = new URL(location.href);
      url.searchParams.delete("course");
      history.replaceState(null, "", url);
      listing = await api<Listing>("/api/courses");
      render();
      return;
    }
    if (button.dataset.tab) tab = button.dataset.tab;
    if (button.dataset.phase) {
      phase = button.dataset.phase as Phase;
      selectedGroup = "";
      await openCourse(view!.config.value.id);
      return;
    }
    if (button.dataset.reviewGroup) {
      selectedGroup = button.dataset.reviewGroup;
      tab = "submission";
    }
    if (button.dataset.reviewStudent) {
      selectedStudent = button.dataset.reviewStudent;
      tab = "portfolio";
    }
    if (button.dataset.gradeStudent) {
      selectedStudent = button.dataset.gradeStudent;
      tab = "gradebook";
    }
    render();
    content
      .querySelector<HTMLElement>(".course-section h3")
      ?.setAttribute("tabindex", "-1");
    content.querySelector<HTMLElement>(".course-section h3")?.focus();
  } catch (error) {
    tell((error as Error).message, true);
  }
});
content.addEventListener("submit", async (event) => {
  const form = event.target as HTMLFormElement;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  if (pending) {
    tell("Wait for the current save or upload to finish.");
    return;
  }
  pending = true;
  const values = new FormData(form);
  const val = (key: string) => String(values.get(key) ?? "");
  const submit = (event as SubmitEvent).submitter as HTMLButtonElement | null;
  // Capture successful controls before disabling them; nested refreshes keep
  // the replacement form locked until this save has finished as well.
  const unlock = lockContent();
  try {
    if (kind === "email-request") {
      const data = await api<{ message: string }>(
        "/api/course-auth/request",
        "POST",
        {
          course: val("course"),
          email: val("email"),
          ...(new URLSearchParams(location.search).has("returnTo")
            ? {
                returnTo: safeReturnTo(
                  new URLSearchParams(location.search).get("returnTo"),
                ),
              }
            : {}),
        },
      );
      dirty = false;
      tell(data.message);
      return;
    }
    if (kind === "email-verify") {
      const data = await api<{ course: string }>(
        "/api/course-auth/verify",
        "POST",
        { token: loginToken },
      );
      loginToken = null;
      rememberCourse(data.course);
      const destination = new URLSearchParams(location.search).get("returnTo");
      if (destination && !simulationMode) {
        dirty = false;
        location.assign(safeReturnTo(destination));
        return;
      }
      listing = await api<Listing>("/api/courses");
      tab = "overview";
      await openCourse(data.course);
      tell("Signed in to your course.");
      return;
    }
    if (kind === "create") {
      const record = await api<Envelope<Course>>("/api/courses", "POST", {
        name: val("name"),
      });
      listing = await api<Listing>("/api/courses");
      await openCourse(record.value.id);
      tab = "students";
      render();
      tell("Course created. Add the roster and phase groups.");
      return;
    }
    const v = view!,
      course = v.config.value;
    if (kind === "formation") {
      const previous = course.phases[phase].formation;
      const dates = Object.fromEntries(
        ["deadline", "correctionUntil"].map((key) => {
          const old = previous?.[key as "deadline" | "correctionUntil"];
          return [
            key,
            old && val(key) === localDate(old)
              ? old
              : new Date(val(key)).toISOString(),
          ];
        }),
      );
      await api(route("formation"), "PUT", {
        expected: v.administration!.groups[phase],
        ...dates,
        publish: submit?.value === "publish",
        reason: val("reason"),
      });
    } else if (kind === "group-preference") {
      await api(route(kind), "PUT", {
        expected: val("expected") || null,
        request: val("request"),
        available: values.has("available"),
        availability: val("availability"),
        support: val("support"),
      });
    } else if (kind === "group-proposal") {
      await api(route(kind, val("proposal")), "PUT", {
        expected: val("expected") || null,
        name: val("name"),
        members: [v.user.id, ...values.getAll("members").map(String)],
        close: submit?.value === "close",
      });
    } else if (kind === "group-confirmation") {
      await api(route(kind, val("proposal")), "PUT", {
        expected: val("expected"),
        confirm: submit?.value === "confirm",
      });
    } else if (kind === "working-agreement") {
      await api(route(kind, val("group")), "PUT", {
        expected: val("expected") || null,
        text: val("text"),
      });
    } else if (kind === "enrollment") {
      const action = submit?.value || "catch-up";
      if (
        action === "withdraw" &&
        !confirm(
          "Mark this student withdrawn? No final grade will be assigned. Saved work and history will be retained.",
        )
      )
        return;
      await api(`/api/courses/${course.id}/enrollment`, "PUT", {
        expected: v.administration!.students,
        student: val("student"),
        late: values.has("late"),
        catchUp: val("catchUp"),
        reason: val("reason"),
        action,
        resolution: val("resolution"),
      });
    } else if (kind === "student") {
      await api(`/api/courses/${course.id}/students`, "PUT", {
        expected: v.administration!.students,
        format: "institutional",
        reason: val("reason"),
        students: [
          {
            ...(val("identity") ? { id: val("identity") } : {}),
            number: val("number"),
            firstName: val("firstName"),
            lastName: val("lastName"),
            email: val("email"),
            login: val("login"),
          },
        ],
      });
    } else if (
      administrationSections.includes(
        kind as (typeof administrationSections)[number],
      )
    ) {
      const section = kind as (typeof administrationSections)[number];
      const payload = administrationPayload(
        form,
        values,
        v.config.value,
        phase,
        section,
        v.administration!,
      );
      const perPhase = section === "groups" || section === "schedule";
      const url = `/api/courses/${course.id}/${section}${perPhase ? `/${phase}` : ""}`;
      if (section === "students" && submit?.value === "preview") {
        const preview = await api<RosterPreview>(url, "POST", payload);
        form.querySelector<HTMLElement>("[data-roster-preview]")!.innerHTML =
          previewMarkup(preview);
        tell("Preview ready. Review the changes, then save the roster.");
        return;
      }
      await api(url, "PUT", payload);
    } else if (kind === "submission" || kind === "evidence") {
      const old = v.submissions.find(
        (r) => r.value.phase === phase && r.value.group === selectedGroup,
      );
      await api(route("submission", selectedGroup), "PUT", {
        expected: revision(old),
        stage:
          kind === "evidence"
            ? (submit?.value ?? "evidence")
            : (submit?.value ?? "draft"),
        value:
          kind === "evidence"
            ? {
                response: val("response"),
                finalEvidence: {
                  index: val("finalIndex"),
                  files: values.getAll("evidence-file").map(String),
                  checklist: checklistPayload(course, phase, values),
                  references: referencePayload(values, v.submissions),
                },
              }
            : {
                repository: val("repository"),
                commit: val("commit"),
                archive: val("archive"),
                setup: val("setup"),
                evidence: val("evidence"),
                checklist: checklistPayload(course, phase, values),
              },
        reason: val("reason"),
      });
    } else if (kind === "final-assessment") {
      await api(route(kind, v.user.id), "PUT", {
        expected: revision(v.finals.find((r) => r.value.student === v.user.id)),
        ...finalPayload(course, v.user.id, val),
      });
    } else if (kind === "calibration") {
      await api(route(kind, selectedStudent), "PUT", {
        expected: revision(
          v.decisions.find((r) => r.value.student === selectedStudent),
        ),
        basis: v.results.find((r) => r.student.id === selectedStudent)?.basis,
        grade: Number(val("grade")),
        reason: val("reason"),
        responseOffered: values.has("responseOffered"),
      });
    } else if (kind === "portfolio") {
      const old = v.portfolios.find(
        (r) => r.value.phase === phase && r.value.student === v.user.id,
      );
      const value = {
        lectures: Array.from(
          { length: lectureCount(v.config.value.rubric, phase) },
          (_, i) => ({
            mode: val(`mode-${i}`),
            participation: val(`participation-${i}`),
            idea: val(`idea-${i}`),
            connection: val(`connection-${i}`),
          }),
        ),
        authorship: val("authorship"),
        self: val("self"),
        peers: val("peers"),
        reflection: val("reflection"),
        contribution: val("contribution"),
        files: values.getAll("file").map(String),
      };
      await api(route("portfolio", v.user.id), "PUT", {
        expected: revision(old),
        stage: submit?.value ?? "draft",
        value,
      });
    } else if (kind === "solo-review") {
      const old = v.soloReviews.find(
        (r) => r.value.phase === phase && r.value.group === selectedGroup,
      );
      await api(route("solo-review", selectedGroup), "PUT", {
        expected: revision(old),
        reason: val("reason"),
        value: {
          reviewer: val("reviewer"),
          checkIn: val("checkIn"),
          report: val("incomingReport"),
          reference: {
            repository: val("referenceRepository"),
            commit: val("referenceCommit"),
            setup: val("referenceSetup"),
            probe: val("referenceProbe"),
          },
        },
      });
    } else if (kind === "audit") {
      const old = v.audits.find(
        (r) => r.value.phase === phase && r.value.from === selectedGroup,
      );
      await api(route("audit", selectedGroup), "PUT", {
        expected: revision(old),
        report: val("report"),
        reason: val("reason"),
      });
    } else if (kind === "project-grade" || kind === "individual-grade") {
      const subject =
        kind === "project-grade" ? selectedGroup : selectedStudent;
      const old = (kind === "project-grade" ? v.projects : v.individuals).find(
        (r) => r.value.phase === phase && r.value.subject === subject,
      );
      await api(route(kind, subject), "PUT", {
        expected: revision(old),
        scores: Array.from(
          {
            length: assessmentCriteria(phase, kind === "project-grade").length,
          },
          (_, i) => {
            if (!val(`score-${i}`))
              throw new Error("Enter every criterion score, including zero.");
            return Number(val(`score-${i}`));
          },
        ),
        missing: values.has("missing"),
        feedback: val("feedback"),
        reason: val("reason"),
      });
    } else if (kind === "publish")
      await api(route("publish"), "POST", {
        expected: v.config.revision,
        published: !course.phases[phase].published,
        reason: val("reason"),
      });
    else if (kind === "adjustment")
      await api(`/api/courses/${course.id}/adjustment`, "PUT", {
        expected: v.config.revision,
        adjustment: arrangementPayload(course, selectedStudent, phase, val),
      });
    await openCourse(course.id);
    tell("Saved. The record history retains this revision and its reason.");
  } catch (error) {
    tell((error as Error).message, true);
  } finally {
    pending = false;
    unlock();
  }
});
async function start() {
  if (root.dataset.admin === "false") {
    const heading = root.querySelector("h1")!;
    document.title = document.title.replace(heading.innerText, "My course");
    heading.textContent = "My course";
  }
  content.replaceChildren();
  notice.hidden = false;
  tell("Opening your course…");
  try {
    if (
      !(await initializeSimulation(
        root,
        () => {
          if (!allowNavigation()) return false;
          dirty = false;
          return true;
        },
        tell,
      ))
    ) {
      content.innerHTML =
        "<p>Use Teacher controls to start your synthetic rehearsal.</p>";
      return;
    }
    const auth = await api<{
      authenticated: boolean;
      local: boolean;
      loginUrl: string | null;
    }>("/api/course-auth/status");
    local = auth.local;
    githubLoginUrl = auth.loginUrl;
    if (loginToken) {
      content.innerHTML = courseSignIn("", githubLoginUrl, local, loginToken);
      tell("Confirm the sign-in link to open your course.");
      return;
    }
    if (!auth.authenticated) {
      tell(
        "Sign in to see your course. Your instructor must add you to the roster.",
      );
      content.innerHTML = courseSignIn(
        new URLSearchParams(location.search).get("course") ?? "",
        githubLoginUrl,
        local,
      );
      return;
    }
    listing = await api<Listing>("/api/courses");
    if (listing.canCreate || listing.courses.some((course) => course.staff))
      await offerSimulation(root);
    const query = new URLSearchParams(location.search).get("course");
    if (query && listing.courses.some((c) => c.id === query))
      await openCourse(query);
    else if (listing.courses.length === 1)
      await openCourse(listing.courses[0]!.id);
    else render();
    tell(
      simulationMode
        ? "Simulation workspace · changes apply only to your rehearsal."
        : local
          ? "Local workspace · data is stored on this computer. Production course records use separate storage."
          : "Course records loaded. Private portfolios and grades are visible only to their owners and course staff.",
    );
  } catch (error) {
    tell((error as Error).message, true);
    content.innerHTML =
      '<p>The course workspace is unavailable. See <a href="/project/">the project guide</a> while storage is configured.</p>';
  }
}
const entry = new URLSearchParams(location.search);
if (
  root.dataset.admin === "true" ||
  entry.get("course") ||
  entry.get("returnTo") ||
  simulationMode ||
  loginToken
)
  void start();
