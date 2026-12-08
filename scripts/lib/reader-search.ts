import { close, createIndex } from "pagefind";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { concepts } from "../../shared/concepts.ts";
import type { BookPassage } from "../../shared/book-retrieval.ts";
import { escapeHtml } from "./text.ts";

export async function writeReaderIndex(
  outputPath: string,
  passages: BookPassage[],
) {
  const built = await createIndex({ forceLanguage: "en" });
  try {
    const index = built.index;
    if (!index || built.errors.length) throw Error(built.errors.join("\n"));
    async function add(url: string, title: string, body: string) {
      const { errors } = await index!.addHTMLFile({
        url,
        content: `<html lang="en"><body><h1>${escapeHtml(title)}</h1>${body}</body></html>`,
      });
      if (errors.length) throw Error(errors.join("\n"));
    }
    for (const passage of passages) {
      const { pathname, hash } = new URL(passage.url);
      await add(
        pathname + hash,
        [...new Set([passage.title, passage.heading])].join(" · "),
        escapeHtml(passage.text),
      );
    }
    for (const concept of concepts) {
      const contexts = JSON.stringify(
        concept.contexts.map(({ label, href }) => ({ label, href })),
      );
      await add(
        `/concepts/#${concept.id}`,
        concept.title,
        `<p>${escapeHtml(concept.definition)}</p><meta data-pagefind-meta="contexts[content]" content="${escapeHtml(contexts)}">`,
      );
    }
    const { errors, files } = await index.getFiles();
    if (errors.length) throw Error(errors.join("\n"));
    for (const file of files) {
      // We use the search API directly, without Pagefind's packaged interfaces.
      if (/^pagefind-(?:.*ui|highlight)\./.test(file.path)) continue;
      const target = path.join(outputPath, file.path);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, file.content);
    }
    const titles = new Set([
      ...concepts.map((concept) => concept.title),
      ...passages.map((passage) =>
        passage.heading.replace(/^(?:[A-Z]+|\d+)(?:\.\d+)+\s+/, ""),
      ),
    ]);
    await writeFile(
      path.join(outputPath, "../suggestions.json"),
      JSON.stringify([...titles]),
    );
  } finally {
    await close();
  }
}
