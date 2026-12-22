type UslPoint = {
  concurrency: number;
  capacity: number;
};

for (const root of document.querySelectorAll<HTMLElement>(
  "[data-amdahl-law-demo]",
)) {
  initializeAmdahlLaw(root);
}

for (const root of document.querySelectorAll<HTMLElement>(
  "[data-lusser-law-demo]",
)) {
  initializeLusserLaw(root);
}

for (const root of document.querySelectorAll<HTMLElement>("[data-usl-demo]")) {
  initializeUsl(root);
}

function initializeLusserLaw(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>("[data-lusser-law-form]");
  if (!form) return;

  const update = () => {
    const correctnessPercent = lawReadNumber(
      root,
      "[data-lusser-law-input='correctness']",
      95,
    );
    const detectionPercent = lawReadNumber(
      root,
      "[data-lusser-law-input='detection']",
      90,
    );
    const recoveryPercent = lawReadNumber(
      root,
      "[data-lusser-law-input='recovery']",
      100,
    );
    const steps = lawReadNumber(root, "[data-lusser-law-input='steps']", 100);
    const correctness = correctnessPercent / 100;
    const detection = detectionPercent / 100;
    const recovery = recoveryPercent / 100;
    const reliabilityAt = (repair: number) =>
      correctness + (1 - correctness) * detection * repair;
    const stoppedStep = (1 - correctness) * detection * (1 - recovery);
    const wrongStep = (1 - correctness) * (1 - detection);
    const stepReliability = reliabilityAt(recovery);
    const correctWorkflow = Math.pow(stepReliability, steps);
    const terminalStep = stoppedStep + wrongStep;
    const failedWorkflow = 1 - correctWorkflow;
    const stoppedWorkflow =
      terminalStep > Number.EPSILON
        ? failedWorkflow * (stoppedStep / terminalStep)
        : 0;
    const wrongWorkflow = Math.max(0, 1 - correctWorkflow - stoppedWorkflow);
    const target = 0.95;
    // Test the same whole-percent settings the reader can actually select.
    let minimumRepair = 0;
    while (
      minimumRepair <= 100 &&
      Math.pow(reliabilityAt(minimumRepair / 100), steps) < target
    ) {
      minimumRepair++;
    }
    const verdict = root.querySelector<HTMLElement>(
      "[data-lusser-law-verdict]",
    );
    const reading = root.querySelector<HTMLElement>(
      "[data-lusser-law-reading]",
    );

    lawSetText(
      root,
      "[data-lusser-law-output='correctness']",
      `${correctnessPercent.toFixed(1)}%`,
    );
    lawSetText(
      root,
      "[data-lusser-law-output='detection']",
      `${detectionPercent.toFixed(0)}%`,
    );
    lawSetText(
      root,
      "[data-lusser-law-output='recovery']",
      `${recoveryPercent.toFixed(0)}%`,
    );
    lawSetText(
      root,
      "[data-lusser-law-output='steps']",
      `${steps} step${steps === 1 ? "" : "s"}`,
    );
    lawSetText(
      root,
      "[data-lusser-step-equation]",
      `r = ${formatDecimal(correctness, 3)} + (${formatDecimal(1 - correctness, 3)} × ${formatDecimal(detection, 3)} × ${formatDecimal(recovery, 3)})`,
    );
    lawSetText(
      root,
      "[data-lusser-step-result]",
      `= ${formatLawPercent(stepReliability, 3)}`,
    );
    lawSetText(
      root,
      "[data-lusser-workflow-equation]",
      `R(${steps}) = ${formatDecimal(stepReliability, 5)}^${steps}`,
    );
    lawSetText(
      root,
      "[data-lusser-workflow-result]",
      `= ${formatLawPercent(correctWorkflow)}`,
    );
    lawSetText(
      root,
      "[data-lusser-chart-value]",
      formatLawPercent(correctWorkflow),
    );
    lawSetText(
      root,
      "[data-lusser-law-metric='step']",
      formatLawPercent(stepReliability, 3),
    );
    lawSetText(
      root,
      "[data-lusser-law-metric='correct']",
      formatLawPercent(correctWorkflow),
    );
    lawSetText(
      root,
      "[data-lusser-law-metric='stopped']",
      formatLawPercent(stoppedWorkflow),
    );
    lawSetText(
      root,
      "[data-lusser-law-metric='wrong']",
      formatLawPercent(wrongWorkflow),
    );
    renderLusserChart(root, stepReliability, steps, target);
    renderLusserOutcomes(root, correctWorkflow, stoppedWorkflow, wrongWorkflow);

    const meetsTarget = correctWorkflow >= target;
    root.classList.toggle("is-law-warning", !meetsTarget);
    if (verdict) {
      verdict.textContent = meetsTarget
        ? "Meets the 95% completion target"
        : `${formatLawPercent(correctWorkflow)} completes correctly`;
    }

    if (reading) {
      const targetGuidance =
        minimumRepair === 0
          ? "Initial correctness already meets the 95% workflow completion target without repair. Wrong results remain a separate outcome to inspect."
          : minimumRepair > 100
            ? `Detection at ${detectionPercent.toFixed(0)}% cannot reach the 95% target even with perfect repair.`
            : `The lowest repair setting that reaches the 95% target is ${minimumRepair}%.`;
      reading.textContent = `At ${formatLawPercent(stepReliability, 3)} per step, ${steps} independent critical step${steps === 1 ? "" : "s"} complete${steps === 1 ? "s" : ""} correctly ${formatLawPercent(correctWorkflow)} of the time. ${formatLawPercent(stoppedWorkflow)} stop safely and ${formatLawPercent(wrongWorkflow)} return a wrong result. ${targetGuidance}`;
    }
  };

  form.addEventListener("input", () => {
    setLusserPresetState(root);
    update();
  });
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-lusser-preset]",
  )) {
    button.addEventListener("click", () => {
      const preset = button.dataset.lusserPreset;
      if (preset === "detected") {
        setLusserValues(root, {
          correctness: 95,
          detection: 90,
          recovery: 0,
          steps: 20,
        });
      } else {
        setLusserValues(root, {
          correctness: 95,
          detection: 90,
          recovery: 100,
          steps: 100,
        });
      }
      setLusserPresetState(root, preset);
      update();
    });
  }
  update();
}

