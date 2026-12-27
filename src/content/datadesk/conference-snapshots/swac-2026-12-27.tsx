// State of the SWAC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/swac-2026-12-27.mjs. No
// CWV section: league play starts January 2. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/swac/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "SWAC");

const matchup = matchupBuilder(
  { "Bethune-Cookman": "bethune-cookman.png", "Grambling State": "grambling_state.png", "Jackson State": "jackson_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const swac20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "SWAC",
  conferenceSlug: "swac",
  date: "2026-12-27",
  title: "Bethune-Cookman Is 2-11 and a 91% Favorite",
  dek: "The Wildcats are rated more than 100 spots above anyone else in the SWAC, and league play starts January 2. Grambling State is the only other team above 5% to finish first.",
  description:
    "Where every SWAC basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Alabama A&M", "Alabama State", "Alcorn State", "Bethune-Cookman", "Florida A&M",
    "Grambling State", "Jackson State", "Mississippi Valley State",
    "Prairie View A&M", "Southern", "Texas Southern", "UAPB",
  ],
  stats: [
    {
      value: "91%",
      label: "Bethune-Cookman finishes first",
      note: "ties included; it was down to 62% on Nov. 6",
    },
    {
      value: "3.6",
      label: "Projected wins between 1st and 2nd",
      note: "Bethune-Cookman at 15.4 of 18, Grambling State at 11.8",
    },
    {
      value: "0-62",
      label: "Record against the power five",
      note: "the SEC alone is 23-0 against the SWAC",
    },
    {
      value: "31-126",
      label: "Record in all non-conference games",
      note: "17 of the wins were against teams from outside Division I",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Bethune-Cookman, Then Five Teams Fighting Over the Aux",
      body: (
        <>
          <p>
            <strong>Bethune-Cookman</strong> is projected to win 15.4 of 18 league
            games. <strong>Grambling State</strong> is second at 11.8.
          </p>
          <p>
            <strong>Jackson State</strong> (10.8), <strong>Alabama A&amp;M</strong>{" "}
            (10.3), <strong>Prairie View A&amp;M</strong> (10.2) and{" "}
            <strong>Southern</strong> (10.1) are next, all within a game of each
            other. <strong>Texas Southern</strong> (9.4),{" "}
            <strong>Alabama State</strong> (9.2) and{" "}
            <strong>Mississippi Valley State</strong> (8.3) are in the Needs a
            Bathroom tier.
          </p>
          <p>
            <strong>Alcorn State</strong> (5.7), <strong>Florida A&amp;M</strong>{" "}
            (4.0) and <strong>UAPB</strong> (2.8) got Left at the Gas Station.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1650, 1142,
          "Box-and-whisker chart of projected SWAC conference wins, with teams boxed into four tiers: Driver (Bethune-Cookman), Fighting Over the Aux (Grambling State, Jackson State, Alabama A&M, Prairie View A&M, Southern), Needs a Bathroom (Texas Southern, Alabama State, Mississippi Valley State) and Left at the Gas Station (Alcorn State, Florida A&M, UAPB). Projected wins run from 15.4 for Bethune-Cookman to 2.8 for UAPB.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 825 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "The Wildcats Have Led Since Opening Day",
      body: (
        <>
          <p>
            <strong>Bethune-Cookman</strong> opened at 71% to finish first, and its
            low was 62% on Nov. 6. It got to 92% yesterday, helped by a 66-62 win at
            North Texas on Dec. 20.
          </p>
          <p>
            The second choice has kept changing. <strong>Alabama State</strong>{" "}
            opened there at 16% and got to 28% on Nov. 19, but it&apos;s below 1%
            now. <strong>Alabama A&amp;M</strong> went from 9% to 19% after winning
            at Chattanooga on Dec. 1.
          </p>
          <p>
            <strong>Grambling State</strong> has the spot now at 8%, down from 17%
            on Dec. 12.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2443, 1234,
          "Line chart of each SWAC team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Driver (Bethune-Cookman), Fighting Over the Aux (Grambling State, Jackson State, Alabama A&M, Prairie View A&M, Southern), Needs a Bathroom (Texas Southern, Alabama State, Mississippi Valley State) and Left at the Gas Station (Alcorn State, Florida A&M, UAPB)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each SWAC team's chance to finish first, from late October to December 27, with Bethune-Cookman, Grambling State and Jackson State highlighted. Bethune-Cookman opens at 71%, peaks at 92% on December 26 and is at 90.9% now. Grambling State opens at 2%, peaks at 17% on December 12 and is at 8.2% now. Jackson State opens at 14%, peaks at 22% on November 6 and is at 4.4% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other nine teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Grambling State Goes From 9th to 2nd",
      body: (
        <>
          <p>
            <strong>Grambling State</strong> was projected 9th on November 1 and 2nd
            by December 1. <strong>Mississippi Valley State</strong> has climbed
            three spots, from 12th to 9th.
          </p>
          <p>
            <strong>Alabama State</strong> has gone the other way, from 2nd to 8th,
            and <strong>Florida A&amp;M</strong> has dropped from 7th to 11th.{" "}
            <strong>Bethune-Cookman</strong> has been 1st on every date.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1265,
          "Grid of team logos showing the projected SWAC order on five dates from November 1 to December 27. Bethune-Cookman is 1st now. Grambling State rises from 9th to 2nd; Alabama State falls from 2nd to 8th.",
          "Projected order of finish on each date, best (1) to worst (12).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Seven Opponents Twice, Four Once",
      body: (
        <>
          <p>
            Each team plays seven league opponents twice and the other four once. An
            average SWAC team would win 9.5 of 18 games with{" "}
            <strong>Jackson State&apos;s</strong> schedule and 8.0 with{" "}
            <strong>Florida A&amp;M&apos;s</strong>.
          </p>
          <p>
            <strong>Bethune-Cookman</strong> is the hardest game on the schedule
            anywhere. An average SWAC team would win 8% of the time on the road and
            19% at home. Going to <strong>Grambling State</strong> (21%) is next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1116,
          "Table of SWAC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Jackson State has the easiest schedule at 9.5 expected wins and Florida A&M the hardest at 8.0.",
          "Expected wins for an average SWAC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Grambling State Has the Best Résumé",
      body: (
        <>
          <p>
            <strong>Grambling State</strong> is 7-6 and ranks 152nd, 57 spots ahead
            of any other SWAC team. <strong>Alabama A&amp;M</strong> is next at
            209th.
          </p>
          <p>
            <strong>Bethune-Cookman</strong> is only 252nd because it has two wins.
            It&apos;s rated much higher at 163rd, and five of its losses were by
            nine points or fewer, including 74-75 at San Francisco and 73-76 at
            Florida State.
          </p>
          <p>
            <strong>Florida A&amp;M</strong> is 0-13 and last at 364th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1136,
          "Table of SWAC teams ranked by True Win Value with actual and expected records. Grambling State 152nd nationally at −3.0, Alabama A&M 209th nationally at −4.2 and Prairie View A&M 222nd nationally at −4.5 lead. Florida A&M 364th nationally at −9.9 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "SWAC tournament",
      heading: "60% in March for Bethune-Cookman",
      body: (
        <>
          <p>
            <strong>Bethune-Cookman</strong> wins the SWAC tournament in 60% of
            simulations, its highest of the season. It opened at 42%.
          </p>
          <p>
            <strong>Grambling State</strong> is at 14%, up from 4% on opening day.{" "}
            <strong>Jackson State</strong> (6%), <strong>Southern</strong> (5%) and{" "}
            <strong>Alabama A&amp;M</strong> (5%) are next, and{" "}
            <strong>Alabama State</strong> has fallen to 3% from 18% on Nov. 20.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1236,
          "Line chart of each SWAC team's chance to win the conference tournament over time, with Bethune-Cookman, Grambling State and Jackson State highlighted. Bethune-Cookman is at 60.0%. Grambling State is at 14.4%. Jackson State is at 5.9%.",
          <>
            Chance to win the SWAC tournament, from late October to today. Other
            teams as of December 27: <strong>Southern</strong> 5.0%,{" "}
            <strong>Alabama A&amp;M</strong> 4.6%,{" "}
            <strong>Prairie View A&amp;M</strong> 4.0%,{" "}
            <strong>Texas Southern</strong> 2.6%, <strong>Alabama State</strong>{" "}
            2.6%, <strong>Mississippi Valley State</strong> 0.8% and{" "}
            <strong>Alcorn State</strong> 0.1%. <strong>UAPB</strong> and{" "}
            <strong>Florida A&amp;M</strong> are at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1123, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 16-Seed Two-Thirds of the Time",
      body: (
        <>
          <p>
            The SWAC gets one bid in every simulation. It&apos;s a 16-seed 65% of
            the time and a 15-seed 33%.
          </p>
          <p>
            <strong>Bethune-Cookman</strong> averages a 15.4 seed when it makes the
            field, and every other team is a 16. <strong>Alabama A&amp;M</strong>{" "}
            isn&apos;t eligible for the NCAA tournament this season because of an
            NCAA academic progress (APR) ban. When it wins the conference tournament
            in the simulations, another team gets the bid.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1178,
          "Table of SWAC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Bethune-Cookman 61%, Grambling State 15%, Jackson State 7%, Southern 6% and Prairie View A&M 5%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Bethune-Cookman at 25%, Nobody Else Above 10%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Bethune-Cookman</strong> would win that game 25% of the time,
            27th among the 32 conferences&apos; best teams.
          </p>
          <p>
            The median SWAC team is at 5.3%, 31st of 32 conferences and just behind
            America East (5.5%). <strong>UAPB</strong> and{" "}
            <strong>Florida A&amp;M</strong> are lowest at 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, SWAC highlighted next to the 11 conferences closest to it. The SWAC runs from Bethune-Cookman at 25% to UAPB at 1%, with a median of 5%.",
          "Each logo is one team. The dashed line is the conference median. SWAC highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "0-62 Against the Power Five",
      body: (
        <>
          <p>
            The SWAC is 31-126 (20%) in non-conference games, the lowest win
            percentage of the 32 conferences. Seventeen of the wins came against
            teams from outside Division I.
          </p>
          <p>
            It is 0-62 against the power five, including 0-23 against the SEC and
            0-15 against the Big Ten.
          </p>
          <p>
            <strong>Grambling State</strong> (7-6) is the only team with a winning
            record. <strong>Alabama A&amp;M</strong> is 6-7.{" "}
            <strong>Mississippi Valley State</strong> (0-12),{" "}
            <strong>Alcorn State</strong> (0-13) and{" "}
            <strong>Florida A&amp;M</strong> (0-13) haven&apos;t won yet.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3400,
          "Table of non-conference results by conference, expanded to show each SWAC team. The SWAC is 0-62 against power conferences and 31-64 (33%) against everyone else, with an average TWV of −5.61.",
          "Non-conference results against power and non-power opponents, SWAC expanded by team. Games against other SWAC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Bethune-Cookman Won at North Texas",
      figures: [
        fig(
          "11a-best-wins.webp", 1300, 1016,
          "Table of the SWAC's ten best wins this season, led by Bethune-Cookman's 66-62 road win over North Texas",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Bethune-Cookman&apos;s</strong> 66-62 win at North Texas is
                the best of the season, and the 50th-rated team would win that game
                79.0% of the time. <strong>Texas Southern&apos;s</strong> 83-79 win
                at Rice is second (84.6%). <strong>Grambling State</strong> has four
                of the ten, and <strong>Jackson State</strong> has two.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1297, 1018,
          "Table of the SWAC's ten biggest upsets this season, led by Texas Southern's 83-79 road win over Rice",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Texas Southern</strong> had a 9.4% chance at Rice and{" "}
                <strong>Alabama State</strong> 12.1% at UC Davis.{" "}
                <strong>Jackson State</strong> was at 15.1% before its 87-85 win at
                Tulane. Eight of the ten were on the road.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1300, 1014,
          "Table of the SWAC's ten worst losses this season, led by Alabama State's 79-77 home loss to Georgia Gwinnett",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Alabama State</strong> lost 79-77 to Georgia Gwinnett and{" "}
                <strong>Florida A&amp;M</strong> lost 75-70 to Fort Valley State,
                both at home. The 50th-rated team would win either game close to
                100% of the time. <strong>Florida A&amp;M</strong> has three of the
                ten. <strong>Bethune-Cookman</strong> isn&apos;t on the list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 9",
      matchups: [matchup("Bethune-Cookman", "Grambling State")],
      text: (
        <>
          The top two meet in the second week of league play.{" "}
          <strong>Grambling State</strong> wins 35% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Bethune-Cookman", "Jackson State")],
      text: (
        <>
          Another road game against a team in the top three.{" "}
          <strong>Jackson State</strong> wins 26% of the time.
        </>
      ),
    },
    {
      date: "Jan 30",
      matchups: [matchup("Jackson State", "Grambling State")],
      text: (
        <>
          The two closest challengers. <strong>Grambling State</strong> wins 72% of
          the time at home.
        </>
      ),
    },
    {
      date: "Feb 25",
      matchups: [matchup("Grambling State", "Bethune-Cookman")],
      text: (
        <>
          The rematch. <strong>Bethune-Cookman</strong> wins 83% of the time at
          home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the SWAC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default swac20261227;
