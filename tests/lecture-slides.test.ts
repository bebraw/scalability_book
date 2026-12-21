import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderStudioHandout } from "../scripts/lib/studio-slides.ts";
import {
  readLectureSources,
  readLectureSlidePages,
} from "../scripts/lib/lecture-slides.ts";

function slideSections(content: string) {
  if (content.includes("<main>")) content = content.split("<main>")[1]!;
  return content.split(/(?=<h[12]\b)/).slice(1);
}

test("the chapter moves from students’ words through the two systems and four pressures to the demo, project and questions", async () => {
  const pages = await readLectureSlidePages("slides");
  const first = pages.find(
    (page) => page.url === "/slides/lecture-1/",
  )!.content;
  const slides = slideSections(first);
  assert.match(first, /href="slides.pdf"/);
  assert.match(first, /id="can-the-tracker-keep-up"/);
  assert.match(first, /src="data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(first, /speaker-notes|Minutes 76–89|Responses, approve/);
  assert.match(slides[0]!, /What is scalability to you\?/);
  assert.match(slides[0]!, /word cloud/i);

  const topics = slides
    .slice(1, -3)
    .map(
      (section) =>
        section.match(/^<h2\b[^>]*>([^<]+)/)?.[1].toLowerCase() ?? "",
    );
  const positionOf = (topic: string) =>
    topics.findIndex((title) => title.includes(topic));
  const systems = ["application", "development"].map(positionOf);
  const pressures = ["demand", "data", "contributor", "change"].map(positionOf);
  assert.ok(systems.every((position) => position >= 0));
  assert.ok(Math.min(...pressures) > Math.max(...systems));
  assert.equal(
    new Set([...systems, ...pressures]).size,
    6,
    "give each system and pressure its own slide",
  );
  assert.match(
    slides.at(-3)!,
    /href="\/learn\/pilot\/responses\/#slide-capacity"/,
  );
  assert.match(
    slides.at(-2)!,
    /href="\/project\/establish\/#your-first-session-with-a-coding-agent"/,
  );
  assert.match(slides.at(-1)!, /Ask a question/i);

  const last = pages.find((page) => page.url === "/slides/lecture-9/")!.content;
  assert.match(last, /Complete the Compare record/);
  assert.match(last, /Which idea changed for you/);
  assert.doesNotMatch(
    last,
    /Would you keep the cache|What changes at handover|completed items sometimes still appear|provisional recommendation/i,
  );
  const index = pages.find((page) => page.url === "/slides/")!.content;
  const challenge = slideSections(index).find((section) =>
    section.startsWith("<h2>Challenge</h2>"),
  );
  assert.ok(challenge?.includes('href="/slides/lecture-7/"'));
  for (const { url, content } of pages.slice(1)) {
    assert.ok(index.includes(`href="${url}"`));
    assert.match(content, /href="slides.pdf"/);
    assert.doesNotMatch(
      content,
      /<!-- speaker-notes -->|Sources: book\/|Sources: lecture_plan/,
    );
    assert.match(content, /href="\/slides\/"/);
    assert.doesNotMatch(
      content,
      /\[Sources\]|in-class-only|<!--|paragraph-comment-button|marp: true/,
    );
  }
});

test("the Lecture 1 orientation leads to the chapter and the index retains every numbered lecture", async () => {
  const pages = await readLectureSlidePages("slides");
  const index = pages.find(({ url }) => url === "/slides/")!;
  const orientationUrl = "/slides/lecture-1/orientation/";
  const chapterUrl = "/slides/lecture-1/";
  const orientation = pages.find(({ url }) => url === orientationUrl)!;
  const chapter = pages.find(({ url }) => url === chapterUrl)!;
  const lectureUrls = Array.from(
    { length: 10 },
    (_, i) => `/slides/lecture-${i + 1}/`,
  );
  assert.deepEqual(
    Array.from(
      index.content.matchAll(/href="(\/slides\/lecture-[^"]+)"/g),
      ([, target]) => target,
    ),
    [orientationUrl, ...lectureUrls],
  );
  assert.ok(orientation.content.includes(`href="${chapterUrl}"`));
  assert.ok(chapter.content.includes(`href="${orientationUrl}"`));
  assert.match(orientation.content, /href="\/project\/grading\/"/);
  assert.match(orientation.content, /href="\/diary\/"/);
  assert.match(orientation.content, /self- and peer-assessment/i);
  const gradingSlide = slideSections(orientation.content).find((slide) =>
    slide.includes("Your grade out of 120 points"),
  );
  assert.ok(gradingSlide, "show the points breakdown");
  assert.match(gradingSlide, /90.*30/);
  assert.match(
    orientation.content,
    /within two points of a boundary between passing grades/i,
  );
  const scaleSlide = slideSections(orientation.content).find((slide) =>
    slide.includes("How do points become a grade?"),
  )!;
  assert.match(scaleSlide, /7 of 10/);
  assert.match(scaleSlide, /10\/30/);
  const scale = scaleSlide.replace(/<[^>]+>/g, "");
  for (const [index, threshold] of [
    "50%",
    "60%",
    "70%",
    "80%",
    "90%",
  ].entries())
    assert.ok(
      scale.includes(`${index + 1} at ${threshold}`),
      `grade ${index + 1} starts at ${threshold}`,
    );
  assert.match(slideSections(orientation.content).at(-1)!, /Ask a question/i);
  assert.doesNotMatch(orientation.content, /keep the cache|two starts/i);
});

