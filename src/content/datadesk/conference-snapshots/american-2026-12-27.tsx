// State of the American, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/american-2026-12-27.mjs.
// No CWV section: league play starts December 30. If the data refreshes before
// publishing, recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/american/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "American");

const matchup = matchupBuilder(
  { Memphis: "memphis.png", "South Florida": "south_florida.png", "Wichita State": "wichita_state.png", Tulsa: "tulsa.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const american20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "American",
  conferenceSlug: "american",
  date: "2026-12-27",
  title: "Memphis and Wichita State Are in a Dead Heat, and a Second Bid Is in Play",
  dek: "Wichita State led the projections for most of two months. A one-point loss on December 21 let Memphis pull even, and Tulsa isn't far behind.",
  description:
    "Where every American basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Charlotte", "East Carolina", "Florida Atlantic", "Memphis", "North Texas",
    "Rice", "South Florida", "Temple", "Tulane", "Tulsa", "UAB", "UTSA",
    "Wichita State",
  ],
  stats: [
    {
      value: "50%",
      label: "Memphis finishes first",
      note: "ties included; Wichita State is at 47% and Tulsa at 19%",
    },
    {
      value: "24%",
      label: "Chance the American gets two or more NCAA bids",
      note: "1.25 projected bids, up from 1.05 on opening day",
    },
    {
      value: "5-12",
      label: "Record against the power five",
      note: "four of the five wins are by Memphis, including Iowa State and Louisville",
    },
    {
      value: "31%",
      label: "Median team's chance to beat the 100th-rated team",
      note: "10th of 32 conferences, just behind the WCC (33%)",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two Teams Tied at 13.9 Wins, With Tulsa in Range",
      body: (
        <>
          <p>
            <strong>Memphis</strong> and <strong>Wichita State</strong> are both
            projected to win 13.9 of 18 league games. <strong>Tulsa</strong> (12.5)
            is 1.4 wins back and finishes first in 19% of simulations.
          </p>
          <p>
            <strong>South Florida</strong> (11.0) and <strong>Charlotte</strong>{" "}
            (10.9) are the outside threats, at 6% and 5% to finish first. Below
            them, <strong>Temple</strong>, <strong>North Texas</strong> and{" "}
            <strong>Rice</strong> are in the Middle Seat, packed between 8.2 and 9.3
            wins.
          </p>
          <p>
            Four Overbooked teams follow, from <strong>Florida Atlantic</strong>{" "}
            (6.9) to <strong>East Carolina</strong> (5.2). <strong>UTSA</strong> is
            alone at the bottom with 3.5 projected wins.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1780, 1144,
          "Box-and-whisker chart of projected American conference wins, with teams boxed into six tiers: Private Jet (Memphis, Wichita State), Upgraded (Tulsa), Extra Legroom (South Florida, Charlotte), Middle Seat (Temple, North Texas, Rice), Overbooked (Florida Atlantic, Tulane, UAB, East Carolina) and Lost Bag (UTSA). Projected wins run from 13.9 for Memphis to 3.5 for UTSA.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "A One-Point Loss Erased Wichita State's Lead",
      body: (
        <>
          <p>
            <strong>Wichita State</strong> opened at 51% to finish first, with{" "}
            <strong>Memphis</strong> at 22%. <strong>Memphis</strong> closed most of
            that gap by beating Louisville 98-78 on Nov. 15, which moved the{" "}
            <strong>Tigers</strong> from 27% to 44% overnight.
          </p>
          <p>
            The <strong>Shockers</strong> pulled away again in December and peaked
            at 70% on Dec. 11. Then came an 80-79 home loss to Jacksonville State on
            Dec. 21. Their odds fell from 68% to 54% by the next morning, while{" "}
            <strong>Memphis</strong> went from 36% to 45%.
          </p>
          <p>
            <strong>Memphis</strong> is now ahead by a hair, 50% to 47%.{" "}
            <strong>Tulsa</strong> has been the quiet climber: 2% on Nov. 26, 19%
            today.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2341, 1236,
          "Line chart of each American team's projected average finish from late October to December 27, with the same six tiers labeled at the right: Private Jet (Memphis, Wichita State), Upgraded (Tulsa), Extra Legroom (South Florida, Charlotte), Middle Seat (Temple, North Texas, Rice), Overbooked (Florida Atlantic, Tulane, UAB, East Carolina) and Lost Bag (UTSA)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each American team's chance to finish first, from late October to December 27, with Memphis, Wichita State and Tulsa highlighted. Memphis opens at 22%, peaks at 54% on November 28 and is at 49.7% now. Wichita State opens at 51%, peaks at 70% on December 11 and is at 47.1% now. Tulsa opens at 14%, peaks at 20% on December 22 and is at 19.4% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other ten teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Rice Rises Five Spots While South Florida Slips",
      body: (
        <>
          <p>
            <strong>Rice</strong> was projected last on November 1 and is now 8th.{" "}
            <strong>Memphis</strong> and <strong>Charlotte</strong> have each
            climbed two spots, to 1st and 5th.
          </p>
          <p>
            <strong>South Florida</strong> has gone the other way, from 2nd to 4th.
            The top five have been the same five teams since December 1, only in a
            different order.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1348,
          "Grid of team logos showing the projected American order on five dates from November 1 to December 27. Memphis is 1st now. Rice rises from 13th to 8th; South Florida falls from 2nd to 4th.",
          "Projected order of finish on each date, best (1) to worst (13).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Wichita State Has One of the Hardest Draws, and Tulsa an Easier One",
      body: (
        <>
          <p>
            Each team plays 18 league games: six opponents twice and the other six
            once. An average American team would win 9.0 games with{" "}
            <strong>Memphis&apos;s</strong> schedule but only 8.6 with{" "}
            <strong>Wichita State&apos;s</strong>. The <strong>Shockers</strong>{" "}
            play <strong>Memphis</strong>, <strong>Tulsa</strong>,{" "}
            <strong>South Florida</strong> and <strong>Charlotte</strong> twice
            each.
          </p>
          <p>
            <strong>Tulsa</strong> (9.3) has the friendliest schedule of the top
            five, partly because it sees <strong>Memphis</strong> only once.{" "}
            <strong>South Florida</strong> has the hardest in the league (8.4).
          </p>
          <p>
            The toughest trip is to <strong>Wichita State</strong>, where an average
            American team would win 11% of the time. At <strong>Memphis</strong>{" "}
            it&apos;s 13%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1182,
          "Table of American schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Rice has the easiest schedule at 9.8 expected wins and South Florida the hardest at 8.4.",
          "Expected wins for an average American team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Memphis Has the Only Résumé Above the Bubble Line",
      body: (
        <>
          <p>
            <strong>Memphis</strong> is 8-5, but against a schedule hard enough that
            the 50th-rated team would be expected to do slightly worse. At +0.5, the{" "}
            <strong>Tigers</strong> rank 47th in the country.
          </p>
          <p>
            <strong>Charlotte</strong> is next, at 68th. The <strong>49ers</strong>{" "}
            are 12-2, the best record in the league. <strong>Wichita State</strong>{" "}
            (11-3) is right behind them at 69th.
          </p>
          <p>
            <strong>East Carolina</strong> (333rd, at −7.1) has the weakest résumé,
            well below <strong>UTSA</strong> (256th), the team projected to finish
            last.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1206,
          "Table of American teams ranked by True Win Value with actual and expected records. Memphis 47th nationally at +0.5, Charlotte 68th nationally at −0.3 and Wichita State 69th nationally at −0.4 lead. East Carolina 333rd nationally at −7.1 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "American tournament",
      heading: "Wichita State Is Still a Slight Favorite in March",
      body: (
        <>
          <p>
            <strong>Wichita State</strong> wins the American tournament in 38% of
            simulations and <strong>Memphis</strong> in 33%. The{" "}
            <strong>Shockers</strong> opened at 37% and got as high as 52% on Dec.
            11.
          </p>
          <p>
            <strong>Memphis</strong> has more than doubled its odds since opening
            day, when it was at 15%. <strong>Tulsa</strong> (14%) and{" "}
            <strong>South Florida</strong> (8%) are next. The <strong>Bulls</strong>{" "}
            were second on opening day at 18%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each American team's chance to win the conference tournament over time, with Memphis, Wichita State and Tulsa highlighted. Memphis is at 33.0%. Wichita State is at 38.1%. Tulsa is at 13.5%.",
          <>
            Chance to win the American tournament, from late October to today. Other
            teams as of December 27: <strong>South Florida</strong> 7.6%,{" "}
            <strong>Charlotte</strong> 5.9%, <strong>Temple</strong> 0.8%,{" "}
            <strong>North Texas</strong> 0.8% and <strong>Rice</strong> 0.3%.{" "}
            <strong>UTSA</strong>, <strong>UAB</strong>, <strong>Tulane</strong>,{" "}
            <strong>Florida Atlantic</strong> and <strong>East Carolina</strong> are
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
      heading: "Memphis Has a Real At-Large Case",
      body: (
        <>
          <p>
            <strong>Memphis</strong> makes the NCAA tournament in 50% of simulations
            and gets in as an at-large team in 17%. <strong>Wichita State</strong>{" "}
            makes it 46% of the time, with an at-large bid in 8%.
          </p>
          <p>
            Nobody else has much of a path without winning the conference
            tournament:
          </p>
          <ul>
            <li>
              <strong>Tulsa</strong> (14%)
            </li>
            <li>
              <strong>South Florida</strong> (8%)
            </li>
            <li>
              <strong>Charlotte</strong> (6%)
            </li>
          </ul>
          <p>
            The most common seed for an American team is a 12.{" "}
            <strong>Memphis</strong> averages an 11.6 seed when it makes the field,
            and <strong>Wichita State</strong> an 11.8.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1248,
          "Table of American NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Memphis 50%, Wichita State 46%, Tulsa 14%, South Florida 8% and Charlotte 6%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Memphis Can Reach a 10-Seed",
      body: (
        <>
          <p>
            <strong>Memphis</strong> has the league&apos;s best ceiling, a 10-seed.{" "}
            <strong>Wichita State</strong> can reach an 11, and{" "}
            <strong>Tulsa</strong>, <strong>South Florida</strong> and{" "}
            <strong>Charlotte</strong> a 13.
          </p>
          <p>
            Nobody&apos;s floor is in the field. In the middle outcome, both{" "}
            <strong>Memphis</strong> and <strong>Wichita State</strong> land in the
            First Four Out.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1955,
          "American NCAA seeding ceilings and floors. Memphis: ceiling 10-seed, floor outside the field. Wichita State: ceiling 11-seed, floor outside the field. Tulsa: ceiling 13-seed, floor outside the field. South Florida: ceiling 13-seed, floor outside the field. Charlotte: ceiling 13-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "A Strong Top Two and the 10th-Best Median",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Wichita State</strong> would win that game 72% of the time and{" "}
            <strong>Memphis</strong> 69%. <strong>Tulsa</strong> (57%) and{" "}
            <strong>South Florida</strong> (51%) are also better than even, with{" "}
            <strong>Charlotte</strong> just under at 48%.
          </p>
          <p>
            The median American team is at 31%, 10th of 32 conferences.{" "}
            <strong>UTSA</strong> has the lowest mark in the league at 8%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, American highlighted next to the other top conferences. The American runs from Wichita State at 72% to UTSA at 8%, with a median of 31%.",
          "Each logo is one team. The dashed line is the conference median. American highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "1.25 Bids Expected, Down From a Thanksgiving Peak of 1.7",
      body: (
        <>
          <p>
            The American projected 1.05 bids on opening day. That climbed to 1.69 on
            Nov. 29, when both <strong>Memphis</strong> and{" "}
            <strong>Wichita State</strong> looked like possible at-large teams.
          </p>
          <p>
            It has settled at 1.25. One bid is still the most likely outcome, at 76%
            of simulations, and two bids happen 24% of the time.
          </p>
          <p>
            The swing teams are the top two. <strong>Memphis</strong> has been as
            high as 80% to make the field and <strong>Wichita State</strong> as high
            as 84%. They&apos;re at 50% and 46% now.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the American highlighted and every other conference in gray. The American goes from 1.1 bids to 1.2.",
          <>
            Projected NCAA bids by conference since late October, American
            highlighted. Other conferences are in gray, labeled with their projected
            bids on December 27.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1044, 1455] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Memphis Went 4-3 Against the Power Five, and Everyone Else Went 1-9",
      body: (
        <>
          <p>
            The American is 108-70 (61%) in non-conference games, 11th of 32
            conferences. Seventeen of those wins came against teams from outside
            Division I.
          </p>
          <p>
            Against the power five it is 5-12. <strong>Memphis</strong> has four of
            the wins and <strong>Wichita State</strong> the other, at Kentucky.
          </p>
          <p>
            <strong>Charlotte</strong> (12-2) and <strong>Wichita State</strong>{" "}
            (11-3) have the best overall records. <strong>East Carolina</strong>{" "}
            (5-8) and <strong>UTSA</strong> (6-7) are the only teams with losing
            records.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2028,
          "Table of non-conference results by conference, expanded to show each American team. The American is 5-12 against power conferences and 103-58 (64%) against everyone else, with an average TWV of −3.29.",
          "Non-conference results against power and non-power opponents, American expanded by team. Games against other American teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Memphis Has the Headline Wins, and Home Losses Pile Up Below",
      figures: [
        fig(
          "11a-best-wins.webp", 1298, 1015,
          "Table of the American's ten best wins this season, led by Memphis's 80-76 neutral-site win over Iowa State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Memphis</strong> tops the list with an 80-76 win over Iowa
                State on a neutral floor on Nov. 2, a game the 50th-rated team would
                win 22.4% of the time. The <strong>Tigers</strong> have four of the
                top nine, including Louisville and Wake Forest.{" "}
                <strong>Wichita State</strong> is second for its 73-71 win at
                Kentucky (27.9%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1296, 1018,
          "Table of the American's ten biggest upsets this season, led by UTSA's 86-59 road win over Seattle",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>UTSA</strong> pulled off the biggest upset, winning 86-59 at
                Seattle with a 3.9% chance. <strong>UAB</strong> had a 9.4% chance
                against George Washington and won 81-76. Seven of the ten games here
                are also on the best-wins list.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1297, 1015,
          "Table of the American's ten worst losses this season, led by UTSA's 79-61 home loss to Army",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>UTSA</strong> and <strong>Rice</strong> are tied at the top.
                The <strong>Roadrunners</strong> lost 79-61 at home to Army and the{" "}
                <strong>Owls</strong> 83-79 at home to Texas Southern, both games
                the 50th-rated team would win 98.9% of the time. The one that
                changed the title race is ninth:{" "}
                <strong>Wichita State&apos;s</strong> 80-79 home loss to
                Jacksonville State (96.0%).
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 3",
      matchups: [matchup("Memphis", "South Florida")],
      text: (
        <>
          An early road test for the new favorite. <strong>Memphis</strong> wins 56%
          of the time at <strong>South Florida</strong>, which has 6% odds to finish
          first and needs home wins like this one to get back in the race.
        </>
      ),
    },
    {
      date: "Jan 14",
      matchups: [matchup("Wichita State", "Memphis")],
      text: (
        <>
          The first meeting of the co-favorites. <strong>Memphis</strong> wins 58%
          of the time at home, and both teams&apos; at-large hopes could use it.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Wichita State", "Tulsa")],
      text: (
        <>
          <strong>Tulsa&apos;s</strong> best chance to join the race. The{" "}
          <strong>Golden Hurricane</strong> win 46% of the time at home against the{" "}
          <strong>Shockers</strong>, whom they play twice.
        </>
      ),
    },
    {
      date: "Jan 28",
      matchups: [matchup("Memphis", "Wichita State")],
      text: (
        <>
          The rematch comes two weeks later. <strong>Wichita State</strong> wins 66%
          of the time at home, where an average American team would win 11% of the
          time.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the American later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default american20261227;
