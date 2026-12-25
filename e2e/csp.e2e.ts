import { expect, test, type Page } from "@playwright/test";
import { CONTENT_SECURITY_POLICY } from "../src/config/csp";

// The Content-Security-Policy (src/config/csp.ts, report-only for now) must
// allow everything these pages load: a new outside source fails here until
// the policy lists it. Report-only still fires securitypolicyviolation in
// the page, which is what's collected.
const ROUTES = [
  "/football/standings/",
  "/basketball/standings/",
  "/football/wins/",
  "/basketball/wins/",
  "/football/2025-26/wins/",
  "/basketball/team/Duke/",
  "/football/team/Alabama/",
  "/basketball/compare/",
  "/football/compare/",
  "/basketball/whatif/",
  "/football/whatif/",
  "/basketball/game-preview/?game=fixture-1",
  "/basketball/2025-26/conf-data/",
];

async function collectViolations(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __cspViolations: string[] }).__cspViolations = seen;
    document.addEventListener("securitypolicyviolation", (e) => {
      seen.push(`${e.effectiveDirective} ${e.blockedURI}`);
    });
  });
  return () => page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations);
}

test("pages send the report-only policy and its reporting endpoint", async ({ page }) => {
  const response = await page.goto("/football/standings/");
  const headers = response!.headers();
  expect(headers["content-security-policy-report-only"]).toBe(CONTENT_SECURITY_POLICY);
  expect(headers["reporting-endpoints"]).toBe('csp="/api/csp-report/"');
  expect(headers["content-security-policy"]).toBeUndefined();
});

for (const path of ROUTES) {
  test(`${path} loads nothing the policy would block`, async ({ page }) => {
    const violations = await collectViolations(page);
    await page.goto(path, { waitUntil: "load" });
    await expect(page.locator("#main-content")).toBeVisible();
    await page.waitForTimeout(2_000);
    expect(await violations()).toEqual([]);
  });
}

test("an image export needs no other site and breaks no rule", async ({ page, baseURL }) => {
  // html2canvas used to come from its own CDN; an outage there broke exports.
  const outside: string[] = [];
  await page.route(
    (url) => url.protocol.startsWith("http") && url.origin !== new URL(baseURL!).origin,
    (route) => {
      if (route.request().resourceType() === "script") outside.push(route.request().url());
      return route.abort();
    },
  );
  const violations = await collectViolations(page);
  await page.goto("/football/standings/");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download table as image" }).first().click();
  await download;
  expect(outside.filter((url) => !url.includes("googletagmanager.com"))).toEqual([]);
  expect(await violations()).toEqual([]);
});

test("/api/csp-report/ accepts a report", async ({ request }) => {
  const response = await request.post("/api/csp-report/", {
    headers: { "content-type": "application/csp-report" },
    data: JSON.stringify({
      "csp-report": { "effective-directive": "script-src-elem", "blocked-uri": "inline" },
    }),
  });
  expect(response.status()).toBe(204);
});
