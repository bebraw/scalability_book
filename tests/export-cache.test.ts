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
import {
  openMarkdownCache,
  withLayoutCache,
  withSlideCache,
  withStudyCache,
} from "../scripts/lib/export-cache.ts";
import { renderMarkdown } from "../scripts/lib/markdown.ts";
import { openPngCache } from "../scripts/lib/png-cache.ts";

const env = {
  WORKERS_CI: "1",
  WORKERS_CI_BRANCH: "main",
  CLOUDFLARE_ACCOUNT_ID: "test",
  CLOUDFLARE_API_TOKEN: "test",
  STUDY_CACHE_SIGNING_KEY: "test",
};

test("one signed snapshot reuses independent pages and invalidates imported HTML, numbering and bibliography", async (t) => {
  await mkdir(".local", { recursive: true });
  const dir = await mkdtemp(path.resolve(".local/markdown-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "figure.html");
  await writeFile(file, "<p>before</p>");
  const source = `# Heading\n\n{{ import "${path.relative(process.cwd(), file)}" }}\n`;
  let bundle: ArrayBuffer | undefined;
  let reads = 0;
  let writes = 0;
  const request: typeof fetch = async (url, init) => {
    assert.match(String(url), /\/markdown\//);
    if (init?.method === "PUT") {
      writes++;
      bundle = await new Response(init.body).arrayBuffer();
      return new Response();
    }
    reads++;
    return bundle ? new Response(bundle) : new Response(null, { status: 404 });
  };
  const open = () => openMarkdownCache(process.cwd(), env, request);
  const first = await open();
  first.renderMarkdown(source, { number: "1" }).content = "page decoration";
  const citation = "See :citet[example].";
  const bib = (year: number) =>
    `@article{example, author={Little, John}, title={Queues}, year={${year}}}`;
  first.renderMarkdown(citation, { number: "2" }, bib(1961));
  await first.finish();
  const warm = await open();
  assert.deepEqual(
    warm.renderMarkdown(source, { number: "1" }),
    renderMarkdown(source, { number: "1" }),
  );
  warm.renderMarkdown(citation, { number: "2" }, bib(1961));
  await warm.finish();
  assert.deepEqual([reads, writes], [2, 1]);
  await writeFile(file, "<p>after</p>");
  const edited = await open();
  assert.match(edited.renderMarkdown(source, { number: "1" }).content, /after/);
  assert.deepEqual(
    edited.renderMarkdown(source, { number: "3" }),
    renderMarkdown(source, { number: "3" }),
  );
  assert.match(
    edited.renderMarkdown(citation, { number: "2" }, bib(1970)).content,
    /Little \(1970\)/,
  );
  await edited.finish();
  assert.deepEqual([reads, writes], [3, 2]);
  const preview = await openMarkdownCache(
    process.cwd(),
    { ...env, WORKERS_CI_BRANCH: "preview" },
    request,
  );
  preview.renderMarkdown(source, { number: "1" });
  await preview.finish();
  assert.deepEqual([reads, writes], [3, 2]);
});

test("PNG reuse tracks the complete SVG, renderer settings and font revision", async () => {
  let bundle: ArrayBuffer | undefined;
  const request: typeof fetch = async (_, init) => {
    if (init?.method === "PUT") {
      bundle = await new Response(init.body).arrayBuffer();
      return new Response();
    }
    return bundle ? new Response(bundle) : new Response(null, { status: 404 });
  };
  const open = async (revision = "1") => {
    const cache = await openPngCache(
      process.cwd(),
      "cards",
      { ...env, BUILD_FONT_REVISION: revision },
      request,
    );
    assert.ok(cache);
    return cache;
  };
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="red"/></svg>';
  const cold = await open();
  const first = await cold.render(svg);
  await cold.finish();
  const warm = await open();
  assert.deepEqual(await warm.render(svg), { png: first.png, reused: true });
  assert.notDeepEqual(
    (await warm.render(svg.replace("red", "blue"))).png,
    first.png,
  );
  assert.equal((await warm.render(svg, { compressionLevel: 9 })).reused, false);
  const dense = await warm.render(svg, {}, 216);
  assert.equal(dense.reused, false);
  assert.equal(dense.png.readUInt32BE(16), 12);
  assert.equal((await (await open("2")).render(svg)).reused, false);
  new Uint8Array(bundle!)[0] ^= 1;
  assert.equal((await (await open()).render(svg)).reused, false);
});

test("concept layout snapshot skips the routing worker on a hit", async () => {
  let bundle: ArrayBuffer | undefined;
  const request: typeof fetch = async (url, init) => {
    assert.match(String(url), /\/layout\//);
    if (init?.method === "PUT") {
      bundle = await new Response(init.body).arrayBuffer();
      return new Response();
    }
    return bundle ? new Response(bundle) : new Response(null, { status: 404 });
  };
  const layout = {
    width: 100,
    height: 100,
    points: [],
    clusters: [],
    subgroups: [],
    routes: [],
  };
  await withLayoutCache(process.cwd(), async () => layout, env, request);
  assert.deepEqual(
    await withLayoutCache(
      process.cwd(),
      async () => assert.fail("routing ran twice"),
      env,
      request,
    ),
    layout,
  );
});

test("slide hits reuse handouts and Studio CSS, but changes to assets or phase mapping rebuild them", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "slide-cache-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const phase = "packages/obsidian-course-diary/lecture-layout.ts";
  const image = "slides/assets/example.svg";
  for (const input of [
    "scripts/lib/study-build.ts",
    "scripts/lib/lecture-slides.ts",
    "scripts/lib/studio-slides.ts",
    "scripts/lib/text.ts",
    "slides/exporter.json",
    "slides/lecture-01-intro.md",
    image,
    phase,
  ]) {
    const file = path.join(root, input);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, "initial");
  }
  const objects = new Map<string, ArrayBuffer>();
  const request: typeof fetch = async (url, init) => {
    const key = String(url);
    if (init?.method === "PUT") {
      objects.set(key, await new Response(init.body).arrayBuffer());
      return new Response();
    }
    return objects.has(key)
      ? new Response(objects.get(key))
      : new Response(null, { status: 404 });
  };
  let builds = 0;
  const run = () =>
    withSlideCache(
      root,
      async () => ({
        pages: [
          {
            title: "Introduction",
            url: "/slides/lecture-1/",
            content: `handout ${++builds}`,
            studioPdf: "lecture.pdf",
          },
        ],
        styles: { "slides.css": "body { color: black; }" },
      }),
      env,
      request,
    );
  const first = await run();
  assert.deepEqual(await run(), first);
  assert.equal(builds, 1);
  await writeFile(path.join(root, image), "updated image");
  await run();
  await writeFile(path.join(root, phase), "new phases");
  await run();
  assert.equal(builds, 3);
});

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
