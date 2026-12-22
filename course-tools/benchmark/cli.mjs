import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname } from "node:path";
import { runBaseline, runProfile } from "./runner.mjs";

const args = process.argv.slice(2);
const diagnostic = args[0] === "--diagnostic";
if (diagnostic) args.shift();
if (!args[0] || args.includes("--help")) {
  console.log(
    "Usage: node cli.mjs [--diagnostic] <adapter.mjs> <report.json> [seed]\nBoth modes reset the adapter's test store. Diagnostic runs 20 operations only.",
  );
  process.exit(args.includes("--help") ? 0 : 1);
}
if (!args[1])
  throw new Error(
    "Choose an output path so failed and partial results are retained.",
  );
const output = resolve(args[1]);
await mkdir(dirname(output), { recursive: true });
await writeFile(
  output,
  JSON.stringify({
    complete: false,
    diagnostic,
    status: "Adapter initialization pending",
  }) + "\n",
  { flag: "wx" },
);
let lastReport = { complete: false, diagnostic, runs: [], summaries: [] };
const onUpdate = async (report) => {
  lastReport = report;
  const temporary = output + "." + randomUUID() + ".tmp";
  await writeFile(temporary, JSON.stringify(report, null, 2) + "\n", {
    flag: "wx",
  });
  await rename(temporary, output);
};
try {
  const adapterModule = await import(pathToFileURL(resolve(args[0])).href);
  const adapter = await adapterModule.createAdapter();
  const seed = args[2] ?? "course-2026";
  let report;
  if (diagnostic) {
    console.log(
      "Diagnostic only: 20 operations on a reset fixture. Excluded from baseline evidence.",
    );
    const run = await runProfile(
      adapter,
      {
        name: "diagnostic",
        operations: 20,
        concurrency: 1,
        measured: false,
      },
      { seed },
    );
    report = {
      ...lastReport,
      metadata: adapter.metadata,
      runs: [run],
      complete: true,
    };
    await onUpdate(report);
    if (!run.safeToReset)
      console.error("Outstanding work: isolate it before another reset.");
    if (
      !run.safeToReset ||
      !run.verification.ok ||
      !run.resource.available ||
      run.counts.valid !== run.counts.scheduled
    )
      process.exitCode = 2;
  } else {
    report = await runBaseline(adapter, { seed, onUpdate });
  }
  console.log(
    `Saved ${report.runs.length} runs to ${args[1]}; complete=${report.complete}.`,
  );
  if (report.failure) console.error(report.failure);
  for (const run of report.runs) {
    console.log(
      `${run.runKey}: ${run.counts.valid}/${run.counts.scheduled} valid, ${run.counts.timedOut} timed out, ${run.counts.errors} errors; checks ${run.verification.ok ? "passed" : "failed"}`,
    );
    const issues = [];
    if (run.counts.valid !== run.counts.scheduled)
      issues.push(
        `${run.counts.valid}/${run.counts.scheduled} valid (see observations)`,
      );
    if (!run.verification.ok)
      issues.push(
        `failed checks: ${run.verification.checks
          .filter((c) => !c.ok)
          .map((c) => c.name)
          .join(", ")}`,
      );
    if (!run.resource.available) issues.push("missing resource measurement");
    if (run.reconciliation.some((write) => write.outcome === "unresolved"))
      issues.push("unresolved writes (see reconciliation)");
    if (issues.length) console.error(`${run.runKey}: ${issues.join("; ")}`);
  }
  const display = (value, unit) =>
    Number.isFinite(value) ? `${value.toFixed(2)} ${unit}` : "unavailable";
  for (const summary of report.summaries) {
    console.log(
      `${summary.profile}: median throughput ${display(summary.medianValidCompletionsPerSecond, "valid/s")}; median p95 ${display(summary.medianP95Ms, "ms")}`,
    );
  }
  if (
    !report.complete ||
    report.summaries.some(
      (s) =>
        !s.allChecksPassed ||
        !s.allOperationsValid ||
        !s.allResourceProxiesAvailable,
    )
  )
    process.exitCode = 2;
} catch (error) {
  await onUpdate({
    ...lastReport,
    complete: false,
    failure: String(error.message || error),
  });
  console.error(`Benchmark stopped: ${error.message || error}`);
  process.exitCode = 1;
}
