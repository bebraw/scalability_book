import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
const run = promisify(execFile);
const cli = fileURLToPath(new URL("../cli.mjs", import.meta.url));

test("the practice command covers all operations without producing a measured baseline", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "course-runner-cli-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const output = join(directory, "practice.json");
  const adapter = fileURLToPath(
    new URL("../example-adapter.mjs", import.meta.url),
  );
  const { stdout } = await run(process.execPath, [
    cli,
    "--diagnostic",
    adapter,
    output,
  ]);
  assert.match(stdout, /Diagnostic only/);
  assert.match(stdout, /20\/20 valid/);
  const report = JSON.parse(await readFile(output, "utf8"));
  assert.equal(report.diagnostic, true);
  assert.deepEqual(report.summaries, []);
  assert.equal(report.runs.length, 1);
  const [trial] = report.runs;
  assert.equal(trial.measured, false);
  assert.equal(trial.counts.expectedRejections, 2);
  assert.deepEqual([...new Set(trial.operations.map((op) => op.kind))].sort(), [
    "create",
    "feed",
    "finish",
    "reject",
    "start",
    "summary",
  ]);
});

test("CLI distinguishes a finished run with failed checks from a successful baseline", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "course-runner-cli-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const adapter = join(directory, "synthetic.mjs");
  const output = join(directory, "report.json");
  await writeFile(
    adapter,
    `
    export function createAdapter() {
      let run = 0;
      return {
        metadata: Object.fromEntries("name version implementation commit environment configuration boundary persistence retryPolicy cachePolicy".split(" ").map(key => [key, "synthetic"])),
        reset() { run++; },
        execute(op) { return {outcome: op.kind === "reject" ? "expected_rejection" : "valid"}; },
        quiesce() { return true; },
        reconcile() { return []; },
        verify() { return {checks: [{name:"event count", ok:run !== 3}]}; },
        resource() { return {name:"synthetic", unit:"bytes", kind:"gauge", value:1, boundary:"test"}; }
      };
    }`,
  );
  await assert.rejects(
    run(process.execPath, [cli, adapter, output]),
    (error) => {
      assert.equal(error.code, 2);
      assert.match(error.stderr, /steady-2: failed checks: event count/);
      assert.doesNotMatch(error.stderr, /steady-1:/);
      assert.match(
        error.stdout,
        /higher-concurrency: median throughput .* valid\/s; median p95 .* ms/,
      );
      return true;
    },
  );
  const report = JSON.parse(await readFile(output, "utf8"));
  assert.equal(report.complete, true);
  assert.equal(report.summaries[0].allChecksPassed, false);
});

test("CLI refuses an existing evidence file before loading the adapter", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "course-runner-cli-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const output = join(directory, "existing.json");
  await writeFile(output, "original observed evidence\n");
  await assert.rejects(
    run(process.execPath, [cli, join(directory, "must-not-load.mjs"), output]),
    (error) => {
      assert.match(error.stderr, /EEXIST/);
      assert.doesNotMatch(error.stderr, /ERR_MODULE_NOT_FOUND/);
      return true;
    },
  );
  assert.equal(await readFile(output, "utf8"), "original observed evidence\n");
});
test("an adapter initialization failure remains in the reserved report", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "course-runner-cli-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const adapter = join(directory, "unavailable.mjs");
  const output = join(directory, "attempt.json");
  await writeFile(
    adapter,
    'export async function createAdapter(){throw new Error("Application access unavailable");}',
  );
  await assert.rejects(
    run(process.execPath, [cli, adapter, output]),
    (error) => {
      assert.match(error.stderr, /Application access unavailable/);
      return true;
    },
  );
  const report = JSON.parse(await readFile(output, "utf8"));
  assert.equal(report.complete, false);
  assert.deepEqual(report.runs, []);
  assert.equal(report.failure, "Application access unavailable");
});
