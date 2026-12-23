// Shared by the football and basketball what-if hooks: what a visitor reads
// when a calculation fails, and when to quietly try again.
//
// On 2026-11-28 the football what-if answered 502 for 2 h 25 min and
// visitors read "Backend request failed: 502". A failure that comes back
// fast (a restarting backend, a brief blip) is now retried twice, a few
// seconds apart, before anything is shown; a slow one (a timeout) isn't, so
// nobody waits minutes. The message says what to do, and the error carries
// the status for the failed-request statistics (QueryProvider).
//
// A request that gets no answer at all (Dec 3: 5 football visitors, while
// the backend answered every calculation in 3-12 s) used to show the
// browser's bare "Failed to fetch" / "Load failed" and was never retried.
// It now says what happened and is tried once more.

export type WhatIfRequestError = Error & { status: number; elapsedMs: number };
export type WhatIfNetworkError = Error & { network: true; elapsedMs: number; originalError: unknown };

const BUSY = "The calculator is very busy right now. Please try again in a moment.";
const TOO_FAST = "You're calculating faster than the calculator allows. Please wait a few seconds and try again.";
const UNREACHABLE = "Couldn't reach the calculator. Check your connection and try again.";

// Retry only failures that came back quickly: those are blips, and a
// retry is cheap. A slow failure already cost the visitor that long.
export const RETRY_IF_FASTER_THAN_MS = 20_000;
const MAX_RETRIES = 2;

/** fetch() for a what-if calculation. A request the browser got no answer
 *  to throws a WhatIfNetworkError, keeping the browser's error for the
 *  statistics (an abort's name says "timeout"). */
export async function whatIfFetch(url: string, init: RequestInit, startedAt: number): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    throw Object.assign(new Error(UNREACHABLE), {
      network: true as const,
      elapsedMs: Date.now() - startedAt,
      originalError: error,
    });
  }
}

/** Builds the error for a failed what-if response. Reads the body itself
 *  (the backend's message is kept for 4xx answers, which are about the request). */
export async function whatIfError(response: Response, startedAt: number, fallback: string): Promise<WhatIfRequestError> {
  let backendMessage: string | undefined;
  try {
    backendMessage = ((await response.json()) as { error?: string }).error;
  } catch {
    // Not JSON (e.g. a gateway's HTML error page).
  }
  const status = response.status;
  const message =
    status === 429 ? TOO_FAST : status >= 500 ? BUSY : backendMessage || fallback;
  return Object.assign(new Error(message), { status, elapsedMs: Date.now() - startedAt });
}

/** Mutation `retry` option: up to two more tries for a fast server failure,
 *  one more for a request that got no answer (the calculation is the same
 *  and the backend caches it). React Query holds a retry while the device is
 *  offline, so a visitor back from another app gets a fresh try. */
export function retryWhatIf(failureCount: number, error: unknown): boolean {
  const { status, elapsedMs, network } = (error ?? {}) as Partial<WhatIfRequestError & WhatIfNetworkError>;
  if (network) return failureCount < 1;
  if (failureCount >= MAX_RETRIES) return false;
  if (status === undefined) return false; // a bug: show it
  return status >= 500 && (elapsedMs ?? Infinity) < RETRY_IF_FASTER_THAN_MS;
}

/** Mutation `retryDelay`: 3 s, then 6 s. */
export function whatIfRetryDelay(attempt: number): number {
  return 3000 * 2 ** attempt;
}
