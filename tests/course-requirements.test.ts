import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  readRequirementEditions,
  rewriteRequirementLinks,
} from "../scripts/lib/course-requirements.ts";
import {
  checklistEntries,
  requirementVersion,
  requirementsFor,
  soloInstructionsUrl,
  usesPeerReview,
  hasCrossTeamReview,
} from "../shared/course-requirements.ts";
import { renderMarkdown } from "../scripts/lib/markdown.ts";
import {
  phases,
  projectCriteria,
  lectureCount,
  tenLectureRubric,
  rubricVersion,
} from "../shared/course.ts";

test("v15 combines evidence locations without changing frozen v14 checklists or scoring", () => {
  const previous = { requirements: "2026-12-v14" };
  const current = { requirements: "2026-12-v15" };
  assert.equal(
    requirementsFor(current).rubric,
    requirementsFor(previous).rubric,
  );
  for (const phase of phases) {
    const oldIds = checklistEntries(previous, phase).map((item) => item.id);
    assert.ok(oldIds.includes("shared-session"));
    assert.equal(oldIds.includes("a-ownership"), phase === "establish");
    const entries = checklistEntries(current, phase);
    assert.deepEqual(
      entries.map((item) => item.id),
      oldIds.filter((id) => !["shared-session", "a-ownership"].includes(id)),
    );
    assert.match(
      entries.find((item) => item.id === "effort")!.title,
      /engineering session/i,
    );
    assert.match(
      entries.find((item) => item.id === "architecture")!.detail,
      /architecture note and diagram/i,
    );
    assert.doesNotMatch(JSON.stringify(entries), /ownership card/i);
  }
});

test("v14 reweights the eight project scores and preserves the published v13 rubric", () => {
  const previous = requirementsFor({ requirements: "2026-12-v13" });
  const current = requirementsFor({ requirements: "2026-12-v14" });
  assert.equal(previous.rubric, tenLectureRubric);
  assert.equal(current.rubric, rubricVersion);
  assert.equal(
    requirementsFor({ rubric: tenLectureRubric }).version,
    previous.version,
  );
  for (const phase of phases) {
    assert.deepEqual(
      projectCriteria(phase, previous.rubric).map((c) => c[1]),
      [6, 4, 5, 3, 2, ...(phase === "establish" ? [4, 4, 2] : [3, 5, 2])],
    );
    assert.deepEqual(
      projectCriteria(phase, current.rubric).map((c) => c[1]),
      [5, 2, 6, 5, 2, ...(phase === "compare" ? [3, 4, 3] : [2, 5, 3])],
    );
    assert.equal(
      lectureCount(previous.rubric, phase),
      lectureCount(current.rubric, phase),
    );
  }
});

test("ADR reviews start with v9 and preserve the v8 timed task", () => {
  const previous = { requirements: "2026-12-v8" };
  const current = { requirements: "2026-12-v9" };
  assert.equal(usesPeerReview(previous), false);
  assert.equal(usesPeerReview(current), true);
  const review = (course: typeof current) =>
    checklistEntries(course, "establish").find(
      (item) => item.id === "audit-response",
    )!;
  assert.match(review(previous).detail, /probe times/);
  assert.match(review(current).detail, /own ADRs/);
  assert.doesNotMatch(review(current).detail, /probe|timing/);
});

test("teams exchange reviews in A and B while earlier editions also require C", () => {
  for (const requirements of ["2026-12-v12", requirementVersion]) {
    for (const phase of ["establish", "challenge", "compare"] as const) {
      const required = phase !== "compare" || requirements === "2026-12-v12";
      assert.equal(hasCrossTeamReview({ requirements }, phase), required);
      assert.equal(
        checklistEntries({ requirements }, phase).some(
          (item) => item.id === "audit-response",
        ),
        required,
      );
    }
  }
});

test("solo instructions follow the run edition without extra team checklist items", () => {
  const current = { requirements: requirementVersion };
  for (const phase of ["establish", "challenge", "compare"] as const) {
    assert.equal(
      soloInstructionsUrl(current, phase),
      `/project/requirements/${requirementVersion}/solo/#${phase}`,
    );
    assert.equal(
      soloInstructionsUrl({ requirements: "2026-12-v9" }, phase),
      `/project/requirements/2026-12-v9/${phase}/#solo-route`,
    );
    assert.ok(
      !checklistEntries(current, phase).some(
        (item) => item.id === `${phase}-solo`,
      ),
    );
  }
});

