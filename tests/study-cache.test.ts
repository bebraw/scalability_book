import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { withStudyCache } from "../scripts/lib/study-cache.ts";

const env = {
  WORKERS_CI: "1",
  WORKERS_CI_BRANCH: "main",
  CLOUDFLARE_ACCOUNT_ID: "test",
  CLOUDFLARE_API_TOKEN: "test",
  STUDY_CACHE_SIGNING_KEY: "test",
};

test("study builds reuse only a signed bundle for the current inputs", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "study-cache-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "study/pilot"), { recursive: true });
  await mkdir(path.join(root, "scripts/lib"), { recursive: true });
  await writeFile(path.join(root, "scripts/lib/study-build.ts"), "adapter");
  await writeFile(path.join(root, "study/exporter.json"), "pin");
  const source = path.join(root, "study/pilot/demo.html");
  await writeFile(source, "original");
  let bundle: Uint8Array | undefined;
  const requests: string[] = [];
  const request: typeof fetch = async (url, init) => {
    requests.push(String(url));
    if (init?.method === "PUT") {
      bundle = new Uint8Array(await new Response(init.body).arrayBuffer());
      return new Response();
    }
    // Deliberately replay an old object even when the requested key changes.
    return bundle ? new Response(bundle) : new Response(null, { status: 404 });
  };
  let exports = 0;
  async function run(name: string, branch = "main") {
    const output = path.join(root, name);
    await withStudyCache(
      root,
      output,
      async () => {
        exports++;
        await mkdir(path.join(output, "assets/empty"), { recursive: true });
        await writeFile(
          path.join(output, "assets/demo"),
          Buffer.from([0, 255, exports]),
        );
      },
      { ...env, WORKERS_CI_BRANCH: branch },
      request,
    );
    return readFile(path.join(output, "assets/demo"));
  }
  const first = await run("cold");
  assert.deepEqual(await run("warm"), first);
  assert.deepEqual(await readdir(path.join(root, "warm/assets/empty")), []);
  assert.equal(exports, 1);
  assert.equal(requests.length, 3);
  await writeFile(source, "edited");
  assert.notDeepEqual(await run("edited"), first);
  assert.notEqual(requests[0], requests[3]);
  bundle![0] ^= 1;
  await run("corrupt");
  assert.equal(exports, 3);
  const calls = requests.length;
  await run("preview", "feature");
  assert.equal(requests.length, calls);
  assert.equal(exports, 4);
  await assert.rejects(
    withStudyCache(
      root,
      path.join(root, "failure"),
      async () => {
        throw new Error("export failed");
      },
      env,
      async () => new Response(null, { status: 503 }),
    ),
    /export failed/,
  );
});
