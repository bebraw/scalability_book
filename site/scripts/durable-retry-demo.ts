for (const root of document.querySelectorAll<HTMLElement>(
  "[data-durable-retry]",
)) {
  const traces = {
    none: [
      2,
      "The receiver gets key K again. It does not check keys, so it adds notification #2.",
    ],
    same: [
      1,
      "The receiver finds key K and returns its saved result for notification #1. It adds nothing to the inbox.",
    ],
    fresh: [
      2,
      "The receiver gets a new key, K2. It finds no result for K2, so it adds notification #2 even though it already handled K.",
    ],
  } as const;
  const selector = root.querySelector<HTMLSelectElement>("[data-retry-case]")!;
  const render = () => {
    const [count, outcome] = traces[selector.value as keyof typeof traces];
    root.querySelector("[data-retry-count]")!.textContent =
      count === 1 ? "1 notification" : "2 notifications";
    root.querySelector("[data-retry-outcome]")!.textContent = outcome;
  };
  selector.addEventListener("change", render);
  render();
}
