import type { Envelope } from "../../shared/course.ts";
import type { SoloReview } from "../../shared/course-solo.ts";
import { e, field, input } from "./course-ui.ts";

export function soloReviewForm(
  record: Envelope<SoloReview> | undefined,
  adrReview: boolean,
  assignedGroup = false,
) {
  const value = record?.value;
  return `<details open class="course-note"><summary>Solo route: independent review and reference review</summary><p>Arrange a human reviewer. Supply a reproducible reference implementation when no course group is assigned for the outgoing review. The student receives the reference when the review window opens. Record the instructor discussion and incoming review after they take place.</p><form data-form="solo-review">
  ${input("reviewer", "Independent human reviewer", value?.reviewer ?? "")}
  ${input("referenceRepository", "Reference repository HTTPS URL", value?.reference.repository ?? "", !assignedGroup, "url")}
  ${input("referenceCommit", "Full reference commit hash", value?.reference.commit ?? "", !assignedGroup)}
  ${field("referenceSetup", "Reference setup and validation", value?.reference.setup ?? "", 4000, !assignedGroup)}
  ${adrReview ? "" : field("referenceProbe", "Released change probe and audit tool policy", value?.reference.probe ?? "", 4000, !assignedGroup)}
  ${field("checkIn", "Instructor discussion: prediction, challenge, checks and acceptance", value?.checkIn ?? "", 4000)}
  ${field("incomingReport", "Incoming independent review", value?.report ?? "", 10000)}
  ${input("reason", "Solo review arrangement or correction reason", "")}
  <button type="submit">Save solo review</button></form></details>`;
}

export function referenceAudit(
  record: Envelope<SoloReview> | undefined,
  report: string,
  staff: boolean,
  adrReview: boolean,
) {
  const reference = record?.value.reference;
  const available = Boolean(reference?.commit);
  return `<h3>Assigned reference review</h3><p>Inspect the supplied frozen implementation in a disposable checkout. ${adrReview ? "Compare one of your own ADRs with the reference. Explain what you would keep or change and why. Trying a change is optional." : "Record setup and the 30-minute change probe separately, including tools, prior exposure, checks and findings."}</p>${available ? `<p><a href="${e(reference!.repository)}" target="_blank" rel="noopener noreferrer">Reference repository ↗</a> · <code>${e(reference!.commit)}</code></p><h4>Setup and validation</h4><p class="course-evidence">${e(reference!.setup)}</p>${adrReview ? "" : `<h4>Change probe and tool policy</h4><p class="course-evidence">${e(reference!.probe)}</p>`}<form data-form="audit">${field("report", "Review findings and evidence", report, 10000, true)}${staff ? input("reason", "Staff review reason", "") : ""}<button type="submit">Submit reference review</button></form>` : '<aside class="course-note">Staff must arrange the reference review. Its repository becomes available when the review window opens.</aside>'}`;
}
