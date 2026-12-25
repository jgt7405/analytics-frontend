import { expect, test, type Page } from "@playwright/test";

// Each of these pages names itself in one h1 that is already in the server
// HTML. They used to have none there: the compare and season info pages
// rendered only in the browser, and the football tables used an h2.
const PAGES: Array<{ path: string; heading: string; intro?: string }> = [
  { path: "/basketball/compare/", heading: "Compare College Basketball Schedules", intro: "Pick up to 10 teams" },
  { path: "/football/compare/", heading: "Compare College Football Schedules", intro: "Pick up to 12 teams" },
  { path: "/basketball/season-info/", heading: "College Basketball Season Info", intro: "#50-rated team" },
  { path: "/football/season-info/", heading: "College Football Season Info", intro: "#12-rated team" },
  { path: "/football/cfpseeding/", heading: "Final CFP Seeding" },
  { path: "/football/seed/", heading: "CFP Seed Projections" },
  { path: "/football/conf-data/", heading: "Conference CFP Bid Projections" },
  { path: "/football/conf-champ/", heading: "Conference Championship Projections" },
  { path: "/football/conf-champ/?conf=Big%2012", heading: "Big 12 Championship Game Odds" },
  { path: "/basketball/team/Duke/", heading: "Basketball Projections" },
  { path: "/football/team/Alabama/", heading: "Football Projections" },
  { path: "/football/2025-26/seed/", heading: "CFP Seed Projections" },
  { path: "/football/2025-26/conf-data/", heading: "Conference CFP Bid Projections" },
  { path: "/football/2025-26/conf-champ/", heading: "Conference Championship Projections" },
];

/** Text of each h1 in the HTML, without tags and React's text separators. */
const h1s = (html: string) =>
  [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(([, inner]) =>
    inner.replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, ""),
  );

for (const { path, heading, intro } of PAGES) {
  test(`${path} has one h1, in the HTML and in the browser`, async ({ page, request }) => {
    const html = await (await request.get(path)).text();
    // Archive pages fetch their data in the browser.
    if (!path.includes("/2025-26/")) {
      expect(h1s(html)).toEqual([expect.stringContaining(heading)]);
    }
    if (intro) expect(html.replace(/<!--.*?-->/g, "")).toContain(intro);

    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText(heading);
  });
}

async function layoutShift(page: Page, path: string, loaded: string): Promise<number> {
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as Array<{ value: number; hadRecentInput: boolean }>) {
        if (!entry.hadRecentInput) w.__cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(path);
  await expect(page.locator(loaded).first()).toBeVisible();
  await page.waitForTimeout(1500);
  return page.evaluate(() => (window as unknown as { __cls: number }).__cls);
}

// The heading and intro stay where they are when the data replaces the spinner.
for (const [path, loaded] of [
  ["/basketball/compare/", 'button[title="Duke"]'],
  ["/football/compare/", 'button[title="Alabama"]'],
  ["/basketball/season-info/", "#bball-season-info-conference"],
  ["/football/season-info/", "#season-info-conference"],
] as const) {
  test(`${path} doesn't shift when its data arrives`, async ({ page }) => {
    expect(await layoutShift(page, path, loaded)).toBeLessThan(0.01);
  });
}
