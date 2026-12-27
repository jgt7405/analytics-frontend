// State of the MEAC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/meac-2026-12-27.mjs. No
// CWV section: league play starts January 2. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/meac/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "MEAC");

const matchup = matchupBuilder(
  { "South Carolina State": "south_carolina_state.png", Howard: "howard.png", "Delaware State": "delaware_state.png", "Norfolk State": "norfolk_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const meac20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "MEAC",
  conferenceSlug: "meac",
  date: "2026-12-27",
  title: "Howard Is at 93% Before the First League Game",
  dek: "Howard has been above 90% to finish first every day of the season. The other seven teams are mostly playing for second place and a shot at the Bison in March.",
  description:
    "Where every MEAC basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Coppin State", "Delaware State", "Howard", "Maryland Eastern Shore",
    "Morgan State", "Norfolk State", "North Carolina Central", "South Carolina State",
  ],
  stats: [
    {
      value: "93%",
      label: "Howard finishes first",
      note: "ties included; its lowest point of the season was 92%",
    },
    {
      value: "70%",
      label: "Howard wins the conference tournament",
      note: "South Carolina State is next at 10%",
    },
    {
      value: "3.8",
      label: "Projected wins between 1st and 2nd",
      note: "Howard at 12.0 of 14, South Carolina State at 8.2",
    },
    {
      value: "29%",
      label: "Non-conference win percentage",
      note: "35-87; 31st of 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Howard Is Nearly Four Wins Clear",
      body: (
        <>
          <p>
            <strong>Howard</strong> is projected to win 12.0 of 14 league games.
            That&apos;s 3.8 more than <strong>South Carolina State</strong> in
            second.
          </p>
          <p>
            The race behind the <strong>Bison</strong> is close.{" "}
            <strong>South Carolina State</strong> (8.2),{" "}
            <strong>Delaware State</strong> (7.7), <strong>Norfolk State</strong>{" "}
            (7.5) and <strong>Coppin State</strong> (7.0) are separated by 1.2 wins.
          </p>
          <p>
            <strong>North Carolina Central</strong> (5.9) and{" "}
            <strong>Morgan State</strong> (5.2) are next.{" "}
            <strong>Maryland Eastern Shore</strong> is last at 2.4.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1130, 1142,
          "Box-and-whisker chart of projected MEAC conference wins, with teams boxed into four tiers: Solo (Howard), Backup Vocals (South Carolina State, Delaware State, Norfolk State, Coppin State), Soundcheck (North Carolina Central, Morgan State) and Muted (Maryland Eastern Shore). Projected wins run from 12.0 for Howard to 2.4 for Maryland Eastern Shore.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Howard Opened at 98% and Hasn't Been Challenged",
      body: (
        <>
          <p>
            <strong>Howard</strong> opened at 98% to finish first, reached 99% on
            Nov. 13 and has never been below 92%. Seven non-conference losses have
            cost the <strong>Bison</strong> about five points.
          </p>
          <p>
            <strong>South Carolina State</strong> is the only other team above 5%.
            The <strong>Bulldogs</strong> opened at 1%, got to 9% on Dec. 22 and are
            at 6% now.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2339, 1236,
          "Line chart of each MEAC team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Solo (Howard), Backup Vocals (South Carolina State, Delaware State, Norfolk State, Coppin State), Soundcheck (North Carolina Central, Morgan State) and Muted (Maryland Eastern Shore)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each MEAC team's chance to finish first, from late October to December 27, with Howard and South Carolina State highlighted. Howard opens at 98%, peaks at 99% on November 13 and is at 92.7% now. South Carolina State opens at 1%, peaks at 9% on December 22 and is at 6.5% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other six teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Morgan State Drops Four Spots",
      body: (
        <>
          <p>
            <strong>Howard</strong> has been projected 1st on every date.{" "}
            <strong>South Carolina State</strong> was 4th on November 1 and has been
            2nd since the middle of that month.
          </p>
          <p>
            <strong>Delaware State</strong> has climbed three spots, from 6th to
            3rd. <strong>Morgan State</strong> has dropped four, from 3rd to 7th,
            and <strong>Norfolk State</strong> two, from 2nd to 4th.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 928,
          "Grid of team logos showing the projected MEAC order on five dates from November 1 to December 27. Howard is 1st now. Delaware State rises from 6th to 3rd; Morgan State falls from 3rd to 7th.",
          "Projected order of finish on each date, best (1) to worst (8).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Seven Opponents, Home and Away",
      body: (
        <>
          <p>
            Each of the eight teams plays the other seven at home and on the road.{" "}
            <strong>Howard</strong> has by far the easiest schedule because it
            doesn&apos;t have to play itself: an average MEAC team would win 7.7 of
            14 games with it. The next-easiest is{" "}
            <strong>South Carolina State&apos;s</strong> at 7.2, and the hardest is{" "}
            <strong>Maryland Eastern Shore&apos;s</strong> at 6.4.
          </p>
          <p>
            An average MEAC team would win at <strong>Howard</strong> 10% of the
            time. Playing the <strong>Bison</strong> at home (22%) is still harder
            than going to <strong>South Carolina State</strong> (30%), the
            next-toughest road trip.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 860,
          "Table of MEAC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Howard has the easiest schedule at 7.7 expected wins and Maryland Eastern Shore the hardest at 6.4.",
          "Expected wins for an average MEAC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Howard Is the Only Team in the Top 300",
      body: (
        <>
          <p>
            <strong>Howard</strong> ranks 262nd at 8-7. Its losses include road
            games at Yale, Penn and Charleston and a six-point loss to Duquesne on a
            neutral floor.
          </p>
          <p>
            <strong>Delaware State</strong> is next at 313th, and the other six are
            337th or lower. <strong>Maryland Eastern Shore</strong> is 2-15 and
            ranks 365th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 858,
          "Table of MEAC teams ranked by True Win Value with actual and expected records. Howard 262nd nationally at −5.4, Delaware State 313th nationally at −6.4 and South Carolina State 337th nationally at −7.4 lead. Maryland Eastern Shore 365th nationally at −11.0 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "MEAC tournament",
      heading: "Howard at 70%, Nobody Else Above 10%",
      body: (
        <>
          <p>
            <strong>Howard</strong> wins the MEAC tournament in 70% of simulations.
            It has ranged from 67% on Nov. 12 to 81% on Dec. 4.
          </p>
          <p>
            <strong>South Carolina State</strong> (10%),{" "}
            <strong>Delaware State</strong> (7%), <strong>Norfolk State</strong>{" "}
            (5%) and <strong>Coppin State</strong> (5%) are next.{" "}
            <strong>Norfolk State</strong> opened as the second choice at 14%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each MEAC team's chance to win the conference tournament over time, with Howard and South Carolina State highlighted. Howard is at 69.7%. South Carolina State is at 9.9%.",
          <>
            Chance to win the MEAC tournament, from late October to today. Other
            teams as of December 27: <strong>Delaware State</strong> 7.2%,{" "}
            <strong>Norfolk State</strong> 5.3%, <strong>Coppin State</strong> 5.0%,{" "}
            <strong>North Carolina Central</strong> 2.0% and{" "}
            <strong>Morgan State</strong> 0.9%.{" "}
            <strong>Maryland Eastern Shore</strong> is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 16-Seed 85% of the Time",
      body: (
        <>
          <p>
            The MEAC gets one bid in every simulation. Its champion is a 16-seed 85%
            of the time and a 15-seed 15%.
          </p>
          <p>
            <strong>Howard</strong> is the league&apos;s only real path to a 15,
            with an average seed of 15.8 when it makes the field. Every other team
            is a 16.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 898,
          "Table of MEAC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Howard 70%, South Carolina State 10%, Delaware State 7%, Norfolk State 5% and Coppin State 5%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The Lowest Median in the Country",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Howard</strong> would win that game 18% of the time, 30th among
            the 32 conferences&apos; best teams.
          </p>
          <p>
            Nobody else is above 5%. The median MEAC team is at 3.6%, last of the 32
            conferences. America East and the SWAC are the next two up, at 5.5% and
            5.3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, MEAC highlighted next to the 11 conferences closest to it. The MEAC runs from Howard at 18% to Maryland Eastern Shore at 1%, with a median of 4%.",
          "Each logo is one team. The dashed line is the conference median. MEAC highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Howard Is the Only Team Above .500",
      body: (
        <>
          <p>
            The MEAC is 35-87 (29%) in non-conference games, ahead of only the SWAC.
            Eighteen of the wins came against teams from outside Division I, so the
            league is 17-87 against everyone else.
          </p>
          <p>
            It is 0-19 against the power five. <strong>Delaware State</strong> came
            close at Georgetown in an 83-78 loss.
          </p>
          <p>
            <strong>Howard</strong> is 8-7. <strong>Delaware State</strong> (6-8)
            has the next-best record, and <strong>Maryland Eastern Shore</strong>{" "}
            (2-15) has the worst.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3112,
          "Table of non-conference results by conference, expanded to show each MEAC team. The MEAC is 0-19 against power conferences and 35-68 (34%) against everyone else, with an average TWV of −7.98.",
          "Non-conference results against power and non-power opponents, MEAC expanded by team. Games against other MEAC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Howard's Win at Davidson Stands Alone",
      figures: [
        fig(
          "11a-best-wins.webp", 1319, 1012,
          "Table of the MEAC's ten best wins this season, led by Howard's 64-58 road win over Davidson",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Howard&apos;s</strong> 64-58 win at Davidson on Nov. 14 is
                the best of the season by a wide margin. The 50th-rated team would
                win that game 57.0% of the time, and no other win on the list is
                below 96%. <strong>Howard</strong> has five of the ten and{" "}
                <strong>South Carolina State</strong> has three.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1300, 790,
          "Table of the MEAC's seven biggest upsets this season, led by Howard's 64-58 road win over Davidson",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                Davidson leads this list, too. <strong>Howard</strong> had a 9.3%
                chance. Only seven MEAC wins this season came as an underdog against
                a Division I opponent, and <strong>South Carolina State</strong> has
                three of them. <strong>Morgan State</strong> beat Niagara on the
                road (21.4%) and Loyola Maryland on a neutral floor (36.3%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1356, 1016,
          "Table of the MEAC's ten worst losses this season, led by North Carolina Central's 56-53 home loss to USC Upstate",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                All ten came at home. <strong>North Carolina Central&apos;s</strong>{" "}
                56-53 loss to USC Upstate and <strong>Morgan State&apos;s</strong>{" "}
                75-74 loss to Mount St. Mary&apos;s are tied for the worst, games
                the 50th-rated team would win 99.2% of the time.{" "}
                <strong>Morgan State</strong> has three of the ten, and{" "}
                <strong>Howard</strong> isn&apos;t on the list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 2",
      matchups: [matchup("South Carolina State", "Howard")],
      text: (
        <>
          The top two teams open league play against each other.{" "}
          <strong>Howard</strong> wins 87% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 11",
      matchups: [matchup("Howard", "Delaware State")],
      text: (
        <>
          One of <strong>Howard&apos;s</strong> harder road games, and{" "}
          <strong>Delaware State</strong> still wins only 25% of the time.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("South Carolina State", "Norfolk State")],
      text: (
        <>
          A matchup in the race for second. <strong>Norfolk State</strong> wins 58%
          of the time at home.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Howard", "South Carolina State")],
      text: (
        <>
          The game <strong>Howard</strong> is most likely to lose.{" "}
          <strong>South Carolina State</strong> wins 28% of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the MEAC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default meac20261227;
