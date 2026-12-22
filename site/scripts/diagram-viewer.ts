export function enableDiagramViewer() {
  for (const diagram of document.querySelectorAll<SVGSVGElement>(
    "figure svg[data-book-diagram]",
  )) {
    const canvas = diagram.closest(".book-diagram-canvas") ?? diagram;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "expand-diagram";
    open.title = "Expand diagram";
    open.setAttribute("aria-label", open.title);
    const title = diagram.querySelector("title");
    if (title?.id) open.setAttribute("aria-describedby", title.id);
    open.innerHTML = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 2h5v5M14 2 9 7M7 14H2V9M2 14l5-5"/></svg>`;
    open.setAttribute("aria-haspopup", "dialog");
    canvas.before(open);
    if (canvas !== diagram) {
      const updateEdges = () => {
        canvas.classList.toggle("more-left", canvas.scrollLeft > 1);
        canvas.classList.toggle(
          "more-right",
          canvas.scrollLeft + canvas.clientWidth < canvas.scrollWidth - 1,
        );
      };
      canvas.addEventListener("scroll", updateEdges, { passive: true });
      const observer = new ResizeObserver(updateEdges);
      observer.observe(canvas);
      observer.observe(diagram);
    }
    open.addEventListener("click", () => {
      const base = `/concepts/visuals/${diagram.dataset.bookDiagram}`;
      const dialog = document.createElement("dialog");
      dialog.className = "diagram-viewer";
      dialog.setAttribute("aria-label", "Expanded diagram");
      dialog.innerHTML = `
        <form method="dialog">
          <button type="button" aria-label="Zoom out">−</button>
          <button type="button">Fit</button>
          <button type="button" aria-label="Zoom in">+</button>
          <button autofocus>Close</button>
        </form>
        <span class="visually-hidden" id="diagram-help">Use plus and minus to zoom, 0 to fit, and the arrow keys to pan. Escape closes the viewer.</span>
        <div tabindex="0" role="region" aria-label="Scrollable diagram" aria-describedby="diagram-help"></div>
        <footer>Download <a download>SVG</a><a download>PNG</a><output aria-label="Zoom level"></output></footer>`;
      const [out, fit, zoom] = dialog.querySelectorAll("button");
      const [svg, png] = dialog.querySelectorAll("a");
      svg!.href = `${base}.svg`;
      png!.href = `${base}.png`;
      const viewport = dialog.querySelector("div")!;
      const image = viewerDiagram(diagram);
      viewport.append(image);
      dialog.setAttribute(
        "aria-describedby",
        `${image.querySelector("title")!.id} diagram-help`,
      );
      const { width, height } = diagram.viewBox.baseVal;
      const ratio = width / height;
      const percent = dialog.querySelector("output")!;
      let scale = 1;
      function resize(next: number, anchor?: Point, origin?: Point) {
        const bounds = viewport.getBoundingClientRect();
        const before = image.getBoundingClientRect();
        const x = anchor?.x ?? bounds.left + viewport.clientWidth / 2;
        const y = anchor?.y ?? bounds.top + viewport.clientHeight / 2;
        scale = Math.min(6, Math.max(1, next));
        if (ratio) {
          const width = Math.min(
            viewport.clientWidth,
            viewport.clientHeight * ratio,
          );
          image.style.width = `${scale * width}px`;
          if (before.width && before.height && scale > 1) {
            const after = image.getBoundingClientRect();
            viewport.scrollBy(
              after.left +
                (origin?.x ?? (x - before.left) / before.width) * after.width -
                x,
              after.top +
                (origin?.y ?? (y - before.top) / before.height) * after.height -
                y,
            );
          }
        }
        percent.value = `${Math.round(scale * 100)}%`;
        viewport.classList.toggle("zoomed", scale > 1);
        // Native disabled drops keyboard focus when a zoom limit is reached.
        out!.setAttribute("aria-disabled", String(scale === 1));
        zoom!.setAttribute("aria-disabled", String(scale === 6));
        if (scale === 1) viewport.scrollTo(0, 0);
      }
      out!.onclick = () => {
        if (scale > 1) resize(scale / 1.5);
      };
      zoom!.onclick = () => {
        if (scale < 6) resize(scale * 1.5);
      };
      fit!.onclick = () => resize(1);
      bindGestures(viewport, image, (factor, point, origin) =>
        resize(scale * factor, point, origin),
      );
      dialog.addEventListener("keydown", (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === "+") zoom!.click();
        if (event.key === "-") out!.click();
        if (event.key === "0") fit!.click();
      });
      const observer = new ResizeObserver(() => resize(scale));
      dialog.onclose = () => {
        observer.disconnect();
        dialog.remove();
      };
      document.body.append(dialog);
      dialog.showModal();
      observer.observe(viewport);
      resize(1);
    });
  }
}

// Keep the chapter's theme styles and give the copy its own labels and arrows.
function viewerDiagram(diagram: SVGSVGElement) {
  const copy = diagram.cloneNode(true) as SVGSVGElement;
  for (const element of copy.querySelectorAll("[id]")) {
    element.id = `viewer-${element.id}`;
  }
  const labels = copy.getAttribute("aria-labelledby");
  if (labels)
    copy.setAttribute("aria-labelledby", labels.replace(/\S+/g, "viewer-$&"));
  for (const path of copy.querySelectorAll("[marker-end]")) {
    path.setAttribute(
      "marker-end",
      path.getAttribute("marker-end")!.replace("url(#", "url(#viewer-"),
    );
  }
  return copy;
}

type Point = { x: number; y: number };

function bindGestures(
  viewport: HTMLElement,
  image: SVGSVGElement,
  zoom: (factor: number, point: Point, origin?: Point) => void,
) {
  const pointers = new Map<number, Point>();
  let origin: Point | undefined;
  const measure = () => {
    const [a, b = a] = [...pointers.values()] as [Point, Point?];
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };
  viewport.onpointerdown = (event) => {
    if (event.button !== 0 || pointers.size >= 2) return;
    viewport.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // Keep the original image coordinates through the whole pinch. Repeated
    // scroll offsets round to pixels and otherwise drift on each move.
    if (pointers.size === 2) {
      const center = measure();
      const rect = image.getBoundingClientRect();
      if (rect.width && rect.height)
        origin = {
          x: (center.x - rect.left) / rect.width,
          y: (center.y - rect.top) / rect.height,
        };
    }
  };
  viewport.onpointermove = (event) => {
    if (!pointers.has(event.pointerId)) return;
    const before = measure();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = measure();
    if (before.distance && after.distance)
      zoom(after.distance / before.distance, after, origin);
    else viewport.scrollBy(before.x - after.x, before.y - after.y);
  };
  const end = (event: PointerEvent) => {
    if (pointers.delete(event.pointerId)) origin = undefined;
  };
  viewport.onpointerup = end;
  viewport.onpointercancel = end;
  viewport.onlostpointercapture = (event) => {
    // Implicit capture on the image transfers to the viewport on touch.
    if (event.target === viewport) end(event);
  };
  viewport.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.01), {
        x: event.clientX,
        y: event.clientY,
      });
    },
    { passive: false },
  );
}
