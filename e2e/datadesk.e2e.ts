import { expect, test } from "@playwright/test";
import { CONFERENCE_SNAPSHOTS, conferenceSnapshotPath, publishedSnapshots } from "../src/content/datadesk/conference-snapshots";

// DataDesk articles are reachable from the site, not only the sitemap, and
// drafts are linked from nowhere.

const [newest, older] = publishedSnapshots();
const drafts = CONFERENCE_SNAPSHOTS.filter((s) => s.draft).map(conferenceSnapshotPath);

for (const path of ["/datadesk/", "/basketball/home/", "/sitemap.xml"]) {
  test(`${path} lists the published articles`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(conferenceSnapshotPath(newest));
    expect(html).toContain(conferenceSnapshotPath(older));
    for (const draft of drafts) expect(html).not.toContain(draft);
  });
}

test("an article links to its teams, the other articles and the DataDesk page", async ({ request }) => {
  const html = await (await request.get(conferenceSnapshotPath(newest))).text();
  expect(html).toContain(`href="/basketball/team/${encodeURIComponent(newest.teams[0])}/"`);
  expect(html).toContain(`href="${conferenceSnapshotPath(older)}"`);
  expect(html).toContain('href="/datadesk/"');
  expect(html).toContain('"@type":"AnalysisNewsArticle"');
  expect(html).toContain(`"datePublished":"${newest.date}"`);
});

test("the DataDesk page renders", async ({ page }) => {
  await page.goto("/datadesk/");
  await expect(page.getByRole("heading", { level: 1, name: "DataDesk" })).toBeVisible();
  await page.getByRole("link", { name: newest.title }).click();
  await expect(page).toHaveURL(new RegExp(conferenceSnapshotPath(newest)));
});

test("a conference page links to its article", async ({ request }) => {
  const html = await (await request.get(`/basketball/standings/?conf=${encodeURIComponent(newest.conference)}`)).text();
  expect(html).toContain(`href="${conferenceSnapshotPath(newest)}"`);
});

test("the footer links to the DataDesk page", async ({ page }) => {
  await page.goto("/football/standings/");
  await page.locator("footer").getByRole("link", { name: "DataDesk" }).click();
  await expect(page).toHaveURL(/\/datadesk\/$/);
});
