// @ts-nocheck
import { spawn } from "node:child_process";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { requirementVersion } from "../shared/course-requirements.ts";
import { requirementDocuments } from "./lib/course-requirements.ts";
import { renderMarkdown } from "./lib/markdown.ts";

const root = process.cwd();
const buildDir = path.join(root, "build");
const tempDir = path.join(root, "tmp", "pdfs");
const outputDir = path.join(root, "output", "pdf");
const outputPath = path.join(
  outputDir,
  "elements-of-scalable-web-development.pdf",
);
const website = "https://scalableweb.dev";
const repositoryFiles = "https://github.com/bebraw/scalability_book/blob/main/";

const groups = [
  {
    label: "Front matter",
    entries: [
      entry(
        "Introduction",
        "chapters/introduction",
        "build/chapters/introduction/index.html",
      ),
    ],
  },
  {
    label: "Part I - Establish",
    entries: [
      entry(
        "Establish - Build and measure a baseline",
        "parts/establish",
        "build/parts/establish/index.html",
        "part",
      ),
      entry(
        "1. What does it mean to scale?",
        "chapters/what-is-scalability",
        "build/chapters/what-is-scalability/index.html",
      ),
      entry(
        "2. Where do coding agents help?",
        "chapters/scalable-development",
        "build/chapters/scalable-development/index.html",
      ),
      entry(
        "3. What can a benchmark tell you?",
        "chapters/benchmarking",
        "build/chapters/benchmarking/index.html",
      ),
    ],
  },
  {
    label: "Part II - Challenge",
    entries: [
      entry(
        "Challenge - Expose architectural assumptions",
        "parts/challenge",
        "build/parts/challenge/index.html",
        "part",
      ),
      entry(
        "4. Where should work happen and state live?",
        "chapters/architecture",
        "build/chapters/architecture/index.html",
      ),
      entry(
        "5. Why are simple changes sometimes so hard?",
        "chapters/friction",
        "build/chapters/friction/index.html",
      ),
      entry(
        "6. What breaks in production?",
        "chapters/reality",
        "build/chapters/reality/index.html",
      ),
    ],
  },
  {
    label: "Part III - Compare",
    entries: [
      entry(
        "Compare - Evaluate workflows and scaling responses",
        "parts/compare",
        "build/parts/compare/index.html",
        "part",
      ),
      entry(
        "7. When are multiple agents better than one?",
        "chapters/agent-fleets",
        "build/chapters/agent-fleets/index.html",
      ),
      entry(
        "8. Which bottleneck should you tackle first?",
        "chapters/scaling",
        "build/chapters/scaling/index.html",
      ),
      entry(
        "9. What would you build differently next time?",
        "chapters/recap",
        "build/chapters/recap/index.html",
      ),
    ],
  },
  {
    label: "Appendices",
    entries: [
      entry(
        "Appendices",
        "parts/appendices",
        "build/parts/appendices/index.html",
        "part",
      ),
      entry(
        "A. Reproducible development environments",
        "appendices/reproducible-environments",
        "build/appendices/reproducible-environments/index.html",
      ),
      entry(
        "B. Advanced control boundaries in web applications",
        "appendices/advanced-web-boundaries",
        "build/appendices/advanced-web-boundaries/index.html",
      ),
      entry(
        "C. Formal scalability and reliability models",
        "appendices/scalability-models",
        "build/appendices/scalability-models/index.html",
      ),
      entry(
        "D. Durable workflows and retry-safe effects",
        "appendices/durable-workflows",
        "build/appendices/durable-workflows/index.html",
      ),
      entry(
        "E. Observability and request tracing",
        "appendices/observability",
        "build/appendices/observability/index.html",
      ),
    ],
  },
  {
    label: "Case studies",
    divider: true,
    entries: [
      entry(
        "Slideotter - Learning faster than the product converged",
        "case-studies/slideotter",
        "build/case-studies/slideotter/index.html",
      ),
      entry(
        "Thesis Journey Tracker - Keeping a supervision dashboard small",
        "case-studies/thesis-journey-tracker",
        "build/case-studies/thesis-journey-tracker/index.html",
      ),
      entry(
        "Kirjolab - When code production scaled faster than architecture",
        "case-studies/kirjolab",
        "build/case-studies/kirjolab/index.html",
      ),
      entry(
        "Webernetes - Comparing generated behavior with a real cluster",
        "case-studies/webernetes",
        "build/case-studies/webernetes/index.html",
      ),
    ],
  },
  {
    label: "Course project guide",
    divider: true,
    entries: [
      entry(
        "Course project introduction",
        "project/introduction",
        "build/project/introduction/index.html",
      ),
      entry(
        "Common project specification",
        "project",
        "build/project/index.html",
      ),
      entry(
        "Establish project",
        "project/establish",
        "build/project/establish/index.html",
      ),
      entry(
        "Challenge project",
        "project/challenge",
        "build/project/challenge/index.html",
      ),
      entry(
        "Compare project",
        "project/compare",
        "build/project/compare/index.html",
      ),
      entry(
        "Hosting the tracker (optional guide)",
        "appendices/hosting",
        "build/appendices/hosting/index.html",
      ),
      markdownEntry(
        "Course development environments",
        "course-development-environments",
        "specifications/course_environment.md",
      ),
      {
        ...entry(
          "Course assessment rubric",
          "project/grading",
          "build/project/grading/index.html",
        ),
        key: "course-assessment-rubric",
      },
      entry(
        "Learning diary",
        "project/learning-diary",
        "build/project/learning-diary/index.html",
      ),
      entry("Solo projects", "project/solo", "build/project/solo/index.html"),
    ],
  },
];

