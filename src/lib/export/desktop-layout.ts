// Screenshots should look the same whether they're taken on a phone or a
// desktop, and that look is the desktop one. On a narrow screen the live page
// renders its mobile layout (smaller fonts and chart heights from
// useResponsive, a ~360px-wide Chart.js canvas), and a clone can't re-layout a
// canvas - it only copies its pixels. So for the moment it takes to clone a
// section, re-render that section at desktop width, then put it back.

import {
  DESKTOP_EXPORT_WIDTH,
  DESKTOP_MIN_VIEWPORT,
  getChartForCanvas,
  setDesktopLayoutForced,
} from "@/lib/export/desktop-layout-state";

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

async function settle(): Promise<void> {
  // One frame for React to commit, one for ResizeObservers (Chart.js resize,
  // overlay positions) to fire, one for whatever state they set.
  await nextFrame();
  await nextFrame();
  await nextFrame();
}

/**
 * Wait (bounded) until every canvas in `elements` has a laid-out size. A
 * chart that remounts for the desktop layout (team-page history charts)
 * gets a fresh canvas that Chart.js sizes a few frames later; copied before
 * then it was 0x0 and the phone export showed only the end-of-line labels.
 */
async function waitForSizedCanvases(
  elements: HTMLElement[],
  timeoutMs = 2000,
): Promise<void> {
  const deadline = performance.now() + timeoutMs;
  const unsized = () =>
    elements
      .flatMap((el) => Array.from(el.querySelectorAll("canvas")))
      .some((canvas) => {
        const rect = canvas.getBoundingClientRect();
        return rect.width === 0 || rect.height === 0 || !getChartForCanvas(canvas);
      });
  while (unsized() && performance.now() < deadline) {
    await nextFrame();
  }
}

/** Jump every Chart.js chart in `elements` to its final frame. */
function finishChartAnimations(elements: HTMLElement[]): void {
  elements
    .flatMap((el) => Array.from(el.querySelectorAll("canvas")))
    .forEach((canvas) => {
      const chart = getChartForCanvas(canvas);
      // update("none") only draws at once when no animation is running;
      // stop() cancels the running one first.
      chart?.stop();
      chart?.update("none");
    });
}

/**
 * Run `capture` (which clones/measures the elements) with those elements laid
 * out as on a desktop. On a desktop-width screen it just runs `capture`.
 * A cover hides the brief re-layout on the phone.
 *
 * Pass `targets` as a function when the page may render a different tree for
 * desktop (team pages do): it is called again after the switch, and
 * `capture` gets the elements now on the page. Holding on to the phone
 * layout's elements, an export cloned detached nodes whose charts were 0x0.
 */
export async function withDesktopLayout<T>(
  targets: HTMLElement[] | (() => HTMLElement[]),
  capture: (elements: HTMLElement[]) => T | Promise<T>,
): Promise<T> {
  const resolve = typeof targets === "function" ? targets : () => targets;
  if (
    typeof window === "undefined" ||
    window.innerWidth >= DESKTOP_MIN_VIEWPORT
  ) {
    return capture(resolve());
  }

  const { scrollX, scrollY } = window;
  const saved = new Map<HTMLElement, { width: string; maxWidth: string }>();
  const widen = (elements: HTMLElement[]) =>
    elements.forEach((el) => {
      if (!saved.has(el)) {
        saved.set(el, { width: el.style.width, maxWidth: el.style.maxWidth });
      }
      el.style.width = `${Math.max(DESKTOP_EXPORT_WIDTH, el.getBoundingClientRect().width)}px`;
      el.style.maxWidth = "none";
    });

  const cover = document.createElement("div");
  cover.setAttribute("aria-hidden", "true");
  cover.textContent = "Creating image…";
  cover.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${getComputedStyle(document.body).backgroundColor || "#ffffff"};
    color: ${getComputedStyle(document.body).color || "#334155"};
    font: 600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  `;
  document.body.appendChild(cover);

  try {
    setDesktopLayoutForced(true);
    let elements = resolve();
    widen(elements);
    await settle();
    // React may have swapped the elements out for the desktop tree.
    const current = resolve();
    if (current.some((el, i) => el !== elements[i])) {
      elements = current;
      widen(elements);
      await settle();
    }
    await waitForSizedCanvases(elements);
    finishChartAnimations(elements);
    await settle();
    // The re-render the resize set off (end-of-line logo positions, new
    // options) can start another animation; draw the final frame again,
    // synchronously, right before cloning.
    finishChartAnimations(elements);
    return await capture(elements);
  } finally {
    saved.forEach(({ width, maxWidth }, el) => {
      el.style.width = width;
      el.style.maxWidth = maxWidth;
    });
    setDesktopLayoutForced(false);
    window.scrollTo(scrollX, scrollY);
    cover.remove();
  }
}
