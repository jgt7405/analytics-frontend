// State of the Summit League, December 27, 2026. Numbers and images are from
// the December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/summit-
// league-2026-12-27.mjs. No CWV section: league play starts January 7. No
// bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/summit-league/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Summit League");

const matchup = matchupBuilder(
  { "St. Thomas (MN)": "st._thomas_(mn).png", "Oral Roberts": "oral_roberts.png", "South Dakota State": "south_dakota_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const summitLeague20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Summit League",
  conferenceSlug: "summit-league",
  date: "2026-12-27",
  title: "St. Thomas Is 9-8 and Still the Summit League Favorite",
  dek: "St. Thomas finishes first in 67% of simulations despite eight losses. South Dakota State has won six straight and is at 28%.",
  description:
    "Where every Summit League basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Kansas City", "North Dakota", "North Dakota State", "Omaha", "Oral Roberts",
    "South Dakota", "South Dakota State", "St. Thomas (MN)",
  ],
  stats: [
    {
      value: "67%",
      label: "St. Thomas finishes first",
      note: "ties included; it has been as low as 37% and as high as 81%",
    },
    {
      value: "28%",
      label: "South Dakota State finishes first",
      note: "it was the favorite at 65% on Nov. 18",
    },
    {
      value: "45% → 5%",
      label: "North Dakota State's odds to finish first",
      note: "opening day to today; it is 5-12",
    },
    {
      value: "1-12",
      label: "Record against the power five",
      note: "South Dakota State won 68-66 at Kansas State",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "St. Thomas by a Game and a Half",
      body: (
        <>
          <p>
            St. Thomas is projected to win 10.1 of 14 league games.{" "}
            <strong>South Dakota State</strong> (8.6) and{" "}
            <strong>Oral Roberts</strong> (7.8) get Room Service.
          </p>
          <p>
            Three teams are Next to the Ice Machine, all within half a game:{" "}
            <strong>Kansas City</strong> (6.6), <strong>North Dakota State</strong>{" "}
            (6.4) and <strong>South Dakota</strong> (6.2).
          </p>
          <p>
            <strong>Omaha</strong> (5.5) and <strong>North Dakota</strong> (4.9) got
            Bed Bugs.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1130, 1142,
          "Box-and-whisker chart of projected Summit League conference wins, with teams boxed into four tiers: Penthouse (St. Thomas (MN)), Room Service (South Dakota State, Oral Roberts), Next to the Ice Machine (Kansas City, North Dakota State, South Dakota) and Bed Bugs (Omaha, North Dakota). Projected wins run from 10.1 for St. Thomas (MN) to 4.9 for North Dakota.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Three Teams Have Been Above 45%",
      body: (
        <>
          <p>
            St. Thomas opened at 58% and <strong>North Dakota State</strong> at 45%.
            The <strong>Bison</strong> lost 105-64 at Saint Mary&apos;s on Nov. 4,
            fell from 42% to 22% overnight and are at 5% now.
          </p>
          <p>
            <strong>South Dakota State</strong> took the lead on Nov. 14, when it
            beat Northern Colorado by 25 and St. Thomas lost by two at Army. The{" "}
            <strong>Jackrabbits</strong> got to 65%, but a loss at Idaho State on
            Nov. 20 gave the lead back and started a four-game losing streak.
          </p>
          <p>
            St. Thomas peaked at 81% on Dec. 3 and lost at Bucknell two days later.{" "}
            <strong>South Dakota State</strong> won at Abilene Christian the same
            day and hasn&apos;t lost since Nov. 29.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2447, 1236,
          "Line chart of each Summit League team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Penthouse (St. Thomas (MN)), Room Service (South Dakota State, Oral Roberts), Next to the Ice Machine (Kansas City, North Dakota State, South Dakota) and Bed Bugs (Omaha, North Dakota)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1235,
          "Line chart of each Summit League team's chance to finish first, from late October to December 27, with St. Thomas (MN), South Dakota State and Oral Roberts highlighted. St. Thomas (MN) opens at 58%, peaks at 81% on December 3 and is at 66.9% now. South Dakota State opens at 11%, peaks at 65% on November 18 and is at 28.0% now. Oral Roberts opens at 5%, peaks at 18% on December 9 and is at 14.9% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other five teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "North Dakota State Falls From 2nd to 5th",
      body: (
        <>
          <p>
            <strong>North Dakota State</strong> has dropped three spots since
            November 1, the biggest move in the league. <strong>Kansas City</strong>{" "}
            is up two, from 6th to 4th.
          </p>
          <p>
            St. Thomas has been 1st on every date except November 15, when{" "}
            <strong>South Dakota State</strong> was. Those two have been 1st and 2nd
            ever since.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 928,
          "Grid of team logos showing the projected Summit League order on five dates from November 1 to December 27. St. Thomas (MN) is 1st now. Kansas City rises from 6th to 4th; North Dakota State falls from 2nd to 5th.",
          "Projected order of finish on each date, best (1) to worst (8).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A 14-Game Double Round Robin",
      body: (
        <>
          <p>
            Each of the eight teams plays the other seven at home and on the road.
            An average Summit League team would win 7.4 games with St. Thomas&apos;
            schedule and 6.7 with <strong>North Dakota&apos;s</strong>.
          </p>
          <p>
            The hardest trip is to St. Thomas, where an average Summit League team
            would win 20% of the time. <strong>South Dakota State</strong> is next
            at 28%, followed by <strong>Oral Roberts</strong> at 33%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 854,
          "Table of Summit League schedule difficulty: expected wins for an average conference team and games by win-probability bucket. St. Thomas (MN) has the easiest schedule at 7.4 expected wins and North Dakota the hardest at 6.7.",
          "Expected wins for an average Summit League team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "The Favorite Ranks 283rd",
      body: (
        <>
          <p>
            <strong>Oral Roberts</strong> (161st) and{" "}
            <strong>South Dakota State</strong> (165th) have the best résumés in the
            league.
          </p>
          <p>
            St. Thomas is fifth of the eight teams at 283rd. It&apos;s the
            highest-rated team in the league at 144th, but it lost at home to Green
            Bay and lost at Army, UNCW and Bucknell.
          </p>
          <p>
            <strong>North Dakota State</strong> is last at 359th with a 5-12 record.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 856,
          "Table of Summit League teams ranked by True Win Value with actual and expected records. Oral Roberts 161st nationally at −3.1, South Dakota State 165th nationally at −3.2 and Kansas City 264th nationally at −5.5 lead. North Dakota State 359th nationally at −9.2 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Summit League tournament",
      heading: "St. Thomas 39%, South Dakota State 24%",
      body: (
        <>
          <p>
            St. Thomas wins the Summit League tournament in 39% of simulations,
            almost exactly where it opened. It was as low as 26% on Nov. 18, when{" "}
            <strong>South Dakota State</strong> was at its high of 44%.
          </p>
          <p>
            <strong>Oral Roberts</strong> (12%) and <strong>Kansas City</strong>{" "}
            (8%) are next, and both have at least doubled since opening day.{" "}
            <strong>North Dakota State</strong> opened at 30% and is at 6%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Summit League team's chance to win the conference tournament over time, with St. Thomas (MN), South Dakota State and Oral Roberts highlighted. St. Thomas (MN) is at 39.3%. South Dakota State is at 23.6%. Oral Roberts is at 11.7%.",
          <>
            Chance to win the Summit League tournament, from late October to today.
            Other teams as of December 27: <strong>Kansas City</strong> 8.0%,{" "}
            <strong>North Dakota State</strong> 6.4%, <strong>South Dakota</strong>{" "}
            5.0%, <strong>Omaha</strong> 3.3% and <strong>North Dakota</strong>{" "}
            2.7%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 15 or a 16",
      body: (
        <>
          <p>
            The Summit League gets one bid in every simulation. Its champion is a
            16-seed 53% of the time, a 15-seed 44% and a 14-seed 2%.
          </p>
          <p>
            St. Thomas averages a 15.3 seed when it makes the field,{" "}
            <strong>South Dakota State</strong> a 15.4 and{" "}
            <strong>Oral Roberts</strong> a 15.6. The others are all about a 16.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 898,
          "Table of Summit League NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: St. Thomas (MN) 39%, South Dakota State 24%, Oral Roberts 12%, Kansas City 8% and North Dakota State 6%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Middle of the Pack, Without a Standout",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            St. Thomas would win that game 29% of the time, 24th among the 32
            conferences&apos; best teams. <strong>South Dakota State</strong> is at
            21% and <strong>Oral Roberts</strong> at 17%.
          </p>
          <p>
            The median Summit League team is at 12%, 21st of 32 conferences and
            between the Big Sky and UAC. <strong>North Dakota</strong> is lowest at
            8%, which is higher than the weakest team in 17 other conferences.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Summit League highlighted next to the 11 conferences closest to it. The Summit League runs from St. Thomas (MN) at 29% to North Dakota at 8%, with a median of 12%.",
          "Each logo is one team. The dashed line is the conference median. Summit League highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Just Above .500, With 20 Wins Outside Division I",
      body: (
        <>
          <p>
            The Summit League is 63-62 (50%) in non-conference games, 19th of 32
            conferences. Twenty of the wins came against teams from outside Division
            I.
          </p>
          <p>
            It is 1-12 against the power five. The one win is{" "}
            <strong>South Dakota State&apos;s</strong>, 68-66 at Kansas State on
            Nov. 3.
          </p>
          <p>
            <strong>South Dakota State</strong> (11-4) has the best record by a wide
            margin. St. Thomas (9-8), <strong>Kansas City</strong> (9-7) and{" "}
            <strong>Oral Roberts</strong> (7-6) are a game or two above .500.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3112,
          "Table of non-conference results by conference, expanded to show each Summit League team. The Summit League is 1-12 against power conferences and 62-50 (55%) against everyone else, with an average TWV of −5.57.",
          "Non-conference results against power and non-power opponents, Summit League expanded by team. Games against other Summit League teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Kansas State, UTEP and Washington State",
      figures: [
        fig(
          "11a-best-wins.webp", 1301, 1011,
          "Table of the Summit League's ten best wins this season, led by South Dakota State's 68-66 road win over Kansas State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>South Dakota State&apos;s</strong> win at Kansas State is
                the best of the season, a game the 50th-rated team would win 69.3%
                of the time. <strong>North Dakota&apos;s</strong> 79-75 win at UTEP
                (82.4%) and <strong>North Dakota State&apos;s</strong> 95-86 win at
                Washington State (82.9%) came on back-to-back days. Four teams have
                two wins each on the list.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1298, 1016,
          "Table of the Summit League's ten biggest upsets this season, led by North Dakota's 79-75 road win over UTEP",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>North Dakota</strong> had a 13.1% chance at UTEP and has
                three of the ten, including wins at Green Bay (24.2%) and Winthrop
                (36.0%). <strong>South Dakota State</strong> was at 17.6% at Kansas
                State.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1340, 1014,
          "Table of the Summit League's ten worst losses this season, led by South Dakota's 102-94 home loss to Northern Kentucky",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>South Dakota&apos;s</strong> 102-94 home loss to Northern
                Kentucky is the worst, a game the 50th-rated team would win 97.6% of
                the time. <strong>South Dakota State</strong> has three of the ten,
                all from its four-game losing streak. Green Bay is responsible for
                two, with wins at St. Thomas and <strong>Kansas City</strong>.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 21",
      matchups: [matchup("St. Thomas (MN)", "Oral Roberts")],
      text: (
        <>
          The first of two tough road games in three days for St. Thomas.{" "}
          <strong>Oral Roberts</strong> wins 45% of the time.
        </>
      ),
    },
    {
      date: "Jan 28",
      matchups: [matchup("South Dakota State", "St. Thomas (MN)")],
      text: (
        <>
          The first meeting of the top two. St. Thomas wins 72% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 4",
      matchups: [matchup("Oral Roberts", "South Dakota State")],
      text: (
        <>
          The two teams chasing St. Thomas. <strong>South Dakota State</strong> wins
          67% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("St. Thomas (MN)", "South Dakota State")],
      text: (
        <>
          The rematch is a coin flip. <strong>South Dakota State</strong> wins 51%
          of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Summit League later in the season. Until then,
      the live pages linked under each chart update every day.
    </p>
  ),
};

export default summitLeague20261227;