function entry(title, key, file, kind = "chapter") {
  return { file, key, kind, title, url: `${website}/${key}/` };
}

function markdownEntry(title, key, file) {
  return { file, key, kind: "supplement", title, url: repositoryFiles + file };
}

async function main() {
  await rm(tempDir, { force: true, recursive: true });
  await mkdir(tempDir, { recursive: true });
  await mkdir(outputDir, { recursive: true });

  try {
    await run(process.execPath, [path.join(root, "scripts", "build-site.ts")]);

    const documents = [];
    for (const group of groups) {
      for (const item of group.entries) {
        documents.push({ ...item, content: await readContent(item) });
      }
    }

    const coverSvg = await readFile(
      path.join(buildDir, "assets", "book-cover.svg"),
      "utf8",
    );
    const figureCss = await readFile(
      path.join(root, "site", "styles", "figures.css"),
      "utf8",
    );
    const bodyHtml = renderBody(groups, documents, coverSvg, figureCss);
    const bodyHtmlPath = path.join(tempDir, "body.html");
    const mergedPdfPath = path.join(tempDir, "book.pdf");
    await writeFile(bodyHtmlPath, bodyHtml);

    const browser = await chromium.launch({ headless: true });
    try {
      await printBody(browser, bodyHtmlPath, mergedPdfPath);
    } finally {
      await browser.close();
    }

    await rename(mergedPdfPath, outputPath);
    process.stdout.write(`PDF written to ${path.relative(root, outputPath)}\n`);
  } finally {
    await rm(tempDir, { force: true, recursive: true });
  }
}

async function readContent(item) {
  const source = await readFile(path.join(root, item.file), "utf8");
  if (item.kind === "supplement") {
    return renderMarkdown(source, { number: "" }).content;
  }

  const opening = source.match(
    /<article\b[^>]*class="[^"]*\bprose\b[^"]*"[^>]*>/i,
  );
  const closingIndex = source.lastIndexOf("</article>");
  if (!opening || opening.index === undefined || closingIndex === -1) {
    throw new Error(`Could not find article content in ${item.file}`);
  }
  return source.slice(opening.index + opening[0].length, closingIndex);
}

