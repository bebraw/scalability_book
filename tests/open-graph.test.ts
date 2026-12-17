import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import {
  createOpenGraphWriter,
  getOpenGraphCardTitle,
  getOpenGraphImagePath,
  getOpenGraphLabel,
  renderOpenGraphSvg,
} from "../scripts/lib/open-graph.ts";

test("reuses unchanged previews and regenerates stale or damaged entries", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "open-graph-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const cacheDir = path.join(root, "cache");
  const imagePath = "/assets/og/one.png";
  async function build(name: string, title: string) {
    const buildDir = path.join(root, name);
    const writer = createOpenGraphWriter({
      author: "Author",
      domain: "example.org",
      siteTitle: "Book",
      buildDir,
      cacheDir,
    });
    const card = { imagePath, label: "Chapter", title };
    writer.add(card);
    writer.add(card);
    const { total, reused } = await writer.finish();
    assert.equal(total, 1);
    return { reused, png: await readFile(path.join(buildDir, imagePath)) };
  }
  const cold = await build("cold", "One");
  assert.equal(cold.reused, 0);
  assert.deepEqual(await build("warm", "One"), { ...cold, reused: 1 });
  const edited = await build("edited", "New title");
  assert.equal(edited.reused, 0);
  assert.notDeepEqual(edited.png, cold.png);
  const [file] = await readdir(cacheDir);
  await writeFile(path.join(cacheDir, file!), Buffer.alloc(100));
  assert.deepEqual(await build("repaired", "New title"), edited);
});

test("Open Graph rejects conflicting paths and propagates background write failures", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "open-graph-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(path.join(root, "assets"), "not a directory");
  const writer = createOpenGraphWriter({
    buildDir: root,
    author: "Author",
    domain: "example.org",
    siteTitle: "Book",
  });
  const card = {
    imagePath: "/assets/og/one.png",
    label: "Chapter",
    title: "One",
  };
  writer.add(card);
  assert.throws(() => writer.add({ ...card, title: "Other" }), /Conflicting/);
  assert.throws(
    () => writer.add({ ...card, imagePath: "../outside.png" }),
    /escapes/,
  );
  await assert.rejects(writer.finish(), /Open Graph image generation failed/);
});

test("derives stable card paths and context labels from public routes", () => {
  assert.equal(getOpenGraphImagePath("/"), "/assets/og/home.png");
  assert.equal(
    getOpenGraphImagePath("/chapters/introduction/"),
    "/assets/og/chapters--introduction.png",
  );
  assert.equal(
    getOpenGraphImagePath("/case-studies/slideotter/"),
    "/assets/og/case-studies--slideotter.png",
  );
  assert.equal(
    getOpenGraphLabel("/appendices/scalability-models/"),
    "Course book · Appendix",
  );
  assert.equal(
    getOpenGraphLabel("/project/compare/"),
    "Course project · Phase brief",
  );
  assert.equal(
    getOpenGraphLabel("/appendices/hosting/"),
    "Course project · Optional guide",
  );
  assert.equal(
    getOpenGraphLabel("/appendices/agent-system-security/"),
    "Course project · Optional guide",
  );
});

test("removes the repeated site name from card titles", () => {
  assert.equal(
    getOpenGraphCardTitle(
      "Architecture - Elements of Scalable Web Development",
      "Elements of Scalable Web Development",
    ),
    "Architecture",
  );
});

test("renders escaped, bounded 1200 by 630 graphics", async () => {
  const svg = renderOpenGraphSvg(
    {
      imagePath: "/assets/og/test.png",
      label: "Chapter & field note",
      title:
        "Queues, pressure, and the assumptions that become visible when systems grow beyond their expected boundaries",
    },
    {
      author: "Juho Vepsäläinen",
      domain: "scalableweb.dev",
      siteTitle: "Elements of Scalable Web Development",
    },
  );
  const titleLines = svg.match(/<text x="72" y="\d+">/g) || [];
  const metadata = await sharp(Buffer.from(svg))
    .png()
    .toBuffer()
    .then((png) => sharp(png).metadata());

  assert.match(svg, /CHAPTER &amp; FIELD NOTE/);
  assert.ok(titleLines.length > 1 && titleLines.length <= 4);
  assert.equal(metadata.format, "png");
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
});
