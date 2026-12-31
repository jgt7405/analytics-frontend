// DataDesk: dated, long-form pieces built from the site's projections.
// Each piece is a snapshot: its numbers and images are saved when it is
// published and never change, so the page reads the same a month later.
// The live pages it links to are where the current numbers are.

import type { ReactNode } from "react";

export interface SnapshotFigure {
  /** Image path under /public. */
  src: string;
  /** Pixel size of the saved image (sets the aspect ratio, avoids layout shift). */
  width: number;
  height: number;
  alt: string;
  /** Takeaway shown above the figure, for sections with more than one. */
  title?: string;
  /** Shown in red with a "Considering dropping" label, for reviewing a draft. */
  mayDrop?: boolean;
  /** Display width for tightly cropped figures. */
  displayWidth?: number;
  /** Analysis that belongs directly below this figure. */
  commentary?: ReactNode;
  caption: ReactNode;
  /** Live page the figure was taken from (shown as "See it live"). */
  livePath: string;
  /** Dense images: on phones the image keeps a readable width and scrolls sideways. */
  wide?: boolean;
  /** Version captured at phone width, shown instead on small screens. */
  mobile?: { src: string; width: number; height: number };
}

export interface SnapshotSection {
  /** Anchor id, used by the contents list. */
  id: string;
  /** Short label above the heading, e.g. "Projected wins". */
  kicker: string;
  heading: string;
  /** Shown in red with a "Considering dropping" label, for reviewing a draft. */
  mayDrop?: boolean;
  body?: ReactNode;
  figures: SnapshotFigure[];
  /** Optional closing paragraph after the figures. */
  after?: ReactNode;
}

export interface SnapshotStat {
  value: string;
  label: string;
  note: string;
}

export interface ConferenceSnapshot {
  /** Reachable by its URL, but labeled a draft, noindex and not in the sitemap. */
  draft?: boolean;
  sport: "basketball" | "football";
  /** Conference display name, e.g. "Big East". */
  conference: string;
  /** URL segment, e.g. "big-east". */
  conferenceSlug: string;
  /** Snapshot date, YYYY-MM-DD (also the URL segment). */
  date: string;
  /** Date of the projections, when older than `date`: the page then says so. */
  dataDate?: string;
  title: string;
  /** Subtitle under the headline. */
  dek: string;
  /** What the article covers, in full (structured data). Search results and
   *  shared links use the dek instead (./seo.ts). */
  description: string;
  /** Every team in the conference on that date: linked at the end. */
  teams: string[];
  stats: SnapshotStat[];
  intro?: ReactNode;
  sections: SnapshotSection[];
  /** Heading for the watch list; "What to watch" if left out. */
  watchHeading?: string;
  /** "What to watch" list at the end. */
  watch: {
    date: string;
    matchups: {
      away: { name: string; logo: string };
      home: { name: string; logo: string };
      href: string;
    }[];
    text: ReactNode;
  }[];
  outro: ReactNode;
}
