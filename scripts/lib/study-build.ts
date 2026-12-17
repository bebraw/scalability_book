import { spawn } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

async function run(command: string, args: string[], cwd: string) {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: "inherit" });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} failed (${code})`));
    });
  });
}

export async function studioCheckout(
  root: string,
  pin: string,
  mode: "full" | "handouts" = "full",
) {
  const { repository, revision } = JSON.parse(
    await readFile(path.join(root, pin), "utf8"),
  ) as { repository: string; revision: string };
  if (!/^[a-f0-9]{40}$/.test(revision)) {
    throw new Error("The study exporter must be pinned to a full Git commit");
  }
  const handouts = mode === "handouts";
  const checkout = path.join(
    root,
    ".local/study-exporter",
    handouts ? `${revision}-handouts` : revision,
  );
  const ready = path.join(checkout, ".study-ready");
  const installed = await access(ready).then(
    () => true,
    () => false,
  );
  if (!installed) {
    await mkdir(path.dirname(checkout), { recursive: true });
    const staging = await mkdtemp(checkout + "-");
    try {
      await run("git", ["init", "--quiet"], staging);
      await run("git", ["fetch", "--depth=1", repository, revision], staging);
      await run("git", ["checkout", "--detach", "FETCH_HEAD"], staging);
      // Only PDF and self-study exports need Studio's development tools.
      await run(
        "npm",
        [
          "ci",
          handouts ? "--omit=dev" : "--include=dev",
          "--ignore-scripts",
          "--no-audit",
          "--no-fund",
        ],
        staging,
      );
      await writeFile(path.join(staging, ".study-ready"), revision + "\n");
      try {
        await rename(staging, checkout);
      } catch (error) {
        // Another build may have published the same complete installation.
        if (
          !(await access(ready).then(
            () => true,
            () => false,
          ))
        )
          throw error;
      }
    } finally {
      await rm(staging, { recursive: true, force: true });
    }
  }
  return checkout;
}

export async function buildStudy(root: string, output: string) {
  const checkout = await studioCheckout(root, "study/exporter.json");
  await run(
    process.execPath,
    [
      "--import",
      "tsx",
      "scripts/export-study.ts",
      path.join(root, "study/pilot/course.json"),
      path.resolve(output),
    ],
    checkout,
  );
}
