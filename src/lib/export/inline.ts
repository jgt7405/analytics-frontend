// Points an export clone's <img> at its inlined copy. The browser draws a
// `srcset` candidate in preference to `src`, so an image from next/image
// would still show whichever optimizer file was cached (and html2canvas
// would draw that) unless `srcset` and `sizes` go too.
export function setInlinedSrc(img: HTMLImageElement, dataUri: string): void {
  img.removeAttribute("srcset");
  img.removeAttribute("sizes");
  img.src = dataUri;
}

const waitForImages = (images: HTMLImageElement[], timeoutMs: number) =>
  Promise.race([
    Promise.all(
      images.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }),
      ),
    ),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);

/**
 * Run an html2canvas capture with every image on the page loaded first.
 *
 * html2canvas copies the whole document (not just the element it draws) into
 * an iframe, and on Safari it then waits, with no time limit, for every image
 * in that copy. Logos a reader never scrolled to are lazy and unloaded (the
 * conference lanes on /football/conf-data/), so on iPhone the export sat on
 * "Creating image..." forever. Unloaded images are made eager and given
 * `timeoutMs` to arrive; any still missing have their source removed for the
 * capture and put back afterwards, so nothing is left to wait on.
 */
export async function withLoadedImages<T>(
  capture: () => Promise<T>,
  timeoutMs = 3000,
): Promise<T> {
  const unloaded = () =>
    Array.from(document.images).filter(
      (img) => !img.complete && Boolean(img.getAttribute("src") || img.srcset),
    );
  const pending = unloaded();
  pending.forEach((img) => {
    img.loading = "eager";
  });
  if (pending.length > 0) await waitForImages(pending, timeoutMs);

  const removed = unloaded().map((img) => {
    const saved = {
      img,
      src: img.getAttribute("src"),
      srcset: img.getAttribute("srcset"),
    };
    img.removeAttribute("srcset");
    img.removeAttribute("src");
    return saved;
  });
  try {
    return await capture();
  } finally {
    removed.forEach(({ img, src, srcset }) => {
      if (srcset !== null) img.setAttribute("srcset", srcset);
      if (src !== null) img.setAttribute("src", src);
    });
  }
}
