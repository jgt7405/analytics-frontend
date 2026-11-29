import {
  expandExportClone,
  getFullScreenshotDimensions,
} from "@/lib/export/layout";
import { setInlinedSrc, withLoadedImages } from "@/lib/export/inline";
import { saveCanvasImage } from "@/lib/export/save";
import { logger } from "@/lib/logger";

declare global {
  interface Window {
    html2canvas?: (
      element: HTMLElement,
      options?: object,
    ) => Promise<HTMLCanvasElement>;
  }
}

/**
 * Turn a URL into a data URI. Tries a CORS fetch first, then falls back to
 * drawing an <img crossorigin> onto a canvas. Returns the original URL if
 * both fail so the export still references something.
 */
export async function toDataUri(url: string): Promise<string> {
  if (!url || url.startsWith("data:")) return url;

  try {
    const response = await fetch(url, { mode: "cors" });
    if (response.ok) {
      const blob = await response.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // fall through to the <img> approach
  }

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas 2d context unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      try {
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

let loading: Promise<void> | null = null;

/**
 * Load html2canvas once and install it as window.html2canvas, wrapped so
 * every capture waits for (or sets aside) the page's unloaded images first:
 * see withLoadedImages, without which Safari exports could hang forever.
 */
export async function ensureHtml2Canvas(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://html2canvas.hertzen.com/dist/html2canvas.min.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load html2canvas"));
    document.body.appendChild(script);
  }).then(() => {
    const raw = window.html2canvas;
    if (typeof raw !== "function") {
      throw new Error("Failed to load html2canvas");
    }
    // The frame html2canvas re-lays the page out in always gets this
    // window's size, so its media queries and vw units match the layout
    // every export clone was measured in. Callers used to size it to the
    // image; from a phone that crossed Tailwind's sm/md breakpoints, cells
    // grew, and wide tables lost their last columns.
    window.html2canvas = (element, options) =>
      withLoadedImages(() =>
        raw(element, {
          ...options,
          windowWidth: window.innerWidth,
          windowHeight: window.innerHeight,
        }),
      );
  });
  try {
    await loading;
  } catch (error) {
    loading = null; // let the next click try again
    throw error;
  }
}

interface CaptureAndSaveElementOptions {
  /** The live element to clone and rasterize. */
  sourceElement: HTMLElement;
  /** Width (px) the clone is pinned to before capture. */
  contentWidth: number;
  /** Header title rendered above the element in the export. */
  title: string;
  /** Path to the sport logo shown top-left of the export. */
  logoSrc: string;
  /** Download filename, without extension. */
  filename: string;
}

/**
 * Clone `sourceElement` into an off-screen wrapper (with a branded header),
 * inline every raster/SVG image as a data URI, rasterize with html2canvas,
 * and save the result as a PNG. Shared by the Compare-page chart export and
 * the Season Info table export.
 */
export async function captureAndSaveElement({
  sourceElement,
  contentWidth,
  title,
  logoSrc,
  filename,
}: CaptureAndSaveElementOptions): Promise<void> {
  await ensureHtml2Canvas();

  const WRAPPER_PADDING = 20;
  const totalWidth = contentWidth + WRAPPER_PADDING * 2;

  const clone = sourceElement.cloneNode(true) as HTMLElement;
  expandExportClone(sourceElement, clone);
  clone.style.setProperty("width", `${contentWidth}px`, "important");
  clone.style.setProperty("max-width", `${contentWidth}px`, "important");

  const wrapper = document.createElement("div");
  wrapper.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    background: white;
    padding: ${WRAPPER_PADDING}px;
    width: ${totalWidth}px;
  `;
  // --font-roboto-condensed (src/styles/base/variables.css) ends in the bare
  // CSS keyword `system-ui`, which browsers expand correctly for real text
  // layout but html2canvas's manual Canvas 2D text renderer can't resolve
  // reliably - it silently falls back to the canvas's own default font
  // instead. Override it here, scoped to just this export subtree, with
  // system-ui's actual constituent fonts spelled out (same fallback list a
  // couple of chart components already append for this exact reason).
  wrapper.style.setProperty(
    "--font-roboto-condensed",
    '"Roboto Condensed", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  );

  const header = document.createElement("div");
  header.style.cssText = `
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid #e5e7eb;
  `;

  const logo = document.createElement("img");
  logo.src = logoSrc;
  logo.style.cssText = `height: 50px; width: auto;`;

  const titleEl = document.createElement("div");
  titleEl.textContent = title;
  titleEl.style.cssText = `
    flex: 1;
    text-align: center;
    font-size: 18px;
    font-weight: 500;
    color: #1f2937;
  `;

  const date = document.createElement("div");
  date.textContent = new Date().toLocaleDateString();
  date.style.cssText = `font-size: 12px; color: #6b7280; white-space: nowrap;`;

  header.appendChild(logo);
  header.appendChild(titleEl);
  header.appendChild(date);
  wrapper.appendChild(header);
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  try {
    // Wait for the real page fonts to finish loading/parsing - html2canvas
    // rasterizes whatever's applied at capture time, and a web font that
    // hasn't finished loading yet (more likely on a device/network that
    // hasn't cached it from an earlier visit) silently renders as the
    // browser's fallback font in the export even though the live page looks
    // correct a moment later once the font arrives.
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    // Inline every logo - HTML <img> and SVG <image> alike - so html2canvas
    // never has to fetch a cross-origin (or same-origin but async) asset
    // mid-render. Each inlined <img> is then awaited for a real decode
    // (not a fixed delay) so a slow phone/network can't get raced into
    // capturing before the data URI has actually finished rendering.
    const htmlImages = Array.from(wrapper.querySelectorAll("img"));
    await Promise.all(
      htmlImages.map(async (img) => {
        try {
          setInlinedSrc(img, await toDataUri(img.src));
          await img.decode().catch(() => {});
        } catch (err) {
          logger.warn("Export: could not inline <img>", img.src, err);
        }
      }),
    );

    const svgImages = Array.from(wrapper.querySelectorAll("image"));
    await Promise.all(
      svgImages.map(async (node) => {
        const el = node as SVGImageElement;
        const src =
          el.getAttribute("href") || el.getAttribute("xlink:href") || "";
        try {
          const dataUri = await toDataUri(src);
          // Set both the SVG2 href and the legacy xlink:href - html2canvas
          // serializes the SVG and re-parses it as an image, and older
          // parse paths only honor xlink:href.
          el.setAttribute("href", dataUri);
          el.setAttributeNS(
            "http://www.w3.org/1999/xlink",
            "xlink:href",
            dataUri,
          );
          // Data URIs decode near-instantly, but wait for the real 'load'
          // event (bounded) rather than assume it's already painted.
          await Promise.race([
            new Promise<void>((resolve) => {
              el.addEventListener("load", () => resolve(), { once: true });
            }),
            new Promise<void>((resolve) => setTimeout(resolve, 150)),
          ]);
        } catch (err) {
          logger.warn("Export: could not inline <image>", src, err);
        }
      }),
    );

    await new Promise((resolve) => setTimeout(resolve, 200));

    const captureSize = getFullScreenshotDimensions(wrapper);
    const canvas = await window.html2canvas!(wrapper, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      // NOTE: foreignObjectRendering was tried here to fix font fidelity
      // but produced a blank/black canvas on some mobile browsers - a
      // known html2canvas/WebKit incompatibility.
      // Reverted; the font-matching issue needs a different fix (e.g.
      // inlining the resolved @font-face as a data URI in the clone) that
      // doesn't depend on foreignObjectRendering.
      width: totalWidth,
      height: captureSize.height,
      scrollX: 0,
      scrollY: 0,
    });

    await saveCanvasImage(canvas, `${filename}.png`, title);
  } finally {
    document.body.removeChild(wrapper);
  }
}
