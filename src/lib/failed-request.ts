// What kind of failure a failed data request was, for the site statistics
// (QueryProvider). Without this, a request the browser never got an answer to
// was counted with no status at all: on 2026-12-01 eleven football what-if
// failures read just "football / whatif", indistinguishable from a bug. The
// proxy always answers with a status (it turns backend timeouts and outages
// into 502/504), so a failure without one never reached it or lost the answer
// on the way back: the visitor's connection.

type FailedRequest = {
  name?: unknown;
  message?: unknown;
  status?: unknown;
  network?: unknown;
  originalError?: unknown;
};

// fetch's own wording when there is no response: Chrome, Safari, Firefox, and
// Safari on a dropped or offline connection.
const CONNECTION =
  /failed to fetch|load failed|networkerror|network connection was lost|internet connection appears to be offline|network request failed/i;
const TIMEOUT = /timeout|timed out/i;

function messages(error: FailedRequest): string[] {
  const original = error.originalError as FailedRequest | undefined;
  return [error.name, error.message, original?.name, original?.message]
    .filter((text): text is string => typeof text === "string");
}

/** "timeout" or "connection" for a request that got no answer, else null. */
export function noAnswerReason(error: unknown): "timeout" | "connection" | null {
  if (!error || typeof error !== "object") return null;
  const failed = error as FailedRequest;
  const texts = messages(failed);
  if (texts.some((text) => text === "TimeoutError" || TIMEOUT.test(text))) return "timeout";
  if (failed.network === true || texts.some((text) => text === "AbortError" || CONNECTION.test(text))) {
    return "connection";
  }
  return null;
}

/** The suffix a failed request is counted with: " (502)", " (connection)",
 *  " (timeout)", or "" when nothing is known (most likely a bug). */
export function failureLabel(error: unknown): string {
  const status = (error as FailedRequest | null)?.status;
  if (typeof status === "number" && status > 0) return ` (${status})`;
  const reason = noAnswerReason(error);
  return reason ? ` (${reason})` : "";
}