function setLusserValues(
  root: HTMLElement,
  values: Record<"correctness" | "detection" | "recovery" | "steps", number>,
) {
  for (const [name, value] of Object.entries(values)) {
    const input = root.querySelector<HTMLInputElement>(
      `[data-lusser-law-input='${name}']`,
    );
    if (input) input.value = String(value);
  }
}

function setLusserPresetState(root: HTMLElement, activePreset?: string) {
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-lusser-preset]",
  )) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.lusserPreset === activePreset),
    );
  }
}

function renderLusserChart(
  root: HTMLElement,
  stepReliability: number,
  selectedSteps: number,
  target: number,
) {
  const chart = root.querySelector<SVGElement>("[data-lusser-chart]");
  if (!chart) return;

  const maximumSteps = 200;
  const width = 600;
  const height = 180;
  const left = 38;
  const top = 18;
  const x = (step: number) => left + (step / maximumSteps) * width;
  const y = (reliability: number) => top + height - reliability * height;
  const points = Array.from({ length: maximumSteps + 1 }, (_, step) => ({
    step,
    reliability: Math.pow(stepReliability, step),
  }));
  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(point.step).toFixed(1)},${y(point.reliability).toFixed(1)}`,
    )
    .join(" ");
  const selectedReliability = Math.pow(stepReliability, selectedSteps);
  labelCurvePoint(
    chart,
    x(selectedSteps),
    `${selectedSteps} ${selectedSteps === 1 ? "step" : "steps"} · ${formatLawPercent(selectedReliability)}`,
  );
  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map(
      (ratio) =>
        `<line x1="${left}" y1="${y(ratio)}" x2="${left + width}" y2="${y(ratio)}" />`,
    )
    .join("");

  chart.innerHTML = `<g class="lusser-grid">${grid}</g>
