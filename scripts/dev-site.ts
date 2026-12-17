// @ts-nocheck
import { createHash } from "node:crypto";
import { createReadStream, watch } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { handlePublicMcp } from "../worker/public-mcp.ts";
import { siteAccount } from "../shared/site-account.ts";
import { studyHeaders } from "../shared/study-headers.ts";
import { agentResourceHeaders } from "../shared/agent-resource-headers.ts";
import { movedReadingLocation } from "../shared/reading-redirects.ts";
import { isFeedbackResolutionReason } from "../shared/feedback-resolution.ts";
import { localCourseStores } from "./lib/local-courses.ts";
import { localCourseSimulation } from "./lib/local-course-simulation.ts";
import {
  handleSimulation,
  simulationTeacherAllowed,
} from "../worker/course-simulation.ts";
import { assertLiveCourseStorage } from "../worker/course-simulation-environment.ts";
import { handleCourses } from "../worker/courses.ts";
import { courseSessionUser, handleCourseAuth } from "../worker/course-auth.ts";
import {
  developmentBuildPaths,
  rebuildDevelopmentSite,
} from "./lib/dev-build.ts";

const root = process.cwd();
const port = Number(process.env.PORT || 3000);
const buildPaths = developmentBuildPaths(root, port, process.env.BUILD_DIR);
const buildDir = buildPaths.current;
const dataDir = path.resolve(root, process.env.LOCAL_DATA_DIR || ".local");
const courses = localCourseStores(dataDir);
const simulation = await localCourseSimulation(dataDir);
const commentsPath = path.join(dataDir, "comments.json");
const configPath = path.join(root, "site.config.jsonc");
const sourceRebuildDebounce = 250;
let config = await loadSiteConfig();
let activeBuild = null;
let buildQueued = false;
let buildRevision = 0;
let rebuildTimer = null;
let sourceWatchingEnabled = process.env.SOURCE_WATCHING !== "manual";
const devUpdateClients = new Set();
const pendingSourceChanges = new Set();
const sourceSnapshots = new Map();
const host = "127.0.0.1";
const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".md", "text/markdown; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".png", "image/png"],
  [".pdf", "application/pdf"],
  [".svg", "image/svg+xml"],
  [".woff2", "font/woff2"],
]);
const feedbackCategories = new Set([
  "unclear-concept",
  "missing-example",
  "too-fast",
  "typo-language",
  "disagreement",
  "broken-link-code",
  "stuck",
  "reflection",
]);

