// State of the Big East, December 18, 2026. Numbers and images are as of
// that morning's projections (1,000 simulated seasons); they are not updated.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot, SnapshotFigure } from "../types";

const IMG = "/datadesk/basketball/conference-snapshot/big-east/2026-12-18";
const live = (slug: string) =>
  conferencePagePath("basketball", slug, "Big East");

const watchLogos: Record<string, string> = {
  Creighton: "creighton.png",
  Villanova: "villanova.png",
  Marquette: "marquette.png",
  Xavier: "xavier.png",
  "St. John's": "st._john's.png",
  UConn: "connecticut.png",
};

const watchTeam = (name: string) => ({
  name,
  logo: `/images/team_logos/${watchLogos[name]}`,
});

const matchup = (away: string, home: string) => ({
  away: watchTeam(away),
  home: watchTeam(home),
  href: live("schedule"),
});

const fig = (
  file: string,
  width: number,
  height: number,
  alt: string,
  caption: SnapshotFigure["caption"],
  livePath: string,
  opts: {
    wide?: boolean;
    mobile?: [string, number, number];
    displayWidth?: number;
    commentary?: SnapshotFigure["commentary"];
  } = {},
): SnapshotFigure => ({
  src: `${IMG}/${file}`,
  width,
  height,
  alt,
  caption,
  livePath,
  wide: opts.wide,
  displayWidth: opts.displayWidth,
  commentary: opts.commentary,
  mobile: opts.mobile && {
    src: `${IMG}/${opts.mobile[0]}`,
    width: opts.mobile[1],
    height: opts.mobile[2],
  },
});

const TIERS_ALT =
  "Title or Bust (St. John's, UConn), The Spoiler (Marquette), Handle With Care (Creighton), Bubble Battle (Providence, Xavier, Villanova, Seton Hall, DePaul) and Playing for Pride (Georgetown, Butler)";

