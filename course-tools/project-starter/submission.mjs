import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const phases = ["01-establish", "02-challenge", "03-compare"];
const shared = [
  "README.md",
  "AGENTS.md",
  "tasks.md",
  "specifications",
  "docs/adrs",
  "docs/establish-example.md",
  "starter-manifest.json",
];
const limit = 128 * 1024 * 1024;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function run(command, args, input) {
  try {
    return execFileSync(command, args, {
      input,
      maxBuffer: limit,
      stdio: ["pipe", "pipe", "pipe"],
    });
  } catch (error) {
    if (error.code === "ENOENT") throw new Error(`Install ${command} first.`);
    if (error.code === "ENOBUFS")
      throw new Error(
        "Export exceeds the helper’s 128 MiB buffer. Review large files or package manually.",
      );
    throw new Error(
      `${command} ${args[0]} failed. Check the Git repository, commit and available disk space.`,
    );
  }
}

function git(...args) {
  return run("git", args).toString("utf8").trimEnd();
}

function inspectPath(name, mode) {
  if (!["100644", "100755"].includes(mode))
    return "Symlink, submodule or unsupported file";
  if (/[\\:\p{Cc}\uFFFD]/u.test(name) || name.split("/").includes(".."))
    return "Unsafe archive path";
  if (
    /(^|\/)(node_modules|\.venv|__pycache__|\.cache|\.local|\.data|dist|build|coverage|test-results|playwright-report|\.next|target)(\/|$)/i.test(
      name,
    )
  )
    return "Dependency, cache or generated output";
  if (
    name
      .split("/")
      .some(
        (part) =>
          /^(\.env|\.dev\.vars)(\.|$)/i.test(part) &&
          !/^(\.env|\.dev\.vars)\.example$/i.test(part),
      )
  )
    return "Local environment file";
  if (
    /(^|\/)(\.npmrc|\.netrc|id_rsa|id_ed25519|credentials\.json|secrets?\.(json|ya?ml)|.*\.(pem|key|p12|pfx|db|sqlite3?|safetensors|gguf|zip|tar|tgz|gz))$/i.test(
      name,
    )
  )
    return "Possible credential, database, model or nested archive";
  if (
    /(^|[\/._ -])(private|diar(?:y|ies)|portfolios?|(?:peer|self)[_ -]?assessments?|raw[_ -]?transcripts?)([\/._ -]|$)/i.test(
      name,
    )
  )
    return "Possible private material";
}

// Read the selected tree directly. Never run project code or follow working-copy links.
function snapshot(commit, roots) {
  const listing = git("ls-tree", "-rz", commit, "--", ...roots);
  const entries = listing
    .split("\0")
    .filter(Boolean)
    .map((row) => {
      const tab = row.indexOf("\t");
      const [mode, , id] = row.slice(0, tab).split(" ");
      const name = row.slice(tab + 1);
      const issue = inspectPath(name, mode);
      if (issue)
        throw new Error(
          `${issue}: ${JSON.stringify(name)}. Review and remove it from the submission commit.`,
        );
      return { name, id };
    });
  const files = new Map();
  const input = entries.map(({ id }) => `${id}\n`).join("");
  const batch = run("git", ["cat-file", "--batch"], input);
  let offset = 0;
  for (const { name, id } of entries) {
    const end = batch.indexOf(10, offset);
    const [actual, type, length] = batch
      .toString("ascii", offset, end)
      .split(" ");
    if (actual !== id || type !== "blob")
      throw new Error(`Cannot read ${name}`);
    const data = batch.subarray(end + 1, end + 1 + Number(length));
    offset = end + 2 + data.length;
    const text = data.toString("utf8");
    if (
      /-----BEGIN (?:[\w ]+ )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk-)[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16}|(?:api[_-]?key|password|secret|access[_-]?token)["']?\s*[:=]\s*["']?[\w+/.=-]{12,}/i.test(
        text,
      )
    )
      throw new Error(
        `Possible secret in ${name}. Inspect it privately before packaging.`,
      );
    files.set(name, data);
  }
  return files;
}