let chapters = await loadChapters();
await rebuildSite();
if (process.env.RESET_LOCAL_COMMENTS === "1" && process.env.LOCAL_DATA_DIR) {
  await saveComments({});
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${host}:${port}`);

    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      const headers = new Headers();
      for (const [key, value] of Object.entries(request.headers)) {
        if (value)
          headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      const method = request.method || "GET";
      const result = await handlePublicMcp(
        new Request(url, {
          method,
          headers,
          ...(method !== "GET" && method !== "HEAD"
            ? { body: request, duplex: "half" }
            : {}),
        }),
        (pathname) => readFile(path.join(buildDir, pathname), "utf8"),
        url.origin,
      );
      response.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body)
        for await (const chunk of result.body) {
          if (!response.write(chunk))
            await new Promise((resolve) => response.once("drain", resolve));
        }
      return response.end();
    }

    if (
      url.pathname === "/api/courses" ||
      url.pathname.startsWith("/api/courses/") ||
      url.pathname.startsWith("/api/course-auth/") ||
      url.pathname.startsWith("/api/simulation/")
    ) {
      const headers = new Headers();
      for (const [key, value] of Object.entries(request.headers)) {
        if (value)
          headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      const method = request.method || "GET";
      const webRequest = new Request(url, {
        method,
        headers,
        ...(method !== "GET" && method !== "HEAD"
          ? { body: request, duplex: "half" }
          : {}),
      });
      // Identity overrides exist only in the loopback development server and only
      // when explicitly enabled by tests. The production Worker ignores this header.
      const testId =
        process.env.COURSE_TEST_IDENTITIES === "1"
          ? headers.get("x-course-test-user")
          : null;
      const localId = testId || process.env.COURSE_LOCAL_USER_ID || "1";
      if (
        localId !== "anonymous" &&
        localId !== "0" &&
        !/^[1-9][0-9]{0,14}$/.test(localId)
      )
        throw new Error("Invalid local course identity");
      const githubUser =
        localId === "anonymous" || localId === "0"
          ? null
          : {
              id: `github:${localId}`,
              login:
                localId === "1" ? "local-editor" : `local-student-${localId}`,
            };
      const context = {
        ...courses,
        githubUser,
        admins: ["local-editor"],
        local: true,
        mockInbox: courses.mail,
      };
      await assertLiveCourseStorage(courses.store);
      const result = url.pathname.startsWith("/api/simulation/")
        ? await handleSimulation(webRequest, {
            environment: simulation,
            teacher: githubUser,
            local: true,
            authorized: await simulationTeacherAllowed(
              githubUser,
              ["local-editor"],
              courses.store,
            ),
          })
        : url.pathname.startsWith("/api/course-auth/")
          ? await handleCourseAuth(webRequest, context)
          : await handleCourses(webRequest, {
              ...courses,
              user:
                (await courseSessionUser(webRequest, courses)) ?? githubUser,
              admins: ["local-editor"],
            });
      response.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body)
        for await (const chunk of result.body) {
          if (!response.write(chunk))
            await new Promise((resolve) => response.once("drain", resolve));
        }
      return response.end();
    }

    if (url.pathname === "/api/account/status") {
      const headers = new Headers();
      for (const [key, value] of Object.entries(request.headers)) {
        if (value)
          headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      const method = request.method || "GET";
      const webRequest = new Request(url, {
        method,
        headers,
        ...(method !== "GET" && method !== "HEAD"
          ? { body: request, duplex: "half" }
          : {}),
      });
      const localId =
        (process.env.COURSE_TEST_IDENTITIES === "1"
          ? headers.get("x-course-test-user")
          : null) ||
        process.env.COURSE_LOCAL_USER_ID ||
        "1";
      if (
        localId !== "anonymous" &&
        localId !== "0" &&
        !/^[1-9][0-9]{0,14}$/.test(localId)
      )
        throw new Error("Invalid local course identity");
      const github =
        localId === "anonymous" || localId === "0"
          ? null
          : {
              id: Number(localId),
              login:
                localId === "1" ? "local-editor" : `local-student-${localId}`,
            };
      const email = await courseSessionUser(webRequest, courses);
      const account = siteAccount({
        github,
        course:
          email ??
          (github
            ? {
                id: `github:${github.id}`,
                login: github.login,
                provider: "github",
              }
            : null),
        githubAvailable: true,
        courseAvailable: true,
        emailAvailable: true,
        local: true,
      });
      const result = Response.json(
        method === "GET" ? account : { message: "Method not allowed." },
        {
          status: method === "GET" ? 200 : 405,
          headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
        },
      );
      response.writeHead(result.status, Object.fromEntries(result.headers));
      return response.end(await result.text());
    }

    if (url.pathname === "/api/editor/status") {
      return sendJson(response, { editable: true, buildRevision });
    }

    if (url.pathname === "/api/dev/source-watching") {
      if (request.method !== "POST") {
        response.writeHead(405, { Allow: "POST" });
        return response.end("Method not allowed");
      }

      const body = await readJsonBody(request);
      sourceWatchingEnabled = body.enabled === true;

      if (!sourceWatchingEnabled) {
        clearTimeout(rebuildTimer);
        rebuildTimer = null;
        pendingSourceChanges.clear();
      }

      return sendJson(response, { enabled: sourceWatchingEnabled });
    }

    if (url.pathname === "/api/dev/events") {
      return handleDevEvents(request, response);
    }

    if (url.pathname === "/api/auth/status") {
      return sendJson(response, {
        available: true,
        authenticated: true,
        admin: true,
        local: true,
        user: { login: "local-editor", avatarUrl: null, url: null },
        loginUrl: null,
      });
    }

    if (url.pathname === "/api/auth/logout" && request.method === "POST") {
      return sendJson(response, { ok: true });
    }

    if (url.pathname === "/api/comments") {
      return handleCommentsRequest(request, response, url);
    }

    if (url.pathname === "/api/admin/comments") {
      return handleAdminCommentsRequest(request, response);
    }

    if (url.pathname === "/api/stuck") {
      return handleStuckRequest(request, response);
    }

    const resolveMatch = url.pathname.match(
      /^\/api\/comments\/([^/]+)\/resolve$/,
    );

    if (resolveMatch) {
      return handleResolveRequest(request, response, resolveMatch[1]);
    }

    const hideMatch = url.pathname.match(/^\/api\/comments\/([^/]+)\/hide$/);

    if (hideMatch) {
      return handleHideRequest(request, response, hideMatch[1]);
    }

    const replyMatch = url.pathname.match(
      /^\/api\/comments\/([^/]+)\/replies$/,
    );

    if (replyMatch) {
      return handleReplyRequest(request, response, replyMatch[1]);
    }

    const featureMatch = url.pathname.match(
      /^\/api\/comments\/([^/]+)\/feature$/,
    );

    if (featureMatch) {
      return handleFeatureRequest(request, response, featureMatch[1]);
    }

    const unfeatureMatch = url.pathname.match(
      /^\/api\/comments\/([^/]+)\/unfeature$/,
    );

    if (unfeatureMatch) {
      return handleUnfeatureRequest(request, response, unfeatureMatch[1]);
    }

    if (url.pathname.startsWith("/api/chapters/")) {
      return handleChapterRequest(request, response, url);
    }

    return serveStatic(response, url);
  } catch (error) {
    console.error(error);
    return sendJson(response, { message: "Internal server error" }, 500);
  }
});

await startSourceWatchers();
server.listen(port, host, () => {
  console.log(`Serving editable book site at http://${host}:${port}`);
  console.log(`Development output: ${buildDir}`);
});

