// State of the Sun Belt, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/sun-belt-2026-12-27.mjs.
// No bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/sun-belt/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Sun Belt");

const matchup = matchupBuilder(
  { "Arkansas State": "arkansas_state.png", "James Madison": "james_madison.png", "Old Dominion": "old_dominion.png", "Appalachian State": "appalachian_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const sunBelt20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Sun Belt",
  conferenceSlug: "sun-belt",
  date: "2026-12-27",
  title: "James Madison Is the Favorite in a Four-Team Sun Belt Race",
  dek: "James Madison finishes first in 51% of simulations. Arkansas State, Old Dominion and Appalachian State are all at 18% or better.",
  description:
    "Where every Sun Belt basketball team stands on December 27, 2026, one to two games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Appalachian State", "Arkansas State", "Coastal Carolina", "Georgia Southern",
    "Georgia State", "James Madison", "Louisiana", "Louisiana Tech", "Marshall",
    "Old Dominion", "South Alabama", "Southern Miss", "Troy", "UL Monroe",
  ],
  stats: [
    {
      value: "51%",
      label: "James Madison finishes first",
      note: "ties included; it was 34% on Dec. 7",
    },
    {
      value: "1.5",
      label: "Projected wins between 1st and 4th",
      note: "James Madison at 13.4 of 18, Appalachian State at 11.9",
    },
    {
      value: "35% → 0.2%",
      label: "Troy's odds to finish first",
      note: "opening day to today; it was the favorite on Oct. 31",
    },
    {
      value: "0-28",
      label: "Record against the power five",
      note: "91-56 against everyone else",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Four Black Belts Within a Game and a Half",
      body: (
        <>
          <p>
            <strong>James Madison</strong> is projected to win 13.4 of 18 league
            games and <strong>Arkansas State</strong> 12.9.{" "}
            <strong>Old Dominion</strong> and <strong>Appalachian State</strong> are
            tied at 11.9.
          </p>
          <p>
            <strong>Marshall</strong> (10.7) and <strong>Louisiana Tech</strong>{" "}
            (10.6) are close behind as the Brown Belts.{" "}
            <strong>Georgia State</strong> (9.2), <strong>Coastal Carolina</strong>{" "}
            (9.0) and <strong>Louisiana</strong> (7.9) are in the middle.
          </p>
          <p>
            <strong>Troy</strong> (7.1), <strong>South Alabama</strong> (6.8) and{" "}
            <strong>Southern Miss</strong> (6.3) are next, and{" "}
            <strong>UL Monroe</strong> (4.3) and <strong>Georgia Southern</strong>{" "}
            (3.9) are the White Belts.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1910, 1142,
          "Box-and-whisker chart of projected Sun Belt conference wins, with teams boxed into five tiers: Black Belts (James Madison, Arkansas State, Old Dominion, Appalachian State), Brown Belts (Marshall, Louisiana Tech), Green Belts (Georgia State, Coastal Carolina, Louisiana), Yellow Belts (Troy, South Alabama, Southern Miss) and White Belts (UL Monroe, Georgia Southern). Projected wins run from 13.4 for James Madison to 3.9 for Georgia Southern.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Everybody Has Had a Turn Chasing James Madison",
      body: (
        <>
          <p>
            <strong>James Madison</strong> has led since Nov. 11 and was at 58% on
            Nov. 29. Losses at Elon and at home to Longwood took it down to 34% on
            Dec. 7. It went from 36% to 53% on Dec. 19, when it won by 28 at{" "}
            <strong>Southern Miss</strong>.
          </p>
          <p>
            <strong>Marshall</strong> was at 25% that morning, lost 75-69 at{" "}
            <strong>Louisiana</strong> and fell to 6%.{" "}
            <strong>Louisiana Tech</strong> dropped from 13% to 3% the same day
            after a home loss to <strong>Appalachian State</strong>.
          </p>
          <p>
            <strong>Arkansas State</strong> is at 34% now, up from 14% on Dec. 16.{" "}
            <strong>Troy</strong> opened at 35% and is below 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2315, 1236,
          "Line chart of each Sun Belt team's projected average finish from late October to December 27, with the same five tiers labeled at the right: Black Belts (James Madison, Arkansas State, Old Dominion, Appalachian State), Brown Belts (Marshall, Louisiana Tech), Green Belts (Georgia State, Coastal Carolina, Louisiana), Yellow Belts (Troy, South Alabama, Southern Miss) and White Belts (UL Monroe, Georgia Southern)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Sun Belt team's chance to finish first, from late October to December 27, with James Madison, Arkansas State, Old Dominion, Appalachian State and Marshall highlighted. James Madison opens at 39%, peaks at 58% on November 29 and is at 50.6% now. Arkansas State opens at 27%, peaks at 40% on November 7 and is at 33.9% now. Old Dominion opens at 7%, peaks at 30% on December 7 and is at 19.1% now. Appalachian State opens at 2%, peaks at 26% on December 14 and is at 18.0% now. Marshall opens at 3%, peaks at 25% on December 19 and is at 6.7% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other nine teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1123, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Troy Falls From 1st to 10th",
      body: (
        <>
          <p>
            <strong>Troy</strong> has dropped nine spots since November 1, the most
            in the league. <strong>Southern Miss</strong> is down six, from 6th to
            12th.
          </p>
          <p>
            <strong>Appalachian State</strong> (10th to 4th) and{" "}
            <strong>Louisiana Tech</strong> (12th to 6th) have each climbed six.{" "}
            <strong>James Madison</strong> has been 1st on every date since November
            15.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1433,
          "Grid of team logos showing the projected Sun Belt order on five dates from November 1 to December 27. James Madison is 1st now. Appalachian State rises from 10th to 4th; Troy falls from 1st to 10th.",
          "Projected order of finish on each date, best (1) to worst (14).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Six Opponents Twice, Six Once and One Not at All",
      body: (
        <>
          <p>
            Each team plays six league opponents twice, six once and skips one.{" "}
            <strong>James Madison</strong>, <strong>Old Dominion</strong>,{" "}
            <strong>Appalachian State</strong> and <strong>Marshall</strong> all
            play each other twice, while <strong>Arkansas State</strong> plays each
            of them only once.
          </p>
          <p>
            That makes a big difference. An average Sun Belt team would win 9.9 of
            18 games with <strong>Arkansas State&apos;s</strong> schedule and 8.7
            with <strong>James Madison&apos;s</strong>.{" "}
            <strong>Georgia Southern</strong> has the hardest at 7.7.
          </p>
          <p>
            The toughest trip is to <strong>James Madison</strong>, where an average
            Sun Belt team would win 16% of the time.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1248,
          "Table of Sun Belt schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Arkansas State has the easiest schedule at 9.9 expected wins and Georgia Southern the hardest at 7.7.",
          "Expected wins for an average Sun Belt team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Coastal Carolina and James Madison Have the Best Starts",
      body: (
        <>
          <p>
            <strong>Coastal Carolina</strong> (+0.85) and{" "}
            <strong>James Madison</strong> (+0.82) are both 2-0.{" "}
            <strong>Coastal Carolina</strong> won at{" "}
            <strong>Georgia Southern</strong> and at <strong>Troy</strong>.{" "}
            <strong>Arkansas State</strong> (+0.53) is also 2-0, but both of its
            wins were at home.
          </p>
          <p>
            <strong>Appalachian State</strong> (+0.66) is 1-0 after winning at{" "}
            <strong>Louisiana Tech</strong>.
          </p>
          <p>
            <strong>Troy</strong> (−1.13), <strong>Georgia Southern</strong> (−1.00)
            and <strong>South Alabama</strong> (−0.56) are all 0-2.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1868, 2130,
          "Table of Sun Belt teams by Conference Win Value, with every league game colored by difficulty. Coastal Carolina leads at +0.85 (2-0) and Troy is last at −1.13 (0-2).",
          "CWV: league wins above (or below) what a .500 Sun Belt team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Four Teams Between 102nd and 130th",
      body: (
        <>
          <p>
            <strong>Old Dominion</strong> (102nd) and{" "}
            <strong>Arkansas State</strong> (104th) are just ahead of{" "}
            <strong>Appalachian State</strong> (126th) and{" "}
            <strong>James Madison</strong> (130th). <strong>James Madison</strong>{" "}
            is the highest-rated of the four at 118th, but its home losses to Miami
            (OH) and Longwood hurt.
          </p>
          <p>
            <strong>Louisiana Tech</strong> (148th) is next.{" "}
            <strong>Georgia Southern</strong> is last at 357th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1276,
          "Table of Sun Belt teams ranked by True Win Value with actual and expected records. Old Dominion 102nd nationally at −1.5, Arkansas State 104th nationally at −1.6 and Appalachian State 126th nationally at −2.3 lead. Georgia Southern 357th nationally at −8.4 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Sun Belt tournament",
      heading: "James Madison Has Almost Double Anyone Else's Odds",
      body: (
        <>
          <p>
            <strong>James Madison</strong> wins the Sun Belt tournament in 36% of
            simulations. <strong>Arkansas State</strong> and{" "}
            <strong>Old Dominion</strong> are both at 19%, followed by{" "}
            <strong>Appalachian State</strong> (14%) and <strong>Marshall</strong>{" "}
            (7%).
          </p>
          <p>
            <strong>Appalachian State</strong> opened at 2% and was as high as 20%
            on Dec. 15. <strong>Troy</strong> opened at 27% and is close to zero.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Sun Belt team's chance to win the conference tournament over time, with James Madison, Arkansas State, Old Dominion, Appalachian State and Marshall highlighted. James Madison is at 35.6%. Arkansas State is at 18.9%. Old Dominion is at 18.9%. Appalachian State is at 13.6%. Marshall is at 7.0%.",
          <>
            Chance to win the Sun Belt tournament, from late October to today. Other
            teams as of December 27: <strong>Louisiana Tech</strong> 3.0%,{" "}
            <strong>Georgia State</strong> 1.2%, <strong>Coastal Carolina</strong>{" "}
            1.2%, <strong>Louisiana</strong> 0.4%, <strong>Troy</strong> 0.1% and{" "}
            <strong>South Alabama</strong> 0.1%. <strong>UL Monroe</strong>,{" "}
            <strong>Southern Miss</strong> and <strong>Georgia Southern</strong> are
            at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Most Likely a 14-Seed",
      body: (
        <>
          <p>
            The Sun Belt gets one bid in every simulation. Its champion is a 14-seed
            52% of the time and a 15-seed 35%, with about a one-in-ten chance at a
            13.
          </p>
          <p>
            <strong>James Madison</strong> and <strong>Old Dominion</strong> both
            average a 14.1 seed when they make the field, and{" "}
            <strong>Arkansas State</strong> and <strong>Appalachian State</strong>{" "}
            both average a 14.4.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1318,
          "Table of Sun Belt NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: James Madison 36%, Old Dominion 19%, Arkansas State 19%, Appalachian State 14% and Marshall 7%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "James Madison Leads a Group of Four Above 30%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>James Madison</strong> would win that game 41% of the time, 20th
            among the 32 conferences&apos; best teams. <strong>Old Dominion</strong>{" "}
            (34%), <strong>Arkansas State</strong> (32%) and{" "}
            <strong>Appalachian State</strong> (30%) are next.
          </p>
          <p>
            The median Sun Belt team is at 17%, 17th of 32 conferences and between
            the Big West and SoCon. <strong>UL Monroe</strong> is lowest at 4%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Sun Belt highlighted next to the 11 conferences closest to it. The Sun Belt runs from James Madison at 41% to UL Monroe at 4%, with a median of 17%.",
          "Each logo is one team. The dashed line is the conference median. Sun Belt highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Winless in 28 Tries Against the Power Five",
      body: (
        <>
          <p>
            The Sun Belt is 91-84 (52%) in non-conference games, 17th of 32
            conferences. Twenty-five of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 0-28 against the power five, including 0-11 against the SEC and
            0-9 against the ACC. <strong>James Madison</strong> lost by nine at
            Kentucky.
          </p>
          <p>
            <strong>Arkansas State</strong> (10-3) and <strong>Old Dominion</strong>{" "}
            (9-3) have the best records. <strong>UL Monroe</strong> (2-10) and{" "}
            <strong>Louisiana</strong> (3-8) have the worst.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3544,
          "Table of non-conference results by conference, expanded to show each Sun Belt team. The Sun Belt is 0-28 against power conferences and 91-56 (62%) against everyone else, with an average TWV of −3.78.",
          "Non-conference results against power and non-power opponents, Sun Belt expanded by team. Games against other Sun Belt teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Appalachian State Has Three of the Best Wins",
      figures: [
        fig(
          "11a-best-wins.webp", 1300, 1015,
          "Table of the Sun Belt's ten best wins this season, led by Appalachian State's 66-60 road win over Charlotte",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Appalachian State</strong> has the top two, a 66-60 win at
                Charlotte (65.9%) and a 76-66 win over Akron on a neutral floor
                (75.7%), plus its league win at <strong>Louisiana Tech</strong>.{" "}
                <strong>James Madison</strong> is third and fourth with wins at
                Towson (81.9%) and Delaware (83.3%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1298, 1017,
          "Table of the Sun Belt's ten biggest upsets this season, led by Georgia Southern's 86-79 road win over Houston Christian",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Georgia Southern&apos;s</strong> 86-79 win at Houston
                Christian (16.8%) and <strong>UL Monroe&apos;s</strong> 58-56 win at{" "}
                <strong>Louisiana</strong> (17.2%) are almost even at the top.{" "}
                <strong>Georgia Southern</strong>,{" "}
                <strong>Appalachian State</strong> and{" "}
                <strong>South Alabama</strong> have two each.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1299, 1015,
          "Table of the Sun Belt's ten worst losses this season, led by Louisiana's 58-56 home loss to UL Monroe",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                That <strong>UL Monroe</strong> win is also the league&apos;s worst
                loss, since the 50th-rated team would win at home against{" "}
                <strong>UL Monroe</strong> 98.9% of the time.{" "}
                <strong>Georgia Southern</strong> has three of the ten.{" "}
                <strong>James Madison&apos;s</strong> 81-79 home loss to Longwood
                (96.8%) is the only one by a Black Belt.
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
      matchups: [matchup("Arkansas State", "James Madison")],
      text: (
        <>
          The top two are both 2-0, and this is their only meeting.{" "}
          <strong>James Madison</strong> wins 70% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("Old Dominion", "James Madison")],
      text: (
        <>
          The first of two games between them. <strong>James Madison</strong> wins
          68% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Arkansas State", "Old Dominion")],
      text: (
        <>
          Another contender <strong>Arkansas State</strong> sees only once.{" "}
          <strong>Old Dominion</strong> wins 65% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 26",
      matchups: [matchup("James Madison", "Appalachian State")],
      text: (
        <>
          <strong>James Madison&apos;s</strong> last game against a contender is a
          coin flip, with <strong>Appalachian State</strong> at 50% at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Sun Belt later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default sunBelt20261227;
