import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  lectures,
  phases,
} from "../../packages/obsidian-course-diary/lecture-layout.ts";
import { escapeHtml } from "./text.ts";
import { lectureStudio, renderStudioHandout } from "./studio-slides.ts";

type SlidePage = {
  title: string;
  url: string;
  content: string;
  studioPdf?: string;
};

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
  "session-10-compare.md",
];

export async function readLectureSources(directory: string) {
  // The final presentation has a guide but no separate diary entry.
  const sessions = [...lectures, { number: 10, phase: "Compare" }];
  const sources = sessions.flatMap(({ number, phase }) => {
    const url = `/slides/lecture-${number}/`;
    const filename = lectureFiles[number - 1]!;
    const session = {
      number,
      // Group presentations with the project being presented. Diary readings look ahead.
      phase: number === 4 ? "Establish" : number === 7 ? "Challenge" : phase,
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

export async function readLectureSlidePages(
  directory: string,
): Promise<SlidePage[]> {
  const sources = await readLectureSources(directory);
  const pages = await Promise.all(
    sources.map(async (entry) => ({
      ...entry,
      ...(await renderStudioHandout(path.join(directory, entry.filename))),
    })),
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
        "<h1>Lecture slides and Zoom sessions</h1><p>For Lectures 4, 7 and 10, join the main Zoom room at 10:15 Helsinki time. Each team has six minutes to present and four for questions in its TA’s breakout room. We return to the main room at 11:20 to discuss findings before the next project briefing or the course recap.</p>" +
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
      return {
        title,
        url,
        studioPdf: filename.replace(/\.md$/, ".pdf"),
        content: content.replace(
          '<header class="intro">',
          `<header class="intro">${navigation}`,
        ),
      };
    }),
  ];
}

// Keep site layout, theme and reviewed PDF bytes outside the reusable export.
export async function readLectureBundle(directory: string) {
  const studio = await lectureStudio();
  const styles: Record<string, string> = {};
  for (const name of ["slides.css", "reveals.css", "identity.css"]) {
    styles[name] = await readFile(path.join(studio, "public", name), "utf8");
  }
  return { pages: await readLectureSlidePages(directory), styles };
}
