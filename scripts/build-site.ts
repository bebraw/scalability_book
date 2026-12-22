// @ts-nocheck
import {
  copyFile,
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { demoCatalog } from "../shared/demo-catalog.ts";
import {
  extractBookPassages,
  exportBookPassages,
} from "./lib/book-passages.ts";
import type { BookPassage } from "../shared/book-retrieval.ts";
import { writeReaderIndex } from "./lib/reader-search.ts";
import { exercises } from "../shared/exercises.ts";
import { exportExplorations } from "../shared/explorations.ts";
import {
  attachConceptIndex,
  buildConceptOverview,
  renderConceptLibrary,
  renderConceptPage,
} from "./lib/concept-html.ts";
import { writeConceptVisuals } from "./lib/concept-visuals.ts";
import {
  renderExplorationAgentStart,
  renderExplorationDiscussion,
  renderExplorationIndex,
  renderExplorationPage,
} from "./lib/exploration-html.ts";
import {
  exportConceptGraph,
  renderConceptAgentGuide,
  renderConceptAgentIndex,
  renderConceptGraphMarkdown,
} from "./lib/concept-export.ts";
import { buildStudy } from "./lib/study-build.ts";
import { openPngCache } from "./lib/png-cache.ts";
import {
  openMarkdownCache,
  withLayoutCache,
  withSlideCache,
  withStudyCache,
} from "./lib/export-cache.ts";
import { readLectureBundle } from "./lib/lecture-slides.ts";
import { build as viteBuild, transformWithOxc } from "vite";
import {
  getPublicMarkdownSource,
  resolveTrustedHtmlImports,
} from "./lib/markdown.ts";
import { renderHtmlisp } from "./lib/htmlisp.ts";
import { getGitFileDates } from "./lib/git-history.ts";
import {
  injectBookDiagrams,
  renderBookDiagrams,
} from "./lib/render-book-diagrams.ts";
import { renderStatechartDiagram } from "./lib/render-statechart-diagram.ts";
import { createSiteRenderer } from "./lib/site-renderer.ts";
import { renderThemeBootstrap } from "./lib/theme-bootstrap.ts";
import { createSiteAssets } from "./lib/site-assets.ts";
import { createOpenGraphWriter } from "./lib/open-graph.ts";
import { writeDirectoryZip } from "./lib/zip.ts";
import { writeLabSourceDownloads } from "./lib/lab-downloads.ts";
import { writeCourseDiaryDownloads } from "./lib/course-diary-download.ts";
import { writeProjectStarterDownload } from "./lib/project-starter-download.ts";
import { feedbackPageKey } from "../shared/feedback-pages.ts";
import { branchPreviewOrigin } from "./lib/starter-book-links.ts";
import { getBrowserBuildTargets } from "./lib/browser-targets.ts";
import {
  readRequirementEditions,
  rewriteRequirementLinks,
} from "./lib/course-requirements.ts";
import {
  chapterNumberFromFilename,
  escapeAttribute,
  escapeHtml,
  parseJsonc,
  slugify,
  titleFromFilename,
} from "./lib/text.ts";

const started = performance.now();
let stageStart = started;
function reportStage(name: string, start = stageStart) {
  const end = performance.now();
  if (process.env.WORKERS_CI === "1" || process.env.BUILD_TIMINGS === "1")
    console.log(`[build] ${name}: ${Math.round(end - start)} ms`);
  return end;
}

const root = process.cwd();
reportStage("Node startup and imports", 0);
// Only the two whole-book maps need the routed layout.
const markdownCache = openMarkdownCache(root);
const cards = openPngCache(root, "cards");
const figures = openPngCache(root, "figures");
const overview = withLayoutCache(root, buildConceptOverview).finally(() =>
  reportStage("concept layout", started),
);
const overviewResult = Promise.allSettled([overview]);
const browserTargets = getBrowserBuildTargets(
  JSON.parse(await readFile(path.join(root, "package.json"), "utf8"))
    .browserslist,
);
const archivedRequirements = await readRequirementEditions(root);
const buildDir = path.resolve(root, process.env.BUILD_DIR || "build");
const siteDir = path.join(root, "site");
const includeAllChapters = process.argv.includes("--all-chapters");
const includeEditor = process.argv.includes("--editable");
const assets = createSiteAssets(buildDir, { fingerprint: !includeEditor });
const bibliographySource = await readFile(
  path.join(root, "bibliography.bib"),
  "utf8",
);
const config = parseJsonc(
  await readFile(path.join(root, "site.config.jsonc"), "utf8"),
);
// Start the shared history fetch and rename-aware date lookups before compiling assets.
const allChapterFiles = getAllConfiguredChapterFiles(config);
const publishedChapterFiles = includeAllChapters
  ? allChapterFiles
  : config.chapters;
const chapterLoad = Promise.allSettled([
  Promise.all(
    publishedChapterFiles.map((file, index) => getChapter(file, index)),
  ),
]);
const siteUrl = includeEditor
  ? `http://127.0.0.1:${Number(process.env.PORT || 3000)}/`
  : `https://${config.domain}/`;
const starterBookOrigin =
  process.env.STARTER_BOOK_ORIGIN ||
  (!includeEditor && branchPreviewOrigin(root)) ||
  new URL(siteUrl).origin;
const templates = await loadTemplates({
  baseLayout: "layouts/BaseLayout.html",
  bookContents: "layouts/bookContents.html",
  bookNavigation: "components/BookNavigation.html",
  pageOutline: "components/PageOutline.html",
  bookPage: "layouts/bookPage.html",
  caseStudyIndex: "layouts/caseStudyIndex.html",
  caseStudyPage: "layouts/caseStudyPage.html",
  paginationLink: "components/PaginationLink.html",
  projectPage: "layouts/projectPage.html",
  projectDownloads: "components/ProjectDownloads.html",
  siteIndex: "layouts/siteIndex.html",
  search: "layouts/search.html",
  readerSearch: "components/ReaderSearch.html",
});
const readingScripts = ["/toc-highlight.js", "/comments.js"];
const demoStylesheet = "/styles/demos.css";
const editorScripts = ["/vendor/easymde/easymde.min.js", "/editor.js"];
const developmentScripts = includeEditor ? ["/dev-reload.js"] : [];
const projectSpecificationDefinitions = [
  {
    file: "specifications/00_introduction.md",
    label: "Introduction",
    phase: "introduction",
    sequence: "",
    slug: "",
    summary: "Three projects and shared course guidelines.",
    runNote: `**Aalto, spring 2027.** Choose a numbered group and submit your work in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783). [Deliverables and deadlines](/project/deadlines/)`,
  },
  {
    file: "specifications/00_common_project.md",
    label: "Common contract",
    phase: "common",
    sequence: "",
    slug: "contract",
    summary: "Behavior, technical freedom, evidence, and shared evaluation.",
  },
  {
    file: "specifications/01_establish.md",
    label: "Establish",
    phase: "establish",
    sequence: "01",
    slug: "establish",
    summary: "Implementation A · large model · single agent.",
  },
  {
    file: "specifications/02_challenge.md",
    label: "Challenge",
    phase: "challenge",
    sequence: "02",
    slug: "challenge",
    summary: "Implementation B · small model · single agent.",
  },
  {
    file: "specifications/03_compare.md",
    label: "Compare",
    phase: "compare",
    sequence: "03",
    slug: "compare",
    summary: "Implementation C · declared agent fleet.",
    runNote: `**Aalto, spring 2027.** Present Compare live on Zoom with the TAs on Monday 22 March, 10\\:15–12\\:00 Helsinki time.
Use the [Lecture 10 session guide](https://scalableweb.dev/slides/lecture-10/) to prepare. Find the Zoom link and team order in MyCourses.
Choose any [reflection questions from Lecture 9](https://scalableweb.dev/slides/lecture-9/#your-team-s-compare-presentation) that fit your experience.`,
  },
  {
    file: "specifications/grading.md",
    label: "Assessment",
    phase: "grading",
    sequence: "",
    slug: "grading",
    summary: "Scoring, mandatory individual work, and final grade.",
    runNote:
      "**Aalto, spring 2027.** See the [late-submission policy](/project/deadlines/#late-submissions) for point deductions and extensions.",
  },
  {
    file: "specifications/learning_diary.md",
    label: "Learning diary",
    phase: "learning-diary",
    sequence: "",
    slug: "learning-diary",
    summary:
      "Writing an entry, earning credit and submitting your private portfolio.",
    runNote:
      "**Aalto, spring 2027.** Submit your private portfolio in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783). [Portfolio deadlines](/project/deadlines/#when-is-each-hand-in-due)",
  },
  {
    file: "specifications/project_procedures.md",
    label: "Project procedures",
    phase: "procedures",
    sequence: "",
    slug: "procedures",
    summary:
      "How to design your benchmark, collect evidence and review another team’s application.",
  },
  {
    file: "specifications/solo.md",
    label: "Solo projects",
    phase: "solo",
    sequence: "",
    slug: "solo",
    summary: "How to work independently with instructor approval.",
  },
  {
    file: "specifications/spring_2027_deadlines.md",
    label: "Deliverables and deadlines",
    phase: "deadlines",
    sequence: "",
    slug: "deadlines",
    summary:
      "Spring 2027 team and individual hand-ins, deadlines and late-submission policy.",
  },
];
const demoScriptIncludes = demoCatalog;

await validateDemoAnchors();
const statechartDiagramHtml = renderStatechartDiagram();
const bookDiagramHtml = renderBookDiagrams();

await rm(buildDir, { recursive: true, force: true });
await mkdir(buildDir, { recursive: true });

// Overlap both exporters with site compilation, but stagger the two disk-heavy
// npm installs. Capture early failures until the study output is needed.
stageStart = reportStage("setup");
const slideStart = stageStart;
const slides = withSlideCache(root, () =>
  readLectureBundle(path.join(root, "slides")),
).finally(() => reportStage("slide export", slideStart));
const studyOutput = path.join(buildDir, "learn/pilot");
const studyExport = Promise.allSettled([
  slides.then(() => {
    const studyStart = performance.now();
    return withStudyCache(root, studyOutput, () =>
      buildStudy(root, studyOutput),
    ).finally(() => reportStage("self-study export", studyStart));
  }),
]);

await compileSiteStylesheet("styles.css");
await compileSiteStylesheet("search/style.css");
await compileSiteStylesheet("styles/case-studies.css");
await compileSiteStylesheet("styles/demos.css");
await compileSiteStylesheet("styles/feedback-admin.css");
await compileSiteStylesheet("styles/project.css");
await compileSiteStylesheet("styles/course.css");
await compileSiteBundle("scripts/course.ts", "course.js", "CourseWorkspace");
await compileSiteScript("scripts/theme.ts", "theme.js");
await compileSiteScript("scripts/search.ts", "search/search.js");
await compileSiteBundle("scripts/account.ts", "account.js", "BookAccount");
await compileSiteBundle(
  "scripts/notebook-recovery.ts",
  "notebook-recovery.js",
  "NotebookRecovery",
);
await compileSiteBundle(
  "scripts/learning-workspace.ts",
  "learning-workspace.js",
  "BookLearningWorkspace",
);
await compileSiteBundle(
  "scripts/learning-loader.ts",
  "learning-loader.js",
  "BookLearningLoader",
  {
    __LEARNING_WORKSPACE_URL__: JSON.stringify(
      assets.url("/learning-workspace.js"),
    ),
  },
);
await compileSiteBundle("scripts/book-nav.ts", "book-nav.js", "BookNavigation");
await compileSiteBundle("scripts/concepts.ts", "concepts.js", "BookConcepts");
await compileSiteBundle(
  "scripts/toc-highlight.ts",
  "toc-highlight.js",
  "BookToc",
);
await compileSiteBundle("scripts/comments.ts", "comments.js", "BookFeedback");
await compileSiteBundle(
  "scripts/deadlines.ts",
  "deadlines.js",
  "CourseDeadlines",
);
await compileSiteBundle(
  "scripts/feedback-admin.ts",
  "feedback-admin.js",
  "BookFeedbackAdmin",
);
await compileSiteScript("scripts/demo-anchors.ts", "demo-anchors.js");
await compileSiteScript(
  "scripts/event-retry-figure.ts",
  "event-retry-figure.js",
);
await compileSiteBundle(
  "scripts/incident-investigation.ts",
  "incident-investigation.js",
  "IncidentInvestigation",
);
await compileSiteBundle(
  "scripts/statechart-boundary-demo.ts",
  "statechart-boundary-demo.js",
  "StatechartBoundaryDemo",
);
await compileSiteScript(
  "scripts/acid-transaction-lab.ts",
  "acid-transaction-lab.js",
);
await compileSiteScript("scripts/cache-control-lab.ts", "cache-control-lab.js");
await compileSiteScript(
  "scripts/web-architecture-lens.ts",
  "web-architecture-lens.js",
);
await compileSiteScript(
  "scripts/benchmark-simulation-demo.ts",
  "benchmark-simulation-demo.js",
);
await compileSiteScript(
  "scripts/browser-performance-workbench.ts",
  "browser-performance-workbench.js",
);
await compileSiteScript("scripts/scalability-laws.ts", "scalability-laws.js");
await compileSiteBundle(
  "scripts/exercises.ts",
  "exercises.js",
  "BookExercises",
);
await compileSiteScript("scripts/otel-trace-demo.ts", "otel-trace-demo.js");
await compileSiteScript(
  "scripts/fleet-trace-debugger.ts",
  "fleet-trace-debugger.js",
);
await compileSiteScript(
  "scripts/saturation-boundary-demo.ts",
  "saturation-boundary-demo.js",
);
await compileSiteBundle(
  "scripts/orchestration-demo.ts",
  "vendor/orchestration-demo.js",
  "OrchestrationDemo",
);
await compileSiteScript(
  "scripts/orchestration-demo-loader.ts",
  "orchestration-demo-loader.js",
  {
    __ORCHESTRATION_DEMO_URL__: JSON.stringify(
      assets.url("/vendor/orchestration-demo.js"),
    ),
  },
);
await compileSiteScript(
  "scripts/durable-retry-demo.ts",
  "durable-retry-demo.js",
);
await compileSiteScript("scripts/cap-partition-lab.ts", "cap-partition-lab.js");
await compileSiteScript(
  "scripts/latency-budget-demo.ts",
  "latency-budget-demo.js",
);
if (includeEditor) {
  await compileSiteScript("scripts/editor.ts", "editor.js");
  await compileSiteScript("scripts/dev-reload.ts", "dev-reload.js");
  await copyEditorAssets();
  await assets.publish("vendor/easymde/easymde.min.css");
  await assets.publish("vendor/easymde/easymde.min.js");
}

stageStart = reportStage("asset compilation");
const publishedChapterSet = new Set(publishedChapterFiles);
const partMetadata = getPartMetadata(config.parts || []);
const visualStart = stageStart;
const conceptVisuals = Promise.allSettled([
  writeConceptVisuals(
    root,
    buildDir,
    overview,
    siteUrl,
    bookDiagramHtml,
    figures,
  ).finally(() => reportStage("concept visuals", visualStart)),
]);
const [loaded] = await chapterLoad;
if (loaded.status === "rejected") throw loaded.reason;
const chapters = loaded.value;
stageStart = reportStage("waiting for chapters");
const { renderMarkdown, finish: finishMarkdown } = await markdownCache;
const chapterByFile = new Map(
  chapters.map((chapter) => [chapter.file, chapter]),
);
const partPages = await Promise.all(
  partMetadata.parts
    .filter((part) => part.file)
    .map((part) => getPartPage(part)),
);
const bookPages = buildBookPages({
  chapters,
  partPages,
  parts: partMetadata.parts,
});
const projectGuides = await Promise.all(
  (config.projectGuides || []).map(async ({ file, url }) => ({
    ...(await readBookSource(file)),
    collection: path.posix.dirname(url).slice(1),
    kind: "guide",
    label: "Optional project guide",
    number: "",
    slug: path.basename(url),
    url,
  })),
);
const readingPages = [...bookPages, ...projectGuides];
const indexChapters = await Promise.all(
  allChapterFiles.map(async (file, index) => {
    const chapter = await getChapter(file, index);
    const published = publishedChapterSet.has(file);

    return {
      ...chapter,
      ariaDisabled: published ? null : "true",
      className: published ? "is-published" : "is-unpublished",
      published,
      status: published ? "" : "Coming soon",
      url: published ? chapter.url : null,
      part: partMetadata.byChapter.get(file) || null,
    };
  }),
);
const indexPartPages = await Promise.all(
  partMetadata.parts
    .filter((part) => part.file)
    .map(async (part) => ({
      ...(await getPartPage(part)),
      className: "is-published",
      published: true,
      status: "",
    })),
);
const projectSpecifications = await Promise.all(
  projectSpecificationDefinitions.map(async (definition) => {
    const source = await readFile(path.join(root, definition.file), "utf8");
    const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim() || definition.label;
    const url = definition.slug ? `/project/${definition.slug}/` : "/project/";

    return {
      ...definition,
      downloadUrl: `/project/source/${definition.phase === "common" ? "common-project" : definition.phase}.md`,
      source: definition.runNote
        ? source.replace(
            /^# .+$/m,
            (heading) => `${heading}\n\n${definition.runNote}`,
          )
        : source,
      title,
      url,
    };
  }),
);
const caseStudies = await Promise.all(
  (config.caseStudies || []).map(async (definition) => {
    const source = await readFile(path.join(root, definition.file), "utf8");
    const title =
      source.match(/^#\s+(.+)$/m)?.[1]?.trim() ||
      titleFromFilename(definition.file);

    return {
      ...definition,
      source,
      title,
      url: `/case-studies/${definition.slug}/`,
    };
  }),
);
const openGraph = createOpenGraphWriter({
  pngCache: cards,
  author: config.author.name,
  buildDir,
  domain: config.domain,
  siteTitle: config.title,
  cacheDir:
    process.env.CI || process.env.WORKERS_CI
      ? undefined
      : path.join(root, ".local/open-graph"),
});
const publicPassages: BookPassage[] = [];
const renderer = createSiteRenderer({
  caseStudies,
  chapters,
  config,
  indexChapters,
  indexPartPages,
  partMetadata,
  templates,
  assetUrl: assets.url,
  learningScript: "/learning-loader.js",
  bookNavigationScript: `<script>${await readFile(path.join(buildDir, "book-nav.js"), "utf8")}</script>`,
  onOpenGraphCard: openGraph.add,
});

for (const guide of [
  {
    route: "agents",
    file: "external-agent-setup.md",
    title: "Explore with your own agent",
    description:
      "Connect your agent to the public book MCP server, or start with the Markdown guide.",
  },
  {
    route: "diary",
    file: "course-diary.md",
    title: "Keep a course diary in Obsidian",
    description:
      "Open the starter vault, keep passages beside your lecture notes and choose evidence for your phase portfolio.",
  },
  {
    route: "notebook/setup",
    file: "learning-companion-setup.md",
    scripts: ["/notebook-recovery.js"],
    title: "Teaching assistant setup and Notebook recovery",
    description:
      "Connect the book’s teaching assistant, configure your provider or export an existing course Notebook.",
  },
]) {
  const source = await readFile(path.join(root, "docs", guide.file), "utf8");
  const { content } = renderMarkdown(
    source,
    { number: "" },
    bibliographySource,
  );
  await writePage(
    `${guide.route}/index.html`,
    renderer.renderLayout({
      title: `${guide.title} - ${config.title}`,
      description: guide.description,
      currentUrl: `/${guide.route}/`,
      scripts: guide.scripts ?? [],
      children: `<main id="content" class="chapter-main guide-main"><article class="prose">${content}</article></main>`,
    }),
  );
}

stageStart = reportStage("reading sources and guides");
const { pages: slidePages, styles: slideStyles } = await slides;
stageStart = reportStage("waiting for slides");
await writePage(
  "slides/studio/course.css",
  [
    await readFile(path.join(root, "site/styles/theme.css"), "utf8"),
    await readFile(path.join(root, "slides/reading.css"), "utf8"),
  ].join("\n"),
);
for (const [name, css] of Object.entries(slideStyles)) {
  await writePage(`slides/studio/${name}`, css);
}
for (const page of slidePages) {
  if (page.studioPdf) {
    await writePage(`${page.url.slice(1)}index.html`, page.content);
    await copyFile(
      path.join(root, "output/pdf/lectures", page.studioPdf),
      path.join(buildDir, page.url.slice(1), "slides.pdf"),
    );
    continue;
  }
  await writePage(
    `${page.url.slice(1)}index.html`,
    renderer.renderLayout({
      title: `${page.title} - ${config.title}`,
      description: "Course materials for lecture preparation and review.",
      currentUrl: page.url,
      scripts: developmentScripts,
      children: `<main id="content" class="chapter-main guide-main"><article class="prose lecture-slides">${page.content}</article></main>`,
    }),
  );
}

for (const [index, page] of readingPages.entries()) {
  const rendered = renderMarkdown(page.source, page, bibliographySource);
  publicPassages.push(...extractBookPassages(rendered.content, page, siteUrl));
  rendered.content = injectBookDiagrams(rendered.content, bookDiagramHtml);
  rendered.content = injectStatechartDiagram(rendered.content);
  rendered.content = attachConceptIndex(rendered.content, page.url);
  const previous = page.kind === "guide" ? undefined : bookPages[index - 1];
  const next = bookPages[index + 1];
  const pageScripts = [
    ...readingScripts,
    "/concepts.js",
    ...(page.source.includes('import "exercise:') ? ["/exercises.js"] : []),
    ...(hasDemoInclude(page.source) ? ["/demo-anchors.js"] : []),
    ...getDemoScriptsForSource(page.source),
    ...(page.source.includes("::label[investigate-an-incident]")
      ? ["/incident-investigation.js"]
      : []),
    ...(page.source.includes('import "site/includes/event-retry-figure.html"')
      ? ["/event-retry-figure.js"]
      : []),
    ...(includeEditor ? editorScripts : []),
    ...developmentScripts,
  ];
  const pageStylesheets = [
    ...(hasDemoInclude(page.source) ? [demoStylesheet] : []),
    ...(includeEditor ? ["/vendor/easymde/easymde.min.css"] : []),
  ];
  await writePage(
    `${page.collection}/${page.slug}/index.html`,
    renderer.renderLayout({
      title:
        page.title === config.title
          ? config.title
          : `${page.title} - ${config.title}`,
      description: config.description,
      currentUrl: page.url,
      stylesheets: pageStylesheets,
      scripts: pageScripts,
      children: renderer.renderBookPage({ page, rendered, previous, next }),
    }),
  );
}

stageStart = reportStage("slides and readings");
const [layout] = await overviewResult;
if (layout.status === "rejected") throw layout.reason;
stageStart = reportStage("waiting for concept layout");
await writePage(
  "concepts/index.html",
  renderer.renderLayout({
    title: `Concept explorer - ${config.title}`,
    description:
      "Explore concepts across the whole book: definitions, assumptions, examples, and explained connections.",
    currentUrl: "/concepts/",
    scripts: ["/concepts.js", ...developmentScripts],
    children: renderConceptPage(layout.value, siteUrl),
  }),
);

await writePage("concepts/library.html", renderConceptLibrary());
const exportedGraph = exportConceptGraph(siteUrl, config.title);
stageStart = reportStage("concept pages");
await writePage(
  "concepts/graph.json",
  JSON.stringify(exportedGraph, null, 2) + "\n",
);
await writePage("concepts/graph.md", renderConceptGraphMarkdown(exportedGraph));
await writePage(
  "concepts/agent-guide.md",
  renderConceptAgentGuide(exportedGraph),
);
await writePage("llms.txt", renderConceptAgentIndex(exportedGraph));

await writePage(
  "explore/index.html",
  renderer.renderLayout({
    title: `Questions to explore - ${config.title}`,
    description:
      "Optional starting points for investigating your course tasks with your agent and the concept graph.",
    currentUrl: "/explore/",
    scripts: developmentScripts,
    children: renderExplorationIndex(siteUrl),
  }),
);
await writePage(
  "explore/index.json",
  JSON.stringify(
    { schemaVersion: 1, explorations: exportedGraph.explorations },
    null,
    2,
  ) + "\n",
);
for (const activity of exportExplorations(siteUrl)) {
  const source = await readFile(
    path.join(root, "explorations", `${activity.id}.md`),
    "utf8",
  );
  const discussion = await readFile(
    path.join(root, "explorations", `${activity.id}.discussion.md`),
    "utf8",
  );
  await writePage(
    `explore/${activity.id}/agent.md`,
    renderExplorationAgentStart(activity, source, siteUrl),
  );
  await writePage(
    `explore/${activity.id}/discussion.md`,
    renderExplorationDiscussion(activity, discussion, siteUrl),
  );
  await writePage(
    `explore/${activity.id}/index.html`,
    renderer.renderLayout({
      title: `${activity.title} - ${config.title}`,
      description: activity.summary,
      currentUrl: `/explore/${activity.id}/`,
      scripts: ["/concepts.js", ...developmentScripts],
      children: renderExplorationPage(
        activity,
        renderMarkdown(source, { number: "" }, bibliographySource).content,
        renderMarkdown(discussion, { number: "" }, bibliographySource).content,
      ),
    }),
  );
}

await writePage(
  "index.html",
  renderer.renderLayout({
    title: config.title,
    description: config.description,
    currentUrl: "/",
    scripts: developmentScripts,
    children: renderer.renderHome(),
  }),
);

await writePage(
  "contents/index.html",
  renderer.renderLayout({
    title: `Book contents - ${config.title}`,
    description:
      "Browse the introduction, chapters, and appendices in reading order.",
    currentUrl: "/contents/",
    scripts: developmentScripts,
    children: renderer.renderBookContents(),
  }),
);

await writePage(
  "admin/feedback/index.html",
  renderer.renderLayout({
    title: `Reader feedback - ${config.title}`,
    description:
      "Review feedback on the book, project briefs and case studies.",
    currentUrl: "/admin/feedback/",
    stylesheets: ["/styles/feedback-admin.css"],
    scripts: ["/feedback-admin.js", ...developmentScripts],
    children: renderFeedbackAdminPage(),
  }),
);

for (const [destination, admin] of [
  ["course", false],
  ["admin/courses", true],
]) {
  const pageTitle = admin
    ? "Course administration"
    : "Course submissions and grades";
  await writePage(
    `${destination}/index.html`,
    renderer.renderLayout({
      title: `${pageTitle} - ${config.title}`,
      description: admin
        ? "Course submissions, peer review assignments, private portfolios and assessment."
        : "Submit your work and view your grades for Aalto’s spring 2027 course in MyCourses.",
      currentUrl: `/${destination}/`,
      stylesheets: ["/styles/course.css"],
      scripts: ["/course.js", ...developmentScripts],
      children: `<main id="content" class="course-shell" data-course-app data-admin="${admin}">
      <div class="course-masthead"><p class="course-eyebrow">Elements of Scalable Web Development</p>
      <h1>${pageTitle}</h1></div>
      <p data-course-notice role="status" aria-live="polite" hidden></p>
      <div data-course-content>${
        admin
          ? "<noscript>Enable JavaScript to use the course workspace.</noscript>"
          : `<p>For Aalto’s spring 2027 course, one teammate submits the group project in MyCourses. Each student submits their own portfolio through the private individual assignment and can view their grades there.</p>
      <p><a href="/project/deadlines/">Deliverables and deadlines</a> · <a href="https://mycourses.aalto.fi/course/view.php?id=50783">Open CS-E4770 in MyCourses</a></p>
      <p>Start your group repository from the course project starter. Keep its reporting structure for all three phases. Your team can replace the supplied technical stack.</p>
      <p><a href="/downloads/project/project-starter.zip" download>Download project starter (ZIP)</a> · <a href="/diary/">Get the course diary starter</a></p>`
      }</div>
    </main>`,
    }),
  );
}

for (let index = 0; index < projectSpecifications.length; index++) {
  const specification = projectSpecifications[index];
  const rendered = renderProjectMarkdown(
    specification,
    rewriteProjectSpecificationLinks(specification.source),
  );
  publicPassages.push(
    ...extractBookPassages(rendered.content, specification, siteUrl),
  );
  rendered.content = attachConceptIndex(rendered.content, specification.url);
  const previous = projectSpecifications[index - 1];
  const next = projectSpecifications[index + 1];

  await writePage(
    specification.slug
      ? `project/${specification.slug}/index.html`
      : "project/index.html",
    renderer.renderLayout({
      title: `${specification.title} - ${config.title}`,
      description: specification.summary,
      currentUrl: specification.url,
      stylesheets: ["/styles/project.css"],
      scripts: [
        ...readingScripts,
        ...(specification.phase === "deadlines" ? ["/deadlines.js"] : []),
        "/concepts.js",
        ...developmentScripts,
      ],
      children: renderProjectPage({
        content: rendered.content,
        next,
        previous,
        specification,
        tableOfContents: rendered.tableOfContents,
      }),
    }),
  );
}

for (const edition of archivedRequirements) {
  const specifications = edition.documents.map((document) => ({
    ...projectSpecificationDefinitions.find((d) => d.file === document.file)!,
    ...document,
    title: document.source.match(/^#\s+(.+)$/m)?.[1] ?? document.document,
    downloadUrl: `${document.url}source.md`,
  }));
  for (let index = 0; index < specifications.length; index++) {
    const specification = specifications[index]!;
    const rendered = renderProjectMarkdown(
      specification,
      rewriteRequirementLinks(specification.source, edition.version),
    );
    await writePage(
      `${specification.url.slice(1)}source.md`,
      specification.source,
    );
    await writePage(
      `${specification.url.slice(1)}index.html`,
      renderer.renderLayout({
        title: `${specification.title} · requirements ${edition.version} - ${config.title}`,
        description: `Archived course requirements ${edition.version}.`,
        currentUrl: specification.url,
        stylesheets: ["/styles/project.css"],
        scripts: readingScripts,
        children: renderProjectPage({
          content: rendered.content,
          specification,
          tableOfContents: rendered.tableOfContents,
          previous: specifications[index - 1],
          next: specifications[index + 1],
          navigation: specifications,
          archivedEdition: edition.version,
        }),
      }),
    );
  }
}

await writePage(
  "case-studies/index.html",
  renderer.renderLayout({
    title: `Case studies - ${config.title}`,
    description:
      "How Thesis Journey Tracker narrowed its scope and why Kirjolab’s editor became hard to change.",
    currentUrl: "/case-studies/",
    stylesheets: ["/styles/case-studies.css"],
    scripts: ["/comments.js", ...developmentScripts],
    children: renderCaseStudyIndex(caseStudies),
  }),
);

for (const caseStudy of caseStudies) {
  const rendered = renderMarkdown(
    caseStudy.source,
    { number: "" },
    bibliographySource,
  );
  publicPassages.push(
    ...extractBookPassages(rendered.content, caseStudy, siteUrl),
  );
  rendered.content = injectBookDiagrams(rendered.content, bookDiagramHtml);
  rendered.content = attachConceptIndex(rendered.content, caseStudy.url);

  await writePage(
    `case-studies/${caseStudy.slug}/index.html`,
    renderer.renderLayout({
      title: `${caseStudy.title} - ${config.title}`,
      description: caseStudy.summary,
      currentUrl: caseStudy.url,
      stylesheets: ["/styles/case-studies.css"],
      scripts: [...readingScripts, "/concepts.js", ...developmentScripts],
      children: renderCaseStudyPage(caseStudy, rendered),
    }),
  );
}

const demoGalleryHeading = renderMarkdown(
  "# Demos and exercises",
  { number: "" },
  bibliographySource,
);
const demoGallery = injectStatechartDiagram(
  `${demoGalleryHeading.content}\n${resolveTrustedHtmlImports(getDemoGalleryHtml())}`,
);
await writePage(
  "demos/index.html",
  renderer.renderLayout({
    title: `Demos and exercises - ${config.title}`,
    description:
      "Explore course demos and practise with automatically checked exercises.",
    currentUrl: "/demos/",
    stylesheets: [demoStylesheet],
    scripts: [
      "/demo-anchors.js",
      "/exercises.js",
      ...getDemoScripts(demoScriptIncludes),
      ...developmentScripts,
    ],
    children: renderDemoGalleryPage(demoGallery),
  }),
);

stageStart = reportStage("remaining pages");
const markdownWrite = finishMarkdown();
await copyStaticAssets();
for (const file of ["favicon.svg", "assets/fonts/literata-v40/latin.woff2"]) {
  await copyFile(
    path.join(siteDir, file),
    path.join(buildDir, "search", path.basename(file)),
  );
}
await writePage(
  "concepts/passages.json",
  JSON.stringify(exportBookPassages(publicPassages)) + "\n",
);
await writeLabDownloads();
await writeReaderIndex(path.join(buildDir, "search/index"), publicPassages);
for (const [file, title] of [
  ["search/index.html", "Search the book"],
  ["404.html", "404 — Page not found"],
] as const) {
  await writePage(
    file,
    renderHtmlisp(templates.search, {
      title,
      notFound: file === "404.html",
      loader: assets.url("/search/search.js"),
      stylesheet: assets.url("/search/style.css"),
      themeBootstrap: renderThemeBootstrap(config.themes),
      readerSearch: templates.readerSearch,
      siteTitle: config.title,
    }),
  );
}
await writeCourseDiaryDownloads(
  root,
  path.join(buildDir, "downloads"),
  starterBookOrigin,
);
await writeProjectDownloads();
await copyProjectSpecificationSources(projectSpecifications);
stageStart = reportStage("static files, search and downloads");
const [visuals] = await conceptVisuals;
if (visuals.status === "rejected") throw visuals.reason;
stageStart = reportStage("waiting for concept visuals");
const { reused, total } = await openGraph.finish();
stageStart = reportStage(
  `waiting for Open Graph images (${reused}/${total} reused)`,
);
const [study] = await studyExport;
if (study.status === "rejected") throw study.reason;
reportStage("waiting for self-study");
await markdownWrite;
reportStage("site total", 0);

async function writePage(relativePath, content) {
  const outputPath = path.join(buildDir, relativePath);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, content, "utf8");
}

function getDemoScriptsForSource(source) {
  return getDemoScripts(
    demoScriptIncludes.filter(({ include }) => source.includes(include)),
  );
}

function getDemoScripts(demos: typeof demoCatalog) {
  return [...new Set(demos.flatMap(({ script }) => (script ? [script] : [])))];
}

function hasDemoInclude(source) {
  return demoScriptIncludes.some(({ include }) => source.includes(include));
}

function injectStatechartDiagram(source) {
  return source.replace(
    /<div\s+data-statechart-map-placeholder(?:="")?\s*><\/div>/,
    statechartDiagramHtml,
  );
}

async function validateDemoAnchors() {
  const anchorIds = new Set();

  for (const { include, title } of demoScriptIncludes) {
    const expectedId = `demo-${slugify(title)}`;
    const source = await readFile(path.join(root, include), "utf8");
    const openingSection = source.match(/<section\b[^>]*>/i)?.[0] || "";

    if (
      !openingSection.includes(`id="${expectedId}"`) ||
      !/\bdata-demo-anchor(?:\s|>|=)/.test(openingSection)
    ) {
      throw new Error(
        `${include} must give its root section data-demo-anchor and id="${expectedId}"`,
      );
    }

    if (anchorIds.has(expectedId)) {
      throw new Error(`Duplicate demo anchor: ${expectedId}`);
    }
    anchorIds.add(expectedId);
  }

  for (const [id, exercise] of Object.entries(exercises)) {
    if (exercise.demo && !anchorIds.has(exercise.demo.id)) {
      throw new Error(
        `Exercise ${id} references unavailable demo ${exercise.demo.id}; update or remove its demo association.`,
      );
    }
  }
}

function getDemoGalleryHtml() {
  const exerciseEntries = Object.entries(exercises);
  const chapterLink = (id) => {
    const chapter = chapters.find((page) =>
      page.source.includes(`import "exercise:${id}"`),
    );
    return chapter
      ? `<a href="${escapeAttribute(chapter.url)}#exercise-${escapeAttribute(id)}">Practice in the chapter →</a>`
      : "";
  };
  const categories = [
    {
      id: "reading",
      title: "Reading investigations",
    },
    {
      id: "advanced",
      title: "Optional depth",
    },
  ];
  const sections = categories
    .map((category) => {
      const cards = demoScriptIncludes
        .filter((demo) => demo.category === category.id)
        .map(({ title, include }) => {
          const demoId = `demo-${slugify(title)}`;
          const galleryId = `${demoId}-gallery`;
          const reading = chapters.find((page) =>
            page.source.includes(include),
          );
          const practice = exerciseEntries.filter(
            ([, exercise]) => exercise.demo?.id === demoId,
          );
          const links = [
            reading
              ? `<a href="${escapeAttribute(reading.url)}#${escapeAttribute(demoId)}">Read in context · ${escapeHtml(reading.title)}</a>`
              : "",
            ...practice.map(([id]) => chapterLink(id)),
          ].filter(Boolean);

          const demoImport = `{{ import "${include}" }}`;
          const exerciseImports = practice.map(
            ([id]) => `{{ import "exercise:${id}" }}`,
          );
          const pairedId = practice[0]?.[0];
          const content = pairedId
            ? `<div class="exercise-tabs" data-exercise-tabs="${escapeAttribute(pairedId)}">
<div class="exercise-tab-list"><a href="#${escapeAttribute(demoId)}">Explore</a><a href="#exercise-${escapeAttribute(pairedId)}">Practice</a></div>
${demoImport}
${exerciseImports[0]}
</div>
${exerciseImports.slice(1).join("\n")}`
            : demoImport;
          return `<section class="demo-gallery-item" id="${escapeAttribute(galleryId)}">
${content}
<footer class="demo-gallery-chapter-link">${links.join("\n")}
<button type="button" popovertarget="demo-picker">Jump to demo ↓</button></footer>
</section>`;
        })
        .join("\n\n");
      return `<section class="demo-gallery-group" id="${category.id}-demos" aria-labelledby="${category.id}-demos-title">
<header class="demo-gallery-practice-header"><h2 id="${category.id}-demos-title">${category.title}</h2></header>
${cards}
</section>`;
    })
    .join("\n\n");

  const standaloneEntries = exerciseEntries.filter(
    ([, exercise]) => !exercise.demo,
  );
  const practiceIndex = standaloneEntries
    .map(
      ([id, exercise], index) =>
        `<a href="#exercise-${escapeAttribute(id)}"><span aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>${escapeAttribute(exercise.title)}</a>`,
    )
    .join("\n");
  const standalone = standaloneEntries
    .map(([id]) => {
      const link = chapterLink(id);
      return `<div class="demo-gallery-practice-item">\n{{ import "exercise:${id}" }}\n${link ? `<div class="demo-gallery-chapter-link">${link}</div>` : ""}\n</div>`;
    })
    .join("\n");
  const demoIndex = categories
    .map((category) => {
      const links = demoScriptIncludes
        .filter((demo) => demo.category === category.id)
        .map(
          ({ title }) =>
            `<li><a href="#demo-${slugify(title)}">${escapeHtml(title)}</a></li>`,
        )
        .join("\n");
      return `<div><strong>${category.title}</strong><ul>${links}</ul></div>`;
    })
    .join("\n");
  return `<p class="demo-gallery-lede">Answers in a demo’s Practice tab carry over to the chapter.</p>
<div class="demo-gallery-jumps">
<details class="demo-gallery-index"><summary>Find a demo (${demoScriptIncludes.length})</summary>
<nav aria-label="Find a demo">${demoIndex}</nav></details>
<a href="#more-practice">More practice</a>
<a href="/downloads/labs/course-workspace.zip">Download the local exercise workspace</a>
</div>

${sections}
<nav id="demo-picker" popover aria-label="Jump to demo">
<button type="button" popovertarget="demo-picker" popovertargetaction="hide">Close</button>
${demoIndex}</nav>
<section class="demo-gallery-practice" id="more-practice" aria-labelledby="more-practice-title">
<header class="demo-gallery-practice-header">
<p class="demo-gallery-practice-kicker">${standaloneEntries.length} exercises</p>
<h2 id="more-practice-title">More practice</h2>
<p>Check your answers here or continue in the chapter.</p>
</header>
<nav class="demo-gallery-practice-index" aria-label="More practice exercises">
${practiceIndex}
</nav>
${standalone}
</section>
`;
}

function renderDemoGalleryPage(content) {
  return `<main class="demo-gallery-page" id="content">
<article class="prose demo-gallery-prose">
${content}
</article>
</main>`;
}

function renderFeedbackAdminPage() {
  const pages = [
    ...readingPages,
    ...projectSpecifications.map(({ title, url }) => ({
      title: `Project · ${title}`,
      url,
    })),
    ...archivedRequirements.flatMap(({ version, documents }) =>
      documents.map(({ document, url }) => ({
        title: `Project · ${projectSpecificationDefinitions.find((brief) => brief.phase === document).label} (${version})`,
        url,
      })),
    ),
    { title: "Case studies", url: "/case-studies/" },
    ...caseStudies.map(({ title, url }) => ({ title: `Case · ${title}`, url })),
  ];
  const keys = new Set<string>();
  const chapterData = JSON.stringify(
    pages.map(({ title, url }) => {
      const slug = feedbackPageKey(url);
      if (!slug) throw new Error(`Invalid feedback page URL: ${url}`);
      if (keys.has(slug))
        throw new Error(`Duplicate feedback page key: ${slug}`);
      keys.add(slug);
      return { slug, title, url };
    }),
  ).replaceAll("<", "\\u003c");

  return `<main class="feedback-admin-page" id="content" data-feedback-admin>
  <section class="feedback-admin-hero" aria-labelledby="feedback-admin-title">
    <div>
      <p class="feedback-admin-eyebrow">Book administration</p>
      <h1 id="feedback-admin-title">Reader feedback</h1>
      <p>Review open issues, resolve the ones that have been handled, and keep the archive available when earlier context matters.</p>
    </div>
    <div class="feedback-admin-identity" data-feedback-admin-identity role="status" aria-live="polite">
      Checking access&hellip;
    </div>
  </section>

  <section class="feedback-admin-access" data-feedback-admin-access aria-live="polite">
    <p>Loading feedback&hellip;</p>
  </section>

  <div data-feedback-admin-dashboard hidden>
    <section class="feedback-admin-metrics" aria-label="Feedback summary">
      <article>
        <span>Open</span>
        <strong data-feedback-metric="open">0</strong>
        <small>Awaiting review</small>
      </article>
      <article>
        <span>All feedback</span>
        <strong data-feedback-metric="total">0</strong>
        <small>Across all pages</small>
      </article>
      <article>
        <span>Archived</span>
        <strong data-feedback-metric="resolved">0</strong>
        <small>Resolved issues</small>
      </article>
      <article>
        <span>Active pages</span>
        <strong data-feedback-metric="chapters">0</strong>
        <small>With responses</small>
      </article>
    </section>

    <div class="feedback-admin-workspace">
      <form class="feedback-admin-filters" data-feedback-filters>
        <div class="feedback-filter-heading">
          <p class="feedback-admin-eyebrow">Review queue</p>
          <button type="reset">Clear filters</button>
        </div>
        <label class="feedback-search-field">
          <span>Search</span>
          <input type="search" name="query" placeholder="Comment, author, or page" autocomplete="off" />
        </label>
        <div class="feedback-filter-grid">
          <label>
            <span>Status</span>
            <select name="status">
              <option value="open">Open issues</option>
              <option value="resolved">Archive</option>
              <option value="all">All feedback</option>
              <option value="hidden">Hidden</option>
              <option value="featured">Featured</option>
            </select>
          </label>
          <label>
            <span>Category</span>
            <select name="category">
              <option value="all">All categories</option>
            </select>
          </label>
          <label>
            <span>Page</span>
            <select name="chapter">
              <option value="all">All pages</option>
            </select>
          </label>
        </div>
      </form>

      <section class="feedback-admin-results" aria-labelledby="feedback-results-title">
        <div class="feedback-results-heading">
          <div>
            <p class="feedback-admin-eyebrow">Current view</p>
            <h2 id="feedback-results-title" data-feedback-result-summary>Open issues</h2>
          </div>
          <a href="/">Back to the book</a>
        </div>
        <p class="feedback-admin-action-status" data-feedback-action-status role="status" aria-live="polite"></p>
        <div class="feedback-admin-list" data-feedback-list aria-live="polite"></div>
      </section>
    </div>
  </div>

  <script type="application/json" id="feedback-chapter-data">${chapterData}</script>
</main>`;
}

function renderProjectPage({
  content,
  next,
  previous,
  specification,
  tableOfContents,
  navigation = projectSpecifications,
  archivedEdition,
}) {
  const isProjectBrief = specification.phase !== "deadlines";
  const introduction = specification.phase === "introduction";
  const downloads = renderHtmlisp(templates.projectDownloads, {
    showWorkspaces: !archivedEdition && isProjectBrief && !introduction,
    isProjectBrief,
    downloadUrl: specification.downloadUrl,
    starterLabel: archivedEdition
      ? "Reporting templates"
      : "Required reporting structure",
  });
  return renderHtmlisp(templates.projectPage, {
    content: archivedEdition
      ? content
      : content.replace(introduction ? "</p>" : "</h1>", `$&${downloads}`),
    downloads: archivedEdition ? downloads : "",
    showDocumentHeader: isProjectBrief && !!archivedEdition,
    feedbackKey: feedbackPageKey(specification.url),
    movedSections: archivedEdition
      ? ""
      : renderMovedProjectSections(specification.phase),
    nextLink: renderProjectPaginationLink(next, "Next brief"),
    phase: specification.phase,
    navigation: renderer.renderNavigation({
      label: "Project navigation",
      contentsHeading: "Project briefs",
      contentsClass: "project-index",
      contents: renderProjectNavigation(specification, navigation),
      outlineHeading: isProjectBrief ? "In this brief" : "On this page",
      tableOfContents,
    }),
    projectStatus: archivedEdition
      ? `Archived requirements ${archivedEdition}`
      : "Canonical brief",
    projectSequence: specification.sequence,
    projectSummary: specification.summary,
    projectTitle: specification.label,
    previousLink: renderProjectPaginationLink(previous, "Previous brief"),
  });
}

// Only a requested bookmark into an earlier brief displays its new destination.
function renderMovedProjectSections(phase) {
  if (phase === "introduction") {
    // URL fragments never reach the server. Keep old contract bookmarks usable.
    const anchors = [
      "common-project-specification",
      "4-common-acceptance-scenarios",
      "3-required-behavior",
      "where-your-design-can-differ",
      "5-technical-freedom-and-experimentation",
      "what-to-compare-in-each-phase",
    ];
    const destinations = [
      [
        "show-one-item-from-start-to-finish",
        "contract/#define-what-your-application-promises",
        "common contract",
      ],
      ...anchors.map((id) => [id, `contract/#${id}`, "common contract"]),
      ["your-learning-diary", "learning-diary/", "learning diary guide"],
      [
        "what-should-we-record",
        "procedures/#submit-one-evidence-bundle-per-phase",
        "evidence instructions",
      ],
      [
        "record-assistance-and-acceptance-evidence",
        "procedures/#effort-and-execution",
        "evidence instructions",
      ],
      [
        "follow-external-contribution-policies",
        "procedures/#external-contributions",
        "external contribution guidelines",
      ],
      [
        "browse-other-groups-submissions",
        "procedures/#submit-one-evidence-bundle-per-phase",
        "submission instructions",
      ],
    ];
    return (
      destinations
        .map(
          ([id, path, title]) =>
            `<p class="project-moved-section" id="${id}">This section moved to the <a href="/project/${path}">${title}</a>.</p>`,
        )
        .join("\n") + renderMovedProjectSections("common")
    );
  }
  const soloSections = {
    common: [
      ["solo-engineering-session", "engineering-session"],
      ["solo-audit-arrangements", "peer-review"],
    ],
    procedures: [
      ["solo-audit-arrangements", "peer-review"],
      ["solo-review-arrangements", "peer-review"],
    ],
    establish: [["solo-route", "establish"]],
    challenge: [["solo-route", "challenge"]],
    compare: [["solo-route", "compare"]],
  };
  const soloLinks = (soloSections[phase] ?? []).map(
    ([id, anchor]) =>
      `<p class="project-moved-section" id="${id}">This section moved to <a href="/project/solo/#${anchor}">Solo projects</a>.</p>`,
  );
  const sectionsByPhase = {
    common: [
      [
        "Working as a three-person team",
        "working-as-a-three-person-team",
        "rotate-responsibility-and-hand-over-context",
      ],
      ["Shared engineering sessions", "shared-engineering-sessions"],
      [
        "Set up a reproducible build",
        "6-minimum-project-harness",
        "maintained-specifications-and-decision-records",
      ],
      ["Explain your architecture", "ownership-card"],
      [
        "Measure the application",
        "7-shared-runtime-workload-and-progressive-scalability-analysis",
        "7-1-shared-baseline-workload",
      ],
      [
        "Investigate one pressure across builds",
        "7-2-progressive-pressure-analysis",
      ],
      ["Explain your pressure test", "pressure-record-template"],
      [
        "Arrival-controlled overload and recovery",
        "7-3-arrival-controlled-overload-and-recovery",
      ],
      [
        "Start each implementation fresh",
        "8-permitted-transfer-between-implementations",
      ],
      [
        "Submit one evidence bundle per phase",
        "9-common-submission-bundle-and-comparable-evidence",
      ],
      ["Development setup", "9-1-development-setup"],
      ["Effort and execution", "9-2-effort-and-execution"],
      ["Product evidence", "9-3-product-evidence"],
      ["Engineering explanation", "9-4-engineering-explanation"],
      ["Package the source", "9-5-package-the-source"],
      [
        "Review another team’s application",
        "10-bounded-cross-team-audit",
        "10-1-change-probe-protocol",
        "10-2-friction-report",
      ],
    ],
    procedures: [
      [
        "Review another team’s application",
        "audit-another-build",
        "change-probe-protocol",
        "friction-report",
      ],
    ],
    compare: [
      ["Import a fleet trace", "optional-import-the-trace-into-c"],
      [
        "Run a matched single-agent and fleet probe",
        "optional-run-a-matched-single-agent-fleet-probe",
      ],
      ["Compare model assignments", "optional-compare-model-assignments"],
    ],
  };
  return (sectionsByPhase[phase] ?? [])
    .flatMap(([title, ...oldIds]) =>
      oldIds.map(
        (id) =>
          `<p class="project-moved-section" id="${id}">This section moved to Project procedures. <a href="/project/procedures/#${slugify(title)}">${title}</a></p>`,
      ),
    )
    .concat(soloLinks)
    .join("\n");
}

function renderCaseStudyIndex(caseStudyEntries) {
  const caseStudyCards = caseStudyEntries
    .map(
      (caseStudy) => `<li>
  <a href="${escapeAttribute(caseStudy.url)}">${escapeHtml(caseStudy.title)}</a>
  ${renderMarkdown(caseStudy.summary, { number: "" }).content}
</li>`,
    )
    .join("\n");

  return renderHtmlisp(templates.caseStudyIndex, {
    caseStudyCards,
    feedbackKey: feedbackPageKey("/case-studies/"),
  });
}

function renderCaseStudyPage(caseStudy, rendered) {
  return renderHtmlisp(templates.caseStudyPage, {
    feedbackKey: feedbackPageKey(caseStudy.url),
    navigation: renderer.renderNavigation({
      label: "Case study navigation",
      contentsHeading: "Case study",
      contentsClass: "case-study-context",
      contents: `<a href="/case-studies/">All case studies</a>
        <a href="${escapeAttribute(caseStudy.repositoryUrl)}">View source project</a>`,
      outlineHeading: "In this case",
      tableOfContents: rendered.tableOfContents,
    }),
    content: rendered.content,
  });
}

function renderProjectNavigation(
  current,
  specifications = projectSpecifications,
) {
  const links = specifications
    .filter(
      (item) =>
        current.phase !== "introduction" ||
        item.phase !== "solo" ||
        current.source.includes("](solo.md)"),
    )
    .map((specification) => {
      const ariaCurrent =
        specification.url === current.url ? ' aria-current="page"' : "";

      return `<li><a href="${escapeAttribute(specification.url)}"${ariaCurrent}>
  <span>${escapeHtml(specification.sequence)}</span>
  <strong>${escapeHtml(specification.label)}</strong>
</a></li>`;
    })
    .join("\n");
  return `<ol>${links}</ol>`;
}

function renderProjectPaginationLink(specification, direction) {
  if (!specification) {
    return "";
  }

  return `<a href="${escapeAttribute(specification.url)}"><span>${escapeHtml(direction)}</span><strong>${escapeHtml(specification.label)}</strong></a>`;
}

function renderProjectMarkdown(specification, source) {
  // Put optional help beside the task while preserving each edition's signed-off source.
  if (specification.phase === "introduction") {
    source = source.replace(
      "[Appendix D's review of contribution policies](/appendices/agent-system-security/#external-contribution-policies)",
      "[The contribution-policy guide](/appendices/agent-system-security/#external-contribution-policies)",
    );
  }
  if (specification.phase === "compare") {
    source = source.replace(
      /^### Validate one realistic deployment$/m,
      "$&\n\nFor help choosing a host and checking data after a restart, see the [optional hosting guide](/appendices/hosting/).",
    );
  }
  return renderMarkdown(source, { number: "" }, bibliographySource);
}

function rewriteProjectSpecificationLinks(source) {
  const urlByFilename = new Map(
    projectSpecificationDefinitions.map((definition) => [
      path.basename(definition.file),
      definition.slug ? `/project/${definition.slug}/` : "/project/",
    ]),
  );

  return source.replace(
    /\]\(([^()/#]+\.md)(#[^)]*)?\)/g,
    (match, filename, fragment = "") =>
      urlByFilename.has(filename)
        ? `](${urlByFilename.get(filename)}${fragment})`
        : match,
  );
}

async function compileSiteStylesheet(sourceRelativePath) {
  const outputPath = path.join(buildDir, sourceRelativePath);
  const sourcePath = path.join(siteDir, sourceRelativePath);
  const source = await inlineCssImports(sourcePath);

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, source, "utf8");
  await assets.publish(sourceRelativePath);
}

async function inlineCssImports(sourcePath, seen = new Set()) {
  if (seen.has(sourcePath)) {
    throw new Error(`Circular CSS import: ${sourcePath}`);
  }

  seen.add(sourcePath);

  const source = await readFile(sourcePath, "utf8");
  const lines = await Promise.all(
    source.split("\n").map(async (line) => {
      const match = line.match(/^@import\s+"(.+)"\s*;$/);

      if (!match) {
        return line;
      }

      const importPath = path.resolve(path.dirname(sourcePath), match[1]);

      return inlineCssImports(importPath, seen);
    }),
  );

  seen.delete(sourcePath);

  return lines.join("\n");
}

async function compileSiteScript(
  sourceRelativePath,
  outputRelativePath,
  define: Record<string, string> = {},
) {
  const sourcePath = path.join(siteDir, sourceRelativePath);
  const outputPath = path.join(buildDir, outputRelativePath);
  const source = await readFile(sourcePath, "utf8");
  const result = await transformWithOxc(source, sourcePath, {
    lang: "ts",
    define,
    target: browserTargets,
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, result.code, "utf8");
  await assets.publish(outputRelativePath);
}

async function compileSiteBundle(
  sourceRelativePath,
  outputRelativePath,
  globalName,
  define: Record<string, string> = {},
) {
  await viteBuild({
    configFile: false,
    logLevel: "warn",
    define,
    build: {
      target: browserTargets,
      outDir: buildDir,
      emptyOutDir: false,
      sourcemap: false,
      lib: {
        entry: path.join(siteDir, sourceRelativePath),
        formats: ["iife"],
        name: globalName,
        fileName: () => outputRelativePath,
      },
    },
  });
  await assets.publish(outputRelativePath);
}

function getAllConfiguredChapterFiles(config) {
  const files = [...(config.chapters || [])];

  for (const part of config.parts || []) {
    files.push(...(part.chapters || []));
  }

  return [...new Set(files)];
}

async function readBookSource(file) {
  const [source, gitDates] = await Promise.all([
    readFile(path.join(root, file), "utf8"),
    getGitFileDates(root, file),
  ]);
  const title =
    source.match(/^#\s+(.+)$/m)?.[1]?.trim() || titleFromFilename(file);
  return { ...gitDates, file, title, source };
}

async function getChapter(file, index) {
  const appendixMatch = path.basename(file).match(/^([A-Z])_/);
  const isAppendix = Boolean(appendixMatch);
  const chapterNumber = appendixMatch?.[1] || chapterNumberFromFilename(file);
  const slug =
    chapterNumber === "0" || index === 0
      ? "introduction"
      : path
          .basename(file, ".md")
          .replace(/^(?:\d+|[A-Z])_/, "")
          .replaceAll("_", "-");

  return {
    ...(await readBookSource(file)),
    index,
    collection: isAppendix ? "appendices" : "chapters",
    kind: isAppendix ? "appendix" : "chapter",
    label: isAppendix
      ? `Appendix ${chapterNumber}`
      : chapterNumber === "0"
        ? "Introduction"
        : `Chapter ${chapterNumber}`,
    number: chapterNumber,
    slug,
    url: isAppendix ? `/appendices/${slug}/` : `/chapters/${slug}/`,
  };
}

async function getPartPage(part) {
  const source = await readFile(path.join(root, part.file), "utf8");
  const fallbackTitle = part.title || titleFromFilename(part.file);
  const firstHeading = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const title = firstHeading || fallbackTitle;
  const slug = path
    .basename(part.file, ".md")
    .replace(/^\d+_/, "")
    .replaceAll("_", "-");

  return {
    file: part.file,
    collection: "parts",
    kind: "part",
    label: part.number ? `Part ${part.number}` : part.title,
    number: part.number,
    slug,
    title,
    source,
    url: `/parts/${slug}/`,
  };
}

function buildBookPages({ chapters, partPages, parts }) {
  const pages = chapters.filter((chapter) => chapter.number === "0");
  const partPageByFile = new Map(partPages.map((page) => [page.file, page]));

  for (const part of parts) {
    const partPage = part.file ? partPageByFile.get(part.file) : null;

    if (partPage) {
      pages.push(partPage);
    }

    for (const chapterFile of part.chapters) {
      const chapter = chapterByFile.get(chapterFile);

      if (chapter) {
        pages.push(chapter);
      }
    }
  }

  for (const chapter of chapters) {
    if (!pages.includes(chapter)) {
      pages.push(chapter);
    }
  }

  return pages;
}

function getPartMetadata(parts) {
  const byChapter = new Map();

  return {
    byChapter,
    parts: parts.map((part) => {
      const normalized = {
        number: part.number || "",
        title: part.title || "",
        description: part.description || "",
        file: part.file || "",
        chapters: Array.isArray(part.chapters) ? part.chapters : [],
      };

      for (const chapter of normalized.chapters) {
        byChapter.set(chapter, normalized);
      }

      return normalized;
    }),
  };
}

async function copyEditorAssets() {
  const vendorDir = path.join(buildDir, "vendor", "easymde");

  await mkdir(vendorDir, { recursive: true });
  await copyFile(
    path.join(root, "node_modules", "easymde", "dist", "easymde.min.css"),
    path.join(vendorDir, "easymde.min.css"),
  );
  await copyFile(
    path.join(root, "node_modules", "easymde", "dist", "easymde.min.js"),
    path.join(vendorDir, "easymde.min.js"),
  );
}

async function copyStaticAssets() {
  const assetsDir = path.join(buildDir, "assets");

  await mkdir(assetsDir, { recursive: true });
  await cp(
    path.join(siteDir, "assets", "fonts"),
    path.join(assetsDir, "fonts"),
    {
      recursive: true,
    },
  );
  await copyFile(
    path.join(siteDir, "favicon.svg"),
    path.join(buildDir, "favicon.svg"),
  );
  await copyFile(
    path.join(siteDir, "assets", "book-cover.svg"),
    path.join(assetsDir, "book-cover.svg"),
  );
  await copyFile(
    path.join(siteDir, "assets", "blank-map-world.svg"),
    path.join(assetsDir, "blank-map-world.svg"),
  );
  const screenshots = path.join(siteDir, "assets", "obsidian-setup");
  const destination = path.join(assetsDir, "obsidian-setup");
  await mkdir(destination, { recursive: true });
  for (const file of await readdir(screenshots, { withFileTypes: true })) {
    if (file.isFile() && file.name.endsWith(".png"))
      await copyFile(
        path.join(screenshots, file.name),
        path.join(destination, file.name),
      );
  }
}

async function writeLabDownloads() {
  await writeLabSourceDownloads(
    path.join(root, "labs"),
    path.join(buildDir, "downloads", "labs"),
  );
}

async function writeProjectDownloads() {
  const downloadsDirectory = path.join(buildDir, "downloads", "project");

  await writeProjectStarterDownload(
    root,
    path.join(downloadsDirectory, "project-starter.zip"),
    starterBookOrigin,
  );
  await writeDirectoryZip(
    path.join(root, "specifications", "examples", "fleet-trace"),
    path.join(downloadsDirectory, "fleet-trace-example.zip"),
  );
  await writeDirectoryZip(
    path.join(root, "course-tools", "benchmark"),
    path.join(downloadsDirectory, "benchmark-runner.zip"),
  );
}

async function copyProjectSpecificationSources(specifications) {
  const sourceDir = path.join(buildDir, "project", "source");

  await mkdir(sourceDir, { recursive: true });
  await Promise.all(
    specifications.map((specification) =>
      writeFile(
        path.join(buildDir, specification.downloadUrl),
        rewriteProjectSpecificationLinks(
          getPublicMarkdownSource(specification.source),
        ),
        "utf8",
      ),
    ),
  );
}

async function loadTemplates(templatePaths) {
  return Object.fromEntries(
    await Promise.all(
      Object.entries(templatePaths).map(async ([name, templatePath]) => [
        name,
        await readFile(path.join(siteDir, templatePath), "utf8"),
      ]),
    ),
  );
}
