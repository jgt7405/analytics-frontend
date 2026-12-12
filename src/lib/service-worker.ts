// Registers the service worker (src/sw.ts, served at /sw.js) and handles a
// failure, which Serwist's own registration leaves unhandled.
//
// Dec 11: three visitors' browsers couldn't download /sw.js ("An unknown
// error occurred when fetching the script": a dropped connection, a
// blocking extension, a browser suspended mid-download) while it answered
// 200 in under 0.3 s. The unhandled rejection was counted as a script
// error on whatever page they were on. A failed registration is now tried
// once more (once the device is back online, or after a short wait), and
// only a second failure is reported, under its own label.

export const SW_RETRY_DELAY_MS = 30_000;
export const SW_FAILURE_LABEL = "Service worker could not be downloaded (after retry)";

interface Registrable {
  register(): Promise<unknown>;
}

/** Waits for the device to be online, then `delayMs` more if it never went offline. */
function waitToRetry(delayMs: number): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return new Promise((resolve) => window.addEventListener("online", () => resolve(), { once: true }));
  }
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

/** Registers, retries a failure once, and reports a second failure with
 *  `report`. Never rejects. */
export async function registerServiceWorker(
  serwist: Registrable,
  report: (label: string) => void,
  delayMs: number = SW_RETRY_DELAY_MS,
): Promise<void> {
  try {
    await serwist.register();
    return;
  } catch {
    // First failure: usually the connection. Try again below.
  }
  await waitToRetry(delayMs);
  try {
    await serwist.register();
  } catch {
    report(SW_FAILURE_LABEL);
  }
}
