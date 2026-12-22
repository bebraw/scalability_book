import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  requirementEditions,
  requirementVersion,
  requirementUrl,
  type RequirementDocument,
} from "../../shared/course-requirements.ts";

interface RequirementSource {
  document: RequirementDocument;
  file: string;
}
const originalDocuments: RequirementSource[] = [
  { document: "introduction", file: "specifications/00_introduction.md" },
  { document: "common", file: "specifications/00_common_project.md" },
  { document: "establish", file: "specifications/01_establish.md" },
  { document: "challenge", file: "specifications/02_challenge.md" },
  { document: "compare", file: "specifications/03_compare.md" },
  { document: "grading", file: "specifications/grading.md" },
];
const documentsWithProcedures: RequirementSource[] = [
  ...originalDocuments,
  { document: "procedures", file: "specifications/project_procedures.md" },
];
const documentsWithSolo: RequirementSource[] = [
  ...documentsWithProcedures,
  { document: "solo", file: "specifications/solo.md" },
];
const documentsWithDiary: RequirementSource[] = [
  ...documentsWithSolo,
  { document: "learning-diary", file: "specifications/learning_diary.md" },
];
export const requirementDocuments: Record<
  keyof typeof requirementEditions,
  RequirementSource[]
> = {
  "2026-10-v2": originalDocuments,
  "2026-11-v1": originalDocuments,
  "2026-11-v2": originalDocuments,
  "2026-12-v1": originalDocuments,
  "2026-12-v2": documentsWithProcedures,
  "2026-12-v3": documentsWithProcedures,
  "2026-12-v4": documentsWithProcedures,
  "2026-12-v5": documentsWithProcedures,
  "2026-12-v6": documentsWithProcedures,
  "2026-12-v7": documentsWithProcedures,
  "2026-12-v8": documentsWithProcedures,
  "2026-12-v9": documentsWithProcedures,
  "2026-12-v10": documentsWithSolo,
  "2026-12-v11": documentsWithSolo,
  "2026-12-v12": documentsWithDiary,
  "2026-12-v13": documentsWithDiary,
  "2026-12-v14": documentsWithDiary,
  "2026-12-v15": documentsWithDiary,
  "2026-12-v16": documentsWithDiary,
  "2026-12-v17": documentsWithDiary,
  "2026-12-v18": documentsWithDiary,
  "2026-12-v19": documentsWithDiary,
  "2026-12-v20": documentsWithDiary,
  [requirementVersion]: documentsWithDiary,
};
export const requirementDigest = (source: string) =>
  createHash("sha256").update(source).digest("hex");
interface RequirementManifest {
  version: string;
  rubric: string;
  checklistSha256: string;
  documents: { document: RequirementDocument; file: string; sha256: string }[];
}
export async function readRequirementEditions(root: string) {
  const editions = [];
  for (const version of Object.keys(requirementEditions) as Array<
    keyof typeof requirementEditions
  >) {
    const checklist = requirementEditions[version];
    const definitions = requirementDocuments[version];
    const directory = path.join(root, "requirements", version);
    const manifest: RequirementManifest = JSON.parse(
      await readFile(path.join(directory, "manifest.json"), "utf8"),
    );
    if (
      manifest.version !== version ||
      manifest.rubric !== checklist.rubric ||
      manifest.checklistSha256 !== requirementDigest(JSON.stringify(checklist))
    )
      throw new Error(
        `Requirement checklist ${version} changed. Retain historical editions and create a new edition; see requirements/README.md.`,
      );
    if (
      manifest.documents.length !== definitions.length ||
      new Set(manifest.documents.map((d) => d.document)).size !==
        definitions.length
    )
      throw new Error(`Incomplete requirement snapshots: ${version}`);
    const documents = [];
    for (const definition of definitions) {
      const document = manifest.documents.find(
        (d) => d.document === definition.document,
      );
      if (!document || document.file !== definition.file)
        throw new Error(
          `Missing requirement document: ${version}/${definition.document}`,
        );
      const source = await readFile(
        path.join(directory, path.basename(document.file)),
        "utf8",
      );
      if (requirementDigest(source) !== document.sha256)
        throw new Error(
          `Archived requirement changed: ${version}/${definition.document}`,
        );
      if (
        version === requirementVersion &&
        requirementDigest(
          await readFile(path.join(root, definition.file), "utf8"),
        ) !== document.sha256
      )
        throw new Error(
          `Published requirements changed: ${definition.file}. Review the checklist and publish a new edition; see requirements/README.md.`,
        );
      documents.push({
        ...definition,
        source,
        url: requirementUrl(version, definition.document),
      });
    }
    editions.push({ version, documents });
  }
  return editions;
}

export function rewriteRequirementLinks(
  source: string,
  version: keyof typeof requirementEditions,
) {
  const definitions = requirementDocuments[version];
  const filenames = new Map(
    definitions.map((d) => [path.basename(d.file), d.document]),
  );
  return source
    .replace(
      /\]\(([^()/#]+\.md)(#[^)]*)?\)/g,
      (match, filename: string, anchor = "") =>
        filenames.has(filename)
          ? `](${requirementUrl(version, filenames.get(filename)!)}${anchor})`
          : match,
    )
    .replace(
      /\]\(\/project\/([a-z-]+)?\/?(#[^)]*)?\)/g,
      (match, slug: string | undefined, anchor = "") => {
        const target = definitions.find(
          (d) => d.document === (slug ?? "common"),
        );
        return target
          ? `](${requirementUrl(version, target.document)}${anchor})`
          : match;
      },
    );
}
