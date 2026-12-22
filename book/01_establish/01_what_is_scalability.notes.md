## Chapter purpose

- Define scalability as a relationship between a named pressure and a maintained goal.
- Give the course a stable four-pressure vocabulary: demand, data, contributors, and change.
- Separate what grows from architecture and infrastructure choices made in response.
- Distinguish scalability from performance, elasticity, resilience, and efficiency.
- Introduce the pressure–limit–response–trade-off–evidence chain used by later chapters.
- Produce bounded runtime and development-system claims that the Benchmarking chapter can operationalize.

## Implemented spine

1. Contrast a fast feed with a slow release.
   Use Hill, Bondi and Duboc to motivate the book’s working definition.
2. Vary demand and history separately, then ask how much capacity additional servers buy.
3. Use a hypothetical `blocked` state to separate review delays from compatibility work.
   Keep the author’s field note distinct from research on distributed human teams.
4. Introduce the four pressures as the book’s synthesis.
   A separate feed copy connects runtime gains to future maintenance.
5. Separate pressure, response and constraint.
   Distinguish performance, scalability, elasticity, resilience and efficiency.
6. Ask students to choose the missing comparison before showing the four-reader result they need to investigate.
   The 150 ms example and 200 ms worked claim have different goals.
7. Treat the binding limit as a hypothesis.
   Test a response on the feed and in review, then use the scalability-contract exercise.
8. Contrast postponing a feed optimization with preparing readers before changing stored records.
   Use the prototype field note to distinguish validation from verification.
9. Produce one runtime and one development prediction using the [pressure questions](/project/procedures/#explain-your-pressure-test).

## Scope and consistency notes

- Keep the four pressure labels aligned across the reader tables, scalability-contract exercise, project artifact, and later comparison rubric.
- Keep the dimensions as separate claims; the chapter does not calculate a weighted scalability score or recommend an architecture from one.
- Business value, sustainability, privacy, regulation, cost, hardware, time, and expertise remain constraints or outcome criteria rather than growth axes in this taxonomy.
- Architecture and infrastructure may themselves become complex, but in this chapter they are treated as response surfaces so students do not confuse a mechanism with the pressure it addresses.
- Agents appear in two roles: as web consumers that can increase demand and as development contributors that can increase coordination pressure.
- Discuss cognitive load under contributors as a limit on human review.
  Keep the four pressures and leave agent cognition open.
- Preserve the difference between a bounded local claim and a universal promise.

## Notes for further development

- Decide whether the Establish project discussion should require every group to show one challenged claim and explain which assumed limit was wrong.
- Add a compact visual only if students struggle to distinguish the four pressures from response surfaces and constraints; the tables and claim exercise currently cover that relationship.
- Keep model configuration, hardware, privacy, availability, context, and latency visible as constraints in both assigned environments.
  Treat model size and inference location as separate variables; both assigned models may be department-hosted.
- Use the chapter's multiple dimensions to prevent the AI comparison from swallowing runtime behavior.
  Every implementation should still address comparable web pressures.
- Obsidian candidate: `Clippings/_Processed/A Survey on Large Language Model Impact on Software Evolvability and Maintainability the Good, the Bad, the Ugly, and the Remedy.md` could support the contributor and change dimensions.
- Obsidian candidate: `Clippings/_Processed/Every layer of review makes you 10x slower.md` could support a carefully bounded discussion of review queues, coordination latency, and modularity.