test("briefings and recap follow team presentations and joint reflection in the presenting phase", async () => {
  const pages = await readLectureSlidePages("slides");
  const index = slideSections(
    pages.find((page) => page.url === "/slides/")!.content,
  );
  for (const [phase, number] of [
    ["Establish", 4],
    ["Challenge", 7],
    ["Compare", 10],
  ]) {
    const groups = index.filter((section) =>
      section.includes(`href="/slides/lecture-${number}/"`),
    );
    assert.equal(groups.length, 1);
    assert.ok(groups[0]!.startsWith(`<h2>${phase}</h2>`));
  }
  for (const [number, presenting, reading, nextPhase] of [
    [4, "Establish", "architecture", "challenge"],
    [7, "Challenge", "agent-fleets", "compare"],
  ] as const) {
    const page = pages.find(({ url }) => url === `/slides/lecture-${number}/`)!;
    assert.ok(page.title.includes(`${presenting} presentations on Zoom`));
    assert.match(page.content, /breakout room/);
    assert.ok(page.content.includes(`href="/chapters/${reading}/"`));
    assert.doesNotMatch(page.content, /Draft/);
    const precedingDeck = pages.find(
      ({ url }) => url === `/slides/lecture-${number - 1}/`,
    )!;
    const session = slideSections(page.content);
    assert.match(
      session.at(-3)!,
      /six minutes to present and four for questions/,
    );
    assert.match(session.at(-2)!, /Joint reflection/);
    const closingSlide = session.at(-1)!;
    assert.ok(closingSlide.includes(`href="/project/${nextPhase}/"`));
    const preview = slideSections(precedingDeck.content).at(-1)!;
    assert.match(preview, /Preview/);
    assert.ok(preview.includes(`href="${page.url}"`));
  }
  const finale = pages.find((page) => page.url === "/slides/lecture-10/")!;
  const lastSlides = slideSections(finale.content);
  assert.match(lastSlides.at(-3)!, /breakout room/);
  assert.match(lastSlides.at(-2)!, /Joint reflection/);
  assert.match(lastSlides.at(-1)!, /Course recap/);
  const sources = await readLectureSources("slides");
  assert.deepEqual(
    sources.filter((source) => source.isDeck).map((source) => source.number),
    [1, 1, 2, 3, 5, 6, 8, 9],
  );
  for (const source of sources.filter((source) => source.isDeck)) {
    const page = pages.find(({ url }) => url === source.url)!;
    assert.match(page.content, /Draft/);
  }
});

test("the Studio handout embeds the CSV figure and links the release demo without exposing operating notes", async () => {
  const { content } = (await readLectureSlidePages("slides")).find(
    (p) => p.url === "/slides/lecture-2/",
  )!;
  assert.match(content, /id="what-did-the-csv-test-catch"/);
  assert.match(content, /src="data:image\/svg\+xml;base64,/);
  assert.match(content, /first output splits into four fields/);
  assert.match(
    content,
    /href="\/learn\/pilot\/agent-development\/#slide-gates"/,
  );
  assert.doesNotMatch(content, /0–12 min|console\.log|Sources:|speaker-notes/);
});

test("reordering slides preserves heading links and unpublished slides do not consume an anchor", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "lecture-links-"));
  const file = path.join(directory, "deck.md");
  const header =
    "## Presentation\n\n```yaml\nversion: 1\ntitle: Measurement\n```\n\n";
  const slide = (id: string, title: string, hidden = false) =>
    `## Slide: ${title}\n\n\`\`\`yaml\nid: ${id}\n${hidden ? "publication:\n  omit: true\n" : ""}\`\`\`\n\n${hidden ? "Classroom answer" : "Evidence"}\n\n`;
  const first = slide("one", "Measure twice");
  const repeated = slide("two", "Measure twice");
  const omitted = slide("three", "Measure twice", true);
  const different = slide("four", "Record it");
  try {
    for (const sequence of [
      [first, omitted, different, repeated],
      [different, first, repeated, omitted],
    ]) {
      await writeFile(file, header + sequence.join(""));
      const { content } = await renderStudioHandout(file);
      for (const anchor of ["measure-twice", "measure-twice-2", "record-it"]) {
        assert.ok(content.includes(`id="${anchor}"`));
        assert.ok(content.includes(`href="#${anchor}"`));
      }
      assert.doesNotMatch(content, /Classroom answer|measure-twice-3/);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
