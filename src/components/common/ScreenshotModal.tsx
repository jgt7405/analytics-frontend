"use client";

import { X } from "lucide-react";
import {
  expandExportClone,
  getFullContentWidth,
  getFullScreenshotDimensions,
} from "@/lib/export/layout";
import { ensureHtml2Canvas } from "@/lib/export/capture";
import { setInlinedSrc } from "@/lib/export/inline";
import { saveCanvasImage } from "@/lib/export/save";
import { useRef, useState } from "react";
import { useDialog } from "@/hooks/useDialog";
import { logger } from "@/lib/logger";

interface ScreenshotOption {
  id: string;
  label: string;
  // A single selector captures one element. An array captures multiple
  // elements and stacks them into one combined image, in array order -
  // e.g. a specific chart plus a shared "selected games" summary that
  // isn't already inside that chart's own DOM subtree.
  selector: string | string[];
  // Size the image to the chart (its widest <svg>/<canvas>/<table>) instead
  // of the card, for fixed-width charts that sit in a wider card.
  fitContent?: boolean;
}

interface ScreenshotModalProps {
  isOpen: boolean;
  onClose: () => void;
  options: ScreenshotOption[];
  teamName?: string;
  teamLogoUrl?: string;
}

export default function ScreenshotModal({
  isOpen,
  onClose,
  options,
  teamName,
  teamLogoUrl,
}: ScreenshotModalProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Escape does nothing mid-capture, like the backdrop and buttons.
  useDialog(dialogRef, isOpen, onClose, { canClose: !isCapturing });

  if (!isOpen) return null;

  // Convert image URL to base64
  const imageToBase64 = async (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } else {
          reject(new Error("Could not get canvas context"));
        }
      };

      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });
  };

  // Processes one source element into an export-ready clone: inlines every
  // <img>/<svg><image> as base64 (html2canvas can't reliably rasterize
  // cross-origin/Next.js-optimized image URLs otherwise), snapshots
  // <canvas> bitmaps, hides each component's own title/logo (the combined
  // wrapper adds its own header instead), and un-stickies/un-scrolls
  // tables so nothing gets cropped in the static export.
  const buildProcessedClone = async (
    targetElement: Element,
    fitContent = false,
  ): Promise<{ clone: HTMLElement; width: number }> => {
    // Extract all Next.js image URLs and convert to base64
    const images = targetElement.querySelectorAll("img");
    const imageMap = new Map<HTMLImageElement, string>();

    logger.debug("Converting images to base64...");
    for (const img of Array.from(images)) {
      const imgEl = img as HTMLImageElement;
      let originalUrl = imgEl.src;

      if (originalUrl.includes("/_next/image")) {
        try {
          const url = new URL(originalUrl);
          const path = url.searchParams.get("url");
          if (path) {
            originalUrl = path.startsWith("http")
              ? path
              : `${window.location.origin}${path}`;
          }
        } catch (e) {
          logger.error("URL parse error:", e);
        }
      }

      try {
        const base64 = await imageToBase64(originalUrl);
        imageMap.set(imgEl, base64);
      } catch (e) {
        logger.error("Base64 conversion failed for:", originalUrl, e);
      }
    }

    // Extract SVG image elements and convert to base64
    const svgImages = targetElement.querySelectorAll("svg image");
    const svgImageMap = new Map<SVGImageElement, string>();

    logger.debug("Converting SVG images to base64...");
    for (const svgImg of Array.from(svgImages)) {
      const svgImgEl = svgImg as SVGImageElement;
      let originalUrl =
        svgImgEl.getAttribute("href") ||
        svgImgEl.getAttribute("xlink:href") ||
        "";

      if (originalUrl && !originalUrl.includes("data:")) {
        if (originalUrl.includes("/_next/image")) {
          try {
            const url = new URL(originalUrl);
            const path = url.searchParams.get("url");
            if (path) {
              originalUrl = path.startsWith("http")
                ? path
                : `${window.location.origin}${path}`;
            }
          } catch (e) {
            logger.error("URL parse error:", e);
          }
        }

        try {
          const base64 = await imageToBase64(originalUrl);
          svgImageMap.set(svgImgEl, base64);
        } catch (e) {
          logger.error(
            "Base64 conversion failed for SVG image:",
            originalUrl,
            e,
          );
        }
      }
    }

    logger.debug("Images converted, creating clone...");

    // Use intrinsic and scroll dimensions so off-screen rows/columns are part
    // of the export instead of inheriting the current viewport crop.
    const width = fitContent
      ? Math.max(
          ...Array.from(targetElement.querySelectorAll("svg, canvas, table"))
            .filter((el) => !el.parentElement?.closest("svg"))
            .map((el) => Math.ceil(el.getBoundingClientRect().width)),
          0,
        )
      : getFullContentWidth(targetElement);

    // Clone and replace images with base64
    const clone = targetElement.cloneNode(true) as HTMLElement;
    expandExportClone(targetElement as HTMLElement, clone);

    // Handle every canvas in composite chart components.
    const originalCanvases = targetElement.querySelectorAll("canvas");
    const clonedCanvases = clone.querySelectorAll("canvas");
    originalCanvases.forEach((originalCanvas, index) => {
      logger.debug("Cloning canvas...");
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = originalCanvas.width;
      tempCanvas.height = originalCanvas.height;
      tempCanvas.style.width = `${originalCanvas.getBoundingClientRect().width}px`;
      tempCanvas.style.height = `${originalCanvas.getBoundingClientRect().height}px`;
      const ctx = tempCanvas.getContext("2d");
      if (ctx) ctx.drawImage(originalCanvas, 0, 0);
      const clonedCanvas = clonedCanvases[index];
      if (clonedCanvas?.parentNode)
        clonedCanvas.parentNode.replaceChild(tempCanvas, clonedCanvas);
    });

    // Replace cloned images with base64
    const clonedImages = clone.querySelectorAll("img");
    const originalImagesArray = Array.from(images);
    clonedImages.forEach((clonedImg, index) => {
      const originalImg = originalImagesArray[index] as HTMLImageElement;
      const base64 = imageMap.get(originalImg);
      if (base64) {
        setInlinedSrc(clonedImg as HTMLImageElement, base64);
      }
    });

    // Replace cloned SVG images with base64
    const clonedSvgImages = clone.querySelectorAll("svg image");
    const originalSvgImagesArray = Array.from(svgImages);
    clonedSvgImages.forEach((clonedSvgImg, index) => {
      const originalSvgImg = originalSvgImagesArray[index] as SVGImageElement;
      const base64 = svgImageMap.get(originalSvgImg);
      if (base64) {
        clonedSvgImg.setAttribute("href", base64);
      }
    });

    // Hide the component's internal title and logo
    const componentTitle = clone.querySelector("h2");
    if (componentTitle) {
      componentTitle.style.display = "none";
      // A fitted chart drops the whole heading row (it still has height
      // from the watermark/margins once the title is hidden).
      if (fitContent && componentTitle.parentElement !== clone) {
        componentTitle.parentElement!.style.display = "none";
      }
    }

    const componentLogos = clone.querySelectorAll(".absolute img");
    componentLogos.forEach((logo) => {
      (logo as HTMLElement).style.display = "none";
    });

    // HANDLE SCROLLABLE TABLES: Remove overflow and sticky positioning
    // Find and remove overflow from scrollable containers
    const scrollableContainer = clone.querySelector('[style*="overflow"]');
    if (scrollableContainer) {
      (scrollableContainer as HTMLElement).style.overflow = "visible";
      (scrollableContainer as HTMLElement).style.overflowX = "visible";
    }

    // Remove sticky positioning from all elements (this prevents layout issues)
    const stickyElements = clone.querySelectorAll('[style*="sticky"]');
    stickyElements.forEach((element) => {
      (element as HTMLElement).style.position = "relative";
    });

    // Also remove sticky from table cells
    const clonedTable = clone.querySelector("table");
    if (clonedTable) {
      // Remove sticky from all th and td elements
      const stickyCells = clonedTable.querySelectorAll(
        'th[style*="sticky"], td[style*="sticky"]',
      );
      stickyCells.forEach((cell) => {
        (cell as HTMLElement).style.position = "relative";
      });

      // Ensure parent containers don't hide content
      let parent = clonedTable.parentElement;
      while (parent && parent !== clone) {
        (parent as HTMLElement).style.overflow = "visible";
        (parent as HTMLElement).style.overflowX = "visible";
        parent = parent.parentElement;
      }
    }

    return { clone, width };
  };

  const handleScreenshot = async (
    selector: string | string[],
    label: string,
    fitContent = false,
  ) => {
    const selectors = Array.isArray(selector) ? selector : [selector];
    logger.debug("Screenshot started for selector(s):", selectors);

    setIsCapturing(true);

    try {
      await ensureHtml2Canvas();
    } catch (error) {
      logger.error("Failed to load html2canvas:", error);
      alert("Failed to load screenshot library. Please try again.");
      setIsCapturing(false);
      return;
    }

    if (typeof window.html2canvas !== "function") {
      logger.error("html2canvas not loaded");
      alert("Screenshot library not loaded.");
      setIsCapturing(false);
      return;
    }

    logger.debug("html2canvas is loaded");

    try {
      logger.debug("Looking for elements:", selectors);
      const targetElements = selectors.map((sel) => document.querySelector(sel));
      const missing = selectors.filter((_, i) => !targetElements[i]);
      if (missing.length > 0) {
        throw new Error(`Element(s) not found: ${missing.join(", ")}`);
      }
      logger.debug("Elements found:", targetElements);

      // Clone as laid out on a desktop, so the image is the same from a
      // phone (lib/export/desktop-layout).
      const { withDesktopLayout } = await import("@/lib/export/desktop-layout");
      // Looked up again after the switch: team pages render a separate
      // desktop tree, so the phone's elements are gone by then.
      const processed = await withDesktopLayout(
        () =>
          selectors.map(
            (sel, i) =>
              (document.querySelector(sel) ?? targetElements[i]) as HTMLElement,
          ),
        (elements) =>
          Promise.all(
            elements.map((el) => buildProcessedClone(el, fitContent)),
          ),
      );

      // Use intrinsic and scroll dimensions so off-screen rows/columns are
      // part of the export instead of inheriting the current viewport crop.
      // A fitted image only needs room for the header (logo, title, team
      // logo) and keeps its side padding small.
      const sidePad = fitContent ? 20 : 50;
      const minContentWidth = fitContent ? 400 : 660;
      const actualWidth =
        Math.max(...processed.map((p) => p.width), minContentWidth) +
        sidePad * 2;

      logger.debug("Creating wrapper...");
      // Create wrapper
      const wrapper = document.createElement("div");
      wrapper.style.cssText = `position: fixed; left: -9999px; top: 0; background-color: white; padding: ${fitContent ? 16 : 24}px ${sidePad}px; width: ${actualWidth}px; z-index: -1; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif;`;

      const contentWidth = actualWidth - sidePad * 2;
      const header = document.createElement("div");
      header.style.cssText = `display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: ${fitContent ? 8 : 20}px; padding-bottom: ${fitContent ? 8 : 12}px; border-bottom: 2px solid #e5e7eb; width: ${contentWidth}px;`;

      // JThom logo as base64
      const logo = document.createElement("img");
      const logoPath = window.location.pathname.includes("/football")
        ? "/images/JThom_Logo_Football.png"
        : "/images/JThom_Logo.png";
      const logoBase64 = await imageToBase64(
        `${window.location.origin}${logoPath}`,
      );
      logo.src = logoBase64;
      logo.style.cssText = `height: ${fitContent ? 42 : 50}px; width: auto;`;

      const titleElement = document.createElement("h1");
      titleElement.textContent = label;
      titleElement.style.cssText = `font-family: "Roboto Condensed", system-ui, sans-serif; font-size: 1.25rem; font-weight: 500; color: #6b7280; margin: 0; text-align: center; flex: 1; white-space: nowrap;`;

      const infoSection = document.createElement("div");
      infoSection.style.cssText = `display: flex; flex-direction: column; align-items: flex-end; gap: 4px;`;

      if (teamLogoUrl) {
        const teamLogo = document.createElement("img");
        const teamLogoBase64 = await imageToBase64(
          `${window.location.origin}${teamLogoUrl}`,
        );
        teamLogo.src = teamLogoBase64;
        teamLogo.style.cssText = `height: 40px; width: auto; max-width: 80px;`;
        infoSection.appendChild(teamLogo);
      }

      const date = document.createElement("div");
      date.textContent = new Date().toLocaleDateString();
      date.style.cssText = `font-size: 12px; color: #6b7280;`;
      infoSection.appendChild(date);

      header.appendChild(logo);
      header.appendChild(titleElement);
      header.appendChild(infoSection);
      wrapper.appendChild(header);

      processed.forEach(({ clone }, index) => {
        const marginBottom = index < processed.length - 1 ? "24px" : "0";
        clone.style.cssText = `width: ${contentWidth}px !important; overflow: visible !important; display: block !important; margin-bottom: ${marginBottom} !important;`;
        if (fitContent) {
          // Drop the card's padding, border and shadow; only the chart shows.
          clone.style.cssText += `padding: 0 !important; margin-top: 0 !important; min-width: 0 !important; border: none !important; box-shadow: none !important; background: transparent !important;`;
        }
        wrapper.appendChild(clone);
      });

      document.body.appendChild(wrapper);
      await new Promise((resolve) => setTimeout(resolve, 500));

      logger.debug("Starting html2canvas render...");

      // Add timeout to html2canvas
      const captureSize = getFullScreenshotDimensions(wrapper);
      const renderPromise = window.html2canvas(wrapper, {
        backgroundColor: "#ffffff",
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: false,
        width: captureSize.width,
        height: captureSize.height,
        scrollX: 0,
        scrollY: 0,
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Screenshot timed out after 30 seconds")),
          30000,
        ),
      );

      const canvas = (await Promise.race([
        renderPromise,
        timeoutPromise,
      ])) as HTMLCanvasElement;

      logger.debug("Render complete, cleaning up...");
      document.body.removeChild(wrapper);

      const filename = teamName
        ? `${teamName.replace(/\s+/g, "_")}_${label.replace(/\s+/g, "_")}.png`
        : `${label.replace(/\s+/g, "_")}.png`;
      await saveCanvasImage(canvas, filename, label);

      logger.debug("Download triggered");
      setIsCapturing(false);
      onClose();
    } catch (error) {
      logger.error("Screenshot failed:", error);
      alert(`Failed: ${error instanceof Error ? error.message : "Unknown"}`);
      setIsCapturing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={!isCapturing ? onClose : undefined}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="screenshot-dialog-title"
        tabIndex={-1}
        className="relative bg-white dark:bg-slate-900 rounded-lg shadow-xl max-w-md w-full mx-4 p-6 outline-none"
      >
        <div className="flex items-center justify-between mb-4">
          <h2
            id="screenshot-dialog-title"
            className="text-xl font-semibold text-gray-900 dark:text-gray-100"
          >
            Select Component to Screenshot
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-gray-400 hover:text-gray-600 dark:text-gray-300"
            disabled={isCapturing}
          >
            <X size={24} />
          </button>
        </div>
        <div className="space-y-2">
          {options.map((option) => (
            <button
              key={option.id}
              onClick={() =>
                handleScreenshot(option.selector, option.label, option.fitContent)
              }
              disabled={isCapturing}
              className="w-full text-left px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="font-medium text-gray-900 dark:text-gray-100">
                {option.label}
              </div>
            </button>
          ))}
        </div>
        {isCapturing && (
          <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-300">
            Capturing...
          </div>
        )}
        <div className="mt-6">
          <button
            onClick={onClose}
            disabled={isCapturing}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
