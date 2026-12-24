import { safeDecodeURIComponent } from "@/lib/safe-decode";
import { Metadata } from "next";
import type { Sport } from "@/config/seasons";
import { sportPage, sportPagePath } from "@/config/sports";
import { conferencePageCopy, conferencePagePath, pageConference } from "@/lib/conference-pages";

export const baseMetadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.jthomanalytics.com"
  ),
  title: {
    default: "JThom Analytics - Sports analytics your eyes will love",
    template: "%s | JThom Analytics",
  },
  description:
    "Sports analytics your eyes will love. Advanced basketball and football analytics with projections, standings predictions, and conference win value analysis.",
  keywords: [
    "basketball analytics",
    "football analytics",
    "college basketball",
    "college football",
    "sports predictions",
    "sports analytics",
    "basketball statistics",
    "football statistics",
    "conference standings",
    "win projections",
    "sports data",
  ],
  authors: [{ name: "JThom Analytics" }],
  creator: "JThom Analytics",
  publisher: "JThom Analytics",
  // iPhone Safari otherwise turns number runs (scores, records, ranks) into
  // tap-to-call links before React hydrates, which changes the HTML React
  // checks against (hydration error #418, "HTML").
  formatDetection: { telephone: false, date: false, address: false, email: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "JThom Analytics",
    title: "JThom Analytics - Sports analytics your eyes will love",
    description:
      "Sports analytics your eyes will love. Advanced basketball and football analytics with projections.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "JThom Analytics Sports Data",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JThom Analytics - Sports analytics your eyes will love",
    description:
      "Sports analytics your eyes will love. Advanced basketball and football analytics with projections.",
    images: ["/og-image.png"],
    creator: "@jthom_analytics",
  },
  icons: {
    icon: "/images/favicon.ico",
    shortcut: "/images/favicon-16x16.png",
    apple: "/images/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

// A page's own openGraph/twitter replaces the root layout's whole object
// (Next merges metadata one key deep), so a page that set only its title
// and description shipped no image and a small "summary" card: shared links
// showed as plain text. Every page builds them here instead.
const SHARE_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "JThom Analytics Sports Data",
};

/** openGraph for a page: its title, description and URL, plus the site's
 *  share image, name, type and locale. */
export function shareOpenGraph(fields: {
  title: string;
  description: string;
  url: string;
}): NonNullable<Metadata["openGraph"]> {
  return { type: "website", locale: "en_US", siteName: "JThom Analytics", images: [SHARE_IMAGE], ...fields };
}

/** twitter for a page: its title and description as a large-image card. */
export function shareTwitter(fields: {
  title: string;
  description: string;
}): NonNullable<Metadata["twitter"]> {
  return { card: "summary_large_image", images: [SHARE_IMAGE.url], creator: "@jthom_analytics", ...fields };
}

export function generatePageMetadata({
  title,
  description,
  path,
  conference,
}: {
  title: string;
  description: string;
  path: string;
  conference?: string;
}): Metadata {
  const fullTitle = conference ? `${conference} ${title}` : title;
  const fullDescription = conference
    ? `${description} View detailed analytics for ${conference} teams.`
    : description;

  return {
    title: fullTitle,
    description: fullDescription,
    openGraph: shareOpenGraph({ title: fullTitle, description: fullDescription, url: path }),
    twitter: shareTwitter({ title: fullTitle, description: fullDescription }),
    alternates: {
      canonical: path,
    },
  };
}

const ARCHIVE_ROBOTS = { index: false, follow: true } as const;

/**
 * Metadata for a page in src/config/sports.ts, for the current season or an
 * archived one (docs/decisions/url-policy.md). Every page gets a
 * self-referential canonical; archive pages add the season to the title and
 * are `noindex`, as are pages the config marks unindexed.
 */
export function sportPageMetadata(sport: Sport, slug: string, season?: string | null): Metadata {
  const page = sportPage(sport, slug);
  if (!page?.title || !page.description) {
    throw new Error(`No title/description for ${sport}/${slug} in src/config/sports.ts`);
  }
  if (!season) {
    const metadata = generatePageMetadata({
      title: page.title,
      description: page.description,
      path: sportPagePath(sport, slug),
    });
    return page.indexed ? metadata : { ...metadata, robots: ARCHIVE_ROBOTS };
  }
  return {
    ...generatePageMetadata({
      title: `${season} ${page.title}`,
      description: `${season} season archive. ${page.description}`,
      path: sportPagePath(sport, slug, season),
    }),
    robots: ARCHIVE_ROBOTS,
  };
}

/**
 * Metadata for a conference's view of a page (`/basketball/standings/?conf=SEC`,
 * src/lib/conference-pages.ts): its own title, description and
 * self-referencing canonical, query string included. Current season only.
 */
export function conferencePageMetadata(sport: Sport, slug: string, conference: string): Metadata {
  const { title, description } = conferencePageCopy(sport, slug, conference);
  const path = conferencePagePath(sport, slug, conference);
  return {
    title,
    description,
    openGraph: shareOpenGraph({ title, description, url: path }),
    twitter: shareTwitter({ title, description }),
    alternates: { canonical: path },
  };
}

/**
 * generateMetadata for a page with conference views: the conference's own
 * metadata for a ?conf= that is a page of its own, else the page's.
 */
export function conferenceAwareMetadata(sport: Sport, slug: string) {
  return async function generateMetadata({
    searchParams,
  }: {
    searchParams: Promise<{ conf?: string | string[] }>;
  }): Promise<Metadata> {
    const conference = pageConference(sport, slug, (await searchParams).conf);
    return conference
      ? conferencePageMetadata(sport, slug, conference)
      : sportPageMetadata(sport, slug);
  };
}

/** Metadata for a team page, current season or archived (`noindex`). */
export function teamPageMetadata(
  sport: Sport,
  teamSlug: string,
  season?: string | null,
): Metadata {
  const teamName = safeDecodeURIComponent(teamSlug).replace(/_/g, " ");
  const description =
    sport === "football"
      ? `${teamName} football projected wins and win total, conference standings, College Football Playoff odds, schedule with win probabilities, and ratings, updated daily.`
      : `${teamName} basketball projected wins, conference standings, NCAA tournament odds and projected seed, schedule with win probabilities, and ratings, updated daily.`;
  // Re-encode from the decoded name: the route param can arrive partly
  // decoded ("Texas%20A&M"), which made the canonical disagree with the
  // sitemap's encodeURIComponent form ("Texas%20A%26M").
  const path = `/${sport}${season ? `/${season}` : ""}/team/${encodeURIComponent(safeDecodeURIComponent(teamSlug))}/`;
  // Worded the way people search for a team ("rutgers football standings",
  // "ucf win total", "duke tournament odds").
  const title =
    sport === "football"
      ? `${teamName} Football: Standings, Projected Wins & CFP Odds`
      : `${teamName} Basketball: Projections, NCAA Tournament Odds & Ratings`;
  if (!season) return generatePageMetadata({ title, description, path });
  return {
    ...generatePageMetadata({
      title: `${season} ${title}`,
      description: `${season} season archive. ${description}`,
      path,
    }),
    robots: ARCHIVE_ROBOTS,
  };
}
