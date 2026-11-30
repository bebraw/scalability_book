import { readFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const courseSql = "production-course.sql";
const attachmentPrefix = "production-course-file-";
type Checksum = { bytes: number; sha256: string };
type CourseAttachment = Checksum & { id: string };

// Course uploads write immutable UUID objects before committing their D1 file
// records. Reading the exported database pins exactly the objects to recover.
async function courseAttachments(
  directory: string,
): Promise<CourseAttachment[]> {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(await readFile(path.join(directory, courseSql), "utf8"));
    if (db.prepare("PRAGMA integrity_check").get()?.integrity_check !== "ok")
      throw new Error();
    // A partial export must not pass as a healthy, empty course.
    for (const table of [
      "course_records",
      "course_history",
      "course_login_links",
      "course_sessions",
      "course_auth_attempts",
      "course_access_activity",
      "course_mock_mail",
    ])
      db.prepare(`SELECT 1 FROM ${table} LIMIT 0`).all();
    const files = db
      .prepare(
        "SELECT json_extract(body,'$.id') AS id, json_extract(body,'$.bytes') AS bytes, json_extract(body,'$.sha256') AS sha256 FROM course_records WHERE kind = 'file' ORDER BY key",
      )
      .all();
    const seen = new Set<string>();
    return files.map(({ id, bytes, sha256 }) => {
      if (
        typeof id !== "string" ||
        !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id) ||
        seen.has(id) ||
        typeof bytes !== "number" ||
        !Number.isSafeInteger(bytes) ||
        bytes <= 0 ||
        typeof sha256 !== "string" ||
        !/^[a-f0-9]{64}$/.test(sha256)
      )
        throw new Error();
      seen.add(id);
      return { id, bytes, sha256 };
    });
  } catch {
    throw new Error(
      "The course export could not be restored with its attachment records.",
    );
  } finally {
    db.close();
  }
}

export async function captureCourseBackup(
  directory: string,
  bucket: string,
  jurisdiction: string,
  cloud: (args: string[]) => Promise<string>,
) {
  await cloud([
    "d1",
    "export",
    "COURSE_DB",
    "--remote",
    "--skip-confirmation",
    "--output",
    path.join(directory, courseSql),
  ]);
  const attachments = await courseAttachments(directory);
  for (const { id } of attachments) {
    await cloud([
      "r2",
      "object",
      "get",
      bucket + "/" + id,
      "--remote",
      "--jurisdiction",
      jurisdiction,
      "--file",
      path.join(directory, attachmentPrefix + id),
    ]);
  }
}

export async function verifyCourseBackup(
  directory: string,
  artifacts: Record<string, Checksum>,
) {
  const objects = Object.keys(artifacts).filter((name) =>
    name.startsWith(attachmentPrefix),
  );
  if (!Object.hasOwn(artifacts, courseSql)) {
    if (objects.length)
      throw new Error("Course attachments lack their database export.");
    return {};
  }
  const files = await courseAttachments(directory);
  if (
    files.length !== objects.length ||
    files.some(({ id, bytes, sha256 }) => {
      const copy = artifacts[attachmentPrefix + id];
      return !copy || copy.bytes !== bytes || copy.sha256 !== sha256;
    })
  )
    throw new Error(
      "The course attachment bytes do not match the exported database.",
    );
  return { courseAttachments: files.length };
}