async function printBody(browser, htmlPath, pdfPath) {
  const page = await browser.newPage({
    // Measure print geometry at the @page content width: 7.5in minus 2 × 45pt.
    viewport: { height: 1200, width: 600 },
  });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });
  await page.evaluate(() => {
    document
      .querySelectorAll(
        ".concept-index, .book-exercise, .optional-exercise, .web-edition-only, .paragraph-feedback-actions, .heading-anchor, .table-anchor, .figure-anchor",
      )
      .forEach((element) => element.remove());
    // Drop headings whose entire section consisted of online activities.
    for (const heading of Array.from(
      document.querySelectorAll("article.document > :is(h2, h3, h4)"),
    ).reverse()) {
      const next = heading.nextElementSibling;
      if (
        !next ||
        (next.matches("h1, h2, h3, h4") && next.tagName <= heading.tagName)
      )
        heading.remove();
    }
    for (const demo of document.querySelectorAll("[data-demo-anchor]")) {
      const paragraph = document.createElement("p");
      const link = document.createElement("a");
      link.href = new URL(
        `#${demo.id}`,
        demo.closest(".document").dataset.url,
      ).href;
      link.textContent = demo.querySelector("h3").textContent.trim();
      paragraph.append("Online lab · ", link);
      demo.replaceWith(paragraph);
    }
    for (const detail of document.querySelectorAll("details"))
      detail.open = true;
  });
  const sourcePages = Object.fromEntries(
    requirementDocuments[requirementVersion].map(({ document, file }) => [
      repositoryFiles + file,
      document === "common"
        ? `${website}/project`
        : `${website}/project/${document}`,
    ]),
  );
  await page.evaluate(connectReadingLinks, { siteUrl: website, sourcePages });
  await page.emulateMedia({ media: "print" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const diagram of document.querySelectorAll("svg[data-book-diagram]")) {
      for (const label of diagram.querySelectorAll("text")) {
        const { c, d } = label.getScreenCTM();
        const pixels = parseFloat(getComputedStyle(label).fontSize);
        const points = pixels * Math.hypot(c, d) * (72 / 96);
        if (points < 8)
          throw new Error(
            `${diagram.dataset.bookDiagram}: "${label.textContent.trim()}" prints at ${points.toFixed(2)}pt (minimum 8pt).`,
          );
      }
    }
  });
  await page.pdf({
    outline: true,
    path: pdfPath,
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
  await page.close();
}

function connectReadingLinks({ siteUrl, sourcePages }) {
  // Index only the passages retained for print. Section names can repeat across readings.
  const readings = new Map();
  const articles = document.querySelectorAll("article.document[data-url]");
  const canonicalPage = (url) => {
    const page = url.origin + url.pathname.replace(/\/(?:index\.html)?$/, "");
    return sourcePages[page] || page;
  };
  for (const article of articles) {
    const prefix = article.dataset.key;
    const ids = new Map();
    for (const element of article.querySelectorAll("[id]")) {
      const oldId = element.id;
      const nextId = `${prefix}-${oldId}`;
      ids.set(oldId, nextId);
      element.id = nextId;
    }
    readings.set(canonicalPage(new URL(article.dataset.url)), { article, ids });
    for (const element of article.querySelectorAll(
      "svg, svg *, [aria-labelledby], [aria-describedby]",
    )) {
      for (const attribute of ["aria-labelledby", "aria-describedby"]) {
        const references = element.getAttribute(attribute);
        if (references)
          element.setAttribute(
            attribute,
            references
              .split(/\s+/)
              .map((id) => ids.get(id) || id)
              .join(" "),
          );
      }
      for (const attribute of [
        "marker-start",
        "marker-mid",
        "marker-end",
        "clip-path",
        "mask",
        "filter",
        "fill",
        "stroke",
      ]) {
        const reference = element
          .getAttribute(attribute)
          ?.match(/^url\(#(.+)\)$/);
        if (reference && ids.has(reference[1]))
          element.setAttribute(attribute, `url(#${ids.get(reference[1])})`);
      }
    }
  }

  for (const article of articles) {
    for (const link of article.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href");
      const url = new URL(
        href,
        href.startsWith("/") ? siteUrl : article.dataset.url,
      );
      const reading = readings.get(canonicalPage(url));
      const target = url.hash
        ? reading?.ids.get(decodeURIComponent(url.hash.slice(1)))
        : reading?.article.id;
      // Preserve the exact online URL for interactive, omitted or parameterized content.
      link.setAttribute(
        "href",
        target && !url.search ? `#${target}` : url.href,
      );
    }
  }
}

function renderBody(groupDefinitions, documents, coverSvg, figureCss) {
  const exportDate = new Date().toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const documentsByKey = new Map(documents.map((item) => [item.key, item]));
  const toc = groupDefinitions
    .map(
      (group) => `<section class="toc-group">
        <h2>${escapeHtml(group.label)}</h2>
        <ol>${group.entries
          .map(
            (item) =>
              `<li class="toc-${item.kind}"><a href="#doc-${escapeAttribute(item.key)}">${escapeHtml(item.title)}</a></li>`,
          )
          .join("")}</ol>
      </section>`,
    )
    .join("");

  const content = groupDefinitions
    .map((group) => {
      const divider = group.divider
        ? `<section class="section-divider document" data-key="divider-${escapeAttribute(group.label.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}" data-url="">
            <p>Elements of Scalable Web Development</p>
            <h1>${escapeHtml(group.label)}</h1>
          </section>`
        : "";
      return `${divider}${group.entries
        .map((item) => {
          const document = documentsByKey.get(item.key);
          return `<article class="document ${escapeAttribute(item.kind)}" data-key="${escapeAttribute(item.key.replace(/[^a-z0-9]+/g, "-"))}" data-url="${escapeAttribute(item.url)}" id="doc-${escapeAttribute(item.key)}">
              ${document.content}
            </article>`;
        })
        .join("")}`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Elements of Scalable Web Development</title>
    <style>${figureCss}\n${printCss}</style>
  </head>
  <body>
    <section class="cover-page" aria-label="Book cover">${coverSvg}</section>
    <section class="title-page">
      <p class="eyebrow">Aalto University course book</p>
      <h1>Elements of<br>Scalable<br>Web Development</h1>
      <p class="subtitle">Architecture, measurement, scaling pressure, and agentic workflows</p>
      <div class="title-meta">
        <strong>Juho Vepsäläinen</strong>
        <span>Reading edition · Generated ${exportDate}</span>
        <a href="${website}">scalableweb.dev</a>
      </div>
    </section>
    <nav class="contents" aria-label="Contents">
      <p class="eyebrow">Reader's map</p>
      <h1>Contents</h1>
      <p>This edition includes the core book, appendices, case studies, and the course project guide. Interactive activities link to the web edition.</p>
      <div class="toc-grid">${toc}</div>
    </nav>
    <main>${content}</main>
  </body>
</html>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with status ${code}`));
    });
  });
}

const printCss = String.raw`
  @page {
    size: 7.5in 10in;
    margin: 0.7in 45pt 0.72in;

    @bottom-right {
      color: #61716b;
      content: counter(page);
      font: 8px Arial, sans-serif;
    }
  }

  @page cover {
    margin: 0;

    @bottom-right { content: none; }
  }

  :root {
    --text: #17201d;
    --muted: #52635d;
    --panel: #f6f8f7;
    --bg: #fff;
    --border: #aab8b3;
    --accent: #0f766e;
    --accent-strong: #0b6f67;
    --font-ui: Arial, Helvetica, sans-serif;
    --font-serif: Georgia, Cambria, "Times New Roman", serif;
    color: #17201d;
    font-family: Georgia, Cambria, "Times New Roman", serif;
    font-size: 10.7pt;
    line-height: 1.48;
  }

  * { box-sizing: border-box; }
  html { background: #fff; }
  body { margin: 0; }
  main { display: block; }
  /* Keep the 48pt text margin while allowing full-width rules to paint inside Chromium's page clip. */
  .title-page, .contents, article.document { margin-inline: 3pt; }

  .cover-page {
    break-after: page;
    height: 10in;
    overflow: hidden;
    page: cover;
    width: 7.5in;
  }
  .cover-page svg { display: block; height: 10in; width: 7.5in; }
  .cover-page #cover-clip rect { rx: 0; }

  a { color: #0b6f67; text-decoration-color: #8dbab5; text-underline-offset: 0.12em; }
  p, li { orphans: 3; widows: 3; }
  p { margin: 0.54em 0; }
  li + li { margin-top: 0.2em; }
  ul, ol { margin: 0.55em 0; padding-left: 1.35em; }
  h1, h2, h3, h4 { break-inside: avoid; color: #17201d; font-family: Arial, Helvetica, sans-serif; line-height: 1.14; }
  h1 { font-size: 25pt; letter-spacing: -0.025em; margin: 0 0 0.5em; }
  h2 { break-after: avoid; font-size: 17pt; letter-spacing: -0.015em; margin: 1.45em 0 0.48em; }
  h3 { break-after: avoid; font-size: 13.2pt; margin: 1.25em 0 0.42em; }
  h4 { break-after: avoid; font-size: 11.2pt; margin: 1.05em 0 0.35em; }
  h2 + p, h3 + p, h4 + p { break-before: avoid; }
  .field-note-heading { break-inside: avoid; font: bold 13pt/1.2 var(--font-serif); letter-spacing: normal; margin: 1.3em 0 0.45em; }
  .field-note-heading::before { border-top: 0.6pt solid var(--muted); content: ""; display: block; margin-bottom: 3pt; width: 23pt; }
  .field-note-heading > :is(.field-note-label, .section-number) { color: var(--muted); font: bold 8pt/1.3 var(--font-ui); letter-spacing: 0.065em; text-transform: uppercase; }
  .field-note-heading .visually-hidden { display: none; }
  .field-note-title { display: block; margin-top: 2pt; }
  strong { font-weight: 700; }
  code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  code { background: #edf2ef; border-radius: 0.18em; font-size: 0.86em; padding: 0.08em 0.22em; }
  pre { background: #17201d; border-radius: 0.28em; color: #f4f7f5; font-size: 7.8pt; line-height: 1.42; margin: 0.85em 0; overflow-wrap: anywhere; padding: 0.75em 0.9em; white-space: pre-wrap; }
  pre code { background: transparent; color: inherit; padding: 0; }
  blockquote { border-left: 3px solid #0f766e; color: #3f4f49; margin: 0.9em 0; padding: 0.12em 0 0.12em 0.9em; }
  hr { border: 0; border-top: 1px solid #b8c6c1; margin: 1.4em 0; }
  img, svg { height: auto; max-width: 100%; }
  figure { break-inside: avoid; margin: 1em 0; }
  .book-diagram-figure { inline-size: 100%; margin: 1em auto; max-width: 100%; }
  /* Match the printed scale of the 350–360, 512 and 640–676 unit SVGs. */
  .book-diagram-figure:is(.coding-loop-figure, .arrival-models-figure, .little-law-figure, .commit-boundary-figure) { max-width: 264pt; }
  .book-diagram-figure:is(.pressure-evidence-figure, .dependency-failure-figure) { max-width: 364pt; }
  .book-diagram-figure figcaption { font-size: 9pt; line-height: 1.35; }
  .book-diagram-canvas { background: #f6f8f7; overflow: visible; padding: 0.5em; }
  figcaption, caption { color: #52635d; font-size: 8.6pt; line-height: 1.35; }
  /* Keep short tables intact. Oversized tables can still break between rows. */
  table { break-inside: avoid; border-collapse: collapse; font-family: var(--font-ui); font-size: 8pt; line-height: 1.3; margin: 1.2em 0; width: 100%; }
  caption { break-after: avoid; text-align: left; padding-bottom: 0.5em; }
  .semantic-table-number { color: var(--text); font-weight: bold; }
  thead { display: table-header-group; break-after: avoid; }
  tr { break-inside: avoid; }
  th, td { padding: 0.45em 0.5em; text-align: left; vertical-align: top; }
  tr > :first-child { padding-left: 0; }
  tr > :last-child { padding-right: 0; }
  thead th { border-top: 1pt solid var(--text); border-bottom: 0.5pt solid var(--muted); }
  tbody tr + tr { border-top: 0.35pt solid var(--border); }
  tbody tr:last-child { border-bottom: 1pt solid var(--text); }
  details { border: 1px solid #c7d2ce; border-radius: 0.3em; break-inside: avoid; margin: 0.8em 0; padding: 0.55em 0.7em; }
  summary { font-family: Arial, Helvetica, sans-serif; font-weight: 700; }

  .title-page {
    break-after: page;
    display: flex;
    flex-direction: column;
    min-height: 8.45in;
    padding-top: 0.45in;
  }
  .title-page .eyebrow, .contents .eyebrow, .section-divider p, .chapter-kicker {
    color: #0f766e;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }
  .title-page h1 { font-size: 42pt; line-height: 0.98; margin: 0.45in 0 0; }
  .title-page .subtitle { border-top: 7px solid #0f766e; font-size: 16pt; line-height: 1.3; margin-top: 0.42in; padding-top: 0.25in; width: 78%; }
  .title-meta { display: flex; flex-direction: column; font-family: Arial, Helvetica, sans-serif; gap: 0.12em; margin-top: auto; }
  .title-meta strong { font-size: 16pt; }
  .title-meta span, .title-meta a { font-size: 9pt; }

  .contents { break-after: page; }
  .contents > h1 { font-size: 32pt; margin-bottom: 0.25em; }
  .contents > p:not(.eyebrow) { color: #4e5f59; font-size: 9.5pt; margin-bottom: 1.2em; max-width: 36em; }
  .toc-grid { column-count: 2; column-gap: 0.42in; }
  .toc-group { break-inside: avoid; margin: 0 0 0.85em; }
  .toc-group h2 { border-bottom: 1px solid #a8b9b3; color: #0b6f67; font-size: 10.5pt; margin: 0 0 0.28em; padding-bottom: 0.2em; }
  .toc-group ol { list-style: none; margin: 0; padding: 0; }
  .toc-group li { font-family: Arial, Helvetica, sans-serif; font-size: 7.8pt; line-height: 1.3; margin: 0 0 0.25em; }
  .toc-group a { color: #17201d; text-decoration: none; }
  .toc-part a { font-weight: 700; }

  .document { break-before: page; }
  .document > :first-child { margin-top: 0; }
  .document > .chapter-kicker + h1 { margin-top: 0.12em; }
  .chapter-history {
    color: var(--muted);
    break-inside: avoid;
    break-before: avoid;
    font: 9pt/1.26 var(--font-ui);
    margin: 0 0 12pt;
  }
  .part { border-top: 8px solid #0f766e; padding-top: 0.28in; }
  .part > h1 { font-size: 34pt; }
  .part > .chapter-kicker { margin-top: 0; }
  .supplement { border-top: 5px solid #0f766e; padding-top: 0.2in; }

  .section-divider {
    align-items: flex-start;
    background: #17201d;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    page: cover;
    min-height: 10in;
    padding: 0.75in 0.66in;
  }
  .section-divider h1 { color: #fff; font-size: 39pt; margin: 0.15em 0 0; max-width: 5.5in; }
  .section-divider p { color: #5dd5c8; }

  .paragraph-feedback-actions, .heading-anchor, .table-anchor, .figure-anchor { display: none !important; }
  [data-comment-target] { scroll-margin-top: 0; }
`;

await main();
