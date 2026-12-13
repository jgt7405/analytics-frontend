/**
 * @jest-environment jsdom
 */
import { REQUEST_SCHEMAS } from "@/api/schemas";
import type { SiteUsageEvent } from "@/types/statistics";

const sendSiteUsageEvent = jest.fn();
const sendSiteUsageEvents = jest.fn();
jest.mock("@/services/statistics-api", () => ({
  sendSiteUsageEvent: (...args: unknown[]) => sendSiteUsageEvent(...args),
  sendSiteUsageEvents: (...args: unknown[]) => sendSiteUsageEvents(...args),
}));

import { controlName, deviceType, errorParts, isForeignError, recordPageEvent, requestFailureCause, scriptErrorLabel, scriptSource, scrollPercent, trackCompare, trackError, trackFeature, trackWebVital } from "../usage-tracking";

const view = (path: string, viewId: string): SiteUsageEvent => ({
  event_type: "page_view", path, sport: "basketball", page: "wins",
  visitor_id: "0f2d6e9a-2576-4b36-8846-81b4f94566a1", session_id: "65380de9-0e14-40dd-9228-018c832666d1", view_id: viewId,
});
const sentEvents = () => sendSiteUsageEvents.mock.calls.flatMap(([events]) => events as SiteUsageEvent[]);

describe("deviceType", () => {
  it("tells phones, tablets and desktops apart", () => {
    expect(deviceType(390, true)).toBe("mobile");
    expect(deviceType(820, true)).toBe("tablet");
    expect(deviceType(1080, false)).toBe("desktop");
    expect(deviceType(500, false)).toBe("desktop");
  });
});

describe("scrollPercent", () => {
  it("counts a page that fits on screen as fully seen", () => {
    expect(scrollPercent(0, 800, 600)).toBe(100);
  });
  it("is the share of the scrollable height", () => {
    expect(scrollPercent(500, 800, 1800)).toBe(50);
    expect(scrollPercent(5000, 800, 1800)).toBe(100);
  });
});

describe("controlName", () => {
  it("prefers data-track, then the accessible label, then the text", () => {
    document.body.innerHTML = `
      <button data-track="Download table" aria-label="x">y</button>
      <button aria-label="Share this page">Share</button>
      <button>  Show   more  </button>
      <table><tr><th aria-sort="none">Win %</th></tr></table>
      <button></button>`;
    const [tracked, labelled, text, , empty] = Array.from(document.querySelectorAll("button, th"));
    expect(controlName(tracked)).toBe("Download table");
    expect(controlName(labelled)).toBe("Share this page");
    expect(controlName(text)).toBe("Show more");
    expect(controlName(document.querySelector("th")!)).toBe("Sort: Win %");
    expect(controlName(empty)).toBeNull();
  });
});

