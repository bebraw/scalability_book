import { readFile, realpath } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { studioCheckout } from "./study-build.ts";
import { canonicalBookOrigin } from "./starter-book-links.ts";
import { escapeAttribute, slugify } from "./text.ts";

// Keep links saved in course diaries working after a slide is retitled.
const publishedAnchors = new Map([
  [
    "l03-slide-01",
    "how-can-we-measure-web-applications-and-development-workflows",
  ],
  ["l05-slide-01", "how-does-development-friction-limit-web-projects"],
  ["l06-slide-01", "which-web-application-assumptions-fail-under-pressure"],
  ["l08-slide-01", "how-should-web-applications-respond-to-scaling-pressure"],
  ["l09-slide-01", "what-do-three-implementations-teach-us-about-scalability"],
]);

let handoutTools: Promise<string> | undefined;
export function lectureStudio() {
  // All handouts render concurrently. Share one installation on a cold build.
  return (handoutTools ??= studioCheckout(
    process.cwd(),
    "slides/exporter.json",
    "handouts",
  ));
}

export async function renderStudioHandout(file: string) {
  const studio = await lectureStudio();
  const { parsePresentation } = await import(`${studio}/lib/presentation.ts`);
  const { sections } = await import(`${studio}/lib/material.ts`);
  const { publicationDeck } = await import(`${studio}/lib/pdf-plan.ts`);
  const { loadPresentationImages } = await import(
    `${studio}/lib/presentation-images.ts`
  );
  const { renderHandout } = await import(`${studio}/lib/handout.ts`);
  const directory = path.dirname(await realpath(file));
  const deck = publicationDeck(
    parsePresentation(sections(await readFile(file, "utf8"))),
  );
  await loadPresentationImages(deck, async (relative: string) => {
    const asset = await realpath(path.resolve(directory, relative));
    if (!asset.startsWith(directory + path.sep))
      throw new Error(`Invalid slide asset: ${relative}`);
    return readFile(asset);
  });
  let index = 0;
  const counts = new Map<string, number>();
  const content = (renderHandout(deck) as string)
    .replaceAll(`href="${canonicalBookOrigin}/`, 'href="/')
    .replace('href="/slides.css"', 'href="/slides/studio/slides.css"')
    .replace(
      "</head>",
      '<link rel="stylesheet" href="/slides/studio/course.css"></head>',
    )
    .replace('<script type="module" src="/slides.mjs"></script>', "")
    .replace(
      /<button id="print-slides"[^]*?<\/noscript>/,
      '<a href="slides.pdf">Download the slide PDF</a>',
    )
    .replace(
      /(<p class="eyebrow">[^<]*<\/p>)<h2>(.*?)<\/h2>/g,
      (_, label: string, heading: string) => {
        const step = deck.steps[index++];
        const title: string = step.title;
        const base = publishedAnchors.get(step.id) ?? slugify(title);
        const count = (counts.get(base) ?? 0) + 1;
        counts.set(base, count);
        const id = count === 1 ? base : `${base}-${count}`;
        return `${label}<h2 id="${id}">${heading} <a class="heading-anchor" href="#${id}" aria-label="Link to ${escapeAttribute(title)}">#</a></h2>`;
      },
    );
  if (index !== deck.steps.length)
    throw new Error(`Studio handout is missing slide headings: ${file}`);
  return { title: deck.title as string, content };
}

export async function exportStudioPdf(
  file: string,
  output: string,
  mode: "presentation" | "publication",
) {
  const studio = await studioCheckout(process.cwd(), "slides/exporter.json");
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ["--import", "tsx", "scripts/export-pdf.ts", file, output, "--mode", mode],
    { cwd: studio },
  );
  process.stdout.write(stdout);
}
