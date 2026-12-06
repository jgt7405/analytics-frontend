"use client";

import type { Sport } from "@/config/seasons";
import { conferencePageHeading } from "@/lib/conference-pages";
import { useSearchParams } from "next/navigation";

/**
 * The h1 for a conference's own view of a page (/basketball/conf-tourney/?conf=SEC
 * -> "SEC Tournament Odds"), read from the URL's ?conf= so the plain page keeps
 * its generic heading. Picking a conference updates ?conf= (useConferenceUrl),
 * so the heading follows the table. Null on archive seasons (noindex) and
 * where the page has no conference heading (src/lib/conference-pages.ts).
 */
export function useConferencePageHeading(
  sport: Sport,
  slug: string,
  season?: string | null,
): string | null {
  // Null outside the App Router (unit tests, screenshot renders).
  const conf = useSearchParams()?.get("conf") ?? null;
  return season ? null : conferencePageHeading(sport, slug, conf);
}