describe("recordPageEvent", () => {
  beforeEach(() => {
    sendSiteUsageEvent.mockClear();
    sendSiteUsageEvents.mockClear();
  });

  it("sends a page view at once with the device, and the page's other events when the next page starts", () => {
    recordPageEvent(view("/basketball/wins/", "11111111-1111-4111-8111-111111111111"));
    expect(sendSiteUsageEvent).toHaveBeenCalledWith(expect.objectContaining({ event_type: "page_view", device: expect.any(String), display_mode: "browser" }), undefined);

    trackFeature("Download table as image");
    trackWebVital("LCP", 1800);
    trackWebVital("CLS", Number.NaN);
    trackError("api_error", "basketball / standings (500)");
    expect(sendSiteUsageEvents).not.toHaveBeenCalled();

    recordPageEvent(view("/basketball/standings/", "22222222-2222-4222-8222-222222222222"));
    const events = sentEvents();
    // Time on page goes first when the clock moved at all, then the queue in order.
    expect(events.map((event) => event.event_type).filter((type) => type !== "page_exit")).toEqual(["feature", "web_vital", "error"]);
    expect(events.every((event) => event.path === "/basketball/wins/" && event.view_id === "11111111-1111-4111-8111-111111111111")).toBe(true);
    expect(events.find((event) => event.event_type === "web_vital")).toMatchObject({ detail: "LCP", metric_value: 1800 });
  });

  it("sends a filter change straight through", () => {
    recordPageEvent({ ...view("/basketball/wins/", "33333333-3333-4333-8333-333333333333"), event_type: "filter_change" });
    expect(sendSiteUsageEvent).toHaveBeenCalledWith(expect.objectContaining({ event_type: "filter_change" }), undefined);
    expect(sendSiteUsageEvent.mock.calls[0][0]).not.toHaveProperty("device");
  });

  it("tracks outbound links without their query strings, and buttons by name", () => {
    recordPageEvent(view("/basketball/wins/", "44444444-4444-4444-8444-444444444444"));
    sendSiteUsageEvents.mockClear();
    document.body.innerHTML = `<a href="https://kenpom.com/team.php?team=Duke&t=secret">KenPom</a><a href="/basketball/seed/">Seed</a><button aria-label="Share this page">Share</button>`;
    document.querySelector<HTMLAnchorElement>("a[href^='https']")!.click();
    expect(sentEvents()).toEqual([expect.objectContaining({ event_type: "outbound", label: "https://kenpom.com/team.php" })]);
    sendSiteUsageEvents.mockClear();
    document.querySelector<HTMLAnchorElement>("a[href^='/']")!.addEventListener("click", (event) => event.preventDefault());
    document.querySelector<HTMLAnchorElement>("a[href^='/']")!.click();
    document.querySelector("button")!.click();
    // Hiding the tab sends what is queued.
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(sentEvents().filter((event) => event.event_type === "feature")).toEqual([expect.objectContaining({ detail: "Share this page" })]);
    expect(sentEvents().some((event) => event.event_type === "outbound")).toBe(false);
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
  });

  it("only produces events the proxy accepts, alone or in a batch", () => {
    recordPageEvent(view("/basketball/wins/", "55555555-5555-4555-8555-555555555555"));
    trackFeature("Share this page");
    trackWebVital("INP", 120);
    trackCompare("basketball", ["Duke", "North Carolina"], "pick");
    trackError("not_found", "/basketball/nope/");
    const schema = REQUEST_SCHEMAS["basketball.statisticsEvent"];
    const events = sentEvents();
    expect(events.length).toBeGreaterThan(0);
    for (const event of events) expect(schema.safeParse(event).success).toBe(true);
    expect(schema.safeParse({ events }).success).toBe(true);
    expect(schema.safeParse({ events: [] }).success).toBe(false);
    expect(events).toContainEqual(expect.objectContaining({
      event_type: "compare", sport: "basketball", detail: "pick", teams: ["Duke", "North Carolina"],
      view_id: "55555555-5555-4555-8555-555555555555",
    }));
  });

  it("accepts a full 12-team football comparison (a top-12 quick select)", () => {
    recordPageEvent(view("/football/compare/", "66666666-6666-4666-8666-666666666666"));
    const teams = Array.from({ length: 12 }, (_, i) => `Team ${i + 1}`);
    teams.forEach((_, i) => trackCompare("football", teams.slice(0, i + 1), "rank"));
    // Leaving the page sends the queue.
    recordPageEvent(view("/football/cfp/", "77777777-7777-4777-8777-777777777777"));
    const schema = REQUEST_SCHEMAS["basketball.statisticsEvent"];
    const compares = sentEvents().filter((event) => event.event_type === "compare");
    expect(compares).toHaveLength(12);
    expect(schema.safeParse({ events: compares }).success).toBe(true);
    expect(schema.safeParse({ events: [{ ...compares[11], teams: [...teams, "Team 13"] }] }).success).toBe(false);
  });
});

describe("isForeignError", () => {
  it("drops browser-extension and wallet noise from the Dec 2 report", () => {
    expect(isForeignError("Script error.")).toBe(true);
    expect(isForeignError("TypeError: undefined is not an object (evaluating 'window.ethereum.selectedAddress = undefined')")).toBe(true);
    expect(isForeignError("Error: Invalid call to runtime.sendMessage(). Tab not found.")).toBe(true);
    expect(isForeignError("TypeError: x is null", "chrome-extension://abc/content.js")).toBe(true);
    expect(isForeignError("TypeError: x is null", undefined, "at f (webkit-masked-url://hidden/:1:2)")).toBe(true);
  });

  it("drops Firefox for iOS's own injected scripts (Dec 12 report)", () => {
    expect(isForeignError("TypeError: undefined is not an object (evaluating 'window.__firefox__.reader')")).toBe(true);
    expect(isForeignError("ReferenceError: Can't find variable: __firefox__")).toBe(true);
  });

  it("keeps the site's own errors", () => {
    expect(isForeignError("Uncaught Error: Minified React error #418", "https://www.jthomanalytics.com/_next/static/chunks/a.js")).toBe(false);
    expect(isForeignError("Uncaught TypeError: Cannot read properties of null (reading 'getParsed')")).toBe(false);
  });
});

