import assert from "node:assert/strict";
import test from "node:test";
import { fromHtml } from "hast-util-from-html";
import { renderMarkdown } from "../scripts/lib/markdown.ts";

test("a web-only practice passage preserves the visible prose, links, source offsets and feedback target", () => {
  const marker = "% Web edition only\n";
  const practice = "Read the [case](/case-studies/) and explain the result.";
  for (const prefix of ["The condition still holds.\n", ""]) {
    const source = prefix + marker + practice;
    const chapter = { number: "2" };
    const { content } = renderMarkdown(source, chapter);
    const ordinary = renderMarkdown(prefix + practice, chapter).content;
    const paragraph = fromHtml(content, { fragment: true }).children[0];
    assert.ok(paragraph?.type === "element" && paragraph.tagName === "p");
    const tail = prefix ? paragraph.children[1] : paragraph;
    assert.ok(tail?.type === "element");
    assert.deepEqual(tail.properties.className, ["web-edition-only"]);
    assert.match(
      content,
      /Read the <a [^>]+>case<\/a> and explain the result\./,
    );
    const link = tail.children.find(
      (child) => child.type === "element" && child.tagName === "a",
    );
    assert.ok(link?.type === "element");
    assert.equal(
      source.slice(
        Number(link.properties.dataSourceFrom),
        Number(link.properties.dataSourceTo),
      ),
      "[case](/case-studies/)",
    );
    assert.equal(
      paragraph.properties.dataCommentTarget,
      ordinary.match(/data-comment-target="([^"]+)"/)?.[1],
    );
  }
  const literal = renderMarkdown("```text\n" + marker + "```", {
    number: "",
  }).content;
  assert.match(literal, /% Web edition only/);
  assert.doesNotMatch(literal, /web-edition-only/);
});

test("repeated web-edition markers preserve later sentences and their paragraph identity", () => {
  const marker = "% Web edition only";
  const lines = [
    "Shared text.",
    marker,
    "First prompt.",
    marker,
    "Second prompt.",
  ];
  for (const newline of ["\n", "\r\n"]) {
    const render = (source: string) =>
      renderMarkdown(source, { number: "" }).content;
    const plain = render(lines.filter((line) => line !== marker).join(newline));
    const marked = render(lines.join(newline));
    assert.match(
      marked,
      /class="web-edition-only">First prompt\.\s+Second prompt\.<\/span>/,
    );
    assert.equal(
      marked.match(/data-comment-target="([^"]+)"/)?.[1],
      plain.match(/data-comment-target="([^"]+)"/)?.[1],
    );
  }
});

test("a paragraph lead-in can keep a saved link without adding an outline entry", () => {
  const paragraph = "**A register proof.** Compare what each replica can see.";
  const chapter = { number: "C" };
  const { content, tableOfContents } = renderMarkdown(
    "### Partitions\n\n" + paragraph + "\n\n::label[a-register-proof]",
    chapter,
  );
  const originalId = renderMarkdown(paragraph, chapter).content.match(
    /data-comment-target="([^"]+)"/,
  )?.[1];
  assert.ok(originalId);
  assert.equal(content.match(/data-comment-target="([^"]+)"/)?.[1], originalId);
  const block = fromHtml(content, { fragment: true }).children.find(
    (node) => node.type === "element" && node.tagName === "p",
  );
  assert.ok(block?.type === "element");
  const target = block.children[0];
  assert.ok(
    target?.type === "element" && target.properties.id === "a-register-proof",
  );
  assert.equal(content.match(/id="a-register-proof"/g)?.length, 1);
  assert.equal(tableOfContents.length, 1);
});

