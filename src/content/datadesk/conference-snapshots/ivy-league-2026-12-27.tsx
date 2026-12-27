// State of the Ivy League, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/ivy-
// league-2026-12-27.mjs. No CWV section: league play starts January 4. No
// bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/ivy-league/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Ivy League");

const matchup = matchupBuilder(
  { Penn: "penn.png", Princeton: "princeton.png", Columbia: "columbia.png", Cornell: "cornell.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const ivyLeague20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Ivy League",
  conferenceSlug: "ivy-league",
  date: "2026-12-27",
  title: "Penn Has Separated From a Crowded Ivy League",
  dek: "Four teams have held the top spot in the first-place odds this season. Penn has it now at 61%, and Harvard, the opening-day favorite, is down to 4%.",
  description:
    "Where every Ivy League basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Brown", "Columbia", "Cornell", "Dartmouth", "Harvard", "Penn", "Princeton",
    "Yale",
  ],
  stats: [
    {
      value: "61%",
      label: "Penn finishes first",
      note: "ties included; it was 32% on Nov. 28",
    },
    {
      value: "4",
      label: "Teams that have led the first-place odds",
      note: "Harvard, Penn, Columbia and Princeton",
    },
    {
      value: "40%",
      label: "Penn wins the conference tournament",
      note: "Princeton (18%), Columbia (16%), Cornell (13%) and Yale (10%) follow",
    },
    {
      value: "55%",
      label: "Non-conference win percentage",
      note: "59-49; 15th of 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Penn by a Game and a Half",
      body: (
        <>
          <p>
            <strong>Penn</strong> is projected to win 9.8 of 14 league games. The
            Trust Fund tier has four teams between 7.2 and 8.3:{" "}
            <strong>Princeton</strong> (8.3), <strong>Columbia</strong> (8.0),{" "}
            <strong>Cornell</strong> (7.4) and <strong>Yale</strong> (7.2).
          </p>
          <p>
            Any of those four could still win the league. <strong>Princeton</strong>{" "}
            finishes first in 25% of simulations, <strong>Columbia</strong> 20%,{" "}
            <strong>Cornell</strong> 14% and <strong>Yale</strong> 10%.
          </p>
          <p>
            <strong>Harvard</strong> is on the Waitlist at 6.2 wins, and{" "}
            <strong>Dartmouth</strong> (4.8) and <strong>Brown</strong> (4.3) are
            the Safety Schools.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1130, 1142,
          "Box-and-whisker chart of projected Ivy League conference wins, with teams boxed into four tiers: Old Money (Penn), Trust Fund (Princeton, Columbia, Cornell, Yale), Waitlist (Harvard) and Safety School (Dartmouth, Brown). Projected wins run from 9.8 for Penn to 4.3 for Brown.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "The Lead Has Changed Hands Seven Times",
      body: (
        <>
          <p>
            <strong>Harvard</strong> opened at 52% and got to 54% on Nov. 8, but the{" "}
            <strong>Crimson</strong> are 3-10. A home loss to Boston University on
            Nov. 24 cut them from 21% to 10%, and they&apos;re at a season low of 4%
            today.
          </p>
          <p>
            <strong>Columbia</strong> opened at 4%. Its odds jumped from 7% to 27%
            on Nov. 16, when it won 75-53 at Northwestern, and it was the favorite
            at 45% on Nov. 28. Losses to North Florida, St. John&apos;s and Hofstra
            followed.
          </p>
          <p>
            <strong>Penn</strong> was the one that came back. The{" "}
            <strong>Quakers</strong> fell to 32% after losing to Towson on Nov. 27
            and have won every game since. <strong>Princeton</strong> moved ahead
            for a day at 39% on Dec. 5, but it has lost its last three games against
            Division I teams, all this month, and is down to 25%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2335, 1236,
          "Line chart of each Ivy League team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Old Money (Penn), Trust Fund (Princeton, Columbia, Cornell, Yale), Waitlist (Harvard) and Safety School (Dartmouth, Brown)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Ivy League team's chance to finish first, from late October to December 27, with Penn, Princeton, Columbia, Cornell and Yale highlighted. Penn opens at 40%, peaks at 61% on December 26 and is at 60.7% now. Princeton opens at 19%, peaks at 39% on December 5 and is at 24.6% now. Columbia opens at 4%, peaks at 45% on November 28 and is at 20.3% now. Cornell opens at 4%, peaks at 17% on December 21 and is at 13.6% now. Yale opens at 11%, peaks at 25% on November 9 and is at 9.6% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other three teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Harvard Falls From First to Sixth",
      body: (
        <>
          <p>
            <strong>Harvard</strong> was projected 1st on November 1 and has dropped
            five spots. <strong>Penn</strong>, 2nd at the start, has been 1st since
            November 15.
          </p>
          <p>
            <strong>Columbia</strong> is up three, from 6th to 3rd. No other team
            has moved more than one spot.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 928,
          "Grid of team logos showing the projected Ivy League order on five dates from November 1 to December 27. Penn is 1st now. Columbia rises from 6th to 3rd; Harvard falls from 1st to 6th.",
          "Projected order of finish on each date, best (1) to worst (8).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Seven Opponents, Home and Away",
      body: (
        <>
          <p>
            Each of the eight teams plays the other seven at home and on the road.{" "}
            <strong>Penn</strong> has the easiest schedule because it doesn&apos;t
            have to play itself: an average Ivy League team would win 7.4 of 14
            games with it. With <strong>Brown&apos;s</strong>, that team would win
            6.6.
          </p>
          <p>
            The hardest trip is to <strong>Penn</strong>, where an average Ivy
            League team would win 21% of the time. <strong>Princeton</strong> (30%),{" "}
            <strong>Columbia</strong> (32%) and <strong>Cornell</strong> (35%) are
            the next-toughest.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 852,
          "Table of Ivy League schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Penn has the easiest schedule at 7.4 expected wins and Brown the hardest at 6.6.",
          "Expected wins for an average Ivy League team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Penn and Columbia Have the Best Résumés",
      body: (
        <>
          <p>
            <strong>Penn</strong> (122nd) leads at 10-4. <strong>Columbia</strong>{" "}
            (138th) is next at 9-4, helped by the win at Northwestern.
          </p>
          <p>
            <strong>Yale</strong> (180th) and <strong>Cornell</strong> (183rd) are
            ahead of <strong>Princeton</strong> (220th), which is projected to
            finish above both. <strong>Harvard</strong> is last at 336th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 856,
          "Table of Ivy League teams ranked by True Win Value with actual and expected records. Penn 122nd nationally at −2.2, Columbia 138th nationally at −2.6 and Yale 180th nationally at −3.6 lead. Harvard 336th nationally at −7.2 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Ivy League tournament",
      heading: "Penn Is at 40%, but Five Teams Have a Real Shot",
      body: (
        <>
          <p>
            <strong>Penn</strong> wins the Ivy League tournament in 40% of
            simulations, up from a low of 24% on Nov. 28.
          </p>
          <p>
            <strong>Princeton</strong> (18%), <strong>Columbia</strong> (16%),{" "}
            <strong>Cornell</strong> (13%) and <strong>Yale</strong> (10%) have most
            of the rest. <strong>Harvard</strong> opened as the favorite at 34% and
            is at 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Ivy League team's chance to win the conference tournament over time, with Penn, Princeton, Columbia, Cornell and Yale highlighted. Penn is at 39.5%. Princeton is at 18.5%. Columbia is at 15.5%. Cornell is at 13.0%. Yale is at 9.7%.",
          <>
            Chance to win the Ivy League tournament, from late October to today.
            Other teams as of December 27: <strong>Harvard</strong> 3.2%,{" "}
            <strong>Dartmouth</strong> 0.5% and <strong>Brown</strong> 0.1%.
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
            The Ivy League gets one bid in every simulation, and its champion is a
            15-seed 59% of the time. A 16-seed (21%) and a 14-seed (19%) are about
            equally likely.
          </p>
          <p>
            <strong>Penn</strong> would be the best bet for a 14, with an average
            seed of 14.6 when it makes the field. <strong>Princeton</strong>{" "}
            averages a 15.1, <strong>Columbia</strong> a 15.2, <strong>Yale</strong>{" "}
            a 15.3 and <strong>Cornell</strong> a 15.5.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 898,
          "Table of Ivy League NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Penn 40%, Princeton 18%, Columbia 16%, Cornell 13% and Yale 10%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "A Better Middle Than Top",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Penn</strong> would win that game 34% of the time, 22nd among
            the 32 conferences&apos; best teams. The median Ivy League team is at
            20%, which ranks 14th.
          </p>
          <p>
            That&apos;s because the league doesn&apos;t have much of a drop-off.{" "}
            <strong>Princeton</strong> (24%), <strong>Columbia</strong> (23%),{" "}
            <strong>Cornell</strong> (21%) and <strong>Yale</strong> (19%) are close
            together, and <strong>Brown</strong>, the lowest, is at 9%. The
            Ivy&apos;s worst team ranks 10th among the 32 conferences&apos; worst
            teams.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Ivy League highlighted next to the 11 conferences closest to it. The Ivy League runs from Penn at 34% to Brown at 9%, with a median of 20%.",
          "Each logo is one team. The dashed line is the conference median. Ivy League highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Columbia's Win at Northwestern Is the Only One Over a Power-Five Team",
      body: (
        <>
          <p>
            The Ivy League is 59-49 (55%) in non-conference games, 15th of 32
            conferences. Eighteen of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 1-7 against the power five. <strong>Columbia</strong> won 75-53 at
            Northwestern on Nov. 16.
          </p>
          <p>
            <strong>Penn</strong> (10-4) and <strong>Columbia</strong> (9-4) have
            the best records. <strong>Harvard</strong> (3-10) and{" "}
            <strong>Brown</strong> (6-8) are the only teams below .500.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3112,
          "Table of non-conference results by conference, expanded to show each Ivy League team. The Ivy League is 1-7 against power conferences and 58-42 (58%) against everyone else, with an average TWV of −4.46.",
          "Non-conference results against power and non-power opponents, Ivy League expanded by team. Games against other Ivy League teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Columbia Beat Northwestern by 22",
      figures: [
        fig(
          "11a-best-wins.webp", 1295, 1015,
          "Table of the Ivy League's ten best wins this season, led by Columbia's 75-53 road win over Northwestern",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Columbia&apos;s</strong> win at Northwestern is the best of
                the season: the 50th-rated team would win that game 77.3% of the
                time. <strong>Yale</strong> beat Wright State on a neutral floor
                (80.5%), and <strong>Princeton</strong> did the same to Liberty
                (83.4%). <strong>Princeton</strong> has three of the ten, and only
                one of the ten, <strong>Cornell&apos;s</strong> 86-85 win over
                Pepperdine, came at home.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1292, 1018,
          "Table of the Ivy League's ten biggest upsets this season, led by Yale's 72-70 neutral-site win over Wright State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Yale&apos;s</strong> 72-70 win over Wright State (24.2%) was
                less likely than <strong>Columbia&apos;s</strong> at Northwestern
                (26.5%). <strong>Brown</strong> has three of the ten: Stony Brook at
                home, and Lehigh and Bryant on the road. All ten were underdogs, but
                nobody was below 24%.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1300, 1013,
          "Table of the Ivy League's ten worst losses this season, led by Brown's 86-81 home loss to Canisius",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Brown</strong> has three here, too, including the worst, an
                86-81 home loss to Canisius that the 50th-rated team would win 99.6%
                of the time. Seven of the ten came at home.{" "}
                <strong>Penn&apos;s</strong> 81-76 loss at Navy (97.4%) is the
                favorite&apos;s only appearance.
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
      matchups: [matchup("Penn", "Princeton")],
      text: (
        <>
          The top two teams meet on the first day of league play.{" "}
          <strong>Princeton</strong> wins 51% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 30",
      matchups: [matchup("Columbia", "Penn")],
      text: (
        <>
          <strong>Columbia</strong> is at <strong>Princeton</strong> the night
          before. <strong>Penn</strong> wins 74% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 12",
      matchups: [matchup("Penn", "Cornell")],
      text: (
        <>
          The start of <strong>Penn&apos;s</strong> toughest road weekend.{" "}
          <strong>Cornell</strong> wins 46% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 13",
      matchups: [matchup("Penn", "Columbia")],
      text: (
        <>
          The next day, <strong>Penn</strong> goes to <strong>Columbia</strong>,
          where the <strong>Lions</strong> win 49% of the time.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Ivy League later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default ivyLeague20261227;
