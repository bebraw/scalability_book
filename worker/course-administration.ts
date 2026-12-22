import { createHash } from "node:crypto";
import { enrollStudents } from "./course-enrollment.ts";
import { activeStudent } from "../shared/course-enrollment.ts";
import {
  phases,
  usesCourseMinimum,
  legacyRubricVersion,
  type Course,
  type Phase,
  type Student,
  type Group,
  type Envelope,
  type Submission,
  type Audit,
  type Grade,
} from "../shared/course.ts";
import { soloSupported } from "../shared/course-solo.ts";
import {
  hasCrossTeamReview,
  requirementsFor,
  standardGroupSize,
} from "../shared/course-requirements.ts";
import type {
  AdministrationRevisions,
  AdministrationSection,
  RosterPreview,
} from "../shared/course-administration.ts";
import {
  requireThat,
  obj,
  text,
  array,
  studentId,
  slug,
  date,
  unique,
  githubId,
  institutionalEmail,
} from "./course-validation.ts";

export function parseStudents(value: unknown): Student[] {
  const students = array(value, 100).map((item) => {
    const s = obj(item);
    return {
      id: studentId(s.id),
      number: text(s.number, "Student number", 50, true),
      name: text(s.name, "Student name", 120, true),
      login: text(s.login ?? "", "GitHub login", 39, !s.email).toLowerCase(),
      ...(s.firstName !== undefined
        ? { firstName: text(s.firstName, "First name", 60, true) }
        : {}),
      ...(s.lastName !== undefined
        ? { lastName: text(s.lastName, "Last name", 60, true) }
        : {}),
      ...(s.email !== undefined ? { email: institutionalEmail(s.email) } : {}),
    };
  });
  requireThat(
    students.every((s) => !s.login || /^[a-z0-9-]+$/.test(s.login)),
    "Invalid GitHub login.",
  );
  return validateRoster(students);
}
export function parseGroups(
  value: unknown,
  course: Course,
  phase: Phase,
): Group[] {
  const groups = array(value, 50).map((item) => {
    const g = obj(item);
    const members = array(g.members, 10).map(studentId);
    requireThat(members.length > 0, "Every group needs a member.");
    const id = slug(g.id);
    const prior = course.phases[phase].groups.find((old) => old.id === id);
    const retained =
      prior &&
      JSON.stringify([...prior.members].sort()) ===
        JSON.stringify([...members].sort());
    requireThat(
      members.every(
        (id) =>
          prior?.members.includes(id) ||
          course.students.some((s) => s.id === id && activeStudent(s)),
      ),
      "New allocations can include only active students; retain historical membership where work has frozen.",
    );
    const name = text(g.name ?? "", "Optional group name", 80);
    let exception = text(g.exception ?? "", "Group size exception", 2000);
    if (
      !exception &&
      g.route === "solo" &&
      members.length === 1 &&
      soloSupported(course) &&
      "courseWideSoloApproval" in requirementsFor(course)
    ) {
      const approval = phases
        .slice(0, phases.indexOf(phase))
        .flatMap((p) => course.phases[p].groups)
        .find(
          (group) =>
            group.route === "solo" &&
            group.members[0] === members[0] &&
            group.exception,
        );
      exception = approval?.exception ?? "";
    }
    requireThat(
      members.length <= 4 || retained,
      "New or changed groups have at most four members.",
    );
    requireThat(
      exception || retained || standardGroupSize(course, members.length),
      "Explain instructor approval for this group size.",
    );
    const proposal = text(g.proposal ?? "", "Group proposal", 48);
    requireThat(
      g.route === undefined || g.route === "group" || g.route === "solo",
      "Choose the group or approved solo route.",
    );
    requireThat(
      g.route !== "solo" ||
        (soloSupported(course) && members.length === 1 && exception),
      "The solo route needs one member, instructor approval and a run on the solo requirement/rubric edition.",
    );
    if (proposal && proposal !== prior?.proposal) {
      const source = course.phases[phase].formation?.proposals.find(
        (p) => p.id === proposal,
      );
      requireThat(
        source &&
          !source.closed &&
          source.members.every(
            (s) =>
              source.confirmed.includes(s) &&
              members.includes(s) &&
              course.students.some(
                (student) => student.id === s && activeStudent(student),
              ),
          ),
        "Every proposed member must confirm before the proposal can be allocated.",
      );
    }
    return {
      id,
      members,
      ...(name ? { name } : {}),
      ...(exception ? { exception } : {}),
      ...(proposal ? { proposal } : {}),
      ...(g.route === "solo" ? { route: "solo" as const } : {}),
    };
  });
  requireThat(unique(groups.map((g) => g.id)), "Group IDs must be unique.");
  const members = groups.flatMap((g) => g.members);
  requireThat(unique(members), "A student can belong to one group in a phase.");
  requireThat(
    members.every((id) => course.students.some((s) => s.id === id)),
    "Group members must be on the roster.",
  );
  return groups;
}