function handleDevEvents(request, response) {
  response.writeHead(200, {
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "Content-Type": "text/event-stream; charset=utf-8",
  });
  response.write(
    `retry: 1000\nevent: ready\ndata: ${JSON.stringify({ revision: buildRevision })}\n\n`,
  );
  devUpdateClients.add(response);

  request.on("close", () => {
    devUpdateClients.delete(response);
  });
}

async function handleCommentsRequest(request, response, url) {
  if (request.method === "GET") {
    const chapter = url.searchParams.get("chapter");

    if (!isValidSlug(chapter)) {
      return sendJson(
        response,
        { message: "Expected chapter query parameter" },
        400,
      );
    }

    const comments = await loadComments();

    return sendJson(response, comments[chapter] || []);
  }

  if (request.method === "POST") {
    const body = await readJsonBody(request);

    if (
      !isValidSlug(body.chapter) ||
      !isValidParagraphId(body.paragraphId) ||
      !feedbackCategories.has(body.category)
    ) {
      return sendJson(response, { message: "Invalid comment target" }, 400);
    }

    const text = body.body?.trim();

    if (!text || text.length > 4000) {
      return sendJson(
        response,
        { message: "Comment must be 1-4000 characters" },
        400,
      );
    }

    const comments = await loadComments();
    const chapterComments = comments[body.chapter] || [];
    const comment = {
      id: crypto.randomUUID(),
      chapter: body.chapter,
      paragraphId: body.paragraphId,
      category: body.category,
      anonymous: body.anonymous === true,
      body: text,
      author: { login: "local-editor", avatarUrl: null, url: null },
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      resolvedBy: null,
      resolutionReason: null,
      hiddenAt: null,
      hiddenBy: null,
      featuredAt: null,
      featuredBy: null,
      featuredText: null,
      replies: [],
    };

    chapterComments.push(comment);
    comments[body.chapter] = chapterComments;
    await saveComments(comments);

    return sendJson(response, comment, 201);
  }

  response.writeHead(405, { Allow: "GET, POST" });
  return response.end("Method not allowed");
}