test("a ScholarMark disclosure folds the follow-up and preserves paragraph feedback targets", () => {
  const prompt =
    "Trace the first patch.\nWhich `TESTS_PASS` belongs to this revision?";
  const answer = "**Check your reasoning:** Look at the revision.";
  const after = "Continue with the project.";
  const label = "Optional follow-up — Can the revised patch ship?";
  const prose = [prompt, answer, after].join("\n\n");
  const disclosure = `:::details[${label}]\n${prompt}\n\n${answer}\n:::`;
  const chapter = { number: "2" };
  const { content } = renderMarkdown(`${disclosure}\n\n${after}`, chapter);
  const details = content.match(/<details\b([^>]*)>([\s\S]*?)<\/details>/);
  assert.ok(details);
  assert.doesNotMatch(details[1]!, /\bopen\b/);
  assert.equal(
    details[2]!.match(/<summary\b[^>]*>(.*?)<\/summary>/)?.[1],
    label,
  );
  assert.match(details[2]!, /<code[^>]*>TESTS_PASS<\/code>/);
  assert.match(details[2]!, /<strong\b[^>]*>Check your reasoning:<\/strong>/);
  assert.doesNotMatch(details[2]!, /Continue with the project/);
  assert.ok(content.indexOf(after) > content.indexOf("</details>"));
  const targets = (html: string) =>
    [...html.matchAll(/data-comment-target="([^"]+)"/g)].map(
      (match) => match[1],
    );
  const originalTargets = targets(renderMarkdown(prose, chapter).content);
  assert.equal(originalTargets.length, 3);
  assert.deepEqual(targets(details[2]!), originalTargets.slice(0, 2));
  assert.deepEqual(targets(content), originalTargets);
});

test("ordinary blockquotes and title-only labels stay visible", () => {
  for (const quote of [
    "> **Sustainability angle**\n>\n> A useful note.",
    "> **Optional follow-up — A quoted title**\n>\n> Still quoted.",
    "> Optional follow-up — This is quoted prose.\n>\n> Still quoted.",
    "> **Optional follow-up — Title with no body**",
  ]) {
    const { content } = renderMarkdown(quote, { number: "2" });
    assert.match(content, /<blockquote\b/);
    assert.doesNotMatch(content, /<details\b/);
  }
});

test("an optional exercise keeps its stable target inside the disclosure and out of the outline", () => {
  const prompt = "Count **all** the records.";
  const source = `# Chapter

## Method

::::details[Optional exercise — Which records count?]
${prompt}

:::details[Check your reasoning]
Include the rejected reports.
:::
::::
::label[review-evidence-exercise]

## Evidence
`;
  const { content, tableOfContents } = renderMarkdown(source, { number: "2" });
  assert.deepEqual(
    tableOfContents.map(({ text }) => text),
    ["Chapter", "2.1 Method", "2.2 Evidence"],
  );
  const disclosure = fromHtml(content, { fragment: true }).children.find(
    (node) => node.type === "element" && node.tagName === "details",
  );
  assert.ok(disclosure?.type === "element");
  assert.equal(disclosure.properties.open, undefined);
  const children = disclosure.children.filter(
    (node) => node.type === "element",
  );
  assert.ok(
    children.some(
      (node) =>
        node.tagName !== "summary" &&
        node.properties.id === "review-evidence-exercise",
    ),
  );
  assert.equal(content.match(/id="review-evidence-exercise"/g)?.length, 1);
  assert.match(content, /href="#review-evidence-exercise"/);
  assert.match(content, /<summary\b[^>]*>Check your reasoning<\/summary>/);
  const paragraph = children.find((node) => node.tagName === "p");
  assert.ok(paragraph);
  const { dataSourceFrom, dataSourceTo, dataCommentTarget } =
    paragraph.properties;
  assert.equal(
    source.slice(Number(dataSourceFrom), Number(dataSourceTo)),
    prompt,
  );
  const target = renderMarkdown(prompt, { number: "" }).content.match(
    /data-comment-target="([^"]+)"/,
  )?.[1];
  assert.ok(target);
  assert.equal(dataCommentTarget, target);
});

test("an optional exercise requires an explicit stable label", () => {
  const source =
    ":::details[Optional exercise — Compare the two trials]\nRead both results.\n:::\n\nContinue.";
  assert.throws(
    () => renderMarkdown(source, { number: "" }),
    /::label\[stable-exercise-id\]/,
  );
});

test("concept references preserve paragraph feedback identity", () => {
  const original = renderMarkdown(
    "# Chapter\n\nA **coding agent** needs a harness and **saturation** evidence.",
    { number: "1" },
  );
  const linked = renderMarkdown(
    "# Chapter\n\nA **[coding agent](/concepts/#agent)** needs a [harness](/concepts/#harness) and [**saturation**](/concepts/#saturation) evidence.",
    { number: "1" },
  );
  assert.equal(
    linked.content.match(/data-comment-target="([^"]+)"/)?.[1],
    original.content.match(/data-comment-target="([^"]+)"/)?.[1],
  );
  assert.match(linked.content, /href="\/concepts\/#agent"/);
});

