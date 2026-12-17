import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { gzipSync, gunzipSync } from "node:zlib";
import type { readLectureBundle } from "./lecture-slides.ts";

const bucket = "scalability-book-build-cache";

async function tree(directory: string) {
  const entries = await readdir(directory, {
    recursive: true,
    withFileTypes: true,
  });
  return entries
    .map((entry) => {
      if (!entry.isDirectory() && !entry.isFile())
        throw new Error("Unsupported export file");
      const name = path.relative(
        directory,
        path.join(entry.parentPath, entry.name),
      );
      return entry.isDirectory() ? `${name}/` : name;
    })
    .sort();
}

const inputs = {
  study: {
    directory: "study/pilot",
    files: ["study/exporter.json", "scripts/lib/study-build.ts"],
  },
  slides: {
    directory: "slides",
    files: [
      "scripts/lib/study-build.ts",
      "scripts/lib/lecture-slides.ts",
      "scripts/lib/studio-slides.ts",
      "scripts/lib/text.ts",
      "packages/obsidian-course-diary/lecture-layout.ts",
    ],
  },
};

async function cacheKey(root: string, kind: keyof typeof inputs) {
  const { directory, files } = inputs[kind];
  const sources = [
    ...files,
    ...(await tree(path.join(root, directory)))
      .filter((name) => !name.endsWith("/"))
      .map((name) => `${directory}/${name}`),
  ];
  const hash = createHash("sha256").update(
    `${kind}-v1:${process.version}:${process.platform}:${process.arch}`,
  );
  for (const name of sources) {
    const bytes = await readFile(path.join(root, name));
    hash.update(JSON.stringify([name, bytes.length])).update(bytes);
  }
  return hash.digest("hex");
}

async function pack(output: string) {
  const entries: [string, string | null][] = [];
  for (const name of await tree(output)) {
    entries.push(
      name.endsWith("/")
        ? [name.slice(0, -1), null]
        : [name, await readFile(path.join(output, name), "base64")],
    );
  }
  return entries;
}

async function restore(output: string, entries: [string, string | null][]) {
  await mkdir(path.dirname(output), { recursive: true });
  const staging = await mkdtemp(`${output}-`);
  try {
    for (const [name, data] of entries) {
      if (
        !name
          .split("/")
          .every(
            (part) => /^[\w.-]+$/.test(part) && part !== "." && part !== "..",
          )
      )
        throw new Error("Invalid study path");
      const file = path.join(staging, name);
      if (data === null) await mkdir(file);
      else await writeFile(file, data, { encoding: "base64", flag: "wx" });
    }
    await rename(staging, output);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

export async function withStudyCache(
  root: string,
  output: string,
  build: () => Promise<void>,
  env = process.env,
  request = fetch,
) {
  return cachedExport(
    root,
    "study",
    build,
    () => pack(output),
    (entries) => restore(output, entries),
    env,
    request,
  );
}

type LectureBundle = Awaited<ReturnType<typeof readLectureBundle>>;

export async function withSlideCache(
  root: string,
  build: () => Promise<LectureBundle>,
  env = process.env,
  request = fetch,
) {
  return cachedExport(
    root,
    "slides",
    build,
    (bundle) => bundle,
    (bundle) => bundle,
    env,
    request,
  );
}

async function cachedExport<T, Archive>(
  root: string,
  kind: keyof typeof inputs,
  build: () => Promise<T>,
  pack: (result: T) => Archive | Promise<Archive>,
  restore: (archive: Archive) => T | Promise<T>,
  env: NodeJS.ProcessEnv,
  request: typeof fetch,
): Promise<T> {
  const label = kind === "study" ? "Study" : "Slides";
  const {
    WORKERS_CI,
    WORKERS_CI_BRANCH,
    CLOUDFLARE_ACCOUNT_ID: account,
    CLOUDFLARE_API_TOKEN: token,
    STUDY_CACHE_SIGNING_KEY: secret,
  } = env;
  if (WORKERS_CI !== "1" || WORKERS_CI_BRANCH !== "main") return build();
  if (!account || !token || !secret) {
    console.warn(`${label} cache disabled: missing build credentials`);
    return build();
  }

  let key: string;
  try {
    key = await cacheKey(root, kind);
  } catch {
    console.warn(`${label} cache bypassed: could not fingerprint inputs`);
    return build();
  }
  const url = `https://api.cloudflare.com/client/v4/accounts/${account}/r2/buckets/${bucket}/objects/${kind}/${key}`;
  const headers = { Authorization: `Bearer ${token}` };
  // Bind the entire archive to this input key, even if another build can write R2.
  const sign = (bytes: Buffer) =>
    createHmac("sha256", secret).update(key).update(bytes).digest();
  try {
    const response = await request(url, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      if (Number(response.headers.get("content-length")) > 8 * 1024 * 1024)
        throw new Error("Oversized export bundle");
      const bytes = Buffer.from(await response.arrayBuffer());
      const payload = bytes.subarray(32);
      if (!timingSafeEqual(bytes.subarray(0, 32), sign(payload)))
        throw new Error("Invalid signature");
      const archive = JSON.parse(
        gunzipSync(payload, { maxOutputLength: 32 * 1024 * 1024 }).toString(),
      );
      const result = await restore(archive);
      console.log(`${label} cache hit: ${key}`);
      return result;
    }
    if (response.status !== 404) {
      console.warn(`${label} cache unavailable: HTTP ${response.status}`);
      return build();
    }
    console.log(`${label} cache miss: ${key}`);
  } catch {
    console.warn(
      `${label} cache read failed or bundle rejected; exporting from source`,
    );
  }

  const result = await build();
  try {
    const payload = gzipSync(JSON.stringify(await pack(result)), { level: 1 });
    const response = await request(url, {
      method: "PUT",
      headers,
      body: Buffer.concat([sign(payload), payload]),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      console.warn(`${label} cache write failed: HTTP ${response.status}`);
    else console.log(`${label} cache stored: ${key}`);
  } catch {
    console.warn(`${label} cache write failed; using fresh export`);
  }
  return result;
}
