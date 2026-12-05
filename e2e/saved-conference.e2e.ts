import { expect, test } from "@playwright/test";

// A visitor who once picked a conference has it saved in localStorage. The
// server can't see that, so the page must hydrate as the server rendered it
// (Big 12 without ?conf=). Choosing the saved conference in the first render
// threw React error #418 on the seed, standings, conf-tourney and CFP pages
// (Dec 4 error report). These routes have fixtures, so they render tables.
const ROUTES = ["/basketball/standings/", "/football/standings/", "/football/seed/", "/basketball/teams/"];

for (const route of ROUTES) {
  test(`${route} hydrates without errors for a visitor with a saved conference`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "basketball-analytics-preferences",
        JSON.stringify({ defaultConference: "SEC", favoriteTeams: [] }),
      );
    });
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    expect(pageErrors).toEqual([]);
  });
}