const fingerprint = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
export function rosterPreview(old: Course, next: Course): RosterPreview {
  const added = next.students.filter(
    (s) => !old.students.some((prior) => prior.id === s.id),
  );
  const updated = next.students.filter((s) =>
    old.students.some(
      (prior) => prior.id === s.id && fingerprint(prior) !== fingerprint(s),
    ),
  );
  return {
    added,
    updated,
    unchanged: next.students.length - added.length - updated.length,
    retained: old.students.length,
  };
}
export function administrationRevisions(
  course: Course,
): AdministrationRevisions {
  const groupRevisions = {} as Record<Phase, string>;
  const scheduleRevisions = {} as Record<Phase, string>;
  for (const phase of phases) {
    const { groups, freezeAt, auditAt, evidenceAt, audits } =
      course.phases[phase];
    groupRevisions[phase] = fingerprint({
      groups,
      formation: course.phases[phase].formation,
    });
    scheduleRevisions[phase] = fingerprint({
      freezeAt,
      auditAt,
      evidenceAt,
      audits,
    });
  }
  return {
    students: fingerprint(course.students),
    settings: fingerprint({
      name: course.name,
      staff: course.staff,
      rubric: course.rubric,
    }),
    groups: groupRevisions,
    schedule: scheduleRevisions,
  };
}

function settings(
  course: Course,
  body: Record<string, unknown>,
  actor: string,
) {
  course.name = text(body.name, "Course name", 120, true);
  const staff = array(body.staff, 10).map((value) =>
    value === actor ? actor : githubId(value),
  );
  requireThat(
    staff.length && unique(staff) && staff.includes(actor),
    "Keep yourself as course staff.",
  );
  requireThat(
    body.rubric === course.rubric &&
      (usesCourseMinimum(course.rubric) ||
        course.rubric === legacyRubricVersion),
    "Keep the published rubric version for this run.",
  );
  course.staff = staff;
}

function validateAudits(value: unknown, groups: Group[]) {
  const audits = array(value, 50).map((value) => {
    const a = obj(value);
    return { from: slug(a.from), to: slug(a.to) };
  });
  requireThat(
    audits.every(
      (a) =>
        a.from !== a.to &&
        groups.some((g) => g.id === a.from) &&
        groups.some((g) => g.id === a.to),
    ) &&
      unique(audits.map((a) => a.from)) &&
      unique(audits.map((a) => a.to)),
    "Peer reviews need distinct existing groups and one incoming/outgoing assignment per group.",
  );
  return audits;
}

function frozenSubmissions(records: Envelope[], phase: Phase) {
  return records
    .filter((r) => r.kind === "submission")
    .map((r) => r.value as Submission)
    .filter((s) => s.phase === phase && s.frozenAt);
}

function setGroups(
  next: Course,
  old: Course,
  records: Envelope[],
  phase: Phase,
  value: unknown,
) {
  const groups = parseGroups(value, next, phase);
  requireThat(
    frozenSubmissions(records, phase).every((s) =>
      groups.some(
        (g) =>
          g.id === s.group &&
          JSON.stringify([...g.members].sort()) ===
            JSON.stringify([...s.members].sort()) &&
          g.route ===
            old.phases[phase].groups.find((prior) => prior.id === g.id)?.route,
      ),
    ),
    "Frozen group membership is preserved. Change groups in a later phase.",
  );
  const retained = new Set(groups.map((g) => g.id));
  requireThat(
    records
      .filter(
        (r) =>
          r.kind === "portfolio" &&
          (r.value as { phase: string }).phase === phase,
      )
      .every((r) => {
        const student = (r.value as { student: string }).student;
        return (
          old.phases[phase].groups.find((g) => g.members.includes(student))
            ?.route === groups.find((g) => g.members.includes(student))?.route
        );
      }),
    "Retain the student's route once portfolio evidence exists; change it in a later phase.",
  );
  requireThat(
    old.phases[phase].groups.every((prior) => {
      const nextGroup = groups.find((g) => g.id === prior.id);
      return (
        nextGroup?.route === prior.route ||
        !records.some(
          (r) =>
            (r.value as { phase?: string }).phase === phase &&
            ((r.kind === "solo-review" &&
              (r.value as { group: string }).group === prior.id) ||
              (r.kind === "portfolio" &&
                prior.members.includes(
                  (r.value as { student: string }).student,
                )) ||
              (r.kind === "audit" && (r.value as Audit).from === prior.id)),
        )
      );
    }),
    "Retain the route once review or portfolio evidence exists; change it in a later phase.",
  );
  requireThat(
    old.phases[phase].groups.every(
      (g) =>
        retained.has(g.id) ||
        !records.some((r) => {
          if ((r.value as { phase?: string }).phase !== phase) return false;
          return (
            (r.kind === "submission" &&
              (r.value as Submission).group === g.id) ||
            (r.kind === "project-grade" &&
              (r.value as Grade).subject === g.id) ||
            (r.kind === "solo-review" &&
              (r.value as { group: string }).group === g.id) ||
            (r.kind === "audit" &&
              ((r.value as Audit).from === g.id ||
                (r.value as Audit).to === g.id))
          );
        }),
    ),
    "Groups with saved evidence or assessments must be retained.",
  );
  next.phases[phase].groups = groups;
}

