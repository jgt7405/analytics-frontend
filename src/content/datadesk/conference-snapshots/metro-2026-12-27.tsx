// State of the Metro, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/metro-2026-12-27.mjs. No
// bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/metro/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Metro");

const matchup = matchupBuilder(
  { Siena: "siena.png", Fairfield: "fairfield.png", Iona: "iona.png", Merrimack: "merrimack_college.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const metro20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Metro",
  conferenceSlug: "metro",
  date: "2026-12-27",
  title: "Siena Has Gone From 7% to 73% to Win the Metro",
  dek: "Merrimack opened as the clear Metro favorite, with Siena an afterthought. Siena is now 10-4, 2-0 in the league and at 73% to finish first.",
  description:
    "Where every Metro basketball team stands on December 27, 2026, two games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Canisius", "Fairfield", "Iona", "Manhattan", "Marist", "Merrimack",
    "Mount St. Mary's", "Niagara", "Quinnipiac", "Rider", "Sacred Heart",
    "Saint Peter's", "Siena",
  ],
  stats: [
    {
      value: "73%",
      label: "Siena finishes first",
      note: "ties included; it was 7% on opening day",
    },
    {
      value: "26%",
      label: "Merrimack finishes first",
      note: "down from 62% on opening day",
    },
    {
      value: "41%",
      label: "Siena wins the conference tournament",
      note: "Merrimack is at 25%, Iona 14% and Fairfield 12%",
    },
    {
      value: "0-34",
      label: "Record against the power five",
      note: "56-90 in all non-conference games",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Four Teams, Then a Three-Win Drop",
      body: (
        <>
          <p>
            <strong>Siena</strong> is projected to win 16.3 of 20 league games.{" "}
            <strong>Merrimack</strong> (14.6), <strong>Iona</strong> (13.7) and{" "}
            <strong>Fairfield</strong> (12.9) are the only teams with a realistic
            chance to catch the <strong>Saints</strong>.
          </p>
          <p>
            After that there&apos;s a big drop to Standing Room Only, a group of six
            that&apos;s nearly even: <strong>Saint Peter&apos;s</strong> and{" "}
            <strong>Marist</strong> (9.7 each), <strong>Quinnipiac</strong> (9.5),{" "}
            <strong>Manhattan</strong> and <strong>Niagara</strong> (8.9 each) and{" "}
            <strong>Sacred Heart</strong> (8.7).
          </p>
          <p>
            <strong>Mount St. Mary&apos;s</strong> (7.4) and <strong>Rider</strong>{" "}
            (6.0) are next, and <strong>Canisius</strong> is the Pizza Rat at 3.6.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1781, 1142,
          "Box-and-whisker chart of projected Metro conference wins, with teams boxed into five tiers: Town Car (Siena), Got a Seat (Merrimack, Iona, Fairfield), Standing Room Only (Saint Peter's, Marist, Quinnipiac, Manhattan, Niagara, Sacred Heart), Stuck Train (Mount St. Mary's, Rider) and Pizza Rat (Canisius). Projected wins run from 16.3 for Siena to 3.6 for Canisius.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "A Win at Dayton Changed the Race",
      body: (
        <>
          <p>
            <strong>Merrimack</strong> opened at 62% to finish first. It lost to
            Appalachian State on Nov. 2 and to UMass Lowell on Nov. 5, and fell from
            62% to 28% in the process. <strong>Iona</strong> took over for a few
            days and peaked at 46% on Nov. 7.
          </p>
          <p>
            Then <strong>Siena</strong> won 99-89 at Dayton on Nov. 10. The{" "}
            <strong>Saints</strong> jumped from 16% to 38% that day and have been
            the favorite ever since, except for one day in late November.
          </p>
          <p>
            <strong>Siena</strong> beat <strong>Merrimack</strong> 78-75 on Dec. 4,
            won at <strong>Quinnipiac</strong> by 21 two days later and climbed to
            86% on Dec. 13. A 102-82 loss at Colgate on Dec. 20 is part of why
            it&apos;s back down to 73%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2401, 1236,
          "Line chart of each Metro team's projected average finish from late October to December 27, with the same five tiers labeled at the right: Town Car (Siena), Got a Seat (Merrimack, Iona, Fairfield), Standing Room Only (Saint Peter's, Marist, Quinnipiac, Manhattan, Niagara, Sacred Heart), Stuck Train (Mount St. Mary's, Rider) and Pizza Rat (Canisius)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Metro team's chance to finish first, from late October to December 27, with Siena, Merrimack, Iona and Fairfield highlighted. Siena opens at 7%, peaks at 86% on December 13 and is at 73.0% now. Merrimack opens at 62%, peaks at 63% on October 31 and is at 26.1% now. Iona opens at 14%, peaks at 46% on November 7 and is at 15.1% now. Fairfield opens at 18%, peaks at 25% on November 4 and is at 6.0% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other nine teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Siena Up Five, Quinnipiac Down Four",
      body: (
        <>
          <p>
            <strong>Siena</strong> has gone from 6th on November 1 to 1st, and
            it&apos;s been there since November 15. <strong>Manhattan</strong> has
            climbed three spots, from 11th to 8th.
          </p>
          <p>
            <strong>Quinnipiac</strong> has dropped the most, from 3rd to 7th.{" "}
            <strong>Mount St. Mary&apos;s</strong> is down three, and{" "}
            <strong>Fairfield</strong> has slipped from 2nd to 4th.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1348,
          "Grid of team logos showing the projected Metro order on five dates from November 1 to December 27. Siena is 1st now. Siena rises from 6th to 1st; Quinnipiac falls from 3rd to 7th.",
          "Projected order of finish on each date, best (1) to worst (13).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "The Schedules Are Close to Even",
      body: (
        <>
          <p>
            Each team plays 20 league games: eight opponents twice and the other
            four once. An average Metro team would win between 9.6 and 10.2 games
            with every schedule in the league.
          </p>
          <p>
            <strong>Quinnipiac</strong> has the hardest at 9.6.{" "}
            <strong>Siena&apos;s</strong> is a bit tougher than most at 9.9, even
            though the <strong>Saints</strong> don&apos;t have to play themselves.
          </p>
          <p>
            The hardest trip is to <strong>Siena</strong>, where an average Metro
            team would win 12% of the time. <strong>Merrimack</strong> (17%),{" "}
            <strong>Iona</strong> (22%) and <strong>Fairfield</strong> (23%) are
            next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1182,
          "Table of Metro schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Fairfield has the easiest schedule at 10.2 expected wins and Quinnipiac the hardest at 9.6.",
          "Expected wins for an average Metro team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Siena Has the Best Start",
      body: (
        <>
          <p>
            Every team has played two league games. <strong>Siena</strong> leads at
            +1.27 with a home win over <strong>Merrimack</strong> and a road win at{" "}
            <strong>Quinnipiac</strong>.
          </p>
          <p>
            <strong>Saint Peter&apos;s</strong> (+0.95), <strong>Iona</strong>{" "}
            (+0.81) and <strong>Niagara</strong> (+0.41) are also 2-0.{" "}
            <strong>Niagara</strong> gets less credit because both of its wins were
            at home against teams near the bottom,{" "}
            <strong>Mount St. Mary&apos;s</strong> and <strong>Rider</strong>.
          </p>
          <p>
            <strong>Merrimack</strong> (+0.46) is 1-1 and ahead of{" "}
            <strong>Niagara</strong>, since its games were at <strong>Siena</strong>{" "}
            and against <strong>Fairfield</strong>. <strong>Canisius</strong> is
            last at −1.60 after losing two at home.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1750, 2284,
          "Table of Metro teams by Conference Win Value, with every league game colored by difficulty. Siena leads at +1.27 (2-0) and Canisius is last at −1.60 (0-2).",
          "CWV: league wins above (or below) what a .500 Metro team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Siena and Fairfield Are the Only Two in the Top 200",
      body: (
        <>
          <p>
            <strong>Siena</strong> (106th) has the best résumé in the league, and{" "}
            <strong>Fairfield</strong> (136th) is second at 9-4. The next-best team,{" "}
            <strong>Niagara</strong>, is 235th.
          </p>
          <p>
            <strong>Merrimack</strong> (267th) and <strong>Iona</strong> (269th) are
            projected to finish second and third, but they&apos;re a combined 11-16.{" "}
            <strong>Canisius</strong> is last at 342nd.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1206,
          "Table of Metro teams ranked by True Win Value with actual and expected records. Siena 106th nationally at −1.6, Fairfield 136th nationally at −2.5 and Niagara 235th nationally at −4.9 lead. Canisius 342nd nationally at −7.7 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Metro tournament",
      heading: "Siena Leads, With Three Others Above 10%",
      body: (
        <>
          <p>
            <strong>Siena</strong> wins the Metro tournament in 41% of simulations,
            up from 9% on opening day and down from a peak of 52% on Dec. 14.
          </p>
          <p>
            <strong>Merrimack</strong> (25%), <strong>Iona</strong> (14%) and{" "}
            <strong>Fairfield</strong> (12%) are next. <strong>Quinnipiac</strong>{" "}
            was briefly the favorite in the second week of November and is down to
            2%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Metro team's chance to win the conference tournament over time, with Siena, Merrimack, Iona and Fairfield highlighted. Siena is at 41.0%. Merrimack is at 24.7%. Iona is at 14.5%. Fairfield is at 11.7%.",
          <>
            Chance to win the Metro tournament, from late October to today. Other
            teams as of December 27: <strong>Marist</strong> 2.3%,{" "}
            <strong>Quinnipiac</strong> 2.1%, <strong>Manhattan</strong> 1.8%,{" "}
            <strong>Saint Peter&apos;s</strong> 1.2%, <strong>Niagara</strong> 0.3%,{" "}
            <strong>Sacred Heart</strong> 0.2%, <strong>Rider</strong> 0.1% and{" "}
            <strong>Mount St. Mary&apos;s</strong> 0.1%. <strong>Canisius</strong>{" "}
            is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 16-Seed More Often Than Not",
      body: (
        <>
          <p>
            The Metro gets one bid in every simulation. Its champion is a 16-seed
            54% of the time, a 15-seed 32% and a 14-seed 12%.
          </p>
          <p>
            It depends on <strong>Siena</strong>. The <strong>Saints</strong>{" "}
            average a 14.7 seed when they make the field.{" "}
            <strong>Merrimack</strong>, <strong>Iona</strong> and{" "}
            <strong>Fairfield</strong> average between 15.8 and 15.9, and everyone
            else is a 16.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1248,
          "Table of Metro NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Siena 41%, Merrimack 25%, Iona 14%, Fairfield 12% and Marist 2%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The Median Team Ranks 28th of 32",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Siena</strong> would win that game 26% of the time, 26th among
            the 32 conferences&apos; best teams. <strong>Merrimack</strong> is next
            at 18%, and <strong>Iona</strong> and <strong>Fairfield</strong> are at
            14% and 13%.
          </p>
          <p>
            Nobody else is above 8%. The median Metro team is at 7%, 28th of 32
            conferences. <strong>Rider</strong> and <strong>Canisius</strong> are
            lowest at 2%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Metro highlighted next to the 11 conferences closest to it. The Metro runs from Siena at 26% to Canisius at 2%, with a median of 7%.",
          "Each logo is one team. The dashed line is the conference median. Metro highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "0-34 Against the Power Five",
      body: (
        <>
          <p>
            The Metro finished non-conference play at 56-90 (38%), 28th of 32
            conferences. Ten of the wins came against teams from outside Division I.
          </p>
          <p>
            It went 0-34 against the power five, including 0-13 against the Big
            East. <strong>Siena</strong> lost by three at Seton Hall on Nov. 28,
            92-89.
          </p>
          <p>
            <strong>Siena</strong> (8-4), <strong>Fairfield</strong> (8-3) and{" "}
            <strong>Manhattan</strong> (7-5) are the only teams that finished with
            winning records. <strong>Saint Peter&apos;s</strong> went 1-9.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3472,
          "Table of non-conference results by conference, expanded to show each Metro team. The Metro is 0-34 against power conferences and 56-56 (50%) against everyone else, with an average TWV of −4.63.",
          "Non-conference results against power and non-power opponents, Metro expanded by team. Games against other Metro teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Siena Has Four of the Ten Best Wins",
      figures: [
        fig(
          "11a-best-wins.webp", 1294, 1015,
          "Table of the Metro's ten best wins this season, led by Siena's 99-89 road win over Dayton",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Siena&apos;s</strong> win at Dayton is the best of the
                season, and the 50th-rated team would win that game 71.0% of the
                time. The <strong>Saints</strong> also beat St. Bonaventure (88.6%)
                and Princeton (93.4%) at home and won at Monmouth (93.5%).{" "}
                <strong>Niagara&apos;s</strong> 79-76 win at Duquesne is second
                (84.0%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1294, 1016,
          "Table of the Metro's ten biggest upsets this season, led by Niagara's 79-76 road win over Duquesne",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Niagara</strong> had an 8.2% chance at Duquesne, and{" "}
                <strong>Canisius</strong> had a 9.8% chance at Brown. Those are the
                two biggest upsets, and they belong to two of the league&apos;s
                lower-rated teams. Nine of the ten came on the road. The exception
                is <strong>Canisius&apos;</strong> home win over Mercyhurst (28.6%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1302, 1014,
          "Table of the Metro's ten worst losses this season, led by Niagara's 73-67 home loss to Morgan State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                All ten were at home, and the 50th-rated team would win each of them
                at least 98.8% of the time. <strong>Canisius</strong> has three,
                against <strong>Rider</strong>,{" "}
                <strong>Mount St. Mary&apos;s</strong> and Western Illinois.{" "}
                <strong>Niagara&apos;s</strong> 73-67 loss to Morgan State and the{" "}
                <strong>Canisius</strong> loss to <strong>Rider</strong> are tied
                for the worst at 99.5%.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Dec 29",
      matchups: [matchup("Siena", "Fairfield")],
      text: (
        <>
          <strong>Siena&apos;s</strong> first league game in more than three weeks
          is on the road against a contender. <strong>Fairfield</strong> wins 42% of
          the time at home.
        </>
      ),
    },
    {
      date: "Dec 29",
      matchups: [matchup("Iona", "Merrimack")],
      text: (
        <>
          The same day, 2nd plays 3rd. <strong>Merrimack</strong> wins 69% of the
          time at home.
        </>
      ),
    },
    {
      date: "Feb 7",
      matchups: [matchup("Siena", "Iona")],
      text: (
        <>
          <strong>Iona</strong> wins 44% of the time at home. The{" "}
          <strong>Gaels</strong> are at 23% in the first meeting on Jan. 1 at{" "}
          <strong>Siena</strong>.
        </>
      ),
    },
    {
      date: "Feb 11",
      matchups: [matchup("Siena", "Merrimack")],
      text: (
        <>
          <strong>Merrimack</strong> lost by three at <strong>Siena</strong> in
          December. It&apos;s a slight favorite in the rematch at home, at 52%.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Metro later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default metro20261227;