test("unnumbered documents preserve authored heading numbers", () => {
  const rendered = renderMarkdown("# Brief\n\n## 1. Purpose\n\n### 1.1 Scope", {
    number: "",
  });

  assert.match(rendered.content, />1\. Purpose</);
  assert.match(rendered.content, />1\.1 Scope</);
  assert.doesNotMatch(rendered.content, /class="section-number"/);
  assert.deepEqual(
    rendered.tableOfContents.map(({ text }) => text),
    ["Brief", "1. Purpose", "1.1 Scope"],
  );
});

test("references in unnumbered documents use the heading title alone", () => {
  const { content } = renderMarkdown(
    "## Scope\n\n::label[brief-scope]\n\nSee :ref[brief-scope].",
    { number: "" },
  );
  assert.match(content, /href="#brief-scope"[^>]*>Scope<\/a>/);
});

test("Markdown comment blocks are omitted from content and the table of contents", () => {
  const rendered = renderMarkdown(
    `# Chapter

Visible before.

::: comment
## Hidden section

Hidden paragraph.
---
Hidden note.
:::

## Visible section

Visible after.
`,
    { number: "2" },
  );

  assert.match(rendered.content, /Visible before/);
  assert.match(rendered.content, /Visible after/);
  assert.doesNotMatch(rendered.content, /Hidden/);
  assert.deepEqual(
    rendered.tableOfContents.map(({ text }) => text),
    ["Chapter", "2.1 Visible section"],
  );
});

test("Markdown comment markers inside code fences remain visible", () => {
  const rendered = renderMarkdown(
    `# Chapter

\`\`\`md
::: comment
Draft
:::
\`\`\`
`,
    { number: "2" },
  );

  assert.match(rendered.content, /::: comment/);
  assert.match(rendered.content, /Draft/);
});

test("fenced code is syntax-highlighted during Markdown rendering", () => {
  const rendered = renderMarkdown(
    `# Chapter

\`\`\`ts
const message = "Hello";
\`\`\`
`,
    { number: "2" },
  );

  assert.match(rendered.content, /<code[^>]*class="hljs language-ts"[^>]*>/);
  assert.match(rendered.content, /<span class="hljs-keyword">const<\/span>/);
  assert.match(rendered.content, /<span class="hljs-string">"Hello"<\/span>/);
});

test("plain-text fences stay uncolored without requiring a browser runtime", () => {
  const rendered = renderMarkdown(
    `# Chapter

\`\`\`text
No syntax here.
\`\`\`
`,
    { number: "2" },
  );

  assert.match(
    rendered.content,
    /<code[^>]*class="hljs language-text"[^>]*>No syntax here\.\n<\/code>/,
  );
  assert.doesNotMatch(rendered.content, /hljs-keyword/);
});

test("unclosed Markdown comment blocks fail with the opening line", () => {
  assert.throws(
    () => renderMarkdown("# Chapter\n\n::: comment\nDraft\n", { number: "2" }),
    /Unclosed Markdown comment block starting at line 3/,
  );
});

test("citations automatically link to a generated bibliography", () => {
  const bibliography = `@article{little1961,
  author = {Little, John D. C.},
  title = {A Proof for the Queuing Formula},
  year = {1961}
}`;
  const rendered = renderMarkdown(
    `# Chapter

As :citet[little1961] showed, the relationship is stable.
`,
    { number: "2" },
    bibliography,
  );

  assert.match(rendered.content, /class="semantic-citation"/);
  assert.match(rendered.content, /Little \(1961\)/);
  assert.match(rendered.content, /class="semantic-bibliography"/);
  assert.match(
    rendered.content,
    /<a[^>]+class="semantic-citation"[^>]+href="#reference-little1961"/,
  );
  assert.match(rendered.content, /<li id="reference-little1961">/);
  assert.deepEqual(
    rendered.tableOfContents.map(({ text }) => text),
    ["Chapter", "2.1 References"],
  );
});

test("a bibliography edit updates a citation even when its key stays the same", () => {
  const render = (year: number) =>
    renderMarkdown(
      "# Example\n\nSee :citet[example].",
      { number: "1" },
      `@article{example, author={Little, John}, title={Queues}, year={${year}}}`,
    ).content;
  assert.match(render(1961), /Little \(1961\)/);
  const updated = render(1970);
  assert.match(updated, /Little \(1970\)/);
  assert.doesNotMatch(updated, /1961/);
});

