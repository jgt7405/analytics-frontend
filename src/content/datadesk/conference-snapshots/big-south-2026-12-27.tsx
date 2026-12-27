// State of the Big South, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/big-south-2026-12-27.mjs.
// No CWV section: league play starts January 1. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/big-south/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Big South");

const matchup = matchupBuilder(
  { Presbyterian: "presbyterian.png", Longwood: "longwood.png", "High Point": "high_point.png", Radford: "radford.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const bigSouth20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Big South",
  conferenceSlug: "big-south",
  date: "2026-12-27",
  title: "High Point Has Lapped the Field",
  dek: "High Point is 14-1, finishes first in 99% of simulations and might not even need the automatic bid. For everyone else, the race is for second.",
  description:
    "Where every Big South basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Charleston Southern", "Gardner-Webb", "High Point", "Longwood", "Presbyterian",
    "Radford", "UNC Asheville", "USC Upstate", "Winthrop",
  ],
  stats: [
    {
      value: "99.2%",
      label: "High Point finishes first",
      note: "no other team is above 0.6%",
    },
    {
      value: "94%",
      label: "High Point makes the NCAA tournament",
      note: "88% by winning the Big South tournament and 5% as an at-large team",
    },
    {
      value: "5.6",
      label: "Projected wins between 1st and 2nd",
      note: "High Point at 15.2 of 16, Presbyterian at 9.6",
    },
    {
      value: "0-20",
      label: "Record against the power five",
      note: "60-53 against everyone else",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "High Point Is Projected to Lose Less Than One League Game",
      body: (
        <>
          <p>
            <strong>High Point</strong> is projected to win 15.2 of 16 league games.
            Even its 5th-percentile season is 14 wins, two more than the
            95th-percentile season for anyone else.
          </p>
          <p>
            <strong>Presbyterian</strong> (9.6), <strong>Radford</strong> (9.1) and{" "}
            <strong>Longwood</strong> (9.0) are Fixin&apos; To chase second,
            separated by about half a win. Each finishes first in fewer than 1% of
            simulations.
          </p>
          <p>
            <strong>Winthrop</strong>, <strong>Charleston Southern</strong> and{" "}
            <strong>UNC Asheville</strong> come next, between 6.3 and 7.3 wins. As
            for <strong>Gardner-Webb</strong> (4.3) and <strong>USC Upstate</strong>{" "}
            (3.9), Bless Your Heart.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1260, 1142,
          "Box-and-whisker chart of projected Big South conference wins, with teams boxed into four tiers: Sweet Tea (High Point), Fixin' To (Presbyterian, Radford, Longwood), Might Could (Winthrop, Charleston Southern, UNC Asheville) and Bless Your Heart (Gardner-Webb, USC Upstate). Projected wins run from 15.2 for High Point to 3.9 for USC Upstate.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "There Hasn't Been a Race All Season",
      body: (
        <>
          <p>
            <strong>High Point</strong> has been between 99% and 100% to finish
            first every day since late October. Nothing in the first two months
            moved that line.
          </p>
          <p>
            The drama is one level down. <strong>Presbyterian</strong>,{" "}
            <strong>Radford</strong> and <strong>Longwood</strong> have average
            projected finishes of 3.1, 3.4 and 3.5, and all three have traded places
            since November.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2369, 1236,
          "Line chart of each Big South team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Sweet Tea (High Point), Fixin' To (Presbyterian, Radford, Longwood), Might Could (Winthrop, Charleston Southern, UNC Asheville) and Bless Your Heart (Gardner-Webb, USC Upstate)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Big South team's chance to finish first, from late October to December 27, with High Point highlighted. High Point opens at 99%, peaks at 100% on November 28 and is at 99.2% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other eight teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Winthrop Slides From 2nd to 5th",
      body: (
        <>
          <p>
            <strong>Winthrop</strong> was the projected runner-up on November 1. The{" "}
            <strong>Eagles</strong> have lost 11 of 15 and are now 5th.
          </p>
          <p>
            <strong>Radford</strong> has climbed two spots, from 5th to 3rd, and was
            2nd for the first half of December. <strong>Presbyterian</strong> is up
            one to 2nd. <strong>High Point</strong> has been 1st on every date.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1013,
          "Grid of team logos showing the projected Big South order on five dates from November 1 to December 27. High Point is 1st now. Radford rises from 5th to 3rd; Winthrop falls from 2nd to 5th.",
          "Projected order of finish on each date, best (1) to worst (9).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "The Only Hard Games Are Against High Point",
      body: (
        <>
          <p>
            Each of the nine teams plays the other eight at home and on the road.
            The real gift goes to <strong>High Point</strong>, which doesn&apos;t
            have to play itself. An average Big South team would win 9.2 games with
            its schedule and between 7.8 and 8.5 with anyone else&apos;s.
          </p>
          <p>
            An average Big South team would win 3% of the time at{" "}
            <strong>High Point</strong> and 9% of the time at home against the{" "}
            <strong>Panthers</strong>. No other game is harder than{" "}
            <strong>Presbyterian</strong> on the road, at 30%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 918,
          "Table of Big South schedule difficulty: expected wins for an average conference team and games by win-probability bucket. High Point has the easiest schedule at 9.2 expected wins and USC Upstate the hardest at 7.8.",
          "Expected wins for an average Big South team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "High Point Ranks 31st in the Country",
      body: (
        <>
          <p>
            <strong>High Point</strong> is at +1.3, which means the{" "}
            <strong>Panthers</strong> have done better than the 50th-rated team
            would be expected to do against the same schedule. That&apos;s 31st
            nationally, ahead of every team in the American and the Atlantic 10.
          </p>
          <p>
            Nobody else in the league is close. <strong>Presbyterian</strong> is
            next at 241st, and four teams are 305th or lower, including{" "}
            <strong>Winthrop</strong> (348th) and <strong>UNC Asheville</strong>{" "}
            (351st).
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 926,
          "Table of Big South teams ranked by True Win Value with actual and expected records. High Point 31st nationally at +1.3, Presbyterian 241st nationally at −5.0 and Radford 251st nationally at −5.1 lead. UNC Asheville 351st nationally at −8.1 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big South tournament",
      heading: "High Point Wins the Tournament 88% of the Time",
      body: (
        <>
          <p>
            <strong>High Point</strong> wins the Big South tournament in 88% of
            simulations. It has been above 80% all season and peaked at 91% on Dec.
            14.
          </p>
          <p>
            That still leaves about a one-in-eight chance of an upset.{" "}
            <strong>Presbyterian</strong> (3.5%), <strong>Radford</strong> (3.3%)
            and <strong>Longwood</strong> (2.1%) are the most likely to pull it off.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Big South team's chance to win the conference tournament over time, with High Point highlighted. High Point is at 88.2%.",
          <>
            Chance to win the Big South tournament, from late October to today.
            Other teams as of December 27: <strong>Presbyterian</strong> 3.5%,{" "}
            <strong>Radford</strong> 3.3%, <strong>Longwood</strong> 2.1%,{" "}
            <strong>Charleston Southern</strong> 1.3%,{" "}
            <strong>UNC Asheville</strong> 0.8%, <strong>Winthrop</strong> 0.7% and{" "}
            <strong>USC Upstate</strong> 0.1%. <strong>Gardner-Webb</strong> is at
            0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "High Point Is Looking at an 11- or 12-Seed",
      body: (
        <>
          <p>
            <strong>High Point</strong> makes the NCAA tournament in 94% of
            simulations. In 5% it gets in as an at-large team after losing the
            conference tournament, so two Big South teams make the field about 5% of
            the time.
          </p>
          <p>
            An 11 or a 12 is the most likely seed for the <strong>Panthers</strong>,
            and they average an 11.8. In their best 5% of outcomes they&apos;re an
            11-seed, and in their worst 5% they&apos;re no better than the First
            Four Out.
          </p>
          <p>
            If anyone else wins the tournament, it&apos;s a different story:{" "}
            <strong>Presbyterian</strong>, <strong>Radford</strong> and{" "}
            <strong>Longwood</strong> all average between a 15 and a 16 seed.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 968,
          "Table of Big South NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: High Point 94%, Presbyterian 4%, Radford 3%, Longwood 2% and Charleston Southern 1%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "One Outlier and Eight Teams at 15% or Lower",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>High Point</strong> would win that game 70% of the time. That
            ranks 12th among the 32 conferences&apos; best teams, just behind the
            best of the American (72%) and Atlantic 10 (72%).
          </p>
          <p>
            <strong>Presbyterian</strong> is second in the league at 15%. The
            55-point gap between them is what a runaway looks like.
          </p>
          <p>
            The median Big South team is at 9%, 25th of 32 conferences.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Big South highlighted next to the 11 conferences closest to it. The Big South runs from High Point at 70% to USC Upstate at 3%, with a median of 9%.",
          "Each logo is one team. The dashed line is the conference median. Big South highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "High Point Is 14-1, and the Rest of the League Is 46-72",
      body: (
        <>
          <p>
            The Big South is 60-73 (45%) in non-conference games, 21st of 32
            conferences. Twenty-one of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 0-20 against the power five, with ten of the losses to ACC teams.{" "}
            <strong>High Point&apos;s</strong> only loss is in there, 113-74 at LSU.
          </p>
          <p>
            <strong>Longwood</strong> (8-7) is the only other team with a winning
            record. Looking at the full non-conference schedule, the league averaged
            a TWV of −5.60 per team, 28th of 32.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3184,
          "Table of non-conference results by conference, expanded to show each Big South team. The Big South is 0-20 against power conferences and 60-53 (53%) against everyone else, with an average TWV of −5.60.",
          "Non-conference results against power and non-power opponents, Big South expanded by team. Games against other Big South teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "High Point Owns the Best-Wins List",
      figures: [
        fig(
          "11a-best-wins.webp", 1330, 1016,
          "Table of the Big South's ten best wins this season, led by High Point's 68-58 road win over Saint Louis",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>High Point</strong> has seven of the ten, led by a 68-58 win
                at Saint Louis on Nov. 15. It&apos;s the only game on the list that
                the 50th-rated team would be expected to lose (48.9%). The{" "}
                <strong>Panthers</strong> also beat George Mason, Miami (OH),
                Liberty, Montana State, Duquesne and Washington State.{" "}
                <strong>Longwood</strong> is second for an 81-79 win at James
                Madison (71.8%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1301, 1013,
          "Table of the Big South's ten biggest upsets this season, led by Longwood's 81-79 road win over James Madison",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Longwood&apos;s</strong> win at James Madison is the biggest
                upset: the <strong>Lancers</strong> had a 12.0% chance.{" "}
                <strong>Charleston Southern</strong> was at 17.8% when it won 76-67
                at East Tennessee State. <strong>USC Upstate</strong> has three of
                the ten, and <strong>UNC Asheville</strong> and{" "}
                <strong>Longwood</strong> have two each.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1319, 1013,
          "Table of the Big South's ten worst losses this season, led by USC Upstate's 78-70 home loss to South Carolina State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Winthrop</strong> has three of the ten, all at home, against
                Jackson State, North Dakota and Chattanooga. The worst is{" "}
                <strong>USC Upstate&apos;s</strong> 78-70 home loss to South
                Carolina State, a game the 50th-rated team would win 98.9% of the
                time. <strong>High Point</strong> isn&apos;t on the list.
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
      matchups: [matchup("Presbyterian", "Longwood")],
      text: (
        <>
          An early swing game in the chase for second. <strong>Longwood</strong>{" "}
          wins 57% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 6",
      matchups: [matchup("High Point", "Presbyterian")],
      text: (
        <>
          The first look at the favorite in the building of its closest pursuer.{" "}
          <strong>High Point</strong> wins 88% of the time.
        </>
      ),
    },
    {
      date: "Feb 20",
      matchups: [matchup("Longwood", "Radford")],
      text: (
        <>
          Second place could come down to this one. <strong>Radford</strong> wins
          63% of the time at home, and <strong>Longwood</strong> wins 61% of the
          time in the first meeting on Jan. 16.
        </>
      ),
    },
    {
      date: "Feb 25",
      matchups: [matchup("High Point", "Longwood")],
      text: (
        <>
          The <strong>Panthers&apos;</strong> second-to-last game.{" "}
          <strong>Longwood</strong> wins 10% of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big South later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default bigSouth20261227;