async function handleAdminCommentsRequest(request, response) {
  if (request.method !== "GET") {
    response.writeHead(405, { Allow: "GET" });
    return response.end("Method not allowed");
  }

  const commentsByChapter = await loadComments();

  return sendJson(response, {
    comments: Object.values(commentsByChapter).flat(),
  });
}

async function handleStuckRequest(request, response) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    return response.end("Method not allowed");
  }

  const body = await readJsonBody(request);

  if (!isValidSlug(body.chapter) || !isValidParagraphId(body.paragraphId)) {
    return sendJson(response, { message: "Invalid feedback target" }, 400);
  }

  const comments = await loadComments();
  const chapterComments = comments[body.chapter] || [];
  const existing = chapterComments.find(
    (comment) =>
      comment.type === "stuck" &&
      !comment.resolvedAt &&
      !comment.hiddenAt &&
      comment.paragraphId === body.paragraphId &&
      comment.author?.login === "local-editor",
  );

  if (existing) {
    return sendJson(response, existing);
  }

  const marker = {
    id: crypto.randomUUID(),
    type: "stuck",
    chapter: body.chapter,
    paragraphId: body.paragraphId,
    category: "stuck",
    body: "I'm stuck here.",
    author: { login: "local-editor", avatarUrl: null, url: null },
    createdAt: new Date().toISOString(),
    resolvedAt: null,
    resolvedBy: null,
    resolutionReason: null,
    hiddenAt: null,
    hiddenBy: null,
    featuredAt: null,
    featuredBy: null,
    featuredText: null,
    replies: [],
  };

  chapterComments.push(marker);
  comments[body.chapter] = chapterComments;
  await saveComments(comments);

  return sendJson(response, marker, 201);
}

async function handleResolveRequest(request, response, encodedId) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    return response.end("Method not allowed");
  }

  const id = decodeURIComponent(encodedId);
  const body = await readJsonBody(request);

  if (!isFeedbackResolutionReason(body?.reason)) {
    return sendJson(response, { message: "Invalid resolution reason" }, 400);
  }

  const comments = await loadComments();

  for (const chapterComments of Object.values(comments)) {
    const comment = chapterComments.find((item) => item.id === id);

    if (!comment) {
      continue;
    }

    comment.resolvedAt = new Date().toISOString();
    comment.resolvedBy = "local-editor";
    comment.resolutionReason = body.reason;
    await saveComments(comments);

    return sendJson(response, comment);
  }

  return sendJson(response, { message: "Unknown comment" }, 404);
}

async function handleHideRequest(request, response, encodedId) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    return response.end("Method not allowed");
  }

  const id = decodeURIComponent(encodedId);
  const comments = await loadComments();

  for (const chapterComments of Object.values(comments)) {
    const comment = chapterComments.find((item) => item.id === id);

    if (!comment) {
      continue;
    }

    comment.hiddenAt = new Date().toISOString();
    comment.hiddenBy = "local-editor";
    await saveComments(comments);

    return sendJson(response, comment);
  }

  return sendJson(response, { message: "Unknown comment" }, 404);
}

async function handleReplyRequest(request, response, encodedId) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    return response.end("Method not allowed");
  }

  const body = await readJsonBody(request);
  const text = body.body?.trim();

  if (!text || text.length > 4000) {
    return sendJson(
      response,
      { message: "Reply must be 1-4000 characters" },
      400,
    );
  }

  return mutateComment(response, encodedId, (comment) => {
    comment.replies = Array.isArray(comment.replies) ? comment.replies : [];
    comment.replies.push({
      id: crypto.randomUUID(),
      body: text,
      author: { login: "local-editor", avatarUrl: null, url: null },
      createdAt: new Date().toISOString(),
    });
  });
}