test("run checklists link every entry to its pinned owner and reject unsupported editions", async () => {
  const editions = await readRequirementEditions(process.cwd());
  assert.deepEqual(
    editions.map((edition) => edition.version),
    [
      "2026-10-v2",
      "2026-11-v1",
      "2026-11-v2",
      "2026-12-v1",
      "2026-12-v2",
      "2026-12-v3",
      "2026-12-v4",
      "2026-12-v5",
      "2026-12-v6",
      "2026-12-v7",
      "2026-12-v8",
      "2026-12-v9",
      "2026-12-v10",
      "2026-12-v11",
      "2026-12-v12",
      "2026-12-v13",
      "2026-12-v14",
      "2026-12-v15",
      "2026-12-v16",
      "2026-12-v17",
      "2026-12-v18",
      "2026-12-v19",
      "2026-12-v20",
      requirementVersion,
    ],
  );
  const bibliography = await readFile("bibliography.bib", "utf8");
  for (const edition of editions) {
    const rendered = new Map(
      edition.documents.map((d) => [
        d.document,
        renderMarkdown(
          rewriteRequirementLinks(d.source, edition.version),
          { number: "" },
          bibliography,
        ).content,
      ]),
    );
    for (const phase of ["establish", "challenge", "compare"] as const) {
      const entries = checklistEntries(
        { requirements: edition.version },
        phase,
      );
      assert.equal(new Set(entries.map((r) => r.id)).size, entries.length);
      for (const entry of entries)
        assert.ok(
          rendered.get(entry.document)!.includes(`id="${entry.anchor}"`),
          `${phase}: ${entry.id} must link its owning requirement`,
        );
    }
  }
  assert.equal(requirementsFor({}).rubric, "2026-11-individual-evidence-v3");
  assert.equal(requirementsFor({}).version, "2026-11-v2");
  assert.equal(
    requirementsFor({ rubric: "2026-11-individual-evidence-v3" }).version,
    "2026-11-v2",
  );
  const current = checklistEntries(
    { requirements: requirementVersion },
    "challenge",
  );
  assert.ok(
    checklistEntries({ requirements: "2026-12-v15" }, "challenge").some(
      (item) => item.id === "b-peer-benchmark",
    ),
  );
  assert.ok(!current.some((item) => item.id === "b-peer-benchmark"));
  for (const phase of phases) {
    const entries = checklistEntries(
      { requirements: requirementVersion },
      phase,
    );
    assert.equal(
      entries.filter((item) => item.id === "friction").length,
      phase === "challenge" ? 1 : 0,
    );
    assert.equal(
      entries.some((item) => item.id === "audit-response"),
      phase !== "compare",
    );
  }
  assert.ok(!current.some((item) => item.id === "b-case"));
  assert.equal(
    requirementsFor({ rubric: "2026-10-solo-equivalence-v2" }).version,
    "2026-11-v1",
  );
  assert.equal(
    requirementsFor({ requirements: "2026-11-v1" }).rubric,
    "2026-10-solo-equivalence-v2",
  );
  assert.throws(
    () => requirementsFor({ requirements: "unavailable-edition" }),
    /Unsupported/,
  );
  assert.equal(
    rewriteRequirementLinks(
      "[Common](00_common_project.md#6-minimum-project-harness) [Compare](/project/compare/#what-to-do-and-submit)",
      "2026-10-v2",
    ),
    "[Common](/project/requirements/2026-10-v2/common/#6-minimum-project-harness) [Compare](/project/requirements/2026-10-v2/compare/#what-to-do-and-submit)",
  );
  assert.equal(
    rewriteRequirementLinks(
      "[Workload](project_procedures.md#shared-baseline-workload) [Audit](/project/procedures/#audit-another-build)",
      "2026-12-v2",
    ),
    "[Workload](/project/requirements/2026-12-v2/procedures/#shared-baseline-workload) [Audit](/project/requirements/2026-12-v2/procedures/#audit-another-build)",
  );
});
test("Compare indexes measured workflow evidence for new runs and keeps the model for earlier runs", () => {
  const previous = checklistEntries({ requirements: "2026-12-v5" }, "compare");
  assert.ok(previous.some((item) => item.id === "c-workflow-model"));
  assert.match(
    previous.find((item) => item.id === "c-trace")!.detail,
    /at least two debugging findings/,
  );
  const current = checklistEntries(
    { requirements: requirementVersion },
    "compare",
  );
  assert.ok(!current.some((item) => item.id === "c-workflow-model"));
  for (const id of [
    "c-workflow-comparison",
    "c-application-model",
    "c-trace",
    "c-response",
    "c-deployment",
  ])
    assert.ok(
      current.some((item) => item.id === id),
      id,
    );
  assert.ok(!current.some((item) => item.id === "c-pair"));
  assert.ok(
    checklistEntries({ requirements: "2026-12-v12" }, "compare").some(
      (item) => item.id === "c-pair",
    ),
  );
});
test("build rejects changed live owners, archived briefs and checklist digests rather than drifting a run", async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), "requirements-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await cp("requirements", path.join(directory, "requirements"), {
    recursive: true,
  });
  await cp("specifications", path.join(directory, "specifications"), {
    recursive: true,
  });
  const owner = path.join(directory, "specifications/03_compare.md");
  const original = await readFile(owner, "utf8");
  await writeFile(owner, original + "\nChanged deployment obligation.\n");
  await assert.rejects(
    readRequirementEditions(directory),
    /Published requirements changed/,
  );
  await writeFile(owner, original);
  const archived = path.join(
    directory,
    "requirements/2026-10-v2/03_compare.md",
  );
  const archivedOriginal = await readFile(archived, "utf8");
  await writeFile(
    archived,
    archivedOriginal + "\nAltered historical requirement.\n",
  );
  await assert.rejects(
    readRequirementEditions(directory),
    /Archived requirement changed/,
  );
  await writeFile(archived, archivedOriginal);
  const manifestFile = path.join(
    directory,
    "requirements/2026-10-v2/manifest.json",
  );
  const manifest = JSON.parse(await readFile(manifestFile, "utf8"));
  manifest.checklistSha256 = "0".repeat(64);
  await writeFile(manifestFile, JSON.stringify(manifest));
  await assert.rejects(
    readRequirementEditions(directory),
    /Requirement checklist .* changed/,
  );
});
