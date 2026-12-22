import { expect, test } from "@playwright/test";
import { FIXTURE_PORT } from "./fixture-server";

// Conference views as pages of their own (src/lib/conference-pages.ts): the
// HTML of /<sport>/<page>/?conf=<conference> carries the conference's title,
// a canonical with the query string, its table (fetched on the server for
// that conference) and the links to its other pages, above the footer.

const SITE = "https://www.jthomanalytics.com";

async function requestedBackendUrls(): Promise<string[]> {
  const res = await fetch(`http://localhost:${FIXTURE_PORT}/__log`);
  return res.json();
}

function canonical(html: string): string | undefined {
  return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
}

for (const { path, title, team, backendPath, links } of [
  {
    path: "/basketball/standings/?conf=ACC",
    title: "ACC Basketball Standings Projections",
    team: "Duke",
    backendPath: "/api/standings/Atlantic_Coast",
    links: ["/basketball/conf-tourney/?conf=ACC", "/basketball/whatif/?conf=ACC", "/basketball/standings/?conf=SEC", "/basketball/team/North%20Carolina/"],
  },
  {
    path: "/football/standings/?conf=SEC",
    title: "SEC Football Standings Projections",
    team: "Alabama",
    backendPath: "/api/football/standings/Southeastern",
    links: ["/football/conf-champ/?conf=SEC", "/football/whatif/?conf=SEC", "/football/standings/?conf=ACC", "/football/team/Georgia/"],
  },
]) {
  test(`${path} is a page of its own`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<title>${title} | JThom Analytics</title>`);
    expect(canonical(html)).toBe(`${SITE}${path}`);
    expect(html).toContain(team);
    expect(await requestedBackendUrls()).toContain(backendPath);
    for (const href of links) expect(html).toContain(`href="${href}"`);
    // The links sit between the page's content and the footer.
    const section = html.indexOf('aria-label="Conference pages"');
    expect(section).toBeGreaterThan(html.indexOf(team));
    expect(section).toBeLessThan(html.lastIndexOf("<footer"));
  });
}

test("the plain page keeps its canonical and links every conference's view", async ({ request }) => {
  const html = await (await request.get("/basketball/conf-tourney/")).text();
  expect(canonical(html)).toBe(`${SITE}/basketball/conf-tourney/`);
  expect(html).toContain('href="/basketball/conf-tourney/?conf=Big%20East"');
  expect(html).toContain("Big East Tournament odds");
});

test("a ?conf= without its own page canonicalizes to the plain page", async ({ request }) => {
  const html = await (await request.get("/football/standings/?conf=Independent")).text();
  expect(canonical(html)).toBe(`${SITE}/football/standings/`);
});

test("the sitemap lists conference views", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain(`<loc>${SITE}/basketball/conf-tourney/?conf=Big%20East</loc>`);
  expect(xml).toContain(`<loc>${SITE}/football/conf-champ/?conf=SEC</loc>`);
});