async function handleFeatureRequest(request, response, encodedId) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    return response.end("Method not allowed");
  }

  const body = await readJsonBody(request);
  const text = body.featuredText?.trim();

  if (!text || text.length > 4000) {
    return sendJson(
      response,
      { message: "Featured note must be 1-4000 characters" },
      400,
    );
  }

  return mutateComment(response, encodedId, (comment) => {
    comment.featuredAt = new Date().toISOString();
    comment.featuredBy = "local-editor";
    comment.featuredText = text;
  });
}

async function handleUnfeatureRequest(request, response, encodedId) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    return response.end("Method not allowed");
  }

  return mutateComment(response, encodedId, (comment) => {
    comment.featuredAt = null;
    comment.featuredBy = null;
    comment.featuredText = null;
  });
}

async function mutateComment(response, encodedId, update) {
  const id = decodeURIComponent(encodedId);
  const comments = await loadComments();

  for (const chapterComments of Object.values(comments)) {
    const comment = chapterComments.find((item) => item.id === id);

    if (!comment) {
      continue;
    }

    update(comment);
    await saveComments(comments);

    return sendJson(response, comment);
  }

  return sendJson(response, { message: "Unknown comment" }, 404);
}

async function handleChapterRequest(request, response, url) {
  const slug = decodeURIComponent(url.pathname.replace("/api/chapters/", ""));
  const chapter = chapters.find((item) => item.slug === slug);

  if (!chapter) {
    return sendJson(response, { message: "Unknown chapter" }, 404);
  }

  if (request.method === "GET") {
    const content = await readFile(chapter.absolutePath, "utf8");

    return sendJson(response, { file: chapter.file, content });
  }

  if (request.method === "POST") {
    const body = await readJsonBody(request);

    if (typeof body.content !== "string") {
      return sendJson(response, { message: "Expected content string" }, 400);
    }

    await writeFile(chapter.absolutePath, body.content, "utf8");
    chapters = await loadChapters();
    await rebuildSite();

    return sendJson(response, { ok: true, file: chapter.file });
  }

  response.writeHead(405, { Allow: "GET, POST" });
  return response.end("Method not allowed");
}

async function serveStatic(response, url) {
  const location = movedReadingLocation(url);
  if (location) {
    response.writeHead(301, { Location: location });
    return response.end();
  }

  const pathname = decodeURIComponent(url.pathname);
  const resolved = path.normalize(path.join(buildDir, pathname));

  if (!resolved.startsWith(buildDir)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }

  const file = await findFile(resolved);

  if (!file) {
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    return createReadStream(path.join(buildDir, "404.html")).pipe(response);
  }

  response.writeHead(200, {
    "Content-Type":
      contentTypes.get(path.extname(file)) || "application/octet-stream",
    ...agentResourceHeaders(url.pathname),
    ...studyHeaders(url.pathname),
  });
  return createReadStream(file).pipe(response);
}

async function findFile(resolved) {
  try {
    const info = await stat(resolved);

    if (info.isDirectory()) {
      return findFile(path.join(resolved, "index.html"));
    }

    return resolved;
  } catch {
    return null;
  }
}

async function readJsonBody(request) {
  let body = "";

  for await (const chunk of request) {
    body += chunk;

    if (body.length > 2_000_000) {
      throw new Error("Request body too large");
    }
  }

  return JSON.parse(body || "{}");
}

async function loadComments() {
  try {
    return JSON.parse(await readFile(commentsPath, "utf8"));
  } catch {
    return {};
  }
}

async function saveComments(comments) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(commentsPath, JSON.stringify(comments, null, 2), "utf8");
}