describe("scriptSource", () => {
  const origin = "https://www.jthomanalytics.com";
  it("is other when the stack names only other sites' scripts", () => {
    expect(scriptSource(origin, undefined, "TypeError: Cannot call a class as a function\n    at a (https://cdn.example.com/inject.js:1:20)")).toBe("other");
    expect(scriptSource(origin, "https://cdn.example.com/inject.js")).toBe("other");
  });
  it("is site when any script named is this site's", () => {
    expect(scriptSource(origin, undefined, "TypeError: x\n    at a (https://cdn.example.com/x.js:1:2)\n    at b (https://www.jthomanalytics.com/_next/static/chunks/a.js:1:2)")).toBe("site");
    expect(scriptSource(origin, `${origin}/basketball/team/Duke`)).toBe("site");
  });
  it("is none with no script URL to go on", () => {
    expect(scriptSource(origin, undefined, "TimeoutError: The operation timed out.")).toBe("none");
    expect(scriptSource(origin, "")).toBe("none");
    expect(scriptSource(origin)).toBe("none");
  });
});

describe("errorParts", () => {
  it("reads errors from another realm, which fail instanceof Error", () => {
    const foreign = { name: "TypeError", message: "Cannot call a class as a function", stack: "TypeError: x\n    at a (https://cdn.example.com/x.js:1:2)" };
    expect(errorParts(foreign)).toEqual({ message: foreign.message, stack: foreign.stack });
    expect(errorParts(new Error("x")).message).toBe("x");
  });
  it("is empty for values that aren't error-like", () => {
    expect(errorParts(undefined)).toEqual({});
    expect(errorParts("oops")).toEqual({});
  });
});

describe("requestFailureCause", () => {
  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
  });

  it("is the HTTP status when there was one", () => {
    expect(requestFailureCause(Object.assign(new Error("x"), { status: 504 }))).toBe("504");
  });

  it("says why there was no answer", () => {
    // Started now: earlier tests hid the tab.
    expect(requestFailureCause(new TypeError("Load failed"), Date.now() + 1)).toBe("network");
    expect(requestFailureCause({ name: "BasketballApiError", originalError: { name: "TimeoutError" } })).toBe("timeout");
    expect(requestFailureCause({ name: "BasketballApiError", apiError: { type: "validation" } })).toBe("invalid data");
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    expect(requestFailureCause(new TypeError("Load failed"))).toBe("tab hidden");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    expect(requestFailureCause(new TypeError("Failed to fetch"))).toBe("offline");
  });

  it("counts a tab hidden at any point since the request began, though visible when it failed", () => {
    recordPageEvent(view("/football/whatif/", "33333333-3333-4333-8333-333333333333"));
    const startedAt = Date.now();
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    const lostConnection = { name: "Error", originalError: new TypeError("Load failed") };
    expect(requestFailureCause(lostConnection, startedAt)).toBe("tab hidden");
    expect(requestFailureCause(lostConnection, Date.now() + 1)).toBe("network");
  });
});

describe("scriptErrorLabel", () => {
  const react418 = (args: string) =>
    `Minified React error #418; visit https://react.dev/errors/418?${args} for the full message or use the non-minified dev environment for full errors and additional helpful wa`;

  it("names a minified React error by number and arguments, however the browser words it", () => {
    expect(scriptErrorLabel(`Uncaught Error: ${react418("args[]=HTML&args[]=")}`)).toBe("React error #418 (HTML)");
    expect(scriptErrorLabel(`Error: ${react418("args[]=text&args[]=")}`)).toBe("React error #418 (text)");
    expect(scriptErrorLabel("Error: Minified React error #423; visit https://react.dev/errors/423 for the full message")).toBe("React error #423");
  });

  it("marks a page the browser translated", () => {
    const root = document.createElement("html");
    root.className = "translated-ltr";
    expect(scriptErrorLabel(react418("args[]=text&args[]="), root)).toBe("React error #418 (text) on a translated page");
  });

  it("keeps other messages, without the Uncaught prefix", () => {
    expect(scriptErrorLabel("Uncaught TypeError: Cannot call a class as a function")).toBe("TypeError: Cannot call a class as a function");
    expect(scriptErrorLabel("Unhandled rejection")).toBe("Unhandled rejection");
  });
});
