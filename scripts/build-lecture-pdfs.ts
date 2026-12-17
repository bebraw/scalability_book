import { mkdir } from "node:fs/promises";
import path from "node:path";
import { exportStudioPdf } from "./lib/studio-slides.ts";
import { readLectureSources } from "./lib/lecture-slides.ts";

const args = process.argv.slice(2);
if (
  args.some(
    (arg) =>
      !/^--lecture=(?:[1-9]|10)$/.test(arg) && arg !== "--mode=presentation",
  )
)
  throw new Error(
    "Usage: npm run slides:pdf -- [--lecture=1..10] [--mode=presentation]",
  );
const number = Number(
  args.find((arg) => arg.startsWith("--lecture="))?.slice(10),
);
const presentation = args.includes("--mode=presentation");
const directory = path.resolve("slides");
const output = path.resolve(
  presentation ? ".local/lecture-rehearsal" : "output/pdf/lectures",
);
await mkdir(output, { recursive: true });
for (const { filename, number: lecture } of await readLectureSources(
  directory,
)) {
  if (number && lecture !== number) continue;
  await exportStudioPdf(
    path.join(directory, filename),
    path.join(output, filename.replace(/\.md$/, ".pdf")),
    presentation ? "presentation" : "publication",
  );
}
