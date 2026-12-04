import { NextResponse, type NextRequest } from "next/server";
import type { Sport } from "@/config/seasons";
import { conferenceLabel } from "@/lib/display-names";

const TEAM_PATH = /^\/(basketball|football)\/(\d{4}-\d{2}\/)?team\//;

// A current-season ?conf= naming a conference by its stored name or an old
// alias (?conf=Southeastern, ?conf=Mid-American, ?conf=MAAC, ?conf=Big_12)
// gets one permanent redirect to its display name (?conf=SEC). Pages already
// swap the name in the browser, but search engines kept the old URLs: in
// Search Console (Nov 2026) /football/whatif/?conf=Mid-American had 3,336
// impressions and ?conf=MAC 40, splitting the page's ranking in two. The
// other query parameters are kept. Archive seasons keep their stored names
// (docs/decisions/url-policy.md), and the matcher sends only current-season
// pages with a ?conf= here.
function conferenceRedirect(url: URL): URL | null {
  const raw = url.searchParams.get("conf");
  if (!raw) return null;
  const sport = url.pathname.split("/")[1] as Sport;
  const spaced = raw.replace(/_/g, " ").trim();
  const label = conferenceLabel(sport, spaced);
  // Unknown values stay as they are, apart from underscores.
  const target = label === spaced ? spaced : label;
  if (target === raw) return null;
  // Encoded by hand: URLSearchParams would write "Big+12", another variant
  // of the canonical ?conf=Big%2012.
  const next = new URL(url);
  next.search = `?${[...url.searchParams]
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(key === "conf" ? target : value)}`)
    .join("&")}`;
  return next;
}

export function proxy(request: NextRequest) {
  // A plain URL: NextURL applies the same file-name rule as below and drops
  // the slash.
  const url = new URL(request.url);
  if (TEAM_PATH.test(url.pathname)) {
    // Team names with a period (St. John's, Stephen F. Austin) look like file
    // names to Next's trailing-slash rule, which skips them, so
    // /basketball/team/St.%20Bonaventure served the page without the slash
    // instead of redirecting like every other URL. A redirect in next.config
    // can't do this: with `trailingSlash` its source also matches the slash
    // URL and loops. The matcher only lets team paths containing a period
    // through.
    if (url.pathname.endsWith("/")) return NextResponse.next();
    url.pathname = `${url.pathname}/`;
    return NextResponse.redirect(url, 308);
  }
  const target = conferenceRedirect(url);
  return target ? NextResponse.redirect(target, 308) : NextResponse.next();
}

export const config = {
  matcher: [
    "/(basketball|football)/team/:name([^/]*\\.[^/]*)",
    "/(basketball|football)/:season(\\d{4}-\\d{2})/team/:name([^/]*\\.[^/]*)",
    // Current-season pages (one segment after the sport) with a ?conf=.
    {
      source: "/(basketball|football)/:page([a-z-]+)/",
      has: [{ type: "query", key: "conf" }],
    },
  ],
};
