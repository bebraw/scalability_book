import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { marked, type Token } from "marked";
import {
  lectures,
  phases,
} from "../../packages/obsidian-course-diary/lecture-layout.ts";
import { renderPublicMarkdown } from "./markdown.ts";
import {
  injectBookDiagrams,
  renderBookDiagrams,
} from "./render-book-diagrams.ts";
import { localizeBookLinks } from "./starter-book-links.ts";
import { escapeHtml } from "./text.ts";
import { renderStudioHandout } from "./studio-slides.ts";

type SlidePage = {
  title: string;
  url: string;
  content: string;
  studioPdf?: string;
};

const bookDiagrams = renderBookDiagrams();

export function renderLectureMarkdown(source: string) {
  const { content } = renderPublicMarkdown(source, { number: "" });
  return injectBookDiagrams(content, bookDiagrams);
}

const lectureFiles = [
  "lecture-01-what-scalability-means.md",
  "lecture-02-agent-supported-development.md",
  "lecture-03-measurement-and-evidence.md",
  "session-04-establish.md",
  "lecture-05-development-friction.md",
  "lecture-06-assumptions-under-pressure.md",
  "session-07-challenge.md",
  "lecture-08-scaling-responses.md",
  "lecture-09-engineering-judgment.md",
];

export async function readLectureSources(directory: string) {
  const sources = lectures.flatMap(({ number, phase }) => {
    const url = `/slides/lecture-${number}/`;
    const filename = lectureFiles[number - 1]!;
    const session = {
      number,
      phase,
      filename,
      isDeck: filename.startsWith("lecture-"),
      url,
    };
    if (number !== 1) return [session];
    return [
      {
        number,
        phase,
        filename: "lecture-01-orientation.md",
        isDeck: true,
        url: `${url}orientation/`,
      },
      session,
    ];
  });
  const files = new Set(
    (await readdir(directory)).filter((name) =>
      /^(?:lecture|session)-\d{2}-.+\.md$/.test(name),
    ),
  );
  for (const { filename } of sources) {
    if (!files.delete(filename))
      throw new Error(`Missing lecture material: ${filename}`);
  }
  if (files.size)
    throw new Error(`Unmapped lecture material: ${[...files].join(", ")}`);
  return sources;
}

export function renderStudentDeck(source: string, lecture: number) {
  const deck = source
    .replaceAll("\r\n", "\n")
    .match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const title = deck?.[1]
    ?.match(/^title:[ \t]*(.+)$/m)?.[1]
    ?.trim()
    .replace(/^(["'])(.*)\1$/, "$2");
  if (!deck || !title)
    throw new Error(`Lecture ${lecture} is missing its deck title`);

  // Markdown tokens keep separators in code or speaker notes inside their slide.
  const slides: Token[][] = [[]];
  for (const token of marked.lexer(deck[2]!)) {
    if (token.type === "hr" && token.raw.trim() === "---") slides.push([]);
    else slides.at(-1)!.push(token);
  }
  const visible = slides.filter(
    (slide) =>
      !slide.some(
        (token) =>
          token.type === "html" && token.raw.includes("<!-- in-class-only -->"),
      ),
  );
  const markdown = visible
    .map((slide, index) =>
      slide
        .map((token) => {
          if (token.type === "code") return token.raw;
          const raw = token.raw.replace(/<!--[\s\S]*?(?:-->|$)/g, "");
          if (token.type !== "heading") return raw;
          if (index > 0) return raw.replace(/^#{1,5}(?=[ \t])/, "#$&");
          if (
            token.depth === 2 &&
            token.text.startsWith(`Lecture ${lecture} · `)
          )
            return raw.replace(/^##[ \t]+/, "");
          return raw;
        })
        .join(""),
    )
    .join("\n\n");
  const publicSource = localizeBookLinks(Buffer.from(markdown), "").toString(
    "utf8",
  );
  return {
    title,
    content: renderLectureMarkdown(publicSource),
  };
}

export async function readLectureSlidePages(
  directory: string,
): Promise<SlidePage[]> {
  const sources = await readLectureSources(directory);
  const pages = await Promise.all(
    sources.map(async (entry) => {
      if (entry.number === 1)
        return {
          ...entry,
          ...(await renderStudioHandout(path.join(directory, entry.filename))),
        };
      const source = await readFile(
        path.join(directory, entry.filename),
        "utf8",
      );
      if (entry.isDeck)
        return { ...entry, ...renderStudentDeck(source, entry.number) };
      const title = source.match(/^# (.+)$/m)?.[1];
      if (!title) throw new Error(`Missing session title: ${entry.filename}`);
      return { ...entry, title, content: renderLectureMarkdown(source) };
    }),
  );
  const groups = phases.map(
    ({ name: phase }) =>
      `<h2>${phase}</h2><ul>${pages
        .filter((page) => page.phase === phase)
        .map(
          (page) =>
            `<li><a href="${page.url}">${escapeHtml(page.title)}</a></li>`,
        )
        .join("")}</ul>`,
  );
  return [
    {
      title: "Lecture slides",
      url: "/slides/",
      content:
        "<h1>Lecture slides and Zoom sessions</h1><p>For lectures 4 and 7, open the session guide to prepare your team’s presentation. The other lectures have draft slides you can revisit after class.</p>" +
        groups.join(""),
    },
    ...pages.map(({ number, title, url, content, isDeck, filename }) => {
      const companionLinks = pages
        .filter((other) => other.number === number && other.url !== url)
        .map(
          (other) => ` · <a href="${other.url}">${escapeHtml(other.title)}</a>`,
        )
        .join("");
      const navigation = `<p class="chapter-kicker"><a href="/slides/">All lecture materials</a>${companionLinks}${isDeck ? " · Draft" : ""}</p>`;
      if (number === 1)
        return {
          title,
          url,
          studioPdf: filename.replace(/\.md$/, ".pdf"),
          content: content.replace(
            '<header class="intro">',
            `<header class="intro">${navigation}`,
          ),
        };
      return {
        title,
        url,
        content: navigation + content,
      };
    }),
  ];
}
