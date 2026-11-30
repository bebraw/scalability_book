import { mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "vite";
import {
  lectures,
  phases,
} from "../../packages/obsidian-course-diary/lecture-layout.ts";
import {
  branchPreviewOrigin,
  canonicalBookOrigin,
  localizeBookLinks,
} from "./starter-book-links.ts";
import { createStoredZip } from "./zip.ts";

export async function buildCourseDiaryPlugin(
  root: string,
  previewOrigin = branchPreviewOrigin(root),
) {
  const entry = path.resolve(root, "packages/obsidian-course-diary/main.js");
  if ((await realpath(entry)) !== entry)
    throw new Error("Course diary entry must not be a symlink.");
  const result = await build({
    root,
    configFile: false,
    publicDir: false,
    logLevel: "warn",
    define: { __COURSE_DIARY_PREVIEW_ORIGIN__: JSON.stringify(previewOrigin) },
    build: {
      ssr: entry,
      write: false,
      minify: false,
      rolldownOptions: {
        external: ["obsidian", "electron"],
        output: {
          format: "cjs",
          codeSplitting: false,
          entryFileNames: "main.js",
        },
      },
    },
  });
  const output = !Array.isArray(result) && "output" in result && result.output;
  if (!output || output.length !== 1 || output[0]?.type !== "chunk")
    throw new Error("The course diary plugin must build to a single main.js.");
  return output[0].code;
}

export async function writeCourseDiaryDownloads(
  root: string,
  directory: string,
  bookOrigin = canonicalBookOrigin,
) {
  const vaultFiles = [
    "00-Start here.md",
    "04-Portfolio.md",
    "Templates/Exercise note.md",
    "My exercise notes.base",
    ".obsidian/app.json",
    ".obsidian/templates.json",
    ...phases.map((phase) => phase.overview),
    ...lectures.map((lecture) => lecture.path),
  ];
  const repository = await realpath(root);
  async function readSource(source: string) {
    const file = path.join(repository, source);
    if ((await realpath(file)) !== file)
      throw new Error(
        `Course diary source must not contain symlinks: ${source}`,
      );
    return readFile(file);
  }
  const [manifest, code, vaultEntries] = await Promise.all([
    readSource("packages/obsidian-course-diary/manifest.json"),
    buildCourseDiaryPlugin(repository),
    Promise.all(
      vaultFiles.map(async (name) => {
        const data = await readSource(`docs/diary-pilot/${name}`);
        return {
          name: `Course diary/${name}`,
          data: name.endsWith(".md")
            ? localizeBookLinks(data, bookOrigin)
            : data,
        };
      }),
    ),
  ]);
  const { id, version } = JSON.parse(manifest.toString("utf8"));
  if (id !== "scalableweb-course-diary" || !/^\d+\.\d+\.\d+$/.test(version))
    throw new Error(
      "The course diary plugin manifest needs its published ID and a release version.",
    );
  const plugin = [
    { name: "manifest.json", data: manifest },
    { name: "main.js", data: Buffer.from(code) },
  ];
  await mkdir(directory, { recursive: true });
  await Promise.all([
    writeFile(
      path.join(directory, "course-diary.zip"),
      createStoredZip([
        ...vaultEntries,
        {
          name: "Course diary/.obsidian/community-plugins.json",
          data: Buffer.from(JSON.stringify([id])),
        },
        ...plugin.map(({ name, data }) => ({
          name: `Course diary/.obsidian/plugins/${id}/${name}`,
          data,
        })),
      ]),
    ),
    writeFile(
      path.join(directory, `course-diary-plugin-${version}.zip`),
      createStoredZip(plugin),
    ),
  ]);
}
