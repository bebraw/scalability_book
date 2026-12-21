import {
  calibrationOptions,
  ratingCategories,
  reviewSubjects,
  type Course,
  type Envelope,
  type FinalAssessment,
  type Result,
} from "../../shared/course.ts";
import { e, field, option } from "./course-ui.ts";

const scale = [
  "Insufficient information",
  "Consistently fell short",
  "Sometimes fell short",
  "Met expectations",
  "Frequently exceeded expectations",
  "Exceptional throughout",
];
export function finalForm(
  course: Course,
  student: string,
  saved?: FinalAssessment,
) {
  return `<form data-form="final-assessment"><h3>Final self- and peer-assessment</h3>
  <p>Submit once after Lecture 10, separately from your diary. Required for grade confirmation. Only you and staff see your answers. ${saved ? "Submitted." : "Still required."}</p>
  <label class="course-field">Proposed grade<select name="proposal" required><option value="">Choose a grade</option>${[1, 2, 3, 4, 5].map((n) => option(String(n), String(n), String(saved?.proposal))).join("")}</select></label>
  ${field("self", "Justify your grade across A, B and C. Explain your learning, a decision you checked, your contribution and what you would change. Link evidence. If working solo, include independent feedback and your response.", saved?.self ?? "", 8000, true)}
  <p>Rate observed work. Choose 0 where you lack evidence and explain any limits below. Ratings earn no points.</p>
  ${reviewSubjects(course, student)
    .map((id, i) => {
      const row = saved?.reviews.find((r) => r.student === id);
      return `<fieldset class="course-lecture"><legend>${id === student ? "Yourself" : e(course.students.find((s) => s.id === id)?.name ?? id)}</legend>${ratingCategories.map((label, j) => `<label class="course-field">${label}<select name="rating-${i}-${j}" required><option value="">Choose a rating</option>${scale.map((description, n) => option(String(n), `${n} · ${description}`, String(row?.ratings[j]))).join("")}</select></label>`).join("")}
    ${field(`strength-${i}`, "Most valuable contribution", row?.strength ?? "", 700, true)}
    ${field(`improvement-${i}`, "What could improve?", row?.improvement ?? "", 700, true)}</fieldset>`;
    })
    .join(
      "",
    )}<button type="submit">${saved ? "Update" : "Submit"} final assessment</button></form>`;
}
export function finalPayload(
  course: Course,
  student: string,
  val: (key: string) => string,
) {
  return {
    proposal: Number(val("proposal")),
    self: val("self"),
    reviews: reviewSubjects(course, student).map((id, i) => ({
      student: id,
      ratings: ratingCategories.map((_, j) => Number(val(`rating-${i}-${j}`))),
      strength: val(`strength-${i}`),
      improvement: val(`improvement-${i}`),
    })),
  };
}
export function finalReview(
  course: Course,
  student: string,
  finals: Envelope<FinalAssessment>[],
  result: Result,
) {
  const own = finals.find((r) => r.value.student === student)?.value;
  const options = result.provisional
    ? calibrationOptions(result.earned, result.available, result.provisional)
    : [];
  return `<h3>Confidential final assessment</h3>${own ? `<p>Proposed grade ${own.proposal}</p><p class="course-evidence">${e(own.self)}</p>` : "<p>Awaiting submission. Offer a completion opportunity.</p>"}
  <h4>Reports about this student · staff only</h4><p>0 means unknown. Compare observations with project evidence and the diary.</p>
  ${finals
    .map(({ value }) => {
      const row = value.reviews.find((r) => r.student === student);
      return row
        ? `<details><summary>${value.student === student ? "Self" : e(course.students.find((s) => s.id === value.student)?.name ?? value.student)}</summary><p>${ratingCategories.map((c, i) => `${c}: ${row.ratings[i]}`).join(" · ")}</p><p>Contribution: ${e(row.strength)}</p><p>Improvement: ${e(row.improvement)}</p></details>`
        : "";
    })
    .join("")}
  ${
    own && options.length === 2
      ? `<form data-form="calibration"><h4>Boundary review · ${result.earned}/${result.available} · provisional grade ${result.provisional}</h4>
  <p>${result.explanation ? `Recorded grade ${result.grade}: ${e(result.explanation)}` : "Decision required before confirmation."}</p>
  <label class="course-field">Confirmed grade<select name="grade" required><option value="">Choose a grade</option>${options.map((n) => option(String(n), String(n), "")).join("")}</select></label>
  ${field("reason", "Explain the evidence to the student. Keep confidential reports and reviewers private.", "", 2000, true)}
  <label class="course-check"><input type="checkbox" name="responseOffered"> Student had an opportunity to respond (required for a lower grade)</label>
  <button type="submit">Confirm grade</button></form>`
      : ""
  }`;
}
