// Anonymous usage tracking for the site statistics page, beyond page views:
// time on page and scroll depth, buttons and links used, web vitals and
// errors. Loaded by PageTracker after a page view is sent (never in first-load
// JS). Events that describe a page wait in a queue and go out together, in one
// request, when the visitor leaves the page or hides the tab.
//
// Nothing personal is sent: ids are random and kept in this browser, link
// URLs lose their query strings, and the backend keeps only a bot flag from
// the user agent and a country/region from Vercel's geolocation headers.

// Imported here (not through next/web-vitals in a component) so it loads
// with this chunk rather than in every page's first-load JS.
import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";
import { sendSiteUsageEvent, sendSiteUsageEvents } from "@/services/statistics-api";
import type { SiteUsageEvent, VisitContext } from "@/types/statistics";

type View = Pick<SiteUsageEvent, "path" | "sport" | "page" | "team" | "visitor_id" | "session_id"> & { view_id: string };
type PageEvent = Omit<SiteUsageEvent, "path" | "sport" | "page" | "team" | "visitor_id" | "session_id" | "view_id">;

const MAX_BATCH = 25;
/** A page that throws in a loop shouldn't send hundreds of errors. */
const MAX_ERRORS_PER_VIEW = 10;
const SCROLL_SAMPLE_DELAY_MS = 1500;

let current: View | null = null;
let visibleSince: number | null = null;
let engagedMs = 0;
let maxScroll = 0;
let errorsThisView = 0;
let queue: SiteUsageEvent[] = [];
let listening = false;
let scrollFrame = 0;
// When the page was last hidden (Date.now()), so a request that failed after
// the visitor came back still counts as dropped in the background.
let lastHiddenAt = -Infinity;

/** Phone, tablet or desktop, from the screen's short side and whether the
 *  main pointer is a finger. */
export function deviceType(shortSide: number, coarsePointer: boolean): "mobile" | "tablet" | "desktop" {
  if (coarsePointer && shortSide < 600) return "mobile";
  if (coarsePointer && shortSide < 1100) return "tablet";
  return "desktop";
}

function pageEnvironment(): Partial<SiteUsageEvent> {
  try {
    const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return {
      device: deviceType(Math.min(window.screen.width, window.screen.height), coarse),
      display_mode: standalone ? "standalone" : "browser",
      time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone?.slice(0, 64) ?? null,
      ...(navigator.webdriver ? { automated: true } : {}),
    };
  } catch {
    return {};
  }
}

/** Percentage of the page scrolled through (100 when it all fits). */
export function scrollPercent(scrollY: number, viewportHeight: number, pageHeight: number) {
  const scrollable = pageHeight - viewportHeight;
  if (scrollable <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((scrollY / scrollable) * 100)));
}

function currentScroll() {
  return scrollPercent(window.scrollY, window.innerHeight, document.documentElement.scrollHeight);
}

function pauseClock() {
  if (visibleSince !== null) {
    engagedMs += performance.now() - visibleSince;
    visibleSince = null;
  }
}

function resumeClock() {
  if (document.visibilityState === "visible" && visibleSince === null) visibleSince = performance.now();
}

function sendQueue() {
  const events = queue;
  queue = [];
  for (let i = 0; i < events.length; i += MAX_BATCH) sendSiteUsageEvents(events.slice(i, i + MAX_BATCH));
}

/** Sends the time spent on the current page so far, and everything queued. */
function flush() {
  pauseClock();
  if (current && engagedMs >= 1) {
    queue.unshift({ ...current, event_type: "page_exit", engaged_ms: Math.round(engagedMs), scroll_pct: maxScroll });
  }
  engagedMs = 0;
  sendQueue();
  resumeClock();
}

function enqueue(event: PageEvent & Partial<Pick<SiteUsageEvent, "sport">>) {
  const base = current ?? { path: window.location.pathname };
  queue.push({ ...base, ...event } as SiteUsageEvent);
  if (queue.length >= MAX_BATCH) sendQueue();
}

export function trackFeature(name: string) {
  const detail = name.replace(/\s+/g, " ").trim().slice(0, 80);
  if (detail) enqueue({ event_type: "feature", detail });
}

/** A team joined a Compare Schedules comparison. `teams` is the comparison
 *  at that moment in selection order, ending with the team just added. The
 *  sport is sent too: a team can be added before the page view is recorded. */
export function trackCompare(sport: "basketball" | "football", teams: string[], method: "pick" | "rank") {
  if (teams.length) enqueue({ event_type: "compare", sport, detail: method, teams });
}

/** A game was opened on the basketball game preview page (for
 *  /basketball/gamepreviewanalysis/). `game` is its ?game= id; the teams are
 *  stored names, away first. */
export function trackGamePreview(game: string, away: string, home: string) {
  if (game && away && home && away !== home) {
    enqueue({ event_type: "game_preview", sport: "basketball", detail: game, teams: [away, home] });
  }
}

