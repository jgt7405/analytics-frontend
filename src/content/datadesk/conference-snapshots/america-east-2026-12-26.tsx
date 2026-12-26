// State of the America East, December 26, 2026, before league play starts on
// January 2. Numbers and images are from the December 26 projections (1,000
// simulated seasons); figures come from scripts/datadesk/capture.mjs with
// scripts/datadesk/america-east-2026-12-26.mjs. No CWV section: nobody has
// played a league game yet. No bids-over-time or ceiling/floor section: it is
// a one-bid league. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/america-east/2026-12-26";
const live = (slug: string) => conferencePagePath("basketball", slug, "America East");

const matchup = matchupBuilder(
  { Vermont: "vermont.png", "UMass Lowell": "massachusetts-lowell.png", Bryant: "bryant.png", Binghamton: "binghamton.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const TIERS_ALT = "Lighthouse (Vermont), First Mate (UMass Lowell), Choppy Waters (Bryant, New Hampshire, UMBC, Binghamton) and Lost at Sea (Maine, NJIT, Albany)";

const americaEast20261226: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "America East",
  conferenceSlug: "america-east",
  date: "2026-12-26",
  title: "A 5-10 Favorite, One Main Challenger and a Single NCAA Bid",
  dek: "Vermont has lost twice as often as it has won and is still the team to beat. UMass Lowell led the projections for most of December, and Bryant heads a pack of four behind them.",
  description:
    "Where every America East basketball team stands on December 26, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Albany", "Binghamton", "Bryant", "Maine", "New Hampshire", "NJIT",
    "UMass Lowell", "UMBC", "Vermont",
  ],
  stats: [
    {
      value: "70%",
      label: "Vermont finishes first",
      note: "ties included; it was 85% on opening day and 29% on Dec. 10",
    },
    {
      value: "49%",
      label: "Vermont wins the conference tournament",
      note: "and the league's only NCAA bid; UMass Lowell is next at 24%",
    },
    {
      value: "16",
      label: "Seed for the America East champion (98% of the simulations)",
      note: "a 15-seed in the other 2%; no team earns an at-large bid in any simulation",
    },
    {
      value: "38%",
      label: "Non-conference win percentage",
      note: "51-83; 0-21 against the power five",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Vermont on top, UMass Lowell next and four teams chasing",
      body: (
        <>
          <p>
            <strong>Vermont</strong> is projected to win 11.8 of 16 league
            games, 1.6 more than <strong>UMass Lowell</strong> (10.2).
          </p>
          <p>
            Four teams are in Choppy Waters, between 7.5 and 9.0 projected
            wins. <strong>Bryant</strong> leads that group and has the best shot at
            the top two: a 13% chance to finish first, against 6% for{" "}
            <strong>New Hampshire</strong>, 4% for{" "}
            <strong>Binghamton</strong> and 3% for <strong>UMBC</strong>.
          </p>
          <p>
            <strong>Maine</strong> (6.3), <strong>NJIT</strong> (5.8) and{" "}
            <strong>Albany</strong> (5.5) are Lost at Sea. Each finishes
            first in about 1% of simulations or fewer.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1260, 1142,
          `Box-and-whisker chart of projected America East conference wins, with teams boxed into four tiers: ${TIERS_ALT}. Projected wins run from 11.8 for Vermont to 5.5 for Albany.`,
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Vermont lost its lead in three days and needed three weeks to get it back",
      body: (
        <>
          <p>
            <strong>Vermont</strong> opened at 85% to finish first and peaked
            at 92% on Nov. 8. Then it lost to Merrimack, Colgate and Hofstra
            on three straight days, Nov. 27 to 29. Its odds went from 74% to
            34% by Nov. 30, and they bottomed out at 29% on Dec. 10.
          </p>
          <p>
            <strong>UMass Lowell</strong> took over. The{" "}
            <strong>River Hawks</strong> started the season at 4%, moved ahead
            on Nov. 29 and peaked at 66% on Dec. 9. Apart from one day, they
            stayed in front through Dec. 20.
          </p>
          <p>
            One day of results flipped it back. On Dec. 20,{" "}
            <strong>Vermont</strong> won 74-43 at Robert Morris while{" "}
            <strong>UMass Lowell</strong> lost 84-61 at home to Boston
            University. By the next morning <strong>Vermont</strong> was at
            70% and <strong>UMass Lowell</strong> at 26%. It&apos;s 70% to 29%
            now.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2341, 1229,
          `Line chart of each America East team's projected average finish from late October to December 26, with the same four tiers labeled at the right: ${TIERS_ALT}`,
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1228,
          "Line chart of each America East team's chance to finish first, from late October to December 26, with Vermont and UMass Lowell highlighted. Vermont opens at 85%, peaks at 92% on November 8, falls to 29% on December 10 and is at 70.0% now. UMass Lowell opens at 4%, peaks at 66% on December 9 and is at 28.8%.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other seven teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1123, 1586] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Binghamton Climbs From Last While Albany Falls to It",
      body: (
        <>
          <p>
            <strong>Binghamton</strong> was projected last on November 1. At
            8-6, it now has the best record in the league and is projected
            6th. <strong>UMass Lowell</strong> and{" "}
            <strong>New Hampshire</strong> have each climbed two spots, to 2nd
            and 4th.
          </p>
          <p>
            <strong>Albany</strong> has dropped the furthest, from 5th to
            9th. <strong>UMBC</strong> opened as the closest challenger to{" "}
            <strong>Vermont</strong> and is now 5th.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1012,
          "Grid of team logos showing the projected America East order on five dates from November 1 to December 26. Vermont is 1st on November 1 and 15, UMass Lowell on December 1 and 15, and Vermont again on December 26. Binghamton rises from 9th to 6th; Albany falls from 5th to 9th and UMBC from 2nd to 5th.",
          "Projected order of finish on each date, best (1) to worst (9).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Everyone Plays Everyone Twice, so No One Gets an Easy Draw",
      body: (
        <>
          <p>
            Each of the nine teams plays the other eight at home and on the
            road. The only real difference between schedules is that nobody has
            to play itself.
          </p>
          <p>
            That helps the best team most. An average America East team would
            win 8.5 games with <strong>Vermont&apos;s</strong> schedule,
            because it has no games against <strong>Vermont</strong>, and 7.7
            with <strong>Albany&apos;s</strong>. The whole league fits within
            that 0.8-win range.
          </p>
          <p>
            The hardest game in the league is at <strong>Vermont</strong>,
            where an average America East team would win 18% of the time. At{" "}
            <strong>UMass Lowell</strong> it&apos;s 26%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 914,
          "Table of America East schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Vermont's schedule is easiest at 8.5 expected wins, Albany's hardest at 7.7.",
          "Expected wins for an average America East team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Vermont Has the Best Rating and the Third-Worst Résumé",
      body: (
        <>
          <p>
            TWV looks only at results, and by results <strong>Vermont</strong>{" "}
            is 350th in the country and seventh in its own league. At 5-10, the{" "}
            <strong>Catamounts</strong> are 8.1 wins short of what the
            50th-rated team would be expected to have against the same
            schedule.
          </p>
          <p>
            The projections run on ratings, which also count how close the
            games were. Five of <strong>Vermont&apos;s</strong> ten losses
            were by five points or fewer: Iona (by 1), Yale (2), Quinnipiac
            (3), Colgate (5) and Princeton (5).
          </p>
          <p>
            <strong>Binghamton</strong> (227th) and{" "}
            <strong>UMass Lowell</strong> (233rd) have the best résumés, and
            the only winning records. <strong>NJIT</strong> (360th) and{" "}
            <strong>Albany</strong> (361st) are at the bottom.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 924,
          "Table of America East teams ranked by True Win Value with actual and expected records. Binghamton is 227th nationally at −4.6, UMass Lowell 233rd at −4.9 and UMBC 273rd at −5.6. Vermont is 350th at −8.1, ahead of only NJIT and Albany, both at −9.3.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "America East tournament",
      heading: "Vermont Wins the Tournament About Half the Time",
      body: (
        <>
          <p>
            In a one-bid league, March matters most. <strong>Vermont</strong>{" "}
            wins the America East tournament in 49% of simulations. It opened
            at 60%, peaked at 64% on Nov. 7 and fell to 20% on Dec. 7.
          </p>
          <p>
            <strong>UMass Lowell</strong> (24%) has climbed from 5% on opening
            day but is down from a peak of 46% on Dec. 9.{" "}
            <strong>Vermont&apos;s</strong> title odds (49%) are well below
            its first-place odds (70%), so there is a real chance that the
            regular-season champion stays home.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1229,
          "Line chart of each America East team's chance to win the conference tournament over time, with Vermont and UMass Lowell highlighted. Vermont is at 48.7% and UMass Lowell at 23.7%.",
          <>
            Chance to win the America East tournament, from late October to
            today. Other teams as of December 26: Bryant 10.5%, New Hampshire
            6.3%, Binghamton 5.5%, UMBC 2.0%, Maine 1.2%, Albany 1.1% and NJIT
            1.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1123, 1587] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "One bid, and almost always a 16-seed",
      body: (
        <>
          <p>
            Every NCAA trip in the simulations comes from winning the
            conference tournament. Nobody gets an at-large bid, or even
            reaches the First Four Out.
          </p>
          <p>
            The champion is a 16-seed 98% of the time. Only{" "}
            <strong>Vermont</strong> and <strong>UMass Lowell</strong> ever do
            better, each earning a 15-seed in just under 1% of simulations.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 968,
          "Table of America East NCAA tournament seed probabilities, bid chances and bid type for each team. Vermont makes the field 49% of the time, UMass Lowell 24% and Bryant 11%, always by automatic bid and nearly always as a 16-seed.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "No Standout at the Top, and One of the Lowest Medians",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart
            outlines the percent of time each team would be expected to beat
            the 100th-rated team on a neutral floor.
          </p>
          <p>
            <strong>Vermont</strong> would win that game 16% of the time. Only
            one of the 32 conferences, the NEC, has a weaker top team (9%).{" "}
            <strong>UMass Lowell</strong> is at 10%, and nobody else in the
            league is above 8%.
          </p>
          <p>
            The median America East team is at 5.5%, 30th of 32 and ahead of
            only the SWAC and MEAC.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1759,
          "Chart of each team's chance to beat the 100th-rated team in the 12 conferences with the lowest medians, America East highlighted. The America East runs from Vermont at 16% to Albany at 3%, with a median of 5.5%.",
          "Each logo is one team. The dashed line is the conference median. America East highlighted, next to the other 11 conferences with the lowest medians.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "0-21 Against the Power Five and 51-62 Against Everyone Else",
      body: (
        <>
          <p>
            The America East is 51-83 (38%) in non-conference games. Twelve of
            those wins came against teams from outside Division I; against
            Division I opponents the league is 39-83 (32%).
          </p>
          <p>
            Looking at the full non-conference schedule, the league averaged a
            TWV of −6.97 per team. Only the MEAC (−7.98) was lower.
          </p>
          <p>
            <strong>Binghamton</strong> and <strong>UMass Lowell</strong> were
            both 8-4 outside the power five. <strong>Bryant</strong> and{" "}
            <strong>New Hampshire</strong> broke even at 6-6, and the other
            five teams had losing records.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3183,
          "Table of non-conference results for all 32 conferences, expanded to show each America East team. The America East is 0-21 against power conferences and 51-62 (45%) against everyone else, with an average TWV of −6.97, second lowest.",
          "Non-conference results against power and non-power opponents, America East expanded by team. Games against other America East teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Bryant has the best win, and home losses hurt almost everyone",
      figures: [
        fig(
          "11a-best-wins.webp", 1295, 1017,
          "Table of the America East's ten best wins this season, led by Bryant's 83-79 win at UMass",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Bryant&apos;s</strong> 83-79 win at UMass on Nov. 17
                tops the list: the 50th-rated team would win that game 85.7%
                of the time. The <strong>Bulldogs</strong> have three of the
                top seven, with home wins over Siena and Delaware.{" "}
                <strong>Vermont</strong> and <strong>UMass Lowell</strong>{" "}
                have two each, and both won at Merrimack.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1291, 1017,
          "Table of the America East's ten biggest upsets this season, led by Bryant's 83-79 win at UMass",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The same game is the biggest upset: <strong>Bryant</strong>{" "}
                had a 16.1% chance of winning at UMass. Eight of the ten games
                here are on the best-wins list, too. The two that aren&apos;t
                are <strong>Albany&apos;s</strong> 72-68 win at Manhattan
                (22.7%) and <strong>Maine&apos;s</strong> 69-67 win at
                Quinnipiac (24.8%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1296, 1017,
          "Table of the America East's ten worst losses this season, led by Albany's losses to Army and Canisius",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                Eight of the ten came at home. <strong>Albany</strong> has the
                top two, against Army and Canisius, both games the 50th-rated
                team would win 98.9% of the time. <strong>Vermont</strong> is
                on the list for a 79-76 home loss to Quinnipiac (98.3%), and{" "}
                <strong>UMass Lowell</strong> for a 72-66 home loss to
                Stonehill (98.6%).
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 2",
      matchups: [matchup("Vermont", "Binghamton")],
      text: (
        <>
          The favorite opens league play on the road against the team with the
          best record. <strong>Vermont</strong> wins 65% of the time at{" "}
          <strong>Binghamton</strong>.
        </>
      ),
    },
    {
      date: "Jan 9",
      matchups: [matchup("Bryant", "UMass Lowell")],
      text: (
        <>
          The best of the teams in Choppy Waters gets its first shot at second
          place.{" "}
          <strong>UMass Lowell</strong> wins 68% of the time at home, two days
          after it plays at <strong>Vermont</strong> (28%).
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Vermont", "Bryant")],
      text: (
        <>
          <strong>Vermont&apos;s</strong> second-toughest league game. The{" "}
          <strong>Catamounts</strong> win 56% of the time at{" "}
          <strong>Bryant</strong>.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("Vermont", "UMass Lowell")],
      text: (
        <>
          The only league game <strong>Vermont</strong> isn&apos;t favored to
          win, and it&apos;s close to a coin flip: <strong>UMass Lowell</strong>{" "}
          wins 51% of the time. It&apos;s the second-to-last game for both
          teams, so first place could be on the line.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the America East later in the season. Until
      then, the live pages linked under each chart update every day.
    </p>
  ),
};

export default americaEast20261226;
