// State of the UAC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/uac-2026-12-27.mjs. No
// CWV section: league play starts January 6. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/uac/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "UAC");

const matchup = matchupBuilder(
  { "Central Arkansas": "central_arkansas.png", "Tarleton State": "tarleton_state.png", "UT Arlington": "ut_arlington.png", "Austin Peay": "austin_peay.png", "Abilene Christian": "abilene_christian.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const uac20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "UAC",
  conferenceSlug: "uac",
  date: "2026-12-27",
  title: "Central Arkansas Is Running Away With the UAC",
  dek: "Central Arkansas is 10-4 with a win at Colorado and an 84% chance to finish first. Four teams within half a win of each other are fighting for second.",
  description:
    "Where every UAC basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Abilene Christian", "Austin Peay", "Central Arkansas", "Eastern Kentucky",
    "North Alabama", "Tarleton State", "UT Arlington", "West Georgia",
  ],
  stats: [
    {
      value: "84%",
      label: "Central Arkansas finishes first",
      note: "ties included; it was 44% on Nov. 17",
    },
    {
      value: "3.4",
      label: "Projected wins between 1st and 2nd",
      note: "Central Arkansas at 11.1 of 14, Tarleton State at 7.7",
    },
    {
      value: "61st",
      label: "Central Arkansas' national rank in TWV",
      note: "the next-best UAC team is 149th",
    },
    {
      value: "52%",
      label: "Central Arkansas wins the conference tournament",
      note: "it opened at 27%, and nobody else is above 13%",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Central Arkansas and a Four-Way Race for Second",
      body: (
        <>
          <p>
            <strong>Central Arkansas</strong> is projected to win 11.1 of 14 league
            games, 3.4 more than anyone else.
          </p>
          <p>
            The Supporting Cast is <strong>Tarleton State</strong> (7.7),{" "}
            <strong>Austin Peay</strong> (7.6), <strong>Abilene Christian</strong>{" "}
            (7.5) and <strong>UT Arlington</strong> (7.2).{" "}
            <strong>Eastern Kentucky</strong> (5.3), <strong>North Alabama</strong>{" "}
            (5.1) and <strong>West Georgia</strong> (4.5) are the Extras.
          </p>
          <p>
            Little Rock is also on the UAC schedule, but its games aren&apos;t in
            these projections. Each team has two more league games than the 14
            counted here.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1130, 1142,
          "Box-and-whisker chart of projected UAC conference wins, with teams boxed into three tiers: Star (Central Arkansas), Supporting Cast (Tarleton State, Austin Peay, Abilene Christian, UT Arlington) and Extras (Eastern Kentucky, North Alabama, West Georgia). Projected wins run from 11.1 for Central Arkansas to 4.5 for West Georgia.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "From 44% to 84% in Six Weeks",
      body: (
        <>
          <p>
            <strong>Central Arkansas</strong> has led since opening day, when it was
            at 49%. It fell from 57% to 44% after losing by 33 at Oklahoma State on
            Nov. 16. It jumped from 71% to 80% after winning 72-70 at Colorado on
            Dec. 12 and has won five straight.
          </p>
          <p>
            <strong>Austin Peay</strong> was the closest challenger early at 37% on
            Nov. 8, and <strong>UT Arlington</strong> got to 32% on Nov. 21. Both
            have faded. <strong>Austin Peay</strong> is at 9%, and{" "}
            <strong>UT Arlington</strong> is at a season low of 5% after a 100-79
            home loss to North Florida.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2363, 1236,
          "Line chart of each UAC team's projected average finish from late October to December 27, with the same three tiers labeled at the right: Star (Central Arkansas), Supporting Cast (Tarleton State, Austin Peay, Abilene Christian, UT Arlington) and Extras (Eastern Kentucky, North Alabama, West Georgia)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1235,
          "Line chart of each UAC team's chance to finish first, from late October to December 27, with Central Arkansas, Tarleton State, Austin Peay, Abilene Christian and UT Arlington highlighted. Central Arkansas opens at 49%, peaks at 87% on December 21 and is at 84.0% now. Tarleton State opens at 26%, peaks at 29% on November 1 and is at 9.3% now. Austin Peay opens at 33%, peaks at 37% on November 8 and is at 8.9% now. Abilene Christian opens at 8%, peaks at 9% on October 31 and is at 8.7% now. UT Arlington opens at 16%, peaks at 32% on November 21 and is at 4.7% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other three teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1123, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Nobody Has Moved More Than One Spot",
      body: (
        <>
          <p>
            All eight teams are within one spot of where they were projected on
            November 1.
          </p>
          <p>
            <strong>Tarleton State</strong> has moved from 3rd to 2nd and{" "}
            <strong>Abilene Christian</strong> from 5th to 4th.{" "}
            <strong>Austin Peay</strong> and <strong>UT Arlington</strong> are each
            down one.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 928,
          "Grid of team logos showing the projected UAC order on five dates from November 1 to December 27. Central Arkansas is 1st now. Tarleton State rises from 3rd to 2nd; Austin Peay falls from 2nd to 3rd.",
          "Projected order of finish on each date, best (1) to worst (8).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A Double Round Robin, and Central Arkansas Is Tough Anywhere",
      body: (
        <>
          <p>
            Each of the eight teams plays the other seven at home and on the road.
            An average UAC team would win 7.6 of 14 games with{" "}
            <strong>Central Arkansas&apos;</strong> schedule and 6.7 with{" "}
            <strong>West Georgia&apos;s</strong>. The two games each team plays
            against Little Rock aren&apos;t included.
          </p>
          <p>
            An average UAC team would win at <strong>Central Arkansas</strong> 15%
            of the time. Hosting <strong>Central Arkansas</strong> (32%) is about as
            hard as going to <strong>Tarleton State</strong> (33%).
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 852,
          "Table of UAC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Central Arkansas has the easiest schedule at 7.6 expected wins and West Georgia the hardest at 6.7.",
          "Expected wins for an average UAC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Central Arkansas Is 61st, 88 Spots Clear of the League",
      body: (
        <>
          <p>
            At 10-4, <strong>Central Arkansas</strong> has exactly the record the
            50th-rated team would be expected to have against the same schedule.
            That ranks 61st in the country, well above its rating (134th).
          </p>
          <p>
            <strong>Tarleton State</strong> is next at 149th, followed by{" "}
            <strong>UT Arlington</strong> (211th) and <strong>North Alabama</strong>{" "}
            (216th). <strong>Eastern Kentucky</strong> is last at 301st.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 856,
          "Table of UAC teams ranked by True Win Value with actual and expected records. Central Arkansas 61st nationally at +0.0, Tarleton State 149th nationally at −2.9 and UT Arlington 211th nationally at −4.2 lead. Eastern Kentucky 301st nationally at −6.1 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "UAC tournament",
      heading: "Just Over Half for Central Arkansas",
      body: (
        <>
          <p>
            <strong>Central Arkansas</strong> wins the UAC tournament in 52% of
            simulations, up from 27% on opening day. Its high was 56% on Dec. 21.
          </p>
          <p>
            <strong>Tarleton State</strong> (12%), <strong>Austin Peay</strong>{" "}
            (11%), <strong>Abilene Christian</strong> (9%) and{" "}
            <strong>UT Arlington</strong> (9%) are bunched together.{" "}
            <strong>Austin Peay</strong> opened at 24%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each UAC team's chance to win the conference tournament over time, with Central Arkansas, Tarleton State, Austin Peay, Abilene Christian and UT Arlington highlighted. Central Arkansas is at 51.6%. Tarleton State is at 12.3%. Austin Peay is at 11.3%. Abilene Christian is at 9.1%. UT Arlington is at 8.8%.",
          <>
            Chance to win the UAC tournament, from late October to today. Other
            teams as of December 27: <strong>Eastern Kentucky</strong> 3.3%,{" "}
            <strong>North Alabama</strong> 2.1% and <strong>West Georgia</strong>{" "}
            1.5%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Central Arkansas Would Be a 14 or 15",
      body: (
        <>
          <p>
            The UAC gets one bid in every simulation.{" "}
            <strong>Central Arkansas</strong> averages a 14.4 seed when it makes the
            field, with a small chance at a 13. Everyone else is about a 16.
          </p>
          <p>
            <strong>West Georgia</strong> is in the last year of its move up from
            Division II and isn&apos;t eligible for the NCAA tournament. When it
            wins the conference tournament in the simulations, another team gets the
            bid.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 898,
          "Table of UAC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Central Arkansas 52%, Tarleton State 13%, Austin Peay 12%, Abilene Christian 9% and UT Arlington 9%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "One Team at 32%, the Rest at 14% or Below",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Central Arkansas</strong> would win that game 32% of the time,
            23rd among the 32 conferences&apos; best teams.
          </p>
          <p>
            <strong>Tarleton State</strong> is next at 14%. The median UAC team is
            at 12%, 22nd of 32 conferences and between the Summit League and ASUN.{" "}
            <strong>West Georgia</strong> is lowest at 6%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, UAC highlighted next to the 11 conferences closest to it. The UAC runs from Central Arkansas at 32% to West Georgia at 6%, with a median of 12%.",
          "Each logo is one team. The dashed line is the conference median. UAC highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Above .500, but Half the Wins Came Outside Division I",
      body: (
        <>
          <p>
            The UAC is 59-52 (53%) in non-conference games, 16th of 32 conferences.
            Thirty of the wins came against teams from outside Division I.
          </p>
          <p>
            It is 1-17 against the power five.{" "}
            <strong>Central Arkansas&apos;</strong> win at Colorado is the only one,
            and the league is 0-7 against the SEC.
          </p>
          <p>
            <strong>Central Arkansas</strong> (10-4) and{" "}
            <strong>Tarleton State</strong> (9-5) have the best records.{" "}
            <strong>Austin Peay</strong> (5-8), <strong>Eastern Kentucky</strong>{" "}
            (6-8) and <strong>West Georgia</strong> (6-8) are below .500.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3112,
          "Table of non-conference results by conference, expanded to show each UAC team. The UAC is 1-17 against power conferences and 58-35 (62%) against everyone else, with an average TWV of −4.18.",
          "Non-conference results against power and non-power opponents, UAC expanded by team. Games against other UAC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "The Colorado Win Is Far and Away the Best",
      figures: [
        fig(
          "11a-best-wins.webp", 1301, 1011,
          "Table of the UAC's ten best wins this season, led by Central Arkansas's 72-70 road win over Colorado",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The 50th-rated team would win at Colorado 53.1% of the time. Nothing
                else is below 79%. <strong>Eastern Kentucky&apos;s</strong> 65-49
                win at Kent State (79.9%) and <strong>Tarleton State&apos;s</strong>{" "}
                83-79 win at Drake (82.3%) are next.{" "}
                <strong>Central Arkansas</strong> and{" "}
                <strong>Abilene Christian</strong> have three each.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1298, 1016,
          "Table of the UAC's ten biggest upsets this season, led by Eastern Kentucky's 65-49 road win over Kent State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Eastern Kentucky&apos;s</strong> 16-point win at Kent State
                is the biggest upset at 10.7%, ahead of{" "}
                <strong>Central Arkansas&apos;</strong> at Colorado (15.9%).{" "}
                <strong>Abilene Christian</strong> has three of the ten, led by
                South Dakota State (25.5%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1298, 1010,
          "Table of the UAC's ten worst losses this season, led by West Georgia's 73-70 home loss to UNC Asheville",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>West Georgia</strong> has the top two, a 73-70 home loss to
                UNC Asheville (98.5%) and an 82-72 loss at USC Upstate (98.0%).
                Bellarmine is responsible for two of the ten, with wins at{" "}
                <strong>Austin Peay</strong> and <strong>Eastern Kentucky</strong>.{" "}
                <strong>Central Arkansas</strong> isn&apos;t on the list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 6",
      matchups: [matchup("Central Arkansas", "Tarleton State")],
      text: (
        <>
          The league opener is the first of four road games against the Supporting
          Cast. <strong>Tarleton State</strong> wins 36% of the time.
        </>
      ),
    },
    {
      date: "Jan 9",
      matchups: [matchup("Central Arkansas", "UT Arlington")],
      text: (
        <>
          The second one comes three days later. <strong>UT Arlington</strong> wins
          33% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 20",
      matchups: [matchup("Central Arkansas", "Austin Peay")],
      text: (
        <>
          The second-hardest of the four. <strong>Austin Peay</strong> wins 35% of
          the time.
        </>
      ),
    },
    {
      date: "Feb 3",
      matchups: [matchup("Central Arkansas", "Abilene Christian")],
      text: (
        <>
          The last of the four. <strong>Abilene Christian</strong> wins 34% of the
          time, and <strong>Central Arkansas</strong> is above 80% in every home
          game against this group.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the UAC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default uac20261227;