test("an explicit bibliography is not duplicated", () => {
  const rendered = renderMarkdown(
    `# Chapter

Earlier work established the relationship :cite[little1961].

## Sources

::bibliography[]
`,
    { number: "2" },
    `@article{little1961,
  author = {Little, John D. C.},
  title = {A Proof for the Queuing Formula},
  year = {1961}
}`,
  );

  assert.equal(
    rendered.content.match(/class="semantic-bibliography"/g)?.length,
    1,
  );
  assert.doesNotMatch(rendered.content, />References</);
});

test("citation syntax in a code fence does not generate a bibliography", () => {
  const rendered = renderMarkdown(
    `# Chapter

\`\`\`md
:cite[little1961]
\`\`\`
`,
    { number: "2" },
  );

  assert.doesNotMatch(rendered.content, /semantic-bibliography/);
  assert.deepEqual(
    rendered.tableOfContents.map(({ text }) => text),
    ["Chapter"],
  );
});

test("bibliography URLs remain clickable", () => {
  const rendered = renderMarkdown(
    `# Chapter

Earlier work established the relationship :cite[little1961].

## References

::bibliography[]
`,
    { number: "2" },
    `@article{little1961,
  author = {Little, John D. C.},
  title = {A Proof for the Queuing Formula},
  year = {1961},
  url = {https://doi.org/10.1287/opre.9.3.383}
}`,
  );

  assert.match(
    rendered.content,
    /href="https:\/\/doi\.org\/10\.1287\/opre\.9\.3\.383"/,
  );
  assert.match(rendered.content, /target="_blank"/);
});

test("postfix labels attach after captioned tables", () => {
  const rendered = renderMarkdown(
    `# Chapter

| Sample | Value |
| ------ | ----: |
| A      |    42 |
::caption[Measurements collected during the trial.]
::label[table:measurements]

See :ref[table:measurements]{text="the measurements table"}.
See also :ref[table:measurements].
`,
    { number: "2" },
  );

  assert.match(
    rendered.content,
    /<table(?=[^>]*class="semantic-table")(?=[^>]*id="table:measurements")[^>]*>/,
  );
  assert.match(
    rendered.content,
    /<caption class="semantic-table-caption"[^>]*><span class="semantic-table-number">Table 2\.1\.<\/span> Measurements collected during the trial\. <a aria-label="Link to Table 2\.1" class="table-anchor" href="#table:measurements">#<\/a><\/caption>/,
  );
  assert.doesNotMatch(rendered.content, /class="semantic-label"/);
  assert.match(
    rendered.content,
    /href="#table:measurements"[^>]*>the measurements table<\/a>/,
  );
  assert.match(
    rendered.content,
    /data-reference="table:measurements"[^>]*>Table 2\.1<\/a>/,
  );
});

test("native figures use chapter-prefixed numbers and direct anchors", () => {
  const rendered = renderMarkdown(
    `# Chapter

:::figure{kind="boxplot" version=1 x-label="Time (ms)" y-label="Method"}
::box[Baseline]{min=12 q1=15 median=18 q3=21 max=27}
::caption[Latency measured across five runs.]
:::
::label[fig:latency]

See :ref[fig:latency].
`,
    { number: "2" },
  );

  assert.match(
    rendered.content,
    /<figure(?=[^>]*class="[^"]*semantic-figure[^"]*")(?=[^>]*id="fig:latency")[^>]*>/,
  );
  assert.match(
    rendered.content,
    /<figcaption class="semantic-figure-caption"><span class="semantic-figure-number">Figure 2\.1\.<\/span> Latency measured across five runs\. <a aria-label="Link to Figure 2\.1" class="figure-anchor" href="#fig:latency">#<\/a><\/figcaption>/,
  );
  assert.match(
    rendered.content,
    /data-reference="fig:latency"[^>]*>Figure 2\.1<\/a>/,
  );
});

test("unknown citation keys fail the build", () => {
  assert.throws(
    () =>
      renderMarkdown("# Chapter\n\nMissing :cite[unknown].", { number: "2" }),
    /Missing citation: unknown/,
  );
});
