import { expect, test, type Page } from "@playwright/test";

// Pages refetch their server-rendered data on load. When that refresh fails
// in the browser (Googlebot's renderer drops some requests), the page keeps
// what the server sent instead of replacing it with an error: the full-page
// error made Search Console file team pages as soft 404s (2026-12-13).

// Fails every browser request for `endpoint` (a path piece under /api/proxy/)
// and resolves once the query has given up: three attempts
// (QueryProvider's retry rule), then a moment to render.
async function failRefresh(page: Page, endpoint: RegExp) {
  let failed = 0;
  await page.route("**/api/proxy/**", (route) => {
    if (endpoint.test(new URL(route.request().url()).pathname)) {
      failed += 1;
      return route.abort("failed");
    }
    return route.continue();
  });
  return async () => {
    await expect.poll(() => failed, { timeout: 15_000 }).toBeGreaterThanOrEqual(3);
    await page.waitForTimeout(500);
  };
}

test("a team page keeps its server data when the browser refresh fails", async ({ page }) => {
  const gaveUp = await failRefresh(page, /\/api\/proxy\/team\/Duke\/$/);
  await page.goto("/basketball/team/Duke/");
  await gaveUp();
  await expect(page.getByText("Reload Team Data")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Team Schedule" })).toBeVisible();
});

test("a football team page keeps its server data when the browser refresh fails", async ({ page }) => {
  const gaveUp = await failRefresh(page, /\/api\/proxy\/football(_|\/)team\/Alabama\/$/);
  await page.goto("/football/team/Alabama/");
  await gaveUp();
  await expect(page.getByText("Reload Team Data")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Team Schedule" })).toBeVisible();
});