<line class="lusser-target-line" x1="${left}" y1="${y(target)}" x2="${left + width}" y2="${y(target)}" />
<path class="lusser-reliability-path" d="${path}" />
<line class="lusser-selected-guide" x1="${x(selectedSteps)}" y1="${top}" x2="${x(selectedSteps)}" y2="${top + height}" />
<circle class="lusser-selected-point" cx="${x(selectedSteps)}" cy="${y(selectedReliability)}" r="7" />`;
  chart.setAttribute(
    "aria-label",
    `Reliability curve over 200 independent critical steps. At ${selectedSteps} steps, correct completion is ${formatLawPercent(selectedReliability)}. The target is 95%.`,
  );
}

function renderLusserOutcomes(
  root: HTMLElement,
  correct: number,
  stopped: number,
  wrong: number,
) {
  const outcomes = { correct, stopped, wrong };
  for (const [name, probability] of Object.entries(outcomes)) {
    const segment = root.querySelector<HTMLElement>(
      `[data-lusser-outcome-segment='${name}']`,
    );
    if (segment) segment.style.inlineSize = `${probability * 100}%`;
  }
  const bar = root.querySelector<HTMLElement>("[data-lusser-outcome-bar]");
  bar?.setAttribute(
    "aria-label",
    `${formatLawPercent(correct)} correct completion, ${formatLawPercent(stopped)} safe stop, and ${formatLawPercent(wrong)} wrong result.`,
  );
}

function formatDecimal(value: number, digits: number) {
  return value.toFixed(digits).replace(/^0/, "");
}

function formatLawPercent(value: number, digits = 1) {
  // Keep a near miss distinguishable from the 95% target, including in the chart.
  const percent = value * 100;
  const rounded = percent.toFixed(digits);
  if (percent < 95 && Number(rounded) === 95) {
    const precise = percent.toFixed(3);
    return Number(precise) === 95 ? "<95%" : `${precise}%`;
  }
  return `${rounded}%`;
}

function initializeAmdahlLaw(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>("[data-amdahl-law-form]");
  if (!form) return;

  const update = () => {
    const parallelPercent = lawReadNumber(
      root,
      "[data-amdahl-law-input='parallel']",
      80,
    );
    const agents = lawReadNumber(root, "[data-amdahl-law-input='agents']", 4);
    const parallel = parallelPercent / 100;
    const sequential = 1 - parallel;
    const relativeDuration = sequential + parallel / agents;
    const speedup = 1 / relativeDuration;
    const efficiency = speedup / agents;
    const ceiling = 1 / sequential;
    const sequentialBar = root.querySelector<HTMLElement>(
      "[data-amdahl-sequential]",
    );
    const parallelBar = root.querySelector<HTMLElement>(
      "[data-amdahl-parallel]",
    );
    const verdict = root.querySelector<HTMLElement>(
      "[data-amdahl-law-verdict]",
    );
    const reading = root.querySelector<HTMLElement>(
      "[data-amdahl-law-reading]",
    );

    lawSetText(
      root,
      "[data-amdahl-law-output='parallel']",
      `${parallelPercent}%`,
    );
    lawSetText(
      root,
      "[data-amdahl-law-output='agents']",
      `${agents} agent${agents === 1 ? "" : "s"}`,
    );
    lawSetText(
      root,
      "[data-amdahl-agents-label]",
      `${agents} agent${agents === 1 ? "" : "s"}`,
    );
    lawSetText(
      root,
      "[data-amdahl-duration]",
      `${(relativeDuration * 100).toFixed(1)}%`,
    );
    lawSetText(
      root,
      "[data-amdahl-law-metric='speedup']",
      `${speedup.toFixed(2)}×`,
    );
    lawSetText(
      root,
      "[data-amdahl-law-metric='duration']",
      `${(relativeDuration * 100).toFixed(1)}%`,
    );
    lawSetText(
      root,
      "[data-amdahl-law-metric='efficiency']",
      `${(efficiency * 100).toFixed(1)}%`,
    );
    lawSetText(
      root,
      "[data-amdahl-law-metric='ceiling']",
      `${ceiling.toFixed(2)}×`,
    );

    if (sequentialBar) sequentialBar.style.inlineSize = `${sequential * 100}%`;
    if (parallelBar)
      parallelBar.style.inlineSize = `${(parallel / agents) * 100}%`;
    if (verdict) verdict.textContent = `${speedup.toFixed(2)}× ideal speedup`;
    if (reading) {
      reading.textContent = `${agents} agent${agents === 1 ? "" : "s"} divide the parallel work, but the sequential ${Math.round(sequential * 100)}% remains. Even unlimited agents cannot exceed ${ceiling.toFixed(2)}× before coordination costs are considered.`;
    }
  };

  form.addEventListener("input", update);
  update();
}

function initializeUsl(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>("[data-usl-form]");
  if (!form) return;

  const update = () => {
    const alpha = lawReadNumber(root, "[data-usl-input='alpha']", 0.03);
    const beta = lawReadNumber(root, "[data-usl-input='beta']", 0.002);
    const selectedN = lawReadNumber(root, "[data-usl-input='concurrency']", 8);
    const points = Array.from({ length: 32 }, (_, index) => ({
      concurrency: index + 1,
      capacity: uslCapacity(index + 1, alpha, beta),
    }));
    const fallbackPoint = { concurrency: 1, capacity: 1 };
    const selected = points[selectedN - 1] ?? points[0] ?? fallbackPoint;
    const peakCapacity = Math.max(...points.map((point) => point.capacity));
    const peaks = points.filter((point) =>
      sameUslCapacity(point.capacity, peakCapacity),
    );
    const firstPeak = peaks[0]!;
    const lastPeak = peaks[peaks.length - 1]!;
    const peakLabel =
      peaks.length === 1
        ? String(firstPeak.concurrency)
        : `${firstPeak.concurrency}–${lastPeak.concurrency}`;
    const next = points[selectedN] ?? selected;
    const change = next.capacity - selected.capacity;
    const tied = sameUslCapacity(next.capacity, selected.capacity);
    const nextHelps = !tied && change > 0;
    const hasInteriorPeak = firstPeak.concurrency < points.length;
    const atPeak = hasInteriorPeak && peaks.includes(selected);
    const verdict = root.querySelector<HTMLElement>("[data-usl-verdict]");
    const reading = root.querySelector<HTMLElement>("[data-usl-reading]");

    lawSetText(root, "[data-usl-output='alpha']", alpha.toFixed(3));
    lawSetText(root, "[data-usl-output='beta']", beta.toFixed(4));
    lawSetText(
      root,
      "[data-usl-output='concurrency']",
      `${selectedN} worker${selectedN === 1 ? "" : "s"}`,
    );
    lawSetText(
      root,
      "[data-usl-metric='selected']",
      `${selected.capacity.toFixed(2)}×`,
    );
    lawSetText(root, "[data-usl-metric='peak-n']", peakLabel);
    lawSetText(
      root,
      "[data-usl-metric='peak-capacity']",
      `${peakCapacity.toFixed(2)}×`,
    );
    lawSetText(
      root,
      "[data-usl-metric='next']",
      selectedN === 32
        ? "not shown"
        : tied
          ? "unchanged"
          : nextHelps
            ? "helps"
            : "hurts",
    );
    renderUslChart(root, points, selected, peaks, peakLabel, hasInteriorPeak);

    root.classList.toggle("is-law-warning", !tied && !nextHelps && !atPeak);
    if (selectedN === 32) {
      if (verdict) verdict.textContent = "Inspect the curve, not one endpoint";
    } else if (tied) {
      if (verdict)
        verdict.textContent = "The next worker leaves capacity unchanged";
    } else if (atPeak) {
      if (verdict) verdict.textContent = "Modeled capacity peaks here";
    } else if (nextHelps) {
      if (verdict) verdict.textContent = "Capacity is still rising";
    } else {
      if (verdict)
        verdict.textContent = "More concurrency now reduces capacity";
    }

    if (reading) {
      const rangeReading =
        alpha === 0 && beta === 0
          ? "Zero scaling costs give linear capacity C(N) = N with no finite optimum in this ideal model."
          : !hasInteriorPeak
            ? beta === 0
              ? "This curve keeps rising beyond the displayed range; no finite peak exists with these costs."
              : "No interior peak is shown. The largest displayed value is at 32; inspect a wider range before locating the optimum."
            : `The curve peaks at ${peakLabel}; ${
                selectedN < firstPeak.concurrency
                  ? "additional concurrency still helps, but with diminishing return."
                  : atPeak
                    ? "this is the modeled balance point for the chosen costs."
                    : "contention and coherency costs now outweigh the added worker."
              }`;
      reading.textContent = `At ${selectedN} worker${selectedN === 1 ? "" : "s"}, modeled relative capacity is ${selected.capacity.toFixed(2)}×. ${rangeReading} Fit α and β from measurements before treating this as a prediction.`;
    }
  };

  form.addEventListener("input", update);
  update();
}

function sameUslCapacity(left: number, right: number) {
  return Math.abs(left - right) <= Number.EPSILON * Math.max(left, right) * 2;
}

function uslCapacity(concurrency: number, alpha: number, beta: number) {
  return (
    concurrency /
    (1 + alpha * (concurrency - 1) + beta * concurrency * (concurrency - 1))
  );
}

function renderUslChart(
  root: HTMLElement,
  points: UslPoint[],
  selected: UslPoint,
  peaks: UslPoint[],
  peakLabel: string,
  hasInteriorPeak: boolean,
) {
  const chart = root.querySelector<SVGElement>("[data-usl-chart]");
  if (!chart) return;

  const width = 600;
  const height = 200;
  const left = 20;
  const top = 20;
  const maximum = Math.max(...points.map(({ capacity }) => capacity), 1);
  const peak = peaks[0]!;
  const x = (point: UslPoint) =>
    left + ((point.concurrency - 1) / (points.length - 1)) * width;
  const y = (point: UslPoint) =>
    top + height - (point.capacity / maximum) * height;
  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(point).toFixed(1)},${y(point).toFixed(1)}`,
    )
    .join(" ");
  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map((ratio) => {
      const lineY = top + height - ratio * height;
      return `<line x1="${left}" y1="${lineY}" x2="${left + width}" y2="${lineY}" />`;
    })
    .join("");

  chart.innerHTML = `<g class="usl-grid">${grid}</g>
<path class="usl-capacity-path" d="${path}" />
<line class="usl-selected-guide" x1="${x(selected)}" y1="${top}" x2="${x(selected)}" y2="${top + height}" />
${peaks.map((point) => `<circle class="usl-peak-point" cx="${x(point)}" cy="${y(point)}" r="6" />`).join("")}
<circle class="usl-selected-point" cx="${x(selected)}" cy="${y(selected)}" r="7" />`;
  labelCurvePoint(
    chart,
    x(peak),
    `${hasInteriorPeak ? "Peak" : "Best shown"} N=${peakLabel} · ${maximum.toFixed(2)}×`,
  );
  chart.setAttribute(
    "aria-label",
    `Relative capacity curve from 1 to ${points.length} workers. Selected concurrency ${selected.concurrency} has ${selected.capacity.toFixed(2)} times capacity. ${hasInteriorPeak ? "Peak is" : "Largest displayed value is"} ${maximum.toFixed(2)} times at ${peakLabel} workers.`,
  );
}

// Keep labels at reading size even when the SVG shrinks on a phone.
function labelCurvePoint(chart: SVGElement, x: number, text: string) {
  const label =
    chart.parentElement?.querySelector<HTMLElement>(".law-point-label");
  if (!label || !(chart instanceof SVGSVGElement)) return;
  label.textContent = text;
  label.style.setProperty(
    "--point",
    `${(100 * x) / chart.viewBox.baseVal.width}%`,
  );
}

function lawReadNumber(root: HTMLElement, selector: string, fallback: number) {
  const value = Number(root.querySelector<HTMLInputElement>(selector)?.value);
  return Number.isFinite(value) ? value : fallback;
}

function lawSetText(root: HTMLElement, selector: string, value: string) {
  const element = root.querySelector<HTMLElement>(selector);
  if (element) element.textContent = value;
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toFixed(1) : value.toFixed(1);
}
