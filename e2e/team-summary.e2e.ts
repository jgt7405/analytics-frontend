import { expect, test } from "@playwright/test";

// Team pages end with the season in sentences (src/lib/team-summary.ts),
// server-rendered from the team's fixture data, with links to its
// conference's pages.

test("a basketball team page's HTML has its season outlook", async ({ request }) => {
  const html = await (await request.get("/basketball/team/Duke/")).text();
  expect(html).toContain('aria-label="Season outlook"');
  expect(html).toContain("Duke is 14-2 overall and 5-0 in ACC play, ranked #4 by KenPom.");
  expect(html).toContain("chance of making the NCAA tournament is 99%");
  expect(html).toContain('href="/basketball/standings/?conf=ACC"');
  expect(html).toContain('href="/basketball/whatif/?conf=ACC"');
});

test("a football team page's HTML has its season outlook", async ({ request }) => {
  const html = await (await request.get("/football/team/Alabama/")).text();
  expect(html).toContain('aria-label="Season outlook"');
  expect(html).toContain("Alabama is 12-0 overall and 8-0 in SEC play.");
  expect(html).toContain('href="/football/standings/?conf=SEC"');
});

test("archived team pages have no outlook", async ({ request }) => {
  const html = await (await request.get("/basketball/2025-26/team/Duke/")).text();
  expect(html).not.toContain('aria-label="Season outlook"');
});