async function loadChapters() {
  const chapterFiles = getAllConfiguredContentFiles(config);

  return chapterFiles.map((file, index) => {
    const absolutePath = path.resolve(root, file);

    if (!absolutePath.startsWith(root)) {
      throw new Error(`Chapter path escapes project root: ${file}`);
    }

    const guide = config.projectGuides.find((guide) => guide.file === file);
    return {
      file,
      absolutePath,
      slug: guide ? path.basename(guide.url) : getSlug(file, index),
    };
  });
}

function rebuildSite() {
  buildQueued = true;

  if (!activeBuild) {
    activeBuild = drainBuildQueue();
  }

  return activeBuild;
}

async function drainBuildQueue() {
  try {
    while (buildQueued) {
      buildQueued = false;
      await runBuild();
    }
  } finally {
    activeBuild = null;
  }
}

async function runBuild() {
  await rebuildDevelopmentSite(buildPaths, async (nextBuildDir) => {
    await new Promise((resolve, reject) => {
      const child = spawn(
        process.execPath,
        ["scripts/build-site.ts", "--all-chapters", "--editable"],
        {
          cwd: root,
          env: { ...process.env, BUILD_DIR: nextBuildDir },
          stdio: "inherit",
        },
      );

      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) {
          resolve();
          return;
        }

        reject(new Error(`Build failed with exit code ${code}`));
      });
    });
  });
  buildRevision++;
}

async function startSourceWatchers() {
  const sources = [
    { target: path.join(root, "book"), recursive: true },
    ...config.projectGuides.map(({ file }) => ({
      target: path.join(root, file),
      recursive: false,
    })),
    { target: path.join(root, "docs", "course-diary.md"), recursive: false },
    {
      target: path.join(root, "docs", "learning-companion-setup.md"),
      recursive: false,
    },
    { target: path.join(root, "docs", "diary-pilot"), recursive: true },
    {
      target: path.join(root, "packages", "obsidian-course-diary"),
      recursive: true,
    },
    { target: path.join(root, "site"), recursive: true },
    { target: path.join(root, "slides"), recursive: true },
    { target: path.join(root, "study"), recursive: true },
    { target: path.join(root, "shared"), recursive: true },
    { target: path.join(root, "specifications"), recursive: true },
    { target: path.join(root, "requirements"), recursive: true },
    { target: path.join(root, "explorations"), recursive: true },
    { target: path.join(root, "scripts", "lib"), recursive: true },
    { target: path.join(root, "scripts", "build-site.ts"), recursive: false },
    { target: path.join(root, "bibliography.bib"), recursive: false },
    { target: configPath, recursive: false },
  ];

  await Promise.all(sources.map(seedSourceSnapshots));

  for (const source of sources) {
    const sourceWatcher = watch(
      source.target,
      { recursive: source.recursive },
      (_eventType, filename) => {
        void scheduleSourceRebuild(source, filename).catch((error) => {
          console.error(
            `Could not inspect source change for ${source.target}`,
            error,
          );
        });
      },
    );
    sourceWatcher.on("error", (error) => {
      console.error(`Source watcher failed for ${source.target}`, error);
    });
  }
}

async function seedSourceSnapshots(source) {
  if (!source.recursive) {
    const snapshot = await getSourceSnapshot(source.target);

    if (snapshot !== null) {
      sourceSnapshots.set(source.target, snapshot);
    }

    return;
  }

  await seedDirectorySnapshots(source.target);
}

async function seedDirectorySnapshots(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await seedDirectorySnapshots(target);
        return;
      }

      if (entry.isFile()) {
        sourceSnapshots.set(target, await getSourceSnapshot(target));
      }
    }),
  );
}