export function trackError(kind: "js_error" | "api_error" | "not_found", message?: string) {
  if (errorsThisView >= MAX_ERRORS_PER_VIEW) return;
  errorsThisView += 1;
  enqueue({ event_type: "error", detail: kind, label: message?.slice(0, 200) ?? null });
  // A missing page is often the last thing a visitor sees here.
  if (kind === "not_found") sendQueue();
}

/** What a failed data request is reported as: its HTTP status, else why it
 *  got none. Without a status the browser never got an answer, which the
 *  Dec 2 report couldn't tell apart from a site fault: a phone that went
 *  offline, a tab hidden mid-request (mobile browsers drop its connections),
 *  this site's 15 s timeout, or another network failure.
 *
 *  `startedAt` is when the request began (Date.now()). A phone that switches
 *  apps mid-request often reports the failure only once the visitor is back,
 *  with the tab visible again: the Dec 3 report's 5 football what-if
 *  "network" failures, on calculations the backend finished in 3-12 s. So a
 *  tab hidden at any point since then counts too. Without it, the last
 *  minute (a query's tries and their 15 s timeouts). */
export function requestFailureCause(error: unknown, startedAt: number = Date.now() - 60_000): string {
  const err = error as { status?: unknown; name?: unknown; originalError?: { name?: unknown }; apiError?: { type?: unknown } } | null;
  if (typeof err?.status === "number") return String(err.status);
  if (err?.apiError?.type === "validation") return "invalid data";
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "offline";
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return "tab hidden";
  const names = [err?.name, err?.originalError?.name];
  if (names.includes("TimeoutError") || names.includes("AbortError")) return "timeout";
  if (lastHiddenAt >= startedAt) return "tab hidden";
  return "network";
}

/** Errors thrown by browser extensions and wallets rather than this site.
 *  They filled the Dec 2 error report: a cross-origin "Script error." (the
 *  browser hides the details of scripts from other origins; this site's own
 *  chunks are same-origin and always report a real message), a crypto
 *  wallet's injected `window.ethereum` code and an extension's
 *  `runtime.sendMessage()`. Safari shows extension scripts as
 *  webkit-masked-url://hidden/. Firefox for iOS injects its own scripts
 *  (reader mode and others) under `window.__firefox__`; two of them failed
 *  on a team page in the Dec 12 report. */
const FOREIGN_MESSAGE = /^Script error\.?$|window\.ethereum|runtime\.sendMessage|Extension context invalidated|__firefox__/;
const EXTENSION_URL = /(chrome|moz|safari|safari-web|ms-browser)-extension:\/\/|webkit-masked-url:\/\//;

export function isForeignError(message: string, filename?: string, stack?: string): boolean {
  return FOREIGN_MESSAGE.test(message) || EXTENSION_URL.test(filename ?? "") || EXTENSION_URL.test(stack ?? "");
}

/** Where a script error came from, judged by the script URLs its stack (or
 *  the error event's filename) names: "site" if any is on this site's
 *  origin, "other" if all are elsewhere, "none" if it names none.
 *
 *  The Dec 5-7 report's three team-page errors ("TimeoutError: operation
 *  timed out", "Cannot call a class as a function" and a reason-less
 *  rejection, one visit within a minute) match nothing this site runs: the
 *  built bundle has neither message, its requests catch their own timeouts
 *  and its classes aren't transpiled. They came back in the Dec 8 report
 *  unmarked, so they named no URL at all: a script injected by an in-app
 *  browser runs with no file, and an error from another frame isn't an
 *  `instanceof Error` here. This site's own errors always name one of its
 *  chunks, so "none" is reported as "(no source)" rather than as the
 *  site's. */
export function scriptSource(origin: string, filename?: string, stack?: string): "site" | "other" | "none" {
  const urls: string[] = [...((stack ?? "").match(/\b(?:https?|blob):\/\/[^\s)]+/g) ?? [])];
  if (filename && /^(?:https?|blob):/.test(filename)) urls.push(filename);
  if (!urls.length) return "none";
  return urls.some((url) => url.startsWith(origin) || url.startsWith(`blob:${origin}`)) ? "site" : "other";
}

const SOURCE_SUFFIX = { site: "", other: " (other script)", none: " (no source)" } as const;

/** The message and stack of a thrown value. An error from another frame or
 *  realm fails `instanceof Error` but still has them. */
export function errorParts(value: unknown): { message?: string; stack?: string } {
  if (typeof value !== "object" || value === null) return {};
  const { message, stack } = value as { message?: unknown; stack?: unknown };
  return {
    message: typeof message === "string" ? message : undefined,
    stack: typeof stack === "string" ? stack : undefined,
  };
}

/** The label a script error is counted under. Browsers word one error
 *  differently ("Uncaught Error: ..." or "Error: ..."), and React's
 *  production errors are mostly a link to its docs, cut off at 200
 *  characters: the Dec 3 report split hydration error #418 into five groups.
 *  A minified React error becomes "React error #418 (HTML)". A translated
 *  page is marked: Chrome's translator rewrites the text, and adds
 *  translated-ltr/rtl to <html>, often before React hydrates, which fails
 *  the same way. */
