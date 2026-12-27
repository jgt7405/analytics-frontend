// State of the OVC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/ovc-2026-12-27.mjs. No
// CWV section: only one league game has been played, and league play resumes
// December 30. No bids-over-time or ceiling/floor section: it is a one-bid
// league in nearly every simulation. If the data refreshes before publishing,
// recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/ovc/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "OVC");

const matchup = matchupBuilder(
  { "UT Martin": "ut_martin.png", Lindenwood: "lindenwood.png", "Tennessee State": "tennessee_state.png", SIUE: "siue.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const ovc20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "OVC",
  conferenceSlug: "ovc",
  date: "2026-12-27",
  title: "Tennessee State Has Held Off UT Martin So Far",
  dek: "Tennessee State opened as an 80% favorite to finish first, lost the lead three times and has it back at 76%. UT Martin is the only other team above 4%.",
  description:
    "Where every OVC basketball team stands on December 27, 2026, before the main part of league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Eastern Illinois", "Lindenwood", "Little Rock", "Morehead State", "SIUE",
    "Southeast Missouri State", "Southern Indiana", "Tennessee State", "UT Martin",
    "Western Illinois",
  ],
  stats: [
    {
      value: "76%",
      label: "Tennessee State finishes first",
      note: "ties included; it was 45% on Nov. 28",
    },
    {
      value: "34%",
      label: "UT Martin finishes first",
      note: "it was 4% on opening day and 64% on Nov. 28",
    },
    {
      value: "2.8",
      label: "Projected wins between 2nd and 3rd",
      note: "UT Martin at 11.6 of 16, SIUE at 8.8",
    },
    {
      value: "0-23",
      label: "Record against the power five",
      note: "60-83 in all non-conference games",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two Teams and Then a Three-Win Gap",
      body: (
        <>
          <p>
            <strong>Tennessee State</strong> is projected to win 12.9 of 16 league
            games and <strong>UT Martin</strong> 11.6. <strong>SIUE</strong> is
            third at 8.8.
          </p>
          <p>
            Five teams are in the Slow Burn tier, from <strong>SIUE</strong> to{" "}
            <strong>Southern Indiana</strong> (6.5). <strong>Morehead State</strong>{" "}
            (8.4), <strong>Lindenwood</strong> (7.7) and{" "}
            <strong>Southeast Missouri State</strong> (7.3) are in between, and none
            of the five finishes first in more than 3% of simulations.
          </p>
          <p>
            <strong>Western Illinois</strong> (4.7) and{" "}
            <strong>Eastern Illinois</strong> (4.1) are at the bottom.
          </p>
          <p>
            Some of the charts also list <strong>Little Rock</strong> at 0.0 league
            wins. Its league schedule is against UAC teams, so it isn&apos;t covered
            here.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1390, 1142,
          "Box-and-whisker chart of projected OVC conference wins, with teams boxed into three tiers: Roaring Fire (Tennessee State, UT Martin), Slow Burn (SIUE, Morehead State, Lindenwood, Southeast Missouri State, Southern Indiana) and Embers (Western Illinois, Eastern Illinois). Projected wins run from 12.9 for Tennessee State to 0.0 for Little Rock.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "The Lead Has Gone Back and Forth Six Times",
      body: (
        <>
          <p>
            <strong>Tennessee State</strong> opened at 80% to finish first and
            dropped to 69% after a 94-64 loss to Murray State on Nov. 2.{" "}
            <strong>UT Martin</strong> started at 4%, jumped from 10% to 28% with an
            82-65 win at Arkansas State on Nov. 10 and took the lead on Nov. 25. It
            was at 64% on Nov. 28.
          </p>
          <p>
            The two traded the top spot until Dec. 12, and{" "}
            <strong>Tennessee State</strong> has kept it since. The{" "}
            <strong>Tigers</strong> won their only league game, 70-56 at{" "}
            <strong>Western Illinois</strong>. The <strong>Skyhawks</strong> lost at
            home to Northwestern State on Dec. 14, at Penn State on Dec. 16 and at
            Davidson on Dec. 22.
          </p>
          <p>
            <strong>Southeast Missouri State</strong> was at 32% on Nov. 10 and is
            down to 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2309, 1236,
          "Line chart of each OVC team's projected average finish from late October to December 27, with the same three tiers labeled at the right: Roaring Fire (Tennessee State, UT Martin), Slow Burn (SIUE, Morehead State, Lindenwood, Southeast Missouri State, Southern Indiana) and Embers (Western Illinois, Eastern Illinois)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each OVC team's chance to finish first, from late October to December 27, with Tennessee State and UT Martin highlighted. Tennessee State opens at 80%, peaks at 81% on October 31 and is at 75.8% now. UT Martin opens at 4%, peaks at 64% on November 28 and is at 33.9% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other eight teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Southeast Missouri State Slides From 2nd to 6th",
      body: (
        <>
          <p>
            <strong>Southeast Missouri State</strong> has dropped four spots since
            November 1, the most of any team.
          </p>
          <p>
            <strong>UT Martin</strong> has climbed three, from 5th to 2nd, and was
            1st on December 1. <strong>Morehead State</strong> is up two, from 6th
            to 4th. <strong>SIUE</strong> has been 3rd or 4th on every date.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1097,
          "Grid of team logos showing the projected OVC order on five dates from November 1 to December 27. Tennessee State is 1st now. UT Martin rises from 5th to 2nd; Southeast Missouri State falls from 2nd to 6th.",
          "Projected order of finish on each date, best (1) to worst (10).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Eight Opponents, Home and Away",
      body: (
        <>
          <p>
            Each team plays eight league opponents at home and on the road. An
            average OVC team would win 8.7 of 16 games with{" "}
            <strong>Tennessee State&apos;s</strong> schedule and 7.7 with{" "}
            <strong>Eastern Illinois&apos;</strong>.
          </p>
          <p>
            The hardest trip is to <strong>Tennessee State</strong>, where an
            average OVC team would win 13% of the time. <strong>UT Martin</strong>{" "}
            is next at 19%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 985,
          "Table of OVC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Tennessee State has the easiest schedule at 8.7 expected wins and Little Rock the hardest at 0.0.",
          "Expected wins for an average OVC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Tennessee State Is 101st, and Nobody Else Is in the Top 200",
      body: (
        <>
          <p>
            <strong>Tennessee State</strong> is 7-4 with losses to Murray State,
            Tennessee, South Florida and Oklahoma State. It ranks 101st in the
            country.
          </p>
          <p>
            <strong>UT Martin</strong> is next at 239th. The{" "}
            <strong>Skyhawks</strong> lost by two at Tulane, by one at IU Indy and
            by two to Utah Valley on a neutral floor.
          </p>
          <p>
            <strong>Western Illinois</strong> is last at 352nd.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 996,
          "Table of OVC teams ranked by True Win Value with actual and expected records. Tennessee State 101st nationally at −1.5, UT Martin 239th nationally at −4.9 and Morehead State 265th nationally at −5.5 lead. Western Illinois 352nd nationally at −8.2 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "OVC tournament",
      heading: "Tennessee State Is Close to Its High",
      body: (
        <>
          <p>
            <strong>Tennessee State</strong> wins the OVC tournament in 48% of
            simulations. Its high of 50% came yesterday, and its low was 30% on Nov.
            11.
          </p>
          <p>
            <strong>UT Martin</strong> is at 28% after getting as high as 43% on
            Nov. 27. <strong>SIUE</strong> (7%), <strong>Morehead State</strong>{" "}
            (5%) and <strong>Lindenwood</strong> (4%) are next.
          </p>
          <p>
            The simulations also give 5% to <strong>Little Rock</strong>, which
            plays its league games in the UAC. The other teams&apos; odds would be
            slightly higher without it.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each OVC team's chance to win the conference tournament over time, with Tennessee State and UT Martin highlighted. Tennessee State is at 47.9%. UT Martin is at 27.6%.",
          <>
            Chance to win the OVC tournament, from late October to today. Other
            teams as of December 27: <strong>SIUE</strong> 7.2%,{" "}
            <strong>Little Rock</strong> 5.2%, <strong>Morehead State</strong> 4.8%,{" "}
            <strong>Lindenwood</strong> 3.8%,{" "}
            <strong>Southeast Missouri State</strong> 2.2%,{" "}
            <strong>Southern Indiana</strong> 0.8%,{" "}
            <strong>Western Illinois</strong> 0.4% and{" "}
            <strong>Eastern Illinois</strong> 0.1%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 15 or 16, With a Slim Chance at a 14",
      body: (
        <>
          <p>
            The OVC gets one bid in every simulation. Its champion is a 16-seed 48%
            of the time, a 15-seed 46% and a 14-seed 6%.
          </p>
          <p>
            <strong>Tennessee State</strong> averages a 15.1 seed when it makes the
            field and <strong>UT Martin</strong> a 15.5. Every other team is a 16.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1038,
          "Table of OVC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Tennessee State 48%, UT Martin 28%, SIUE 7%, Little Rock 5% and Morehead State 5%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Two Teams Above 11%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Tennessee State</strong> would win that game 29% of the time,
            25th among the 32 conferences&apos; best teams.{" "}
            <strong>UT Martin</strong> is at 20%.
          </p>
          <p>
            Nobody else is above 11%. The median OVC team is at 8.4%, 26th of 32
            conferences and between the Big South and Patriot League.{" "}
            <strong>Eastern Illinois</strong> is lowest at 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, OVC highlighted next to the 11 conferences closest to it. The OVC runs from Tennessee State at 29% to Eastern Illinois at 3%, with a median of 8%.",
          "Each logo is one team. The dashed line is the conference median. OVC highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Even Outside the Power Five, With Help",
      body: (
        <>
          <p>
            The OVC is 60-83 (42%) in non-conference games, 24th of 32 conferences.
            Thirty-three of the wins came against teams from outside Division I,
            more than half the total. <strong>Little Rock&apos;s</strong> 5-9 record
            is part of that 60-83.
          </p>
          <p>
            It is 0-23 against the power five, including 0-8 against both the Big
            Ten and SEC.
          </p>
          <p>
            <strong>Tennessee State</strong> (6-4) and <strong>UT Martin</strong>{" "}
            (9-7) are the only teams with winning records. <strong>SIUE</strong>,{" "}
            <strong>Morehead State</strong> and{" "}
            <strong>Southeast Missouri State</strong> are all 7-8.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3256,
          "Table of non-conference results by conference, expanded to show each OVC team. The OVC is 0-23 against power conferences and 60-60 (50%) against everyone else, with an average TWV of −5.68.",
          "Non-conference results against power and non-power opponents, OVC expanded by team. Games against other OVC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "UT Martin Has Half of the Best Wins",
      figures: [
        fig(
          "11a-best-wins.webp", 1360, 1016,
          "Table of the OVC's ten best wins this season, led by UT Martin's 82-65 road win over Arkansas State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>UT Martin</strong> has the top three and five of the ten.
                The best is its 82-65 win at Arkansas State, a game the 50th-rated
                team would win 78.8% of the time. Neutral-floor wins over Temple
                (87.2%) and Southern Illinois (89.7%) are next.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1301, 1017,
          "Table of the OVC's ten biggest upsets this season, led by Southern Indiana's 65-64 road win over Indiana State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Southern Indiana&apos;s</strong> 65-64 win at Indiana State
                is the biggest upset at 24.3%, just ahead of{" "}
                <strong>UT Martin&apos;s</strong> at Arkansas State (25.4%).{" "}
                <strong>UT Martin</strong> has three of the ten, and{" "}
                <strong>Southern Indiana</strong>,{" "}
                <strong>Southeast Missouri State</strong> and{" "}
                <strong>Lindenwood</strong> have two each.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1406, 1015,
          "Table of the OVC's ten worst losses this season, led by Lindenwood's 63-60 neutral-site loss to New Haven",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Lindenwood&apos;s</strong> 63-60 loss to New Haven on a
                neutral floor is the worst, a game the 50th-rated team would win
                99.0% of the time. Purdue Fort Wayne is responsible for two of the
                ten, with wins at <strong>Eastern Illinois</strong> and{" "}
                <strong>Southeast Missouri State</strong>. Neither{" "}
                <strong>Tennessee State</strong> nor <strong>UT Martin</strong> is
                on the list.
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
      matchups: [matchup("UT Martin", "Lindenwood")],
      text: (
        <>
          One of <strong>UT Martin&apos;s</strong> harder road games.{" "}
          <strong>Lindenwood</strong> wins 36% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 30",
      matchups: [matchup("UT Martin", "Tennessee State")],
      text: (
        <>
          The first meeting of the top two. <strong>Tennessee State</strong> wins
          72% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 17",
      matchups: [matchup("Tennessee State", "SIUE")],
      text: (
        <>
          The first of two tough road games eight days apart for{" "}
          <strong>Tennessee State</strong>. <strong>SIUE</strong> wins 32% of the
          time.
        </>
      ),
    },
    {
      date: "Feb 25",
      matchups: [matchup("Tennessee State", "UT Martin")],
      text: (
        <>
          The rematch is a coin flip. <strong>UT Martin</strong> wins 51% of the
          time at home, and first place could still be open.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the OVC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default ovc20261227;
