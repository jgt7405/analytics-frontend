// State of the Big Sky, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/big-sky-2026-12-27.mjs.
// No bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/big-sky/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Big Sky");

const matchup = matchupBuilder(
  { "Portland State": "portland_state.png", "Montana State": "montana_state.png", Idaho: "idaho.png", Montana: "montana.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const bigSky20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Big Sky",
  conferenceSlug: "big-sky",
  date: "2026-12-27",
  title: "Montana State on Top, Portland State Closing and Six Teams Stuck Together",
  dek: "Montana State has led the projections every day of the season, but an 0-1 start and a 2-0 one for Portland State have turned a runaway into a race.",
  description:
    "Where every Big Sky basketball team stands on December 27, 2026, after the first weekend of league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Eastern Washington", "Idaho", "Idaho State", "Montana", "Montana State",
    "Northern Arizona", "Northern Colorado", "Portland State", "Southern Utah",
    "Utah Tech", "Weber State",
  ],
  stats: [
    {
      value: "67%",
      label: "Montana State finishes first",
      note: "ties included; it was 93% on Dec. 1 and 55% on Dec. 20",
    },
    {
      value: "41%",
      label: "Portland State finishes first",
      note: "up from 3% on Nov. 12",
    },
    {
      value: "0.9",
      label: "Projected wins separating 3rd place from 8th",
      note: "Idaho at 10.8, Utah Tech at 9.9",
    },
    {
      value: "41%",
      label: "Non-conference win percentage",
      note: "53-76; 1-23 against the power five",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two Teams Clear of the Field and Six Teams of Mosquito Bait",
      body: (
        <>
          <p>
            <strong>Montana State</strong> is projected to win 15.3 of 20 league
            games and <strong>Portland State</strong> 14.5. Nobody else is above
            10.8.
          </p>
          <p>
            Then comes the Mosquito Bait: six teams between 9.9 and 10.8 projected
            wins. <strong>Idaho</strong>, <strong>Northern Arizona</strong>,{" "}
            <strong>Montana</strong>, <strong>Northern Colorado</strong>,{" "}
            <strong>Eastern Washington</strong> and <strong>Utah Tech</strong> each
            have between a 1% and 3% chance to finish first, and their order could
            change every week.
          </p>
          <p>
            <strong>Idaho State</strong> (6.5) and <strong>Weber State</strong>{" "}
            (6.4) have Lost the Map, with <strong>Southern Utah</strong> (5.1) on
            its own at the bottom.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1520, 1142,
          "Box-and-whisker chart of projected Big Sky conference wins, with teams boxed into five tiers: Glamping (Montana State), S'mores (Portland State), Mosquito Bait (Idaho, Northern Arizona, Montana, Northern Colorado, Eastern Washington, Utah Tech), Lost the Map (Idaho State, Weber State) and Eaten (Southern Utah). Projected wins run from 15.3 for Montana State to 5.1 for Southern Utah.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Montana State Has Led All Season, but Not Comfortably",
      body: (
        <>
          <p>
            <strong>Montana State</strong> opened at 70% to finish first and climbed
            to 93% on Dec. 1. The <strong>Bobcats</strong> then opened league play
            with an 80-61 loss at <strong>Northern Arizona</strong> on Dec. 5, which
            cut them from 88% to 70% overnight.
          </p>
          <p>
            <strong>Portland State</strong> won its first two league games the same
            week, over <strong>Eastern Washington</strong> and{" "}
            <strong>Idaho</strong>. The <strong>Vikings</strong> went from 18% to
            39% after the second one and peaked at 51% on Dec. 14.
          </p>
          <p>
            <strong>Montana State</strong> has a little more room now. An 82-55 home
            win over North Dakota on Dec. 20 moved the <strong>Bobcats</strong> from
            55% to 69%, and it&apos;s 67% to 41% today.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2331, 1234,
          "Line chart of each Big Sky team's projected average finish from late October to December 27, with the same five tiers labeled at the right: Glamping (Montana State), S'mores (Portland State), Mosquito Bait (Idaho, Northern Arizona, Montana, Northern Colorado, Eastern Washington, Utah Tech), Lost the Map (Idaho State, Weber State) and Eaten (Southern Utah)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Big Sky team's chance to finish first, from late October to December 27, with Montana State and Portland State highlighted. Montana State opens at 70%, peaks at 93% on December 1 and is at 66.6% now. Portland State opens at 9%, peaks at 51% on December 14 and is at 41.2% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other nine teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Northern Arizona Climbs Seven Spots While Eastern Washington Sinks",
      body: (
        <>
          <p>
            <strong>Northern Arizona</strong> was projected 10th on November 1 and
            is now 3rd, the biggest climb in the league.{" "}
            <strong>Portland State</strong> and <strong>Idaho</strong> have each
            moved up two spots.
          </p>
          <p>
            <strong>Eastern Washington</strong> opened as the closest challenger to{" "}
            <strong>Montana State</strong> and has fallen from 2nd to 7th.{" "}
            <strong>Southern Utah</strong> has dropped four spots to last.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1181,
          "Grid of team logos showing the projected Big Sky order on five dates from November 1 to December 27. Montana State is 1st now. Northern Arizona rises from 10th to 3rd; Eastern Washington falls from 2nd to 7th.",
          "Projected order of finish on each date, best (1) to worst (11).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Everyone Plays Everyone Twice",
      body: (
        <>
          <p>
            Each of the eleven teams plays the other ten at home and on the road, so
            the gaps between schedules are small. The best teams get the easiest
            ones because they don&apos;t have to play themselves.
          </p>
          <p>
            An average Big Sky team would win 10.6 games with{" "}
            <strong>Montana State&apos;s</strong> schedule, 10.4 with{" "}
            <strong>Portland State&apos;s</strong> and 9.6 with{" "}
            <strong>Weber State&apos;s</strong>.
          </p>
          <p>
            The hardest game in the league is at <strong>Montana State</strong>,
            where an average Big Sky team would win 13% of the time. Even at home,
            that team would beat the <strong>Bobcats</strong> only 29% of the time.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1051,
          "Table of Big Sky schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Montana State has the easiest schedule at 10.6 expected wins and Weber State the hardest at 9.6.",
          "Expected wins for an average Big Sky team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Portland State and Northern Colorado Have the Best Starts",
      body: (
        <>
          <p>
            CWV measures league results only, and it&apos;s early: nobody has played
            more than two games. <strong>Portland State</strong> (+0.92) and{" "}
            <strong>Northern Colorado</strong> (+0.87) are both 2-0, and both did it
            at home against <strong>Idaho</strong> and{" "}
            <strong>Eastern Washington</strong>.
          </p>
          <p>
            <strong>Montana</strong> is 1-0 with a road win at{" "}
            <strong>Northern Arizona</strong>, worth +0.65.{" "}
            <strong>Utah Tech</strong> is also 2-0, but against weaker opponents
            (+0.41).
          </p>
          <p>
            <strong>Southern Utah</strong> is at −1.61 after losing two home games
            to <strong>Idaho State</strong> and <strong>Weber State</strong>.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1512, 2284,
          "Table of Big Sky teams by Conference Win Value, with every league game colored by difficulty. Portland State leads at +0.92 (2-0) and Southern Utah is last at −1.61 (0-2).",
          "CWV: league wins above (or below) what a .500 Big Sky team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Portland State and Montana State Are Side by Side",
      body: (
        <>
          <p>
            <strong>Portland State</strong> (135th) and{" "}
            <strong>Montana State</strong> (137th) have nearly identical résumés.
            Each is 2.5 wins short of what the 50th-rated team would be expected to
            have against the same schedule.
          </p>
          <p>
            <strong>Northern Arizona</strong> is third in the league at 176th
            despite a 5-8 record. The <strong>Lumberjacks</strong> have lost to four
            power-five teams, including a 78-77 game at Kentucky.
          </p>
          <p>
            <strong>Eastern Washington</strong> is 299th, and{" "}
            <strong>Southern Utah</strong> is last at 345th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1066,
          "Table of Big Sky teams ranked by True Win Value with actual and expected records. Portland State 135th nationally at −2.5, Montana State 137th nationally at −2.5 and Northern Arizona 176th nationally at −3.5 lead. Southern Utah 345th nationally at −7.9 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big Sky tournament",
      heading: "Montana State Wins the Tournament About Half the Time",
      body: (
        <>
          <p>
            <strong>Montana State</strong> wins the Big Sky tournament in 48% of
            simulations. The <strong>Bobcats</strong> opened at 39% and peaked at
            59% on Dec. 2.
          </p>
          <p>
            <strong>Portland State</strong> is at 26%, up from 11% on opening day.{" "}
            <strong>Idaho</strong> (8%) and <strong>Eastern Washington</strong> (5%)
            are next. <strong>Eastern Washington</strong> opened at 22%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Big Sky team's chance to win the conference tournament over time, with Montana State and Portland State highlighted. Montana State is at 47.5%. Portland State is at 25.6%.",
          <>
            Chance to win the Big Sky tournament, from late October to today. Other
            teams as of December 27: <strong>Idaho</strong> 7.6%,{" "}
            <strong>Eastern Washington</strong> 5.2%,{" "}
            <strong>Northern Arizona</strong> 4.2%, <strong>Montana</strong> 4.1%,{" "}
            <strong>Utah Tech</strong> 3.1%, <strong>Northern Colorado</strong>{" "}
            2.0%, <strong>Weber State</strong> 0.4%, <strong>Southern Utah</strong>{" "}
            0.2% and <strong>Idaho State</strong> 0.1%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "One Bid, Most Likely a 15-Seed",
      body: (
        <>
          <p>
            The Big Sky gets exactly one bid in every simulation. Its champion is a
            15-seed 43% of the time, a 16-seed 28% and a 14-seed 26%, with a 13-seed
            in the other 3%.
          </p>
          <p>
            It matters who wins. <strong>Montana State</strong> averages a 14.5 seed
            when it makes the field and <strong>Portland State</strong> a 14.8.
            Every other team averages 15.8 or worse.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1108,
          "Table of Big Sky NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Montana State 48%, Portland State 26%, Idaho 8%, Eastern Washington 5% and Northern Arizona 4%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Montana State Stands Out, but the Middle Is Thin",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Montana State</strong> would win that game 39% of the time, 21st
            among the 32 conferences&apos; best teams.{" "}
            <strong>Portland State</strong> is next at 27%, and nobody else is above
            17%.
          </p>
          <p>
            The median Big Sky team is at 13%, 20th of 32 conferences and just ahead
            of the Summit League and UAC. <strong>Idaho State</strong>,{" "}
            <strong>Weber State</strong> and <strong>Southern Utah</strong> are all
            at 6%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Big Sky highlighted next to the 11 conferences closest to it. The Big Sky runs from Montana State at 39% to Weber State at 6%, with a median of 13%.",
          "Each logo is one team. The dashed line is the conference median. Big Sky highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "One Power-Five Win in 24 Tries",
      body: (
        <>
          <p>
            The Big Sky is 53-76 (41%) in non-conference games. Thirty-three of the
            wins came against teams from outside Division I, so the league is 20-76
            against Division I opponents.
          </p>
          <p>
            It is 1-23 against the power five. <strong>Eastern Washington</strong>{" "}
            has the one win, 71-67 at Utah on Nov. 17.
          </p>
          <p>
            <strong>Portland State</strong> and <strong>Montana State</strong>, both
            7-5, are the only teams with winning records.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3328,
          "Table of non-conference results by conference, expanded to show each Big Sky team. The Big Sky is 1-23 against power conferences and 52-53 (50%) against everyone else, with an average TWV of −4.04.",
          "Non-conference results against power and non-power opponents, Big Sky expanded by team. Games against other Big Sky teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Portland State Has the Best Wins, and Southern Utah the Worst Losses",
      figures: [
        fig(
          "11a-best-wins.webp", 1305, 1016,
          "Table of the Big Sky's ten best wins this season, led by Portland State's 84-68 road win over San Francisco",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Portland State</strong> owns the top two: 84-68 at San
                Francisco, a game the 50th-rated team would win 80.8% of the time,
                and 85-80 at Southern Illinois (83.1%).{" "}
                <strong>Eastern Washington&apos;s</strong> win at Utah is third
                (83.4%). <strong>Northern Arizona&apos;s</strong> 80-61 win over{" "}
                <strong>Montana State</strong> (88.2%) is the best league result.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1300, 1017,
          "Table of the Big Sky's ten biggest upsets this season, led by Weber State's 76-75 home win over Washington State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Weber State</strong> had a 22.4% chance against Washington
                State on Dec. 9 and won 76-75. <strong>Eastern Washington</strong>{" "}
                was at 24.4% for its win at Utah. Three of the ten are road wins in
                the first week of league play: <strong>Montana</strong> at{" "}
                <strong>Northern Arizona</strong>, and <strong>Weber State</strong>{" "}
                and <strong>Idaho State</strong> at <strong>Southern Utah</strong>.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1344, 1010,
          "Table of the Big Sky's ten worst losses this season, led by Southern Utah's 78-77 home loss to Weber State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Southern Utah</strong> has the top two, both in league play.
                It lost at home to <strong>Weber State</strong> by one and to{" "}
                <strong>Idaho State</strong> by 16, games the 50th-rated team would
                win 98.6% of the time. <strong>Montana</strong> is third for a 65-58
                home loss to South Dakota (97.2%).
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Dec 31",
      matchups: [matchup("Portland State", "Montana State")],
      text: (
        <>
          The top two meet right away. <strong>Montana State</strong> wins 73% of
          the time at home, and a loss would leave the <strong>Bobcats</strong> 0-2.
        </>
      ),
    },
    {
      date: "Jan 28",
      matchups: [matchup("Portland State", "Idaho")],
      text: (
        <>
          A real test for <strong>Portland State</strong> against the best of the
          Mosquito Bait tier. It&apos;s close to even, with <strong>Idaho</strong>{" "}
          winning 48% of the time.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Montana State", "Portland State")],
      text: (
        <>
          The rematch is a coin flip: <strong>Portland State</strong> wins 49% of
          the time at home.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("Montana State", "Montana")],
      text: (
        <>
          The rivalry game comes late in the season. <strong>Montana</strong> wins
          29% of the time at home, compared with 13% in Bozeman on Jan. 23.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big Sky later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default bigSky20261227;
