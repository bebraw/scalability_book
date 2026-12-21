import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { marked } from "marked";
import { lectures } from "../packages/obsidian-course-diary/lecture-layout.ts";
import { writeCourseDiaryDownloads } from "../scripts/lib/course-diary-download.ts";

const chapterSlugs = [
  "what-is-scalability",
  "scalable-development",
  "benchmarking",
  "architecture",
  "friction",
  "reality",
  "agent-fleets",
  "scaling",
  "recap",
];

test("setup and lecture materials open on the book that supplied the vault", async (t) => {
  const tmp = await mkdtemp(path.join(tmpdir(), "course-diary-origin-"));
  t.after(() => rm(tmp, { recursive: true, force: true }));
  const study = JSON.parse(await readFile("study/pilot/course.json", "utf8"));
  for (const origin of [
    "https://feat-obsidian-course-diary-scalability-book.survivejs.workers.dev",
    "http://127.0.0.1:3910",
    "https://scalableweb.dev",
  ]) {
    await writeCourseDiaryDownloads(process.cwd(), tmp, origin);
    const note = (file: string) =>
      execFileSync(
        "unzip",
        ["-p", path.join(tmp, "course-diary.zip"), `Course diary/${file}`],
        { encoding: "utf8" },
      );
    const start = note("00-Start here.md");
    for (const text of [start, note("04-Portfolio.md")]) {
      assert.ok(
        text.includes(
          `[learning diary guide](${origin}/project/learning-diary/)`,
        ),
      );
    }
    assert.ok(
      start.includes(
        `[First-time setup with screenshots](${origin}/diary/#start-with-the-first-lecture)`,
      ),
    );
    assert.ok(
      start.includes("(01%20-%20Establish/Lecture%201%20-%20Scalability.md)"),
    );
    assert.ok(start.includes("(https://obsidian.md/help/plugins/web-viewer)"));
    assert.ok(
      start.includes(`[Lecture slides and session guides](${origin}/slides/)`),
    );
    assert.ok(
      note("01 - Establish/Lecture 1 - Scalability.md").includes(
        `[Reading](${origin}/chapters/what-is-scalability/)`,
      ),
    );
    assert.ok(
      note("01 - Establish/Lecture 3 - Measurement and evidence.md").includes(
        `(${origin}/chapters/benchmarking/#exercise-measurement-prediction)`,
      ),
      "The pilot opens the copyable exercise on the book that supplied the vault.",
    );
    for (const lecture of lectures) {
      const links = new Set<string>();
      marked.walkTokens(marked.lexer(note(lecture.path)), (token) => {
        if (token.type !== "link") return;
        if (token.href.includes("/chapters/"))
          links.add(token.href.split("#")[0]!);
        if (/\/(slides|learn\/pilot)\//.test(token.href)) links.add(token.href);
      });
      assert.deepEqual(
        links,
        new Set([
          ...(lecture.number === 1
            ? [`${origin}/slides/lecture-1/orientation/`]
            : []),
          `${origin}/chapters/${lecture.number === 10 ? "recap" : chapterSlugs[lecture.number - 1]}/`,
          `${origin}/slides/lecture-${lecture.number}/`,
          ...(lecture.number === 10
            ? []
            : [
                `${origin}/learn/pilot/${study.modules[lecture.number - 1].id}/`,
              ]),
        ]),
        `${lecture.path} opens the assigned reading, session materials and any self-study activity`,
      );
    }
  }
});

test("the starter opens as one portable vault with all ten lectures and only the course plugin selected for trusted use", async (t) => {
  const tmp = await mkdtemp(path.join(tmpdir(), "course-diary-"));
  t.after(() => rm(tmp, { recursive: true, force: true }));
  const archive = path.join(tmp, "downloads/course-diary.zip");
  await writeCourseDiaryDownloads(process.cwd(), path.dirname(archive));
  const bytes = await readFile(archive);
  await writeCourseDiaryDownloads(process.cwd(), path.dirname(archive));
  assert.deepEqual(await readFile(archive), bytes);

  const unpacked = path.join(tmp, "unpacked");
  execFileSync("unzip", ["-q", archive, "-d", unpacked]);
  assert.deepEqual(await readdir(unpacked), ["Course diary"]);
  const vault = path.join(unpacked, "Course diary");
  assert.deepEqual((await readdir(vault)).sort(), [
    ".obsidian",
    "00-Start here.md",
    "01 - Establish",
    "02 - Challenge",
    "03 - Compare",
    "04-Portfolio.md",
    "My exercise notes.base",
    "Templates",
  ]);
  const linkedFiles = new Set(
    (await readdir(vault, { recursive: true })).filter(
      (file) => file.endsWith(".md") || file.endsWith(".base"),
    ),
  );
  const links = new Map<string, Set<string>>();
  for (const file of linkedFiles) {
    if (!file.endsWith(".md")) continue;
    const source = pathToFileURL(path.join(vault, file));
    const tokens = marked.lexer(await readFile(source, "utf8"));
    const targets = new Set<string>();
    marked.walkTokens(tokens, (token) => {
      if (token.type !== "link") return;
      const url = new URL(token.href, source);
      if (url.protocol !== "file:") return;
      const target = path.relative(vault, fileURLToPath(url));
      assert.ok(
        linkedFiles.has(target),
        `${file} links to missing file ${target}`,
      );
      targets.add(target);
    });
    links.set(file, targets);
  }
  for (const [phase, overview, lectureNames] of [
    [
      "01 - Establish",
      "Establish Overview.md",
      [
        "Lecture 1 - Scalability",
        "Lecture 2 - Agent-supported development",
        "Lecture 3 - Measurement and evidence",
      ],
    ],
    [
      "02 - Challenge",
      "Challenge Overview.md",
      [
        "Lecture 4 - Web architecture",
        "Lecture 5 - Development friction",
        "Lecture 6 - Assumptions under pressure",
      ],
    ],
    [
      "03 - Compare",
      "Compare Overview.md",
      [
        "Lecture 10 - Looking back",
        "Lecture 7 - Agent fleets",
        "Lecture 8 - Scaling responses",
        "Lecture 9 - Engineering judgment",
      ],
    ],
  ] as const) {
    const index = path.join(phase, overview);
    assert.ok(
      links.get("00-Start here.md")?.has(index),
      `Start here opens ${phase}`,
    );
    assert.deepEqual((await readdir(path.join(vault, phase))).sort(), [
      overview,
      ...lectureNames.map((name) => name + ".md"),
    ]);
    for (const name of lectureNames) {
      const number = Number(name.split(" ")[1]);
      const lecture = path.join(phase, name + ".md");
      assert.ok(
        links.get(index)?.has(lecture),
        `${phase} opens Lecture ${number}`,
      );
      assert.ok(links.get("00-Start here.md")?.has(lecture));
      assert.ok(links.get("04-Portfolio.md")?.has(lecture));
      assert.ok(links.get(lecture)?.has(index));
      const contents = await readFile(path.join(vault, lecture), "utf8");
      assert.deepEqual(
        [...contents.matchAll(/^#+ Lecture (\d+)\b/gm)].map((match) =>
          Number(match[1]),
        ),
        [number],
        `One lecture per note in ${lecture}`,
      );
    }
  }
  assert.deepEqual((await readdir(path.join(vault, ".obsidian"))).sort(), [
    "app.json",
    "community-plugins.json",
    "plugins",
    "templates.json",
  ]);
  const vaultSettings = JSON.parse(
    await readFile(path.join(vault, ".obsidian/app.json"), "utf8"),
  );
  assert.equal(
    vaultSettings.attachmentFolderPath,
    "./Attachments",
    "Obsidian creates an Attachments folder beside the receiving note on first use.",
  );
  const templateSettings = JSON.parse(
    await readFile(path.join(vault, ".obsidian/templates.json"), "utf8"),
  );
  assert.deepEqual(templateSettings, { folder: "Templates" });
  const templateFolder = path.join(vault, templateSettings.folder);
  assert.deepEqual(await readdir(templateFolder), ["Exercise note.md"]);
  const measurement = "01 - Establish/Lecture 3 - Measurement and evidence.md";
  assert.ok(
    links.get(measurement)?.has("My exercise notes.base"),
    "The lecture opens the exercise index inside the downloaded vault.",
  );
  const exerciseTemplate = await readFile(
    path.join(templateFolder, "Exercise note.md"),
    "utf8",
  );
  assert.doesNotMatch(exerciseTemplate, /^lecture\s*:|\[\[[^\]]*Lecture \d+/im);
  const measurementNote = await readFile(path.join(vault, measurement), "utf8");
  assert.match(measurementNote, /\bExercise note\b/);
  assert.match(
    measurementNote,
    /\[\[01 - Establish\/Mean and tail latency(?:\|[^\]]+)?\]\]/,
    "The optional exercise link creates a separate note in the same phase.",
  );
  const plugins = path.join(vault, ".obsidian/plugins");
  assert.deepEqual(await readdir(plugins), ["scalableweb-course-diary"]);
  const plugin = path.join(plugins, "scalableweb-course-diary");
  assert.deepEqual((await readdir(plugin)).sort(), [
    "main.js",
    "manifest.json",
  ]);
  const manifest = JSON.parse(
    await readFile(path.join(plugin, "manifest.json"), "utf8"),
  );
  assert.equal(manifest.id, path.basename(plugin));
  assert.deepEqual(
    JSON.parse(
      await readFile(
        path.join(vault, ".obsidian/community-plugins.json"),
        "utf8",
      ),
    ),
    [manifest.id],
  );
  const update = path.join(tmp, "update");
  execFileSync("unzip", [
    "-q",
    path.join(tmp, "downloads", `course-diary-plugin-${manifest.version}.zip`),
    "-d",
    update,
  ]);
  assert.deepEqual((await readdir(update)).sort(), [
    "main.js",
    "manifest.json",
  ]);
  for (const file of ["main.js", "manifest.json"])
    assert.deepEqual(
      await readFile(path.join(update, file)),
      await readFile(path.join(plugin, file)),
    );
  assert.ok(
    (await readFile("docs/course-diary.md", "utf8")).includes(
      `(/downloads/course-diary-plugin-${manifest.version}.zip)`,
    ),
    "Existing vault users can download the matching update from the guide.",
  );
});