const bigEast20261218: ConferenceSnapshot = {
  sport: "basketball",
  conference: "Big East",
  conferenceSlug: "big-east",
  date: "2026-12-18",
  title: "State of the Big East",
  dek: "Two heavyweights, a crowded middle and a strong low end shape the Big East this year.",
  description:
    "Where every Big East basketball team stands on December 18, 2026, and where 1,000 simulated seasons say they're headed: projected wins, standings, title odds, NCAA seeds, seeding ceilings and floors, TWV and the season's best wins and worst losses.",
  teams: [
    "Butler", "Creighton", "DePaul", "Georgetown", "Marquette", "Providence", "Seton Hall",
    "St. John's", "UConn", "Villanova", "Xavier",
  ],
  stats: [
    {
      value: "6.0",
      label: "Projected NCAA bids",
      note: "5th most of any conference",
    },
    {
      value: "50/50",
      label: "St. John's vs. UConn",
      note: "for first place, ties included",
    },
    {
      value: "67%",
      label: "St. John's or UConn wins the Big East tournament",
      note: "Marquette (16%) and Creighton (7%) are next",
    },
    {
      value: "59%",
      label: "Win probability for the Big East's lowest-rated team",
      note: "Against the No. 100 team on a neutral floor",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two favorites, a spoiler and a five-team brawl",
      body: (
        <>
          <p>
            Two heavyweights sit on top. <strong>St. John&apos;s</strong> and{" "}
            <strong>UConn</strong> each project to win about 15 of 20 league
            games, and their ranges barely overlap with anyone else&apos;s. If
            someone challenges them, it&apos;s most likely{" "}
            <strong>Marquette</strong>.
          </p>
          <p>
            <strong>Creighton</strong> sits a step below: clearly stronger than
            the rest of the league, but a level down from the top three. Then
            comes the Bubble Battle, five teams within 1.2 projected wins of
            each other, fighting over roughly two NCAA bids. Expect carnage.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp",
          1581,
          1244,
          `Box-and-whisker chart of projected Big East conference wins, with teams boxed into five tiers: ${TIERS_ALT}`,
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles. Tier labels are ours.",
          live("wins"),
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "The tiers in conference standings form",
      body: (
        <p>
          This reinforces the picture above. Follow the lines to the right edge
          and you can see the separation between the groups: two at the top,
          Marquette alone in third, Creighton a step down, the five-team pack
          bunched together, and two teams at the bottom.
        </p>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp",
          2040,
          1236,
          `Line chart of each Big East team's projected average finish from late October to December 18, with the same five tiers labeled at the right: ${TIERS_ALT}`,
          "Projected average finish over time. Lower is better. Tier labels are ours.",
          live("standings"),
          { wide: true },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "A flip at the top, a fall in the middle",
      body: (
        <p>
          St. John&apos;s and UConn have traded places at the top: UConn led on
          November 1 and 15, and St. John&apos;s has led every snapshot since
          December 1. The biggest faller is <strong>Villanova</strong>, from 3rd
          to 7th. The biggest risers are <strong>Providence</strong> (7th to
          5th) and <strong>Seton Hall</strong> (10th to 8th), each up two spots.
        </p>
      ),
      figures: [
        fig(
          "03-standings-progression.webp",
          1112,
          1187,
          "Grid of team logos showing the projected Big East order on five dates from November 1 to December 18",
          "Projected order of finish on each date, best (1) to worst (11).",
          live("standings"),
          { wide: true, displayWidth: 720 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Balanced schedule, so this mirrors team strength",
      body: (
        <p>
          This view matters more in conferences with unbalanced league
          schedules. In the Big East, everyone plays everyone twice, so it
          mostly reflects how strong each team is. UConn and St. John&apos;s
          don&apos;t have to play themselves, so an average Big East team would
          win 10.5 games against their 20-game schedules. At the low end, that
          drops to about 9.6.
        </p>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp",
          1275,
          1065,
          "Table of Big East schedule difficulty: expected wins for an average conference team and games by win-probability bucket",
          "Expected wins for an average Big East team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 825 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Creighton has the best résumé",
      body: (
        <>
          <p>
            Creighton projects below some Big East teams on ratings, but its
            résumé so far is the strongest in the league. At 9-3, it has two
            more wins than the 50th-rated team would be expected to have against
            the same schedule, with wins over Gonzaga (twice), TCU and Michigan.
          </p>
          <p>
            Still, Creighton ranks only 18th nationally in TWV, so the top of
            the Big East trails the best teams in other conferences on this
            measure.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp",
          1132,
          1079,
          "Table of Big East teams ranked by True Win Value with actual and expected records",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule.",
          live("twv"),
          { wide: true, displayWidth: 740 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big East tournament",
      heading: "Madison Square Garden, two favorites",
      body: (
        <>
          <p>
            <strong>UConn</strong> (34.8%) and <strong>St. John&apos;s</strong>{" "}
            (32.5%) win the Big East tournament in two of every three
            simulations. UConn peaked at 49% in mid-November; St. John&apos;s
            bottomed out under 15% on November 8, then went on a run of big
            wins.
          </p>
          <p>
            <strong>Marquette</strong> has nearly doubled its chances since
            opening day (9.4% to 16.3%), and <strong>Creighton</strong> sits at
            6.9%. The other seven teams share the last 9.5%. A March surprise
            isn&apos;t impossible, but the model doesn&apos;t expect one.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp",
          2040,
          1310,
          "Line chart of each Big East team's chance to win the conference tournament over time",
          <>
            Chance to win the Big East tournament, from late October to today.
            Other teams as of December 18: Providence 2.6%, Villanova 1.8%,
            Xavier 1.8%, Seton Hall 1.6%, DePaul 1.3%, Georgetown 0.4% and Butler 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1278, 1699] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Two locks, two near-locks, and the bubble",
      body: (
        <>
          <p>
            UConn and St. John&apos;s make the field in every simulation, with
            average seeds of 3.8 and 3.9. Each reaches a 1-seed about one time
            in twenty, so there&apos;s room to climb. Creighton (93%) and
            Marquette (92%) are close behind, projected in the 7-to-9-seed
            range.
          </p>
          <p>
            After that, it&apos;s the bubble. <strong>Seton Hall</strong> (61%),{" "}
            <strong>Xavier</strong> (44%), <strong>Villanova</strong> (40%) and{" "}
            <strong>Providence</strong> (39%) all hover around a coin flip.{" "}
            <strong>DePaul</strong> (21%) is lower, but if it strings together
            some wins it could be in the bubble discussion by the end of the
            year.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp",
          2200,
          969,
          "Table of Big East NCAA tournament seed probabilities, bid chances and bid type for each team",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Only one team’s ceiling is outside the NCAA Tourney",
      figures: [
        fig(
          "07b-ceiling-floor.webp",
          1030,
          1914,
          "Big East NCAA seeding ceilings and floors. UConn has a 1-seed ceiling and St. John's a 2-seed ceiling, both with a 7-seed floor. Marquette has a 4-seed ceiling and Next Four Out floor; Creighton has a 5-seed ceiling and First Four Out floor. Seton Hall and Providence have 8-seed ceilings, Xavier and Villanova 9, DePaul 10, Georgetown 13, and Butler is outside the field. All seven have floors outside the tournament.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 580 },
        ),
      ],
      body: (
        <>
          <p>
            <strong>UConn</strong> and <strong>St. John&apos;s</strong> stand
            apart again. UConn&apos;s 5th-percentile ceiling is a 1-seed and
            St. John&apos;s is a 2-seed. The Red Storm&apos;s No. 1 seed
            probability rounds to 5% in the table above, just below the chart&apos;s
            exact 5% cutoff. Both teams have a 7-seed floor and are the only
            Big East teams to earn a tournament bid in at least 95% of simulations.
          </p>
          <p>
            <strong>Marquette</strong> has a slightly higher ceiling than{" "}
            <strong>Creighton</strong> (a 4-seed versus a 5-seed), but its
            floor is Next Four Out, compared with Creighton&apos;s First Four
            Out. Seton Hall and Providence can reach an 8-seed, Xavier and
            Villanova a 9-seed, and DePaul a 10-seed at the same 5% threshold.
            Each also has a floor outside the field, leaving plenty of room
            for the bubble picture to change during conference play.
          </p>
        </>
      ),
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "No soft spots",
      body: (
        <>
          <p>
            How often would each team beat the 100th-rated team in the country
            on a neutral floor? Here&apos;s every Big East team next to the
            other top conferences.
          </p>
          <p>
            The Big East&apos;s lane is tight and high. Even its 11th-best team
            wins that game about 59% of the time, matched only by the SEC&apos;s
            weakest team. The Big 12, Big Ten and ACC each have teams below 35%.
            The other side of it: the Big East&apos;s best (92%) doesn&apos;t
            reach the Big Ten&apos;s top (98%). This is a deep league without a
            juggernaut.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp",
          1782,
          1403,
          "Chart of each team's chance to beat the 100th-rated team, Big East first, next to the other top conferences",
          "Each logo is one team. The dashed line is the conference median. Big East highlighted, next to the other top 10 conferences.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "Steady at six",
      body: (
        <>
          <p>
            The Big East projected 6.0 NCAA bids on opening day, and it projects
            6.0 now. It dipped to 5.4 in mid-November and touched 6.4 on
            Thanksgiving, but it has never strayed far.
          </p>
          <p>
            Six is the most likely outcome (46% of simulations), with five (25%)
            and seven (22%) close behind. That puts the Big East fifth
            nationally, behind the SEC (11.2), Big 12 (10.7), Big Ten (8.8) and
            ACC (8.5), and well ahead of the Pac-12 (3.3).
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp",
          2200,
          979,
          "Line chart of projected NCAA tournament bids by conference over time, with the Big East highlighted",
          <>
            Projected NCAA bids by conference since late October, Big East highlighted.
            Other conferences on December 18: SEC 11.2, Big 12 10.7, Big Ten 8.8,
            ACC 8.5, Pac-12 3.3, Mountain West 1.5, American 1.4, Atlantic 10 1.3,
            WCC 1.1, Missouri Valley 1.0 and Southland 1.0.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1278, 1457] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Taking care of business",
      body: (
        <>
          <p>
            Against non-power opponents, the Big East went 69-3. Against power
            conferences it&apos;s 25-30, a 46% win rate against schedules where
            a bubble-level team would win 42%. That&apos;s +0.15 TWV per team:
            solid, not spectacular.
          </p>
          <p>
            <strong>Seton Hall</strong> (4-1 vs. power teams),{" "}
            <strong>St. John&apos;s</strong> (4-2), <strong>Creighton</strong>{" "}
            (3-3) and <strong>UConn</strong> (3-3 against a brutal slate)
            carried the league. <strong>Butler</strong> (0-3),{" "}
            <strong>Providence</strong> (1-3) and <strong>Marquette</strong>{" "}
            (2-4) are the teams that brought down the average.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp",
          2147,
          1958,
          "Table of non-conference results by conference, expanded to show each Big East team",
          "Non-conference results against power and non-power opponents, Big East expanded by team. Games against other Big East teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "The games that built the résumés",
      figures: [
        fig(
          "11a-best-wins.webp",
          1336,
          1052,
          "Table of the Big East's ten best wins this season",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>UConn&apos;s</strong> 84-77 win over Kansas on December 12
                is the league&apos;s best win: a bubble-level team would win that
                game just 20% of the time. St. John&apos;s owns the next two, over
                Iowa State and Arizona.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp",
          1336,
          1052,
          "Table of the Big East's ten biggest upsets this season",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Creighton</strong> is all over these lists. The Bluejays
                have four of the league&apos;s ten best wins, including Gonzaga
                twice and a 99-73 rout of Michigan, and four of its ten biggest
                upsets.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp",
          1336,
          1052,
          "Table of the Big East's ten worst losses this season",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The worst loss belongs to <strong>Providence</strong>: 75-71 at Rhode
                Island, a game a bubble team wins 74% of the time. With bid odds at
                39%, that&apos;s one the Friars may want back in March.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Dec 19",
      matchups: [matchup("Creighton", "Villanova"), matchup("Marquette", "Xavier")],
      text: "Two bubble-shaping games on the first full night of league play.",
    },
    {
      date: "Dec 31",
      matchups: [matchup("Creighton", "Marquette")],
      text: "The 3-vs-4 game in the projections.",
    },
    {
      date: "Jan 29",
      matchups: [matchup("St. John's", "UConn")],
      text: "The first meeting of the co-favorites.",
    },
    {
      date: "Mar 2",
      matchups: [matchup("UConn", "St. John's")],
      text: "The regular-season finale, and quite possibly the title game.",
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big East later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default bigEast20261218;
