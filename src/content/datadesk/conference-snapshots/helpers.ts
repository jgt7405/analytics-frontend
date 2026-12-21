// Builders shared by conference snapshot files: figures saved under one
// image folder, and "What to watch" matchups that link to a live page.

import type { ConferenceSnapshot, SnapshotFigure } from "../types";

type FigureOptions = {
  title?: string;
  mayDrop?: boolean;
  wide?: boolean;
  /** [file, width, height] of a version captured at phone width. */
  mobile?: [string, number, number];
  displayWidth?: number;
  commentary?: SnapshotFigure["commentary"];
};

/** Figure builder for one snapshot's image folder. */
export function figureBuilder(imageDir: string) {
  return (
    file: string,
    width: number,
    height: number,
    alt: string,
    caption: SnapshotFigure["caption"],
    livePath: string,
    opts: FigureOptions = {},
  ): SnapshotFigure => ({
    src: `${imageDir}/${file}`,
    width,
    height,
    alt,
    caption,
    livePath,
    title: opts.title,
    mayDrop: opts.mayDrop,
    wide: opts.wide,
    displayWidth: opts.displayWidth,
    commentary: opts.commentary,
    mobile: opts.mobile && {
      src: `${imageDir}/${opts.mobile[0]}`,
      width: opts.mobile[1],
      height: opts.mobile[2],
    },
  });
}

type Matchup = ConferenceSnapshot["watch"][number]["matchups"][number];

/** Matchup builder: team name to logo file under /images/team_logos/. */
export function matchupBuilder(logos: Record<string, string>, href: string) {
  const team = (name: string) => ({ name, logo: `/images/team_logos/${logos[name]}` });
  return (away: string, home: string): Matchup => ({ away: team(away), home: team(home), href });
}
