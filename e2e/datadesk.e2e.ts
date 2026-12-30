import { expect, test } from "@playwright/test";
import { CONFERENCE_SNAPSHOTS, conferenceHubPath, conferenceSnapshotPath, publishedSnapshots, relatedSnapshots } from "../src/content/datadesk/conference-snapshots";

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
  const [related] = relatedSnapshots(newest);
  expect(html).toContain(`href="/basketball/team/${encodeURIComponent(newest.teams[0])}/"`);
  expect(html).toContain(`href="${conferenceSnapshotPath(related)}"`);
  expect(html).toContain('href="/datadesk/"');
  expect(html).toContain('"@type":"NewsArticle"');
  expect(html).toContain(`"datePublished":"${newest.date}"`);
});

test("a conference's permanent page sums up its newest article", async ({ page, request }) => {
  const path = conferenceHubPath(newest);
  const html = await (await request.get(path)).text();
  expect(html).toContain(`<link rel="canonical" href="https://www.jthomanalytics.com${path}"/>`);
  expect(html).toContain(`href="/basketball/team/${encodeURIComponent(newest.teams[0])}/"`);
  for (const draft of drafts) expect(html).not.toContain(draft);

  await page.goto(path);
  await expect(page.locator("h1")).toHaveCount(1);
  await page.getByRole("link", { name: newest.sections[1].heading }).click();
  await expect(page).toHaveURL(new RegExp(`${conferenceSnapshotPath(newest)}#${newest.sections[1].id}$`));
});

for (const path of ["/datadesk/", conferenceSnapshotPath(newest), "/sitemap.xml", `/basketball/standings/?conf=${encodeURIComponent(newest.conference)}`]) {
  test(`${path} links to the conference's permanent page`, async ({ request }) => {
    expect(await (await request.get(path)).text()).toMatch(new RegExp(`${conferenceHubPath(newest)}["<]`));
  });
}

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

// Team pages don't use PageLayoutWrapper, which adds the footer on most pages.
for (const path of [
  "/basketball/team/Duke/",
  "/football/team/Alabama/",
  "/basketball/2025-26/team/Duke/",
  "/football/2025-26/team/Alabama/",
]) {
  test(`${path} ends with the site footer`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator("footer");
    await expect(footer).toHaveCount(1);
    for (const name of ["Methodology", "Contact", "Social Media"]) {
      await expect(footer.getByRole("button", { name })).toBeVisible();
    }
    await expect(footer.getByRole("link", { name: "DataDesk" })).toBeVisible();
  });
}

test("the footer's pop-ups open and close", async ({ page }) => {
  await page.goto("/football/team/Alabama/");
  const footer = page.locator("footer");
  for (const [name, text] of [["Methodology", "Simulate CFP 1,000 times"], ["Social Media", "@JThomAnalytics"]]) {
    await footer.getByRole("button", { name }).click();
    const heading = page.getByRole("heading", { level: 2, name, exact: true });
    await expect(heading).toBeVisible();
    await expect(page.getByText(text, { exact: true }).first()).toBeVisible();
    await heading.locator("xpath=..").getByRole("button").click();
    await expect(heading).toHaveCount(0);
  }
});
