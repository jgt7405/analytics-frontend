import { MetadataRoute } from 'next';
import { BACKEND_API_URL } from '@/config/env';
import { CACHE_POLICIES } from '@/lib/cache-policy';
import { teamPagePath } from "@/lib/display-names";
import { logger } from "@/lib/logger";
import { SPORT_IDS } from "@/config/seasons";
import { SPORTS, sportPagePath } from "@/config/sports";
import { whatIfConferencePath, whatIfConferences } from "@/lib/whatif-conferences";
import {
  conferencePageConferences,
  conferencePagePath,
  conferencePageSlugs,
} from "@/lib/conference-pages";
import { DATADESK_PATH, conferenceHubPath, conferenceSnapshotPath, latestPerConference, publishedSnapshots } from "@/content/datadesk/conference-snapshots";
import { easternToday, gamePreviewPath, sitemapPreviewGames } from "@/lib/game-preview-seo";
import { BACKGROUND_FETCH_TIMEOUT_MS, getBasketballUpcomingGamesServer } from "@/lib/server-api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.jthomanalytics.com';

  // Seasonless pages from src/config/sports.ts (docs/decisions/url-policy.md).
  // NOTE: "/" is intentionally omitted — it redirects (see next.config.ts
  // redirects), so listing it produced a "Page with redirect" in Search
  // Console. Archive-season pages are noindex and never listed.
  const staticPages: MetadataRoute.Sitemap = SPORT_IDS.flatMap((sport) =>
    SPORTS[sport].pages.flatMap((page) =>
      page.indexed && page.sitemap
        ? [{ url: `${baseUrl}${sportPagePath(sport, page.slug)}`, ...page.sitemap }]
        : [],
    ),
  );

  // Each conference's what-if view is its own page (own title and canonical;
  // src/app/{football,basketball}/whatif/page.tsx).
  const whatIfConferencePages: MetadataRoute.Sitemap = SPORT_IDS.flatMap((sport) =>
    whatIfConferences(sport).map((conference) => ({
      url: `${baseUrl}${whatIfConferencePath(conference, sport)}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  );

  // Each conference's view of standings, wins, tournament odds and so on is
  // its own page too (src/lib/conference-pages.ts).
  const conferencePages: MetadataRoute.Sitemap = SPORT_IDS.flatMap((sport) =>
    conferencePageSlugs(sport).flatMap((slug) =>
      conferencePageConferences(sport).map((conference) => ({
        url: `${baseUrl}${conferencePagePath(sport, slug, conference)}`,
        changeFrequency: "daily" as const,
        priority: 0.6,
      })),
    ),
  );

  // DataDesk snapshots are dated and never change once published; the page
  // listing them changes with each new one.
  const snapshots = publishedSnapshots();
  const datadeskPages: MetadataRoute.Sitemap = snapshots.map((snapshot) => ({
    url: `${baseUrl}${conferenceSnapshotPath(snapshot)}`,
    lastModified: snapshot.date,
    // The charts, for image search.
    images: snapshot.sections.flatMap((s) => s.figures).map((figure) => `${baseUrl}${figure.src}`),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  // Each conference's permanent DataDesk page changes with its newest snapshot.
  const datadeskConferencePages: MetadataRoute.Sitemap = SPORT_IDS.flatMap(latestPerConference).map((snapshot) => ({
    url: `${baseUrl}${conferenceHubPath(snapshot)}`,
    lastModified: snapshot.date,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Fetch team pages from backend
  const teamPages: MetadataRoute.Sitemap = [];

  try {
    // Fetch basketball teams
    const basketballTeamsRes = await fetch(
      `${BACKEND_API_URL}/basketball_teams`,
      { next: { revalidate: CACHE_POLICIES.referenceData.revalidate } }
    );

    if (basketballTeamsRes.ok) {
      // Backend returns { data: [{ team_name, ... }] }, not a bare array.
      const basketballTeams = (await basketballTeamsRes.json())?.data;
      if (Array.isArray(basketballTeams)) {
        basketballTeams.forEach((team: { team_name: string }) => {
          // The team page URL as in-app links build it: the name with
          // spaces, URL-encoded (valid XML, no raw &), and the display name
          // where there is one (src/lib/display-names.ts).
          teamPages.push({
            url: `${baseUrl}${teamPagePath("basketball", team.team_name)}`,
            changeFrequency: 'weekly',
            priority: 0.7,
          });
        });
      }
    }
  } catch (error) {
    logger.warn('Could not fetch basketball teams for sitemap:', error);
  }

  try {
    const footballTeamsRes = await fetch(
      `${BACKEND_API_URL}/football_teams`,
      { next: { revalidate: CACHE_POLICIES.referenceData.revalidate } }
    );

    if (footballTeamsRes.ok) {
      // Backend returns { data: [{ team_name, ... }] }, not a bare array.
      const footballTeams = (await footballTeamsRes.json())?.data;
      if (Array.isArray(footballTeams)) {
        footballTeams.forEach((team: { team_name: string }) => {
          // The team page URL as in-app links build it: the name with
          // spaces, URL-encoded (valid XML, no raw &), and the display name
          // where there is one (src/lib/display-names.ts).
          teamPages.push({
            url: `${baseUrl}${teamPagePath("football", team.team_name)}`,
            changeFrequency: 'weekly',
            priority: 0.7,
          });
        });
      }
    }
  } catch (error) {
    logger.warn('Could not fetch football teams for sitemap:', error);
  }

  // Each upcoming basketball game's preview is its own page until it is
  // played (src/app/basketball/game-preview/page.tsx). The sitemap lists the
  // games in the next PREVIEW_DAYS days (src/lib/game-preview-seo.ts), each
  // with today's date (Eastern) as its lastmod: the page's records, odds and
  // NCAA chances come from the nightly data, so it changes every day, and a
  // date tells Google which entries are new or changed since its last read
  // (there was none before 2026-12-15). ~50 KB fetch, given the background
  // timeout: with the pages' 6 s limit a cold backend left every preview out.
  const today = easternToday();
  const gamePreviewPages: MetadataRoute.Sitemap = sitemapPreviewGames(
    (await getBasketballUpcomingGamesServer(BACKGROUND_FETCH_TIMEOUT_MS))?.games,
    today,
  ).map((game) => ({
    url: `${baseUrl}${gamePreviewPath(game.game_id)}`,
    lastModified: today,
    changeFrequency: "daily" as const,
    priority: 0.6,
  }));

  return [
    ...staticPages,
    ...whatIfConferencePages,
    ...conferencePages,
    { url: `${baseUrl}${DATADESK_PATH}`, lastModified: snapshots[0]?.date, changeFrequency: "weekly", priority: 0.7 },
    ...datadeskConferencePages,
    ...datadeskPages,
    ...teamPages,
    ...gamePreviewPages,
  ];
}
