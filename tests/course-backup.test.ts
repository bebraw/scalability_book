import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  captureCourseBackup,
  courseSql,
  verifyCourseBackup,
} from "../scripts/lib/course-backup.ts";

test("a restored course includes each committed attachment's exact original bytes and object key", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "synthetic-course-backup-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const migrations = new URL("../course-migrations/", import.meta.url);
  const schema = (
    await Promise.all(
      (await readdir(migrations))
        .sort()
        .map((name) => readFile(new URL(name, migrations), "utf8")),
    )
  ).join("\n");
  const id = "f019a161-62c0-46f7-8fe8-8a77b3f763c2";
  const bytes = Buffer.from([0, 42, 255, 1]);
  const digest = (bytes: Buffer) => ({
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  });
  const file = JSON.stringify({ id, ...digest(bytes) });
  const sql =
    schema +
    `\nINSERT INTO course_records VALUES ('sample:file', 'sample', 'file', '${file}', 'r1', 'now', 'test');`;
  const copy = "production-course-file-" + id;
  const cloud = async (args: string[]) => {
    if (args[0] === "d1") {
      assert.deepEqual(args.slice(0, -1), [
        "d1",
        "export",
        "COURSE_DB",
        "--remote",
        "--skip-confirmation",
        "--output",
      ]);
      await writeFile(args.at(-1)!, sql);
    } else {
      assert.deepEqual(args, [
        "r2",
        "object",
        "get",
        "synthetic/" + id,
        "--remote",
        "--jurisdiction",
        "eu",
        "--file",
        path.join(dir, copy),
      ]);
      await writeFile(args.at(-1)!, bytes);
    }
    return "";
  };
  await captureCourseBackup(dir, "synthetic", "eu", cloud);
  const restored = {
    [courseSql]: digest(await readFile(path.join(dir, courseSql))),
    [copy]: digest(await readFile(path.join(dir, copy))),
  };
  assert.deepEqual(await verifyCourseBackup(dir, restored), {
    courseAttachments: 1,
  });
  await assert.rejects(
    verifyCourseBackup(dir, { [courseSql]: restored[courseSql] }),
    /attachment bytes/,
  );
  await assert.rejects(
    verifyCourseBackup(dir, {
      ...restored,
      [copy]: digest(Buffer.from([0, 42, 0, 1])),
    }),
    /attachment bytes/,
  );
  await assert.rejects(
    verifyCourseBackup(dir, { [copy]: restored[copy] }),
    /lack their database/,
  );
  assert.deepEqual(await verifyCourseBackup(dir, {}), {});
  await writeFile(path.join(dir, courseSql), schema);
  assert.deepEqual(
    await verifyCourseBackup(dir, { [courseSql]: digest(Buffer.from(schema)) }),
    { courseAttachments: 0 },
  );
});
