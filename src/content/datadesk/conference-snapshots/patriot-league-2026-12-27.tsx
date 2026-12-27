// State of the Patriot League, December 27, 2026. Numbers and images are from
// the December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/patriot-
// league-2026-12-27.mjs. No CWV section: league play starts December 30. No
// bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/patriot-league/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Patriot League");

const matchup = matchupBuilder(
  { American: "american.png", Colgate: "colgate.png", "Boston University": "boston.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const patriotLeague20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Patriot League",
  conferenceSlug: "patriot-league",
  date: "2026-12-27",
  title: "Three Teams, 0.1 Wins Apart, Before Patriot League Play Starts",
  dek: "American, Boston University and Colgate are each between 39% and 42% to finish first. Boston University was at 14% two weeks ago.",
  description:
    "Where every Patriot League basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "American", "Army", "Boston University", "Bucknell", "Colgate", "Holy Cross",
    "Lafayette", "Lehigh", "Loyola Maryland", "Navy",
  ],
  stats: [
    {
      value: "0.1",
      label: "Projected wins separating the top three",
      note: "American at 13.3, Boston University and Colgate at 13.2",
    },
    {
      value: "40%",
      label: "Boston University's high to finish first, reached yesterday",
      note: "it opened at 3% and is at 39% today",
    },
    {
      value: "89%",
      label: "Chance one of the top three wins the conference tournament",
      note: "American 30%, Boston University 30% and Colgate 29%",
    },
    {
      value: "0-23",
      label: "Record against the power five",
      note: "59-55 against everyone else",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Nothing Separates the Top Three",
      body: (
        <>
          <p>
            <strong>American</strong> is projected to win 13.3 of 18 league games,
            and <strong>Boston University</strong> and <strong>Colgate</strong> are
            both at 13.2. Their odds to finish first are 42%, 39% and 39%, with ties
            included.
          </p>
          <p>
            <strong>Lehigh</strong> leads the Tea Tossers at 9.9, followed by{" "}
            <strong>Lafayette</strong> (9.1) and <strong>Bucknell</strong> (8.1).
          </p>
          <p>
            <strong>Army</strong> (6.6), <strong>Navy</strong> (6.3),{" "}
            <strong>Loyola Maryland</strong> (5.5) and <strong>Holy Cross</strong>{" "}
            (4.7) are at the bottom, and none of them finished first in the
            simulations often enough to register.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1390, 1142,
          "Box-and-whisker chart of projected Patriot League conference wins, with teams boxed into three tiers: John Hancocks (American, Boston University, Colgate), Tea Tossers (Lehigh, Lafayette, Bucknell) and Overtaxed (Army, Navy, Loyola Maryland, Holy Cross). Projected wins run from 13.3 for American to 4.7 for Holy Cross.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Boston University Joined Late",
      body: (
        <>
          <p>
            <strong>American</strong> opened at 59% and <strong>Colgate</strong> at
            39%, and the two have traded the lead six times.{" "}
            <strong>American</strong> peaked at 73% on Nov. 17. Its low was 40% on
            Dec. 25.
          </p>
          <p>
            <strong>Colgate</strong> has had the wildest ride. It was at 18% on Nov.
            23, jumped 33 points with wins over Hofstra and Vermont on back-to-back
            days and reached 61% on Dec. 12. It lost 69-48 at Iona that day and fell
            to 36%.
          </p>
          <p>
            <strong>Boston University</strong> opened at 3% and was still at 14% on
            Dec. 12. It went from 14% to 27% that night after winning by 26 at Maine
            while <strong>Colgate</strong> lost, and got to 40% yesterday.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2345, 1236,
          "Line chart of each Patriot League team's projected average finish from late October to December 27, with the same three tiers labeled at the right: John Hancocks (American, Boston University, Colgate), Tea Tossers (Lehigh, Lafayette, Bucknell) and Overtaxed (Army, Navy, Loyola Maryland, Holy Cross)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Patriot League team's chance to finish first, from late October to December 27, with American, Boston University and Colgate highlighted. American opens at 59%, peaks at 73% on November 17 and is at 41.9% now. Boston University opens at 3%, peaks at 40% on December 26 and is at 39.0% now. Colgate opens at 39%, peaks at 61% on December 12 and is at 38.6% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other seven teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Boston University and Lafayette Each Climb Three Spots",
      body: (
        <>
          <p>
            <strong>Boston University</strong> was projected 5th on November 1 and
            is now 2nd. <strong>Lafayette</strong> has gone from 8th to 5th.
          </p>
          <p>
            <strong>Navy</strong> has dropped four spots, from 4th to 8th.{" "}
            <strong>American</strong>, <strong>Colgate</strong> and{" "}
            <strong>Lehigh</strong> have been in the top four on every date.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1097,
          "Grid of team logos showing the projected Patriot League order on five dates from November 1 to December 27. American is 1st now. Boston University rises from 5th to 2nd; Navy falls from 4th to 8th.",
          "Projected order of finish on each date, best (1) to worst (10).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A Double Round Robin With Three Equally Hard Trips",
      body: (
        <>
          <p>
            Each of the ten teams plays the other nine at home and on the road. The
            top three have the easiest schedules since they don&apos;t have to play
            themselves. An average Patriot League team would win 9.5 games with any
            of theirs and 8.6 with <strong>Holy Cross&apos;s</strong>.
          </p>
          <p>
            <strong>American</strong>, <strong>Colgate</strong> and{" "}
            <strong>Boston University</strong> are equally hard to beat on the road.
            An average Patriot League team would win 17% of the time at each.{" "}
            <strong>Lehigh</strong> is next at 33%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 982,
          "Table of Patriot League schedule difficulty: expected wins for an average conference team and games by win-probability bucket. American has the easiest schedule at 9.5 expected wins and Holy Cross the hardest at 8.6.",
          "Expected wins for an average Patriot League team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Boston University Has the Best Résumé",
      body: (
        <>
          <p>
            <strong>Boston University</strong> is 9-4 and ranks 144th, ahead of{" "}
            <strong>American</strong> (186th) and <strong>Colgate</strong> (200th).
            Both of those teams are 7-7, and each lost all four of its games against
            the power five. <strong>Boston University</strong> played only one.
          </p>
          <p>
            <strong>Holy Cross</strong> is last at 354th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 996,
          "Table of Patriot League teams ranked by True Win Value with actual and expected records. Boston University 144th nationally at −2.7, American 186th nationally at −3.8 and Colgate 200th nationally at −4.0 lead. Holy Cross 354th nationally at −8.2 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Patriot League tournament",
      heading: "A Three-Way Split in March",
      body: (
        <>
          <p>
            <strong>American</strong> and <strong>Boston University</strong> each
            win the Patriot League tournament in 30% of simulations, and{" "}
            <strong>Colgate</strong> wins it in 29%. <strong>Lehigh</strong> (5%)
            and <strong>Lafayette</strong> (3%) are the only others above 2%.
          </p>
          <p>
            <strong>Colgate</strong> was the favorite at 46% on Dec. 8.{" "}
            <strong>Boston University</strong> opened at 5%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Patriot League team's chance to win the conference tournament over time, with American, Boston University and Colgate highlighted. American is at 30.0%. Boston University is at 30.0%. Colgate is at 28.7%.",
          <>
            Chance to win the Patriot League tournament, from late October to today.
            Other teams as of December 27: <strong>Lehigh</strong> 5.2%,{" "}
            <strong>Lafayette</strong> 3.0%, <strong>Bucknell</strong> 1.3%,{" "}
            <strong>Army</strong> 1.0%, <strong>Navy</strong> 0.6%,{" "}
            <strong>Loyola Maryland</strong> 0.1% and <strong>Holy Cross</strong>{" "}
            0.1%.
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
            The Patriot League gets one bid in every simulation. Its champion is a
            15-seed 54% of the time, a 16-seed 41% and a 14-seed 5%.
          </p>
          <p>
            It doesn&apos;t matter much which of the top three it is.{" "}
            <strong>Boston University</strong> averages a 15.1 seed when it makes
            the field, and <strong>American</strong> and <strong>Colgate</strong>{" "}
            both average a 15.4. Everybody else is a 16.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1038,
          "Table of Patriot League NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Boston University 30%, American 30%, Colgate 29%, Lehigh 5% and Lafayette 3%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The Top Three Are Even Here, Too",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>American</strong>, <strong>Boston University</strong> and{" "}
            <strong>Colgate</strong> would each win that game 21% of the time.
            That&apos;s 29th among the 32 conferences&apos; best teams.
          </p>
          <p>
            <strong>Lehigh</strong> is next at 10%. The median Patriot League team
            is at 7.1%, 27th of 32 conferences and about even with the Metro.{" "}
            <strong>Loyola Maryland</strong> and <strong>Holy Cross</strong> are
            lowest at 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Patriot League highlighted next to the 11 conferences closest to it. The Patriot League runs from American at 21% to Holy Cross at 3%, with a median of 7%.",
          "Each logo is one team. The dashed line is the conference median. Patriot League highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Only Boston University Is Above .500",
      body: (
        <>
          <p>
            The Patriot League finished non-conference play at 59-78 (43%), 23rd of
            32 conferences. Seventeen of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It went 0-23 against the power five, including 0-7 against the ACC and
            0-6 against the Big Ten.
          </p>
          <p>
            <strong>Boston University</strong> (9-4) is the only team with a winning
            record. <strong>American</strong>, <strong>Colgate</strong> and{" "}
            <strong>Navy</strong> are all 7-7, and <strong>Holy Cross</strong> is
            3-11.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3256,
          "Table of non-conference results by conference, expanded to show each Patriot League team. The Patriot League is 0-23 against power conferences and 59-55 (52%) against everyone else, with an average TWV of −5.50.",
          "Non-conference results against power and non-power opponents, Patriot League expanded by team. Games against other Patriot League teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Bucknell Beat Akron and Won at Hofstra",
      figures: [
        fig(
          "11a-best-wins.webp", 1301, 1016,
          "Table of the Patriot League's ten best wins this season, led by Bucknell's 53-49 home win over Akron",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Bucknell&apos;s</strong> 53-49 win over Akron on Nov. 17 is
                the best of the season, and the 50th-rated team would win that game
                82.9% of the time at home. <strong>Bucknell</strong> has three of
                the ten, more than any of the three favorites.{" "}
                <strong>Boston University&apos;s</strong> 65-60 win at Merrimack is
                second (88.3%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1298, 1019,
          "Table of the Patriot League's ten biggest upsets this season, led by Bucknell's 53-49 home win over Akron",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Bucknell</strong> has four of the ten, led by Akron (11.2%).{" "}
                <strong>Navy</strong> had a 13.0% chance against Penn and{" "}
                <strong>Holy Cross</strong> 13.4% at Dartmouth. Two different teams
                beat St. Thomas as underdogs: <strong>Army</strong> (16.3%) and{" "}
                <strong>Bucknell</strong> (22.3%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1299, 1017,
          "Table of the Patriot League's ten worst losses this season, led by Loyola Maryland's 63-61 neutral-site loss to Morgan State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Loyola Maryland&apos;s</strong> 63-61 loss to Morgan State
                on a neutral floor is the worst, a game the 50th-rated team would
                win 99.4% of the time. <strong>Army</strong> has three of the ten.
                None of the top three teams is on the list.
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
      matchups: [matchup("American", "Colgate")],
      text: (
        <>
          The first of six games among the top three. <strong>Colgate</strong> wins
          61% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("American", "Boston University")],
      text: (
        <>
          Ten days later, <strong>American</strong> is on the road against the other
          contender. <strong>Boston University</strong> wins 61% of the time at
          home.
        </>
      ),
    },
    {
      date: "Jan 18",
      matchups: [matchup("Boston University", "Colgate")],
      text: (
        <>
          Two days after hosting <strong>American</strong>,{" "}
          <strong>Boston University</strong> goes to <strong>Colgate</strong>, which
          wins 62% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 21",
      matchups: [matchup("Colgate", "American")],
      text: (
        <>
          The last of the six games. <strong>American</strong> wins 63% of the time
          at home, and first place may come down to it.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Patriot League later in the season. Until then,
      the live pages linked under each chart update every day.
    </p>
  ),
};

export default patriotLeague20261227;
