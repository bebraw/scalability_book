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
  mode: "full" | "handouts" | "study" = "full",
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
    mode === "full" ? revision : `${revision}-${mode}`,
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
      // Cache only the standalone exporter. Slide tools still need the checkout.
      const prepared =
        mode === "study" ? path.join(staging, "study-package") : staging;
      if (mode === "study") {
        await run(
          process.execPath,
          ["--import", "tsx", "scripts/package-study.ts", prepared],
          staging,
        );
      }
      await writeFile(path.join(prepared, ".study-ready"), revision + "\n");
      try {
        await rename(prepared, checkout);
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
  const exporter = await studioCheckout(root, "study/exporter.json", "study");
  await run(
    process.execPath,
    [
      "cli.mjs",
      path.join(root, "study/pilot/course.json"),
      path.resolve(output),
    ],
    exporter,
  );
}