function setSchedule(
  next: Course,
  old: Course,
  records: Envelope[],
  phase: Phase,
  input: Record<string, unknown>,
  now: string,
) {
  const peerReview = hasCrossTeamReview(next, phase);
  const freezeAt = date(input.freezeAt),
    evidenceAt = date(input.evidenceAt),
    auditAt = peerReview ? date(input.auditAt) : evidenceAt;
  requireThat(
    freezeAt < auditAt && auditAt <= evidenceAt,
    peerReview
      ? "Deadlines must run implementation → peer review → evidence."
      : "Implementation must be due before final evidence.",
  );
  requireThat(
    !next.phases[phase].formation ||
      next.phases[phase].formation!.correctionUntil < freezeAt,
    "The group correction window must end before implementation freezes.",
  );
  if (
    now >= old.phases[phase].freezeAt ||
    frozenSubmissions(records, phase).length
  )
    requireThat(
      freezeAt === old.phases[phase].freezeAt,
      "The implementation deadline is locked once work freezes or peer review opens.",
    );
  if (now >= old.phases[phase].auditAt)
    requireThat(
      auditAt === old.phases[phase].auditAt,
      "The class access date cannot be moved once access has opened.",
    );
  const audits = validateAudits(input.audits, next.phases[phase].groups);
  requireThat(
    peerReview || audits.length === 0,
    "Compare code goes to the TA. Remove cross-team review assignments.",
  );
  if (
    records.some(
      (r) => r.kind === "audit" && (r.value as Audit).phase === phase,
    )
  )
    requireThat(
      JSON.stringify(audits) === JSON.stringify(old.phases[phase].audits),
      "Assignments with submitted reviews are retained.",
    );
  Object.assign(next.phases[phase], { freezeAt, auditAt, evidenceAt, audits });
}

function allocateGroups(course: Course, value: unknown) {
  const known = new Set(
    phases.flatMap((phase) => course.phases[phase].groups.map((g) => g.id)),
  );
  let nextNumber = Math.max(
    course.nextGroupNumber ?? 1,
    ...[...known].map((id) => {
      const match = /^group-([0-9]+)$/.exec(id);
      return match ? Number(match[1]) + 1 : 1;
    }),
  );
  const groups = array(value, 50).map((value) => {
    const g = obj(value);
    const id = text(g.id, "Group identifier", 48);
    requireThat(
      !id || known.has(id),
      "New group identifiers are generated automatically. Reuse an existing ID or leave it empty.",
    );
    return {
      id: id || `group-${String(nextNumber++).padStart(2, "0")}`,
      members: g.members,
      name: g.name,
      exception: g.exception,
      proposal: g.proposal,
      route: g.route,
    };
  });
  course.nextGroupNumber = nextNumber;
  return groups;
}