async function scheduleSourceRebuild(source, filename) {
  const reportedPath = filename?.toString();
  const changedPath = reportedPath || path.basename(source.target);
  const changedTarget =
    source.recursive && reportedPath
      ? path.join(source.target, reportedPath)
      : source.target;
  const snapshot = await getSourceSnapshot(changedTarget);

  // Recursive watchers also report parent-directory metadata changes for the
  // concrete child event. Rebuilding for both lets the duplicate arrive after
  // the first build and reload an otherwise idle browser.
  // A filename-less event refers to the watched directory itself. A missing
  // path is a deletion only when that file was previously observed.
  if (
    snapshot === null ||
    (snapshot === "missing" && !sourceSnapshots.has(changedTarget))
  ) {
    return;
  }

  if (sourceSnapshots.get(changedTarget) === snapshot) {
    return;
  }

  sourceSnapshots.set(changedTarget, snapshot);

  if (!sourceWatchingEnabled) {
    return;
  }

  pendingSourceChanges.add(changedPath);
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(async () => {
    const sourceChanges = [...pendingSourceChanges];
    pendingSourceChanges.clear();

    try {
      config = await loadSiteConfig();
      chapters = await loadChapters();
      await rebuildSite();
      broadcastDevUpdate(
        sourceChanges.length > 0 &&
          sourceChanges.every((changedPath) => changedPath.endsWith(".css"))
          ? "css"
          : "reload",
      );
      console.log(
        `Rebuilt after ${sourceChanges.join(", ") || "a source change"}`,
      );
    } catch (error) {
      console.error("Source rebuild failed", error);
    }
  }, sourceRebuildDebounce);
}

async function getSourceSnapshot(target) {
  try {
    const info = await stat(target);

    if (info.isDirectory()) {
      return null;
    }

    const content = await readFile(target);
    return createHash("sha256").update(content).digest("base64url");
  } catch (error) {
    if (error.code === "ENOENT") {
      return "missing";
    }

    throw error;
  }
}

function broadcastDevUpdate(event) {
  const message = `event: ${event}\ndata: ${JSON.stringify({ revision: buildRevision })}\n\n`;

  for (const client of devUpdateClients) {
    client.write(message);
  }
}

async function loadSiteConfig() {
  return {
    projectGuides: [],
    ...parseJsonc(await readFile(configPath, "utf8")),
  };
}

function getAllConfiguredContentFiles(config) {
  const files = [...(config.chapters || [])];
  files.push(...config.projectGuides.map(({ file }) => file));

  for (const part of config.parts || []) {
    if (part.file) {
      files.push(part.file);
    }

    files.push(...(part.chapters || []));
  }

  return [...new Set(files)];
}

function getSlug(file, index) {
  const chapterNumber = path.basename(file).match(/^(\d+)_/)?.[1];

  if (chapterNumber === "00" && index === 0) {
    return "introduction";
  }

  return path
    .basename(file, ".md")
    .replace(/^(?:\d+|[A-Z])_/, "")
    .replaceAll("_", "-");
}

function parseJsonc(source) {
  return JSON.parse(stripTrailingCommas(stripJsonComments(source)));
}

function stripJsonComments(source) {
  let output = "";
  let inString = false;
  let quote = "";
  let escaped = false;

  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    const next = source[index + 1];

    if (inString) {
      output += char;

      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === quote) {
        inString = false;
      }

      continue;
    }

    if (char === '"' || char === "'") {
      inString = true;
      quote = char;
      output += char;
      continue;
    }

    if (char === "/" && next === "/") {
      while (index < source.length && source[index] !== "\n") {
        index++;
      }
      output += "\n";
      continue;
    }

    if (char === "/" && next === "*") {
      index += 2;

      while (
        index < source.length &&
        !(source[index] === "*" && source[index + 1] === "/")
      ) {
        index++;
      }

      index++;
      continue;
    }

    output += char;
  }

  return output;
}

function stripTrailingCommas(source) {
  return source.replace(/,\s*([}\]])/g, "$1");
}

function isValidSlug(value) {
  return typeof value === "string" && /^[a-z0-9-]+$/.test(value);
}

function isValidParagraphId(value) {
  return (
    typeof value === "string" &&
    (/^p-[a-z0-9_-]+$/.test(value) || value === "p-chapter-reflection")
  );
}

function sendJson(response, data, status = 200) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(data));
}