export function scriptErrorLabel(message: string, root?: Element | null): string {
  const text = message.replace(/^Uncaught /, "");
  const react = /Minified React error #(\d+)(?:;\s*visit \S+?\/errors\/\d+(?:\?(\S*))?)?/.exec(text);
  if (!react) return text;
  const args = (react[2] ?? "")
    .split("&")
    .filter((part) => part.startsWith("args[]="))
    .map((part) => {
      const value = part.slice("args[]=".length);
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    })
    .filter(Boolean);
  const translated = root?.classList.contains("translated-ltr") || root?.classList.contains("translated-rtl");
  return `React error #${react[1]}${args.length ? ` (${args.join(", ")})` : ""}${translated ? " on a translated page" : ""}`;
}

export function trackWebVital(name: string, value: number) {
  if (Number.isFinite(value)) enqueue({ event_type: "web_vital", detail: name, metric_value: value });
}

/** The name a control is counted under: its data-track attribute, else its
 *  accessible label, else its text. Sort headers are prefixed "Sort: ". */
export function controlName(element: Element): string | null {
  const label = element.getAttribute("data-track")
    ?? element.getAttribute("aria-label")
    ?? element.textContent
    ?? "";
  const name = label.replace(/\s+/g, " ").trim().slice(0, 70);
  if (!name) return null;
  return element.matches("th[aria-sort]") ? `Sort: ${name}` : name;
}

function onClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null;
  const element = target?.closest("a[href], button, [role='button'], [data-track], th[aria-sort], summary");
  if (!element || element.matches(":disabled, [aria-disabled='true']")) return;
  if (element instanceof HTMLAnchorElement && !element.hasAttribute("data-track")) {
    let url: URL;
    try {
      url = new URL(element.href, window.location.href);
    } catch {
      return;
    }
    if (element.hasAttribute("download")) {
      trackFeature(`Download: ${controlName(element) ?? "file"}`);
    } else if (/^https?:$/.test(url.protocol) && url.host !== window.location.host) {
      // The query string can carry tokens; the backend drops it too.
      enqueue({ event_type: "outbound", label: `${url.origin}${url.pathname}`.slice(0, 500) });
      // Leaving in this tab hides the page, which flushes; a new tab doesn't.
      sendQueue();
    }
    // Links within the site show up as the next page view.
    return;
  }
  const name = controlName(element);
  if (name) trackFeature(name);
}

function onScroll() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    maxScroll = Math.max(maxScroll, currentScroll());
  });
}

function onVisibilityChange() {
  if (document.visibilityState === "hidden") {
    lastHiddenAt = Date.now();
    flush();
  } else {
    resumeClock();
  }
}

function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener("click", onClick, { capture: true, passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", flush);
  window.addEventListener("error", (event) => {
    const message = event.message || "Script error";
    const { stack } = errorParts(event.error);
    if (!isForeignError(message, event.filename, stack)) {
      const source = scriptSource(window.location.origin, event.filename, stack);
      trackError("js_error", `${scriptErrorLabel(message, document.documentElement)}${SOURCE_SUFFIX[source]}`);
    }
  });
  window.addEventListener("unhandledrejection", (event) => {
    const reason: unknown = event.reason;
    const parts = errorParts(reason);
    const message = parts.message ?? String(reason ?? "Unhandled rejection");
    if (!isForeignError(message, undefined, parts.stack)) {
      const source = scriptSource(window.location.origin, undefined, parts.stack);
      trackError("js_error", `${scriptErrorLabel(message, document.documentElement)}${SOURCE_SUFFIX[source]}`);
    }
  });
  window.addEventListener("appinstalled", () => trackFeature("App installed"));
  const reportVital = (metric: Metric) => trackWebVital(metric.name, metric.value);
  try {
    for (const observe of [onCLS, onFCP, onINP, onLCP, onTTFB]) observe(reportVital);
  } catch {
    // Browsers without the Performance APIs it needs: no vitals, nothing else lost.
  }
}

/** Called by PageTracker for each page view and filter change. A page view
 *  ends the previous view (sending its time on page) and starts a new one. */
export function recordPageEvent(event: SiteUsageEvent, visit?: VisitContext) {
  if (event.event_type !== "page_view" || !event.view_id) {
    sendSiteUsageEvent(event, visit);
    return;
  }
  sendSiteUsageEvent({ ...event, ...pageEnvironment() }, visit);
  listen();
  flush();
  current = {
    path: event.path, sport: event.sport, page: event.page, team: event.team,
    visitor_id: event.visitor_id, session_id: event.session_id, view_id: event.view_id,
  };
  engagedMs = 0;
  maxScroll = 0;
  errorsThisView = 0;
  visibleSince = null;
  resumeClock();
  // Sample once the page has rendered, so a page that needs no scrolling
  // counts as fully seen.
  const viewId = event.view_id;
  window.setTimeout(() => {
    if (current?.view_id === viewId) maxScroll = Math.max(maxScroll, currentScroll());
  }, SCROLL_SAMPLE_DELAY_MS);
}