export function updateAdministration(
  course: Course,
  records: Envelope[],
  section: AdministrationSection,
  phaseText: string | undefined,
  body: Record<string, unknown>,
  actor: string,
  now: string,
): Course {
  const revisions = administrationRevisions(course);
  const perPhase = section === "groups" || section === "schedule";
  requireThat(
    !perPhase || phases.includes(phaseText as Phase),
    "Unknown phase.",
    404,
  );
  requireThat(perPhase || !phaseText, "Unknown administration route.", 404);
  const phase = phaseText as Phase;
  const expected = perPhase ? revisions[section][phase] : revisions[section];
  requireThat(
    body.expected === expected,
    "This administration form changed. Reload before saving; your text has not been saved.",
    409,
  );
  const next = structuredClone(course);
  if (section === "settings") settings(next, body, actor);
  else if (section === "students") {
    const imported =
      body.format === "institutional"
        ? importInstitutionalStudents(course, body.students)
        : parseStudents(body.students);
    const updates = new Map(imported.map((s) => [s.id, s]));
    next.students = validateRoster(
      enrollStudents(
        course,
        [
          ...course.students.map((s) => ({ ...s, ...updates.get(s.id) })),
          ...imported.filter(
            (s) => !course.students.some((old) => old.id === s.id),
          ),
        ],
        records,
        now,
      ),
    );
  } else if (section === "groups") {
    requireThat(
      course.phases[phase].formation ||
        course.phases[phase].groups.length ||
        !array(body.groups, 50).length,
      "Open group formation before creating the initial allocation.",
    );
    setGroups(next, course, records, phase, allocateGroups(next, body.groups));
    validateAudits(next.phases[phase].audits, next.phases[phase].groups);
  } else setSchedule(next, course, records, phase, body, now);
  return next;
}

export function validateRoster(students: Student[]) {
  requireThat(
    students.length <= 100,
    "A course can enroll at most 100 students.",
  );
  const conflicts: string[] = [];
  for (const [label, values] of [
    ["identity", students.map((s) => s.id)],
    ["student ID", students.map((s) => s.number)],
    ["email", students.filter((s) => s.email).map((s) => s.email!)],
    ["GitHub login", students.filter((s) => s.login).map((s) => s.login)],
  ] as const) {
    const seen = new Set<string>(),
      duplicates = new Set<string>();
    for (const value of values) {
      if (seen.has(value)) duplicates.add(value);
      seen.add(value);
    }
    for (const value of duplicates) conflicts.push(`${label}: ${value}`);
  }
  requireThat(
    !conflicts.length,
    `Enrollment values must be unique. Resolve these conflicts before importing: ${conflicts.slice(0, 10).join("; ")}.`,
  );
  return students;
}

function importInstitutionalStudents(
  course: Course,
  value: unknown,
): Student[] {
  const students = array(value, 100).map((item) => {
    const s = obj(item);
    const number = text(s.number, "Institutional student ID", 50, true);
    const firstName = text(s.firstName, "First name", 60, true),
      lastName = text(s.lastName, "Last name", 60, true);
    const email = institutionalEmail(s.email);
    const matches = course.students.filter(
      (student) => student.number === number,
    );
    requireThat(
      matches.length <= 1,
      "Ambiguous student ID. Correct the roster before importing.",
    );
    const existing = s.id
      ? course.students.find((student) => student.id === studentId(s.id))
      : matches[0];
    requireThat(
      !s.id || existing,
      "Select an existing student to correct their institutional ID.",
    );
    requireThat(
      !existing || !matches.length || matches[0]!.id === existing.id,
      "This student ID belongs to another record. Resolve the conflict before saving.",
    );
    return {
      ...existing,
      id: existing?.id ?? `student:${crypto.randomUUID()}`,
      number,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email,
      login:
        s.login === undefined
          ? (existing?.login ?? "")
          : text(s.login, "Optional GitHub login", 39).toLowerCase(),
    };
  });
  requireThat(
    students.every((s) => !s.login || /^[a-z0-9-]+$/.test(s.login)),
    "Invalid GitHub login.",
  );
  return validateRoster(students);
}

// Retain the existing integration endpoint, using the same cross-workflow rules.
export function updateLegacySetup(
  course: Course,
  records: Envelope[],
  body: Record<string, unknown>,
  actor: string,
  now: string,
): Course {
  const next = structuredClone(course);
  next.students = validateRoster(
    enrollStudents(
      course,
      parseStudents(body.students).map((student) => ({
        ...course.students.find((s) => s.id === student.id),
        ...student,
      })),
      records,
      now,
    ),
  );
  settings(next, { ...body, rubric: body.rubric ?? course.rubric }, actor);
  const configurations = obj(body.phases);
  for (const phase of phases) {
    const input = obj(configurations[phase]);
    setGroups(next, course, records, phase, input.groups);
    setSchedule(next, course, records, phase, input, now);
  }
  const retained = new Set(next.students.map((s) => s.id));
  requireThat(
    course.students.every(
      (s) =>
        retained.has(s.id) ||
        (!s.enrollment?.withdrawal &&
          !records.some(
            (r) =>
              (r.value as { student?: string }).student === s.id ||
              (r.kind === "individual-grade" &&
                (r.value as Grade).subject === s.id),
          )),
    ),
    "Students with assessment records or a withdrawal must remain on the roster.",
  );
  return next;
}