function review(files, phase, warnings) {
  const base = `projects/${phase}`;
  const index = `${base}/evidence/index.md`;
  const reports = [
    "specifications/application.md",
    "tasks.md",
    "docs/adrs/README.md",
    `${base}/architecture.md`,
    `${base}/README.md`,
    index,
  ];
  const required = ["README.md", "AGENTS.md", `${base}/AGENTS.md`, ...reports];
  const missing = required.filter(
    (name) => !files.get(name)?.toString().trim(),
  );
  if (missing.length)
    throw new Error(`Missing or empty reporting files:\n${missing.join("\n")}`);
  const adrs = [...files.keys()].filter((name) =>
    /^docs\/adrs\/ADR-.*\.md$/i.test(name),
  );
  if (!adrs.length)
    warnings.push("No ADR files found. Check the decision log.");
  const manifest = files.get("starter-manifest.json");
  let original;
  if (manifest) {
    try {
      original = JSON.parse(manifest).files;
    } catch {
      warnings.push("Unreadable starter manifest.");
    }
  } else
    warnings.push(
      "No starter manifest. Include the starter revision and local changes in the index.",
    );

  for (const name of [...reports, ...adrs]) {
    const bytes = files.get(name);
    const source = bytes.toString("utf8");
    if (original?.[name] === sha256(bytes))
      warnings.push(`${name}: unchanged starter file.`);
    const lines = source
      .replace(/^```[^]*?^```[^\n]*/gm, (block) => block.replace(/[^\n]/g, ""))
      .split(/\r?\n/);
    lines.forEach((line, i) => {
      // The supplied cross-phase table also points to the two excluded builds.
      if (
        name === "specifications/application.md" &&
        phases.some(
          (other) =>
            other !== phase &&
            line.includes(`](../projects/${other}/evidence/index.md)`),
        )
      )
        return;
      const location = `${name}:${i + 1}`;
      if (
        /\b(?:TODO|TBD|FIXME)\b|_(?:fill in|record the|link the|draw a|which stack|what might)|group or solo ID ·/i.test(
          line,
        )
      )
        warnings.push(`${location}: possible unfinished prompt.`);
      for (const match of line.matchAll(/\]\(\s*(?:<([^>]+)>|([^\s)]+))/g)) {
        const href = match[1] ?? match[2];
        if (/^(?:https?:|mailto:|#|\/)/i.test(href)) continue;
        let target;
        try {
          target = path.posix.join(
            path.posix.dirname(name),
            decodeURIComponent(href.split(/[?#]/)[0]),
          );
        } catch {
          warnings.push(`${location}: malformed link.`);
          continue;
        }
        if (
          !files.has(target) &&
          ![...files.keys()].some((file) =>
            file.startsWith(`${target.replace(/\/$/, "")}/`),
          )
        )
          warnings.push(
            `${location}: link outside the archive or missing file: ${JSON.stringify(target)}`,
          );
      }
    });
  }
  return files.get(index).toString("utf8");
}

function prepare(phase, commit, roots, files, index, warnings) {
  const output = "submissions";
  if (!lstatSync(output, { throwIfNoEntry: false }))
    mkdirSync(output, { mode: 0o700 });
  if (!lstatSync(output).isDirectory())
    throw new Error("Use a real submissions directory, not a symlink.");
  const dir = mkdtempSync(`${output}/${phase}-${commit.slice(0, 12)}-`);
  try {
    const archive = `${phase}-${commit}.zip`;
    const present = roots.filter(
      (root) =>
        files.has(root) ||
        [...files.keys()].some((n) => n.startsWith(`${root}/`)),
    );
    const zip = run("git", [
      "archive",
      "--format=zip",
      commit,
      "--",
      ...present,
    ]);
    const file = path.join(dir, archive);
    writeFileSync(file, zip);
    // Archive attributes can omit files or substitute content. Verify the actual export.
    const names = run("unzip", ["-Z1", file])
      .toString()
      .split("\n")
      .filter((n) => n && !n.endsWith("/"));
    if (
      new Set(names).size !== files.size ||
      names.length !== files.size ||
      names.some((n) => !files.has(n)) ||
      !run("unzip", ["-p", file]).equals(
        Buffer.concat(names.map((n) => files.get(n))),
      )
    )
      throw new Error(
        "ZIP differs from the checked tree. Check .gitattributes and filename encoding.",
      );
    const manifest = {
      phase,
      commit,
      archive,
      bytes: zip.length,
      sha256: sha256(zip),
      files: names.map((name) => ({
        name,
        bytes: files.get(name).length,
        sha256: sha256(files.get(name)),
      })),
    };
    writeFileSync(
      path.join(dir, "manifest.json"),
      JSON.stringify(manifest, null, 2) + "\n",
    );
    const preview = [
      `Team review: ${phase}`,
      `Commit: ${commit}`,
      `Archive: ${archive}`,
      `${zip.length} bytes · SHA-256: ${manifest.sha256}`,
      "",
      "Review notes",
      ...warnings.map((w) => `- ${w}`),
      "",
      "Before one teammate submits with everyone’s approval:",
      "- Inspect all files for private data and secrets.",
      "- Unpack in a clean directory and follow the setup and validation instructions.",
      phase === "03-compare"
        ? "- Confirm A/B references, experiment, deployment and final evidence."
        : "- Preserve this freeze. Submit the peer review and final evidence separately.",
      "",
      "Files",
      ...names,
      "",
      "Evidence index (paths relative to the original index)",
      index,
    ];
    writeFileSync(path.join(dir, "preview.txt"), preview.join("\n"));
    console.log(
      `Created ${dir}/\n${archive}\nmanifest.json\npreview.txt\nNothing uploaded.`,
    );
  } catch (error) {
    rmSync(dir, { recursive: true, force: true });
    throw error;
  }
}

function main([command, phase, revision = "HEAD", ...extra]) {
  if (
    !["check", "prepare"].includes(command) ||
    !phases.includes(phase) ||
    extra.length
  )
    throw new Error(
      `Usage: npm run submission:check -- <phase> [revision] (or submission:prepare)\nPhases: ${phases.join(", ")}`,
    );
  if (git("rev-parse", "--show-prefix"))
    throw new Error("Run from the root of your own starter Git repository.");
  const commit = git(
    "rev-parse",
    "--verify",
    "--end-of-options",
    `${revision}^{commit}`,
  );
  const roots = [`projects/${phase}`, ...shared];
  const warnings = [];
  if (git("status", "--porcelain", "--untracked-files=normal"))
    warnings.push("Uncommitted changes or untracked files will be excluded.");
  if (git("rev-parse", "HEAD") !== commit)
    warnings.push("Selected revision differs from HEAD.");
  console.log(`Checking ${phase} at ${commit}`);
  const files = snapshot(commit, roots);
  const index = review(files, phase, warnings);
  for (const message of warnings) console.warn(`Review: ${message}`);
  console.log(
    `${files.size} files, ${warnings.length} review notes. Check content and privacy yourself.`,
  );
  if (command === "prepare")
    prepare(phase, commit, roots, files, index, warnings);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
