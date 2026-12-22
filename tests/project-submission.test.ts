import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { writeProjectStarterDownload } from "../scripts/lib/project-starter-download.ts";

const phase = "01-establish";
const index = `projects/${phase}/evidence/index.md`;
const digest = (data: Buffer) =>
  createHash("sha256").update(data).digest("hex");

async function team(t: TestContext, download = true) {
  const tmp = mkdtempSync(path.join(tmpdir(), "team-submission-"));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const cwd = path.join(tmp, "project-starter");
  if (download) {
    const zip = path.join(tmp, "starter.zip");
    await writeProjectStarterDownload(process.cwd(), zip);
    execFileSync("unzip", ["-q", zip, "-d", tmp]);
  } else cpSync("course-tools/project-starter", cwd, { recursive: true });
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "-q");
  const commit = () => {
    git("add", "-f", "--", "projects", "specifications");
    git("add", ".");
    git(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.invalid",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-qm",
      "Synthetic snapshot",
    );
    return git("rev-parse", "HEAD");
  };
  const run = (...args: string[]) =>
    spawnSync(process.execPath, ["submission.mjs", ...args], {
      cwd,
      encoding: "utf8",
    });
  const output = path.join(cwd, "submissions");
  const put = (name: string, value: string) =>
    writeFileSync(path.join(cwd, name), value);
  return { cwd, commit, run, output, put };
}

test("the downloaded helper checks and packages the selected commit, with a matching review copy and manifest", async (t) => {
  const { cwd, commit, run, output, put } = await team(t);
  put(
    index,
    "[Local](trial%201.txt) [Missing](absent.txt)\nTODO: explain result",
  );
  put(`projects/${phase}/evidence/trial 1.txt`, "frozen");
  put("projects/02-challenge/private.md", "must stay out");
  const revision = commit();
  put(index, "later");
  commit();
  put(index, "uncommitted");
  const check = run("check", phase, revision);
  assert.equal(check.status, 0, check.stderr);
  assert.match(check.stderr, /absent\.txt/);
  assert.doesNotMatch(check.stderr, /trial 1\.txt/);
  assert.match(check.stderr, /unchanged starter file/);
  assert.match(check.stderr, /unfinished prompt/);
  assert.match(check.stderr, /Uncommitted/);
  assert.throws(() => readdirSync(output), /ENOENT/);
  const result = run("prepare", phase, revision);
  assert.equal(result.status, 0, result.stderr);
  const dir = path.join(output, readdirSync(output)[0]!);
  const manifest = JSON.parse(
    readFileSync(path.join(dir, "manifest.json"), "utf8"),
  );
  assert.equal(manifest.commit, revision);
  const zip = path.join(dir, manifest.archive);
  const bytes = readFileSync(zip);
  assert.equal(manifest.bytes, bytes.length);
  assert.equal(manifest.sha256, digest(bytes));
  const extracted = path.join(cwd, "review");
  execFileSync("unzip", ["-q", zip, "-d", extracted]);
  assert.deepEqual(readdirSync(path.join(extracted, "projects")), [phase]);
  const names = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" })
    .split("\n")
    .filter((n) => n && !n.endsWith("/"));
  assert.deepEqual(
    manifest.files,
    names.map((name) => {
      const data = readFileSync(path.join(extracted, name));
      return { name, bytes: data.length, sha256: digest(data) };
    }),
  );
  assert.ok(names.includes("specifications/application.md"));
  assert.ok(names.includes("docs/adrs/ADR-001-stack.md"));
  assert.ok(names.includes("starter-manifest.json"));
  const preview = readFileSync(path.join(dir, "preview.txt"), "utf8");
  assert.ok(
    preview.includes(readFileSync(path.join(extracted, index), "utf8")),
  );
  assert.match(preview, /explain result/);
  assert.doesNotMatch(preview, /must stay out|uncommitted/);
});

test("preparation refuses private or missing files without printing secrets or leaving an archive", async (t) => {
  const { cwd, commit, run, output, put } = await team(t, false);
  const root = `projects/${phase}`;
  const secret = "syntheticPrivateTestValue";
  for (const [file, expected] of [
    [".env", /environment/],
    ["diary.md", /private/],
    ["node_modules", /Dependency/],
    ["config.js", /secret/],
    ["link", /Symlink/],
  ] as const) {
    const name = `${root}/${file}`;
    if (file === "link") symlinkSync("README.md", path.join(cwd, name));
    else put(name, `password="${secret}"`);
    commit();
    const result = run("prepare", phase);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, expected);
    assert.ok(!result.stderr.includes(secret));
    rmSync(path.join(cwd, name));
  }
  rmSync(path.join(cwd, index));
  commit();
  assert.match(run("prepare", phase).stderr, /Missing or empty.*\n.*index\.md/);
  assert.throws(() => readdirSync(output), /ENOENT/);
});

test("source checkouts can prepare without a starter manifest; export rules cannot silently omit checked files", async (t) => {
  const { commit, run, output, put } = await team(t, false);
  commit();
  for (const build of ["02-challenge", "03-compare"]) {
    const result = run("prepare", build);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /No starter manifest/);
  }
  put(`projects/${phase}/.gitattributes`, "architecture.md export-ignore\n");
  commit();
  const result = run("prepare", phase);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /ZIP differs/);
  assert.equal(readdirSync(output).length, 2);
});
