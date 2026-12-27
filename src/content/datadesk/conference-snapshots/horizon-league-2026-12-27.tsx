// State of the Horizon League, December 27, 2026. Numbers and images are from
// the December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/horizon-
// league-2026-12-27.mjs. No bids-over-time or ceiling/floor section: it is a
// one-bid league in nearly every simulation. If the data refreshes before
// publishing, recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/horizon-league/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Horizon League");

const matchup = matchupBuilder(
  { "Northern Illinois": "northern_illinois.png", "Youngstown State": "youngstown_state.png", "Wright State": "wright_state.png", "Green Bay": "green_bay.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const horizonLeague20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Horizon League",
  conferenceSlug: "horizon-league",
  date: "2026-12-27",
  title: "Northern Illinois Has Given Wright State Some Company",
  dek: "Wright State looked like it had the Horizon League wrapped up at 98% to finish first. A loss at Green Bay and a 2-0 start by Northern Illinois have made it a race.",
  description:
    "Where every Horizon League basketball team stands on December 27, 2026, two games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Cleveland State", "Detroit Mercy", "Green Bay", "IU Indy", "Milwaukee",
    "Northern Illinois", "Northern Kentucky", "Oakland", "Purdue Fort Wayne",
    "Robert Morris", "Wright State", "Youngstown State",
  ],
  stats: [
    {
      value: "76%",
      label: "Wright State finishes first",
      note: "ties included; down from a peak of 98% on Nov. 21",
    },
    {
      value: "34%",
      label: "Northern Illinois finishes first",
      note: "it was below 1% on Nov. 18",
    },
    {
      value: "2.9",
      label: "Projected wins between 2nd and 3rd",
      note: "Northern Illinois at 14.1 of 20, Green Bay at 11.2",
    },
    {
      value: "0-33",
      label: "Record against the power five",
      note: "and 57-83 in all non-conference games",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two Teams at the Top, Then a Three-Win Gap",
      body: (
        <>
          <p>
            <strong>Wright State</strong> is projected to win 15.5 of 20 league
            games and <strong>Northern Illinois</strong> 14.1.{" "}
            <strong>Green Bay</strong> is third at 11.2.
          </p>
          <p>
            <strong>Youngstown State</strong> (11.1), <strong>IU Indy</strong>{" "}
            (10.8) and <strong>Northern Kentucky</strong> (9.9) Picked Up the Spare
            along with <strong>Green Bay</strong>. None of the four finishes first
            in more than 3% of simulations.
          </p>
          <p>
            <strong>Oakland</strong> (8.7) and <strong>Milwaukee</strong> (8.4) are
            next in Rented Shoes. <strong>Robert Morris</strong>,{" "}
            <strong>Cleveland State</strong>, <strong>Purdue Fort Wayne</strong> and{" "}
            <strong>Detroit Mercy</strong> are the Gutter Balls, all between 5.5 and
            6.4 wins.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1650, 1142,
          "Box-and-whisker chart of projected Horizon League conference wins, with teams boxed into four tiers: Perfect Game (Wright State, Northern Illinois), Picked Up the Spare (Green Bay, Youngstown State, IU Indy, Northern Kentucky), Rented Shoes (Oakland, Milwaukee) and Gutter Balls (Robert Morris, Cleveland State, Purdue Fort Wayne, Detroit Mercy). Projected wins run from 15.5 for Wright State to 5.5 for Detroit Mercy.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 825 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Wright State Went From 98% to 76%",
      body: (
        <>
          <p>
            <strong>Wright State</strong> opened at 44% to finish first and took off
            in November, reaching 98% on Nov. 21. The <strong>Raiders</strong> were
            still at 97% when they lost 83-75 at <strong>Green Bay</strong> on Dec.
            5. That cost them 10 points, and losses at Temple and Miami (OH) this
            month haven&apos;t helped.
          </p>
          <p>
            <strong>Northern Illinois</strong> went from 8% to 22% overnight on Dec.
            5, when it beat <strong>Milwaukee</strong> and{" "}
            <strong>Wright State</strong> lost. The <strong>Huskies</strong> peaked
            at 35% yesterday and are at 34%.
          </p>
          <p>
            <strong>Robert Morris</strong> opened as the second choice at 35% and{" "}
            <strong>Green Bay</strong> third at 20%. <strong>Robert Morris</strong>{" "}
            is down to 0% and <strong>Green Bay</strong> 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2397, 1236,
          "Line chart of each Horizon League team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Perfect Game (Wright State, Northern Illinois), Picked Up the Spare (Green Bay, Youngstown State, IU Indy, Northern Kentucky), Rented Shoes (Oakland, Milwaukee) and Gutter Balls (Robert Morris, Cleveland State, Purdue Fort Wayne, Detroit Mercy)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1233,
          "Line chart of each Horizon League team's chance to finish first, from late October to December 27, with Wright State and Northern Illinois highlighted. Wright State opens at 44%, peaks at 98% on November 21 and is at 76.4% now. Northern Illinois opens at 3%, peaks at 35% on December 26 and is at 34.2% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other ten teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "IU Indy Climbs Seven Spots, Robert Morris Drops Seven",
      body: (
        <>
          <p>
            <strong>IU Indy</strong> was projected last on November 1 and is now
            5th. <strong>Northern Illinois</strong> and{" "}
            <strong>Youngstown State</strong> have each climbed five spots, from 7th
            to 2nd and from 9th to 4th.
          </p>
          <p>
            <strong>Robert Morris</strong> has gone the other way, from 2nd to 9th.{" "}
            <strong>Purdue Fort Wayne</strong> and <strong>Oakland</strong> are each
            down three.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1266,
          "Grid of team logos showing the projected Horizon League order on five dates from November 1 to December 27. Wright State is 1st now. IU Indy rises from 12th to 5th; Robert Morris falls from 2nd to 9th.",
          "Projected order of finish on each date, best (1) to worst (12).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Oakland Has the Easiest Schedule, Detroit Mercy and Cleveland State the Hardest",
      body: (
        <>
          <p>
            Each team plays 20 league games. Ten of the twelve teams play eight
            opponents twice and three once. <strong>Cleveland State</strong> and{" "}
            <strong>Detroit Mercy</strong> play nine opponents twice and two once,
            and they don&apos;t play each other.
          </p>
          <p>
            That&apos;s bad luck for both. An average Horizon League team would win
            8.8 games with <strong>Cleveland State&apos;s</strong> schedule and 8.9
            with <strong>Detroit Mercy&apos;s</strong>.{" "}
            <strong>Oakland&apos;s</strong> is the easiest at 10.3, followed by{" "}
            <strong>Wright State&apos;s</strong> at 10.0.
          </p>
          <p>
            The hardest trip is to <strong>Wright State</strong>, where an average
            Horizon League team would win 10% of the time. At{" "}
            <strong>Northern Illinois</strong> it&apos;s 19%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1117,
          "Table of Horizon League schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Oakland has the easiest schedule at 10.3 expected wins and Cleveland State the hardest at 8.8.",
          "Expected wins for an average Horizon League team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Northern Illinois Is 2-0 With the Best CWV",
      body: (
        <>
          <p>
            Every team has played two league games.{" "}
            <strong>Northern Illinois</strong> leads at +1.06 after winning at{" "}
            <strong>Green Bay</strong> and beating <strong>Milwaukee</strong> at
            home.
          </p>
          <p>
            <strong>Northern Kentucky</strong> and <strong>Youngstown State</strong>{" "}
            (+0.94 each) are right behind, and both won twice on the road.{" "}
            <strong>IU Indy</strong> (+0.62) is the other 2-0 team.
          </p>
          <p>
            <strong>Wright State</strong> is 1-1 (+0.33). <strong>Green Bay</strong>{" "}
            is also 1-1 and slightly better (+0.40), because its win was over{" "}
            <strong>Wright State</strong>. <strong>Purdue Fort Wayne</strong> is
            last at −1.56 after losing at home to <strong>Detroit Mercy</strong> and{" "}
            <strong>Cleveland State</strong>.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1630, 2206,
          "Table of Horizon League teams by Conference Win Value, with every league game colored by difficulty. Northern Illinois leads at +1.06 (2-0) and Purdue Fort Wayne is last at −1.56 (0-2).",
          "CWV: league wins above (or below) what a .500 Horizon League team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Northern Illinois Has the Best Résumé, Too",
      body: (
        <>
          <p>
            <strong>Northern Illinois</strong> (114th) ranks ahead of{" "}
            <strong>Youngstown State</strong> (143rd) and{" "}
            <strong>Wright State</strong> (174th). <strong>Wright State</strong> is
            the better team by rating (112th to 166th), but it has five losses,
            including two by two points each on back-to-back days in November.
          </p>
          <p>
            <strong>Robert Morris</strong> is last at 358th, and{" "}
            <strong>Milwaukee</strong> is 328th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1136,
          "Table of Horizon League teams ranked by True Win Value with actual and expected records. Northern Illinois 114th nationally at −2.1, Youngstown State 143rd nationally at −2.7 and Wright State 174th nationally at −3.5 lead. Robert Morris 358th nationally at −8.7 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Horizon League tournament",
      heading: "Wright State Is Still at 60%",
      body: (
        <>
          <p>
            <strong>Wright State</strong> wins the Horizon League tournament in 60%
            of simulations. It was at 76% on Dec. 5, before the loss at{" "}
            <strong>Green Bay</strong>.
          </p>
          <p>
            <strong>Northern Illinois</strong> is at 21%, up from 4% on opening day.{" "}
            <strong>Green Bay</strong> (6%), <strong>Youngstown State</strong> (5%)
            and <strong>IU Indy</strong> (4%) are next.{" "}
            <strong>Robert Morris</strong> opened as the second choice at 23% and is
            below 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Horizon League team's chance to win the conference tournament over time, with Wright State and Northern Illinois highlighted. Wright State is at 59.9%. Northern Illinois is at 21.2%.",
          <>
            Chance to win the Horizon League tournament, from late October to today.
            Other teams as of December 27: <strong>Green Bay</strong> 6.4%,{" "}
            <strong>Youngstown State</strong> 4.7%, <strong>IU Indy</strong> 3.6%,{" "}
            <strong>Oakland</strong> 1.3%, <strong>Northern Kentucky</strong> 1.3%,{" "}
            <strong>Milwaukee</strong> 1.0%, <strong>Purdue Fort Wayne</strong> 0.4%
            and <strong>Robert Morris</strong> 0.2%. <strong>Detroit Mercy</strong>{" "}
            and <strong>Cleveland State</strong> are at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 14-Seed if It's Wright State, a 15 or 16 if It Isn't",
      body: (
        <>
          <p>
            The Horizon League gets one bid in every simulation. Its champion is a
            14-seed 42% of the time, a 15-seed 30%, a 16-seed 20% and a 13-seed 7%.
          </p>
          <p>
            <strong>Wright State</strong> averages a 14.1 seed when it makes the
            field. <strong>Northern Illinois</strong> averages a 14.9, and{" "}
            <strong>Green Bay</strong>, <strong>Youngstown State</strong> and{" "}
            <strong>IU Indy</strong> are all close to a 16.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1178,
          "Table of Horizon League NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Wright State 60%, Northern Illinois 21%, Green Bay 6%, Youngstown State 5% and IU Indy 4%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Wright State Is Well Ahead of the Rest",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Wright State</strong> would win that game 43% of the time, 19th
            among the 32 conferences&apos; best teams.{" "}
            <strong>Northern Illinois</strong> is next at 25% and{" "}
            <strong>Green Bay</strong> is at 15%.
          </p>
          <p>
            The median Horizon League team is at 9.5%, 24th of 32 conferences and
            just ahead of the Big South. <strong>Detroit Mercy</strong> is lowest at
            4%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Horizon League highlighted next to the 11 conferences closest to it. The Horizon League runs from Wright State at 43% to Detroit Mercy at 4%, with a median of 10%.",
          "Each logo is one team. The dashed line is the conference median. Horizon League highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Winless in 33 Tries Against the Power Five",
      body: (
        <>
          <p>
            The Horizon League is 57-83 (41%) in non-conference games, 27th of 32
            conferences. Twenty-one of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 0-33 against the power five: 0-9 against both the Big Ten and SEC,
            0-7 against the Big 12, 0-5 against the Big East and 0-3 against the
            ACC.
          </p>
          <p>
            <strong>Oakland</strong> played eight of those games and went 1-11
            outside the league. <strong>Wright State</strong> (8-4),{" "}
            <strong>Northern Illinois</strong> (7-5) and{" "}
            <strong>Purdue Fort Wayne</strong> (7-5) are the only teams with winning
            records.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3400,
          "Table of non-conference results by conference, expanded to show each Horizon League team. The Horizon League is 0-33 against power conferences and 57-50 (53%) against everyone else, with an average TWV of −4.10.",
          "Non-conference results against power and non-power opponents, Horizon League expanded by team. Games against other Horizon League teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Northern Illinois Won at Dayton",
      figures: [
        fig(
          "11a-best-wins.webp", 1300, 1014,
          "Table of the Horizon League's ten best wins this season, led by Northern Illinois's 81-76 road win over Dayton",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Northern Illinois&apos;</strong> 81-76 win at Dayton on Nov.
                7 is the best of the season. The 50th-rated team would win that game
                71.0% of the time. <strong>Youngstown State&apos;s</strong> win at
                St. Bonaventure is second (74.6%). <strong>Wright State</strong> has
                three of the ten, at Toledo, at Samford and against Akron on a
                neutral floor.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1298, 1014,
          "Table of the Horizon League's ten biggest upsets this season, led by Youngstown State's 79-71 road win over St. Bonaventure",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Youngstown State</strong> had a 12.9% chance at St.
                Bonaventure, the lowest on the list. <strong>Robert Morris</strong>{" "}
                was at 17.5% against New Mexico State, and{" "}
                <strong>Green Bay</strong> was at 20.6% at St. Thomas.{" "}
                <strong>Green Bay&apos;s</strong> win over{" "}
                <strong>Wright State</strong> (28.3%) is one of two league games on
                the list, along with <strong>Detroit Mercy&apos;s</strong> at{" "}
                <strong>Purdue Fort Wayne</strong> (29.5%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1301, 1010,
          "Table of the Horizon League's ten worst losses this season, led by Purdue Fort Wayne's 65-58 home loss to Detroit Mercy",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Purdue Fort Wayne</strong> has the top two, home losses to{" "}
                <strong>Detroit Mercy</strong> (99.0%) and{" "}
                <strong>Cleveland State</strong> (98.7%) in the same week. Five of
                the ten are league games, all home losses.{" "}
                <strong>Green Bay</strong> is on the list for losing 87-69 at West
                Florida, which is still moving up from Division II.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Dec 30",
      matchups: [matchup("Northern Illinois", "Youngstown State")],
      text: (
        <>
          Two 2-0 teams. <strong>Youngstown State</strong> wins 42% of the time at
          home.
        </>
      ),
    },
    {
      date: "Jan 9",
      matchups: [matchup("Wright State", "Northern Illinois")],
      text: (
        <>
          The first meeting of the two favorites. <strong>Northern Illinois</strong>{" "}
          is the underdog at home, at 42%.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Northern Illinois", "Wright State")],
      text: (
        <>
          The rematch two weeks later. <strong>Wright State</strong> wins 78% of the
          time at home.
        </>
      ),
    },
    {
      date: "Feb 11",
      matchups: [matchup("Green Bay", "Wright State")],
      text: (
        <>
          <strong>Green Bay</strong> already beat the <strong>Raiders</strong> once.
          Winning at <strong>Wright State</strong> is harder: the{" "}
          <strong>Phoenix</strong> have a 13% chance.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Horizon League later in the season. Until then,
      the live pages linked under each chart update every day.
    </p>
  ),
};

export default horizonLeague20261227;
