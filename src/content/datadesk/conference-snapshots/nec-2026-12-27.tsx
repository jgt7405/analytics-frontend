// State of the NEC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/nec-2026-12-27.mjs. No
// CWV section: league play starts January 2. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/nec/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "NEC");

const matchup = matchupBuilder(
  { "Fairleigh Dickinson": "fairleigh_dickinson.png", Stonehill: "stonehill.png", LIU: "liu.png", Mercyhurst: "mercyhurst.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const nec20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "NEC",
  conferenceSlug: "nec",
  date: "2026-12-27",
  title: "Fairleigh Dickinson Has Passed LIU, and the NEC Is Wide Open",
  dek: "LIU was at 82% to finish first in early November and is 2-12. Fairleigh Dickinson has gone from 1% to the favorite, and nobody in the league is above 50%.",
  description:
    "Where every NEC basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Central Connecticut State", "Chicago State", "Fairleigh Dickinson", "Le Moyne",
    "LIU", "Mercyhurst", "New Haven", "Stonehill", "Wagner",
  ],
  stats: [
    {
      value: "45%",
      label: "Fairleigh Dickinson finishes first",
      note: "ties included; it was 1% on Nov. 9",
    },
    {
      value: "29%",
      label: "LIU finishes first",
      note: "down from 82% on Nov. 9",
    },
    {
      value: "6",
      label: "Teams with at least a 9% chance to finish first",
      note: "from Fairleigh Dickinson (45%) to Chicago State (9%)",
    },
    {
      value: "0-37",
      label: "Record against the power five",
      note: "49-42 against everyone else",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Nine Teams Within Five Wins",
      body: (
        <>
          <p>
            <strong>Fairleigh Dickinson</strong> is projected to win 10.2 of 16
            league games and <strong>LIU</strong> 9.4.
          </p>
          <p>
            The Passes the Sniff Test tier is close behind:{" "}
            <strong>Mercyhurst</strong> (8.8), <strong>Le Moyne</strong> (8.4),{" "}
            <strong>Stonehill</strong> (8.1) and <strong>Chicago State</strong>{" "}
            (7.8). Each of them finishes first in between 9% and 18% of simulations.
          </p>
          <p>
            <strong>Central Connecticut State</strong> (7.0) and{" "}
            <strong>Wagner</strong> (6.9) aren&apos;t far off, and{" "}
            <strong>New Haven</strong> is last at 5.5. The gap from first to last is
            4.7 wins.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1260, 1142,
          "Box-and-whisker chart of projected NEC conference wins, with teams boxed into three tiers: Freshly Pressed (Fairleigh Dickinson, LIU), Passes the Sniff Test (Mercyhurst, Le Moyne, Stonehill, Chicago State) and Found on the Floor (Central Connecticut State, Wagner, New Haven). Projected wins run from 10.2 for Fairleigh Dickinson to 5.5 for New Haven.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "A 45-Point Swing at the Top",
      body: (
        <>
          <p>
            <strong>LIU</strong> opened at 69% to finish first and was at 82% on
            Nov. 9. The <strong>Sharks</strong> have lost 12 of their 14 games since
            the season started, and an 80-46 loss at Notre Dame on Dec. 8 dropped
            them from 33% to 24%, their low of the season. They&apos;re at 29% after
            beating Princeton by a point.
          </p>
          <p>
            <strong>Fairleigh Dickinson</strong> took over on Dec. 7. The{" "}
            <strong>Knights</strong> won 49-46 at Iona in November, lost by one at
            Fordham and won at Loyola Maryland on Dec. 18.
          </p>
          <p>
            <strong>Mercyhurst</strong> has gone up and down, from 30% on Nov. 18 to
            8% on Dec. 13. A win at St. Bonaventure on Dec. 19 doubled its odds from
            9% to 18% overnight.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2419, 1236,
          "Line chart of each NEC team's projected average finish from late October to December 27, with the same three tiers labeled at the right: Freshly Pressed (Fairleigh Dickinson, LIU), Passes the Sniff Test (Mercyhurst, Le Moyne, Stonehill, Chicago State) and Found on the Floor (Central Connecticut State, Wagner, New Haven)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each NEC team's chance to finish first, from late October to December 27, with Fairleigh Dickinson, LIU, Mercyhurst, Le Moyne and Stonehill highlighted. Fairleigh Dickinson opens at 4%, peaks at 46% on December 19 and is at 45.0% now. LIU opens at 69%, peaks at 82% on November 9 and is at 28.7% now. Mercyhurst opens at 21%, peaks at 30% on November 18 and is at 18.4% now. Le Moyne opens at 12%, peaks at 21% on November 17 and is at 14.1% now. Stonehill opens at 2%, peaks at 12% on December 25 and is at 12.1% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other four teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Fairleigh Dickinson Climbs Five Spots",
      body: (
        <>
          <p>
            <strong>Fairleigh Dickinson</strong> was projected 6th on November 1 and
            is now 1st. <strong>LIU</strong> was 1st until December and has been 2nd
            since.
          </p>
          <p>
            <strong>Stonehill</strong> has climbed three spots, from 8th to 5th.{" "}
            <strong>Central Connecticut State</strong> (4th to 7th) and{" "}
            <strong>Wagner</strong> (5th to 8th) have each dropped three.
          </p>
          <p>
            <strong>New Haven</strong> got as high as 5th on December 1 before
            falling back to 9th, where it started.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1013,
          "Grid of team logos showing the projected NEC order on five dates from November 1 to December 27. Fairleigh Dickinson is 1st now. Fairleigh Dickinson rises from 6th to 1st; Central Connecticut State falls from 4th to 7th.",
          "Projected order of finish on each date, best (1) to worst (9).",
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
            Each of the nine teams plays the other eight at home and on the road,
            and the league is even enough that the schedules barely differ. An
            average NEC team would win 8.2 of 16 games with{" "}
            <strong>Fairleigh Dickinson&apos;s</strong> or{" "}
            <strong>LIU&apos;s</strong> schedule and 7.7 with{" "}
            <strong>New Haven&apos;s</strong>.
          </p>
          <p>
            The hardest trip is to <strong>Fairleigh Dickinson</strong>, where an
            average NEC team would win 27% of the time. <strong>LIU</strong> (30%),{" "}
            <strong>Mercyhurst</strong> (33%) and <strong>Le Moyne</strong> (36%)
            are next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 922,
          "Table of NEC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Fairleigh Dickinson has the easiest schedule at 8.2 expected wins and New Haven the hardest at 7.7.",
          "Expected wins for an average NEC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Fairleigh Dickinson Is 113th, LIU Is 343rd",
      body: (
        <>
          <p>
            <strong>Fairleigh Dickinson</strong> has the best résumé by a wide
            margin at 8-6. Five of the losses were to power-five teams and the sixth
            was by one point at Fordham.
          </p>
          <p>
            <strong>Wagner</strong> (190th) and <strong>Mercyhurst</strong> (196th)
            are next. <strong>Wagner&apos;s</strong> résumé is much better than its
            projection, which has it 8th.
          </p>
          <p>
            <strong>LIU</strong> is the opposite. It&apos;s 2-12 and last in the
            league at 343rd, but its rating is still second-best in the NEC.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 926,
          "Table of NEC teams ranked by True Win Value with actual and expected records. Fairleigh Dickinson 113th nationally at −1.9, Wagner 190th nationally at −3.8 and Mercyhurst 196th nationally at −3.9 lead. LIU 343rd nationally at −7.7 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "NEC tournament",
      heading: "Six Teams at 9% or Better",
      body: (
        <>
          <p>
            <strong>Fairleigh Dickinson</strong> wins the NEC tournament in 27% of
            simulations, up from 5% on opening day. <strong>LIU</strong> has gone
            from 45% to 19%.
          </p>
          <ul>
            <li>
              <strong>Mercyhurst</strong> (14%)
            </li>
            <li>
              <strong>Le Moyne</strong> (11%)
            </li>
            <li>
              <strong>Stonehill</strong> (10%)
            </li>
            <li>
              <strong>Chicago State</strong> (9%)
            </li>
            <li>
              <strong>Central Connecticut State</strong> (5%)
            </li>
            <li>
              <strong>Wagner</strong> (5%)
            </li>
            <li>
              <strong>New Haven</strong> (1%)
            </li>
          </ul>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each NEC team's chance to win the conference tournament over time, with Fairleigh Dickinson, LIU, Mercyhurst, Le Moyne and Stonehill highlighted. Fairleigh Dickinson is at 26.9%. LIU is at 18.5%. Mercyhurst is at 13.5%. Le Moyne is at 11.2%. Stonehill is at 10.3%.",
          <>
            Chance to win the NEC tournament, from late October to today. Other
            teams as of December 27: <strong>Chicago State</strong> 8.7%,{" "}
            <strong>Central Connecticut State</strong> 5.0%, <strong>Wagner</strong>{" "}
            4.5% and <strong>New Haven</strong> 1.4%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 16-Seed, Whoever Wins It",
      body: (
        <>
          <p>
            The NEC gets one bid in every simulation, and its representative is a
            16-seed 98% of the time.
          </p>
          <p>
            <strong>Mercyhurst</strong> and <strong>New Haven</strong> show no
            chance because they&apos;re still moving up from Division II and
            aren&apos;t eligible for the NCAA tournament. If one of them wins the
            conference tournament, the bid goes to somebody else. That&apos;s why{" "}
            <strong>Fairleigh Dickinson</strong> makes the field in 31% of
            simulations but wins the conference tournament in only 27%.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 968,
          "Table of NEC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Fairleigh Dickinson 31%, LIU 22%, Le Moyne 14%, Stonehill 12% and Chicago State 10%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The Lowest Ceiling in the Country",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Fairleigh Dickinson</strong> would win that game 9% of the time.
            That&apos;s the lowest of any conference&apos;s best team.
          </p>
          <p>
            The league is bunched together, though. <strong>LIU</strong> is at 8%
            and <strong>New Haven</strong>, the lowest, is at 3%. The median NEC
            team is at 5.6%, 29th of 32 conferences and about even with America East
            and the SWAC.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, NEC highlighted next to the 11 conferences closest to it. The NEC runs from Fairleigh Dickinson at 9% to New Haven at 3%, with a median of 6%.",
          "Each logo is one team. The dashed line is the conference median. NEC highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Winning Record Outside the Power Five",
      body: (
        <>
          <p>
            The NEC is 49-79 (38%) in non-conference games, 29th of 32 conferences.
            Seventeen of the wins came against teams from outside Division I.
          </p>
          <p>
            It is 0-37 against the power five, including 0-13 against the ACC.
            Against everyone else it&apos;s 49-42.
          </p>
          <p>
            <strong>Fairleigh Dickinson</strong> (8-6) is the only team with a
            winning record. <strong>Mercyhurst</strong> is 8-8, and{" "}
            <strong>LIU</strong> has the worst record at 2-12.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3184,
          "Table of non-conference results by conference, expanded to show each NEC team. The NEC is 0-37 against power conferences and 49-42 (54%) against everyone else, with an average TWV of −5.17.",
          "Non-conference results against power and non-power opponents, NEC expanded by team. Games against other NEC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Mercyhurst Won at St. Bonaventure",
      figures: [
        fig(
          "11a-best-wins.webp", 1368, 1015,
          "Table of the NEC's ten best wins this season, led by Mercyhurst's 67-64 road win over St. Bonaventure",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Mercyhurst&apos;s</strong> 67-64 win at St. Bonaventure on
                Dec. 19 is the best of the season, and the 50th-rated team would win
                that game 74.6% of the time. <strong>LIU&apos;s</strong> only two
                wins are both on the list: 115-114 over UNCW (82.9%) and 84-83 over
                Princeton (93.4%). <strong>Chicago State</strong> has three of the
                ten.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1318, 1019,
          "Table of the NEC's ten biggest upsets this season, led by Mercyhurst's 67-64 road win over St. Bonaventure",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Mercyhurst</strong> had a 7.3% chance at St. Bonaventure.{" "}
                <strong>Chicago State</strong> was at 10.8% against Illinois State,
                and <strong>LIU</strong> was at 13.1% against UNCW.{" "}
                <strong>Chicago State</strong> has two more, at Bradley and at
                California Baptist.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1376, 1013,
          "Table of the NEC's ten worst losses this season, led by New Haven's 63-60 home loss to NJIT",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>New Haven&apos;s</strong> 63-60 home loss to NJIT is the
                worst, a game the 50th-rated team would win 99.1% of the time.{" "}
                <strong>New Haven</strong>, <strong>Le Moyne</strong> and{" "}
                <strong>Central Connecticut State</strong> have two each. Neither{" "}
                <strong>Fairleigh Dickinson</strong> nor <strong>LIU</strong> is on
                the list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 4",
      matchups: [matchup("Fairleigh Dickinson", "Stonehill")],
      text: (
        <>
          The favorite&apos;s first road test in league play is an even game. Each
          team wins 50% of the time.
        </>
      ),
    },
    {
      date: "Jan 10",
      matchups: [matchup("Fairleigh Dickinson", "LIU")],
      text: (
        <>
          The first meeting of the top two. <strong>LIU</strong> wins 58% of the
          time at home.
        </>
      ),
    },
    {
      date: "Feb 20",
      matchups: [matchup("LIU", "Fairleigh Dickinson")],
      text: (
        <>
          The rematch. <strong>Fairleigh Dickinson</strong> wins 66% of the time at
          home.
        </>
      ),
    },
    {
      date: "Feb 25",
      matchups: [matchup("Fairleigh Dickinson", "Mercyhurst")],
      text: (
        <>
          A late trip to the third-place team. <strong>Mercyhurst</strong> wins 55%
          of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the NEC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default nec20261227;
