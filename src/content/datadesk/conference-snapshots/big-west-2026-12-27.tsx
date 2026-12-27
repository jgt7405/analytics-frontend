// State of the Big West, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/big-west-2026-12-27.mjs.
// No bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/big-west/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Big West");

const matchup = matchupBuilder(
  { "UC Irvine": "uc_irvine.png", "Cal State Fullerton": "cal_state_fullerton.png", "UC Santa Barbara": "uc_santa_barbara.png", "Utah Valley": "utah_valley.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const bigWest20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Big West",
  conferenceSlug: "big-west",
  date: "2026-12-27",
  title: "UC Santa Barbara and UC Irvine Have Turned a Runaway Into a Two-Team Race",
  dek: "UC Santa Barbara was at 92% to finish first at the end of November. Two losses and a UC Irvine winning streak later, the two are nearly even.",
  description:
    "Where every Big West basketball team stands on December 27, 2026, after the first weekend of league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Cal Poly", "Cal State Bakersfield", "Cal State Fullerton", "California Baptist",
    "CSUN", "Long Beach State", "Sacramento State", "UC Irvine", "UC Riverside",
    "UC San Diego", "UC Santa Barbara", "Utah Valley",
  ],
  stats: [
    {
      value: "59%",
      label: "UC Santa Barbara finishes first",
      note: "ties included; UC Irvine is at 55%, up from 12% on Nov. 28",
    },
    {
      value: "4.5",
      label: "Projected wins between 2nd and 3rd",
      note: "UC Irvine at 17.4 of 22, Cal State Fullerton at 12.9",
    },
    {
      value: "52%",
      label: "UC Santa Barbara wins the conference tournament",
      note: "UC Irvine is at 32%, and nobody else is above 8%",
    },
    {
      value: "13",
      label: "Most likely seed for the Big West champion",
      note: "a 13-seed in 58% of the simulations and a 14 in 20%",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two Teams Lapping the League",
      body: (
        <>
          <p>
            <strong>UC Santa Barbara</strong> (17.5) and <strong>UC Irvine</strong>{" "}
            (17.4) are projected to win almost the same number of their 22 league
            games. Nobody else is above 12.9.
          </p>
          <p>
            Four teams have a Partial Ocean View:{" "}
            <strong>Cal State Fullerton</strong> (12.9), <strong>CSUN</strong>{" "}
            (12.2), <strong>Utah Valley</strong> (11.4) and{" "}
            <strong>Cal State Bakersfield</strong> (10.8). They have a combined 3%
            chance of finishing first.
          </p>
          <p>
            <strong>Cal Poly</strong>, <strong>Long Beach State</strong>,{" "}
            <strong>Sacramento State</strong> and <strong>UC San Diego</strong> are
            between 8.4 and 9.3 wins. <strong>California Baptist</strong> (7.7) and{" "}
            <strong>UC Riverside</strong> (6.9) are living the Van Life.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1651, 1142,
          "Box-and-whisker chart of projected Big West conference wins, with teams boxed into four tiers: Beachfront (UC Santa Barbara, UC Irvine), Partial Ocean View (Cal State Fullerton, CSUN, Utah Valley, Cal State Bakersfield), Five Roommates (Cal Poly, Long Beach State, Sacramento State, UC San Diego) and Van Life (California Baptist, UC Riverside). Projected wins run from 17.5 for UC Santa Barbara to 6.9 for UC Riverside.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 825 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "A 78-Point Lead Is Down to Four",
      body: (
        <>
          <p>
            <strong>UC Santa Barbara</strong> opened at 44% to finish first and
            reached 92% on Nov. 29. The <strong>Gauchos</strong> haven&apos;t given
            up the lead, but they&apos;ve given up most of it.
          </p>
          <p>
            The first hit was a 72-67 loss at <strong>Cal State Bakersfield</strong>{" "}
            on Dec. 3, which took them from 89% to 75% overnight.{" "}
            <strong>UC Irvine</strong> beat <strong>UC Riverside</strong> the same
            day and went from 16% to 36%. The second was a 68-56 loss at Fresno
            State on Dec. 22, a non-conference game that lowered their rating and
            their odds (76% to 64%).
          </p>
          <p>
            <strong>UC Irvine</strong> is at a season high of 55% today and has won
            six straight. <strong>UC San Diego</strong> opened as the second choice
            at 39% and has fallen to 0%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2391, 1236,
          "Line chart of each Big West team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Beachfront (UC Santa Barbara, UC Irvine), Partial Ocean View (Cal State Fullerton, CSUN, Utah Valley, Cal State Bakersfield), Five Roommates (Cal Poly, Long Beach State, Sacramento State, UC San Diego) and Van Life (California Baptist, UC Riverside)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1233,
          "Line chart of each Big West team's chance to finish first, from late October to December 27, with UC Santa Barbara and UC Irvine highlighted. UC Santa Barbara opens at 44%, peaks at 92% on November 29 and is at 58.7% now. UC Irvine opens at 26%, peaks at 55% on December 27 and is at 54.5% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other ten teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Cal State Fullerton and Bakersfield Each Climb Six Spots",
      body: (
        <>
          <p>
            <strong>Cal State Fullerton</strong> was projected 9th on November 1 and
            is now 3rd. <strong>Cal State Bakersfield</strong> has climbed just as
            far, from last to 6th. <strong>CSUN</strong> and{" "}
            <strong>Long Beach State</strong> are each up three.
          </p>
          <p>
            <strong>UC San Diego</strong> has dropped the furthest, from 2nd to
            10th. <strong>Sacramento State</strong> and{" "}
            <strong>California Baptist</strong> are each down three.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1266,
          "Grid of team logos showing the projected Big West order on five dates from November 1 to December 27. UC Santa Barbara is 1st now. Cal State Fullerton rises from 9th to 3rd; UC San Diego falls from 2nd to 10th.",
          "Projected order of finish on each date, best (1) to worst (12).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "The Two Favorites Have the Easiest Schedules",
      body: (
        <>
          <p>
            Each of the twelve teams plays the other eleven at home and on the road.
            The best teams come out ahead because they don&apos;t have to play
            themselves.
          </p>
          <p>
            An average Big West team would win 11.8 games with{" "}
            <strong>UC Santa Barbara&apos;s</strong> schedule, 11.7 with{" "}
            <strong>UC Irvine&apos;s</strong> and 10.7 with{" "}
            <strong>California Baptist&apos;s</strong>.
          </p>
          <p>
            The hardest trip is to <strong>UC Santa Barbara</strong>, where an
            average Big West team would win 11% of the time. At{" "}
            <strong>UC Irvine</strong> it&apos;s 15%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1117,
          "Table of Big West schedule difficulty: expected wins for an average conference team and games by win-probability bucket. UC Santa Barbara has the easiest schedule at 11.8 expected wins and California Baptist the hardest at 10.7.",
          "Expected wins for an average Big West team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Long Beach State Has the Best Start",
      body: (
        <>
          <p>
            CWV measures league results only, and every team has played just two
            league games. <strong>Long Beach State</strong> leads at +1.11 after
            beating <strong>Utah Valley</strong> at home and{" "}
            <strong>Cal State Fullerton</strong> on the road. That&apos;s a surprise
            for a team that was 2-8 outside the league.
          </p>
          <p>
            <strong>California Baptist</strong> (+0.95) and <strong>CSUN</strong>{" "}
            (+0.93) are 2-0, too. <strong>California Baptist</strong> won both on
            the road, at <strong>UC San Diego</strong> and{" "}
            <strong>UC Riverside</strong>.
          </p>
          <p>
            <strong>UC Irvine</strong> is 2-0 with two home wins (+0.59), and{" "}
            <strong>UC Santa Barbara</strong> is 1-1 and right at average (−0.01).{" "}
            <strong>UC San Diego</strong> and <strong>UC Riverside</strong> share
            last at −0.97.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1630, 2438,
          "Table of Big West teams by Conference Win Value, with every league game colored by difficulty. Long Beach State leads at +1.11 (2-0) and UC Riverside is last at −0.97 (0-2).",
          "CWV: league wins above (or below) what a .500 Big West team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Three Teams Ranked Between 88th and 97th",
      body: (
        <>
          <p>
            <strong>UC Santa Barbara</strong> (88th) has the best résumé in the
            league at 10-2, followed by <strong>UC Irvine</strong> (94th) and{" "}
            <strong>Cal State Fullerton</strong> (97th). All three are a little more
            than one win short of what the 50th-rated team would be expected to have
            against the same schedule.
          </p>
          <p>
            There&apos;s a gap after that. <strong>Utah Valley</strong> is next at
            167th, and <strong>Sacramento State</strong> is last at 304th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1136,
          "Table of Big West teams ranked by True Win Value with actual and expected records. UC Santa Barbara 88th nationally at −1.0, UC Irvine 94th nationally at −1.2 and Cal State Fullerton 97th nationally at −1.3 lead. Sacramento State 304th nationally at −6.2 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big West tournament",
      heading: "UC Santa Barbara Is the Clearer Favorite in March",
      body: (
        <>
          <p>
            The regular season may be close to even, but the tournament isn&apos;t.{" "}
            <strong>UC Santa Barbara</strong> wins it in 52% of simulations and{" "}
            <strong>UC Irvine</strong> in 32%. The <strong>Gauchos</strong> opened
            at 31% and peaked at 61% on Nov. 30.
          </p>
          <p>
            <strong>Cal State Fullerton</strong> is next at 7%, up from almost
            nothing on opening day. <strong>UC San Diego</strong> opened at 26% and
            is below 1% now.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Big West team's chance to win the conference tournament over time, with UC Santa Barbara and UC Irvine highlighted. UC Santa Barbara is at 51.6%. UC Irvine is at 32.1%.",
          <>
            Chance to win the Big West tournament, from late October to today. Other
            teams as of December 27: <strong>Cal State Fullerton</strong> 7.4%,{" "}
            <strong>Utah Valley</strong> 2.4%, <strong>CSUN</strong> 2.3%,{" "}
            <strong>Cal State Bakersfield</strong> 1.4%, <strong>Cal Poly</strong>{" "}
            0.9%, <strong>UC San Diego</strong> 0.7%,{" "}
            <strong>Long Beach State</strong> 0.6%,{" "}
            <strong>Sacramento State</strong> 0.5% and <strong>UC Riverside</strong>{" "}
            0.1%. <strong>California Baptist</strong> is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "One Bid, Probably a 13-Seed",
      body: (
        <>
          <p>
            The Big West gets one bid in 99.5% of simulations. Its champion is a
            13-seed 58% of the time, a 14-seed 20%, a 15-seed 10% and a 12-seed 8%.
          </p>
          <p>
            <strong>UC Santa Barbara</strong> makes the field in 52% of simulations
            with an average seed of 13.1. <strong>UC Irvine</strong> is at 32% and
            13.2. Those are about the same seed, so the league&apos;s March outlook
            depends on one of the two getting through.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1178,
          "Table of Big West NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: UC Santa Barbara 52%, UC Irvine 32%, Cal State Fullerton 7%, Utah Valley 2% and CSUN 2%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "A Strong Top Two, and a Median That Ranks 16th",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>UC Santa Barbara</strong> would win that game 59% of the time,
            13th among the 32 conferences&apos; best teams.{" "}
            <strong>UC Irvine</strong> is close to even at 49%.
          </p>
          <p>
            <strong>Cal State Fullerton</strong> is next at 30%. The median Big West
            team is at 18%, 16th of 32 conferences and almost level with the CAA and
            Sun Belt. <strong>California Baptist</strong> is lowest at 8%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Big West highlighted next to the 11 conferences closest to it. The Big West runs from UC Santa Barbara at 59% to California Baptist at 8%, with a median of 18%.",
          "Each logo is one team. The dashed line is the conference median. Big West highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Just Over .500, With One Power-Five Win",
      body: (
        <>
          <p>
            The Big West is 60-58 (51%) in non-conference games. Nineteen of the
            wins came against teams from outside Division I.
          </p>
          <p>
            It is 1-12 against the power five. The one win belongs to{" "}
            <strong>California Baptist</strong>, 80-77 at Utah on Dec. 9.
          </p>
          <p>
            <strong>UC Santa Barbara</strong> (9-1), <strong>UC Irvine</strong>{" "}
            (7-3) and <strong>Cal State Fullerton</strong> (7-3) had the best
            records outside the league. <strong>Long Beach State</strong> was 2-8.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3400,
          "Table of non-conference results by conference, expanded to show each Big West team. The Big West is 1-12 against power conferences and 59-46 (56%) against everyone else, with an average TWV of −3.07.",
          "Non-conference results against power and non-power opponents, Big West expanded by team. Games against other Big West teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Two Wins Over Nevada Near the Top",
      figures: [
        fig(
          "11a-best-wins.webp", 1303, 1018,
          "Table of the Big West's ten best wins this season, led by Utah Valley's 73-71 road win over Nevada",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Utah Valley&apos;s</strong> 73-71 win at Nevada on Nov. 14
                is the best of the season, and the only one on the list the
                50th-rated team would be expected to lose (47.6%).{" "}
                <strong>UC Irvine</strong> has three of the ten: at Seattle (55.3%),
                at home against New Mexico (70.5%) and at Hawai&apos;i (82.5%).{" "}
                <strong>Cal State Bakersfield&apos;s</strong> win over{" "}
                <strong>UC Santa Barbara</strong> (77.4%) is the best league win.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1301, 1019,
          "Table of the Big West's ten biggest upsets this season, led by Utah Valley's 73-71 road win over Nevada",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Utah Valley</strong> had an 8.7% chance at Nevada.{" "}
                <strong>California Baptist</strong> has three of the ten, all on the
                road: Utah (14.7%), <strong>UC San Diego</strong> (24.6%) and{" "}
                <strong>UC Riverside</strong> (30.7%).{" "}
                <strong>Long Beach State</strong> was at 15.9% when it won 91-84 at{" "}
                <strong>Cal State Fullerton</strong>.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1302, 1014,
          "Table of the Big West's ten worst losses this season, led by California Baptist's 81-62 home loss to Chicago State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                All ten came at home. <strong>California Baptist</strong> has the
                worst, an 81-62 loss to Chicago State that the 50th-rated team would
                win 98.8% of the time. Three of the top four were losses to league
                opponents: <strong>UC San Diego</strong> and{" "}
                <strong>UC Riverside</strong> to <strong>California Baptist</strong>{" "}
                (98.0% each), and <strong>Cal State Fullerton</strong> to{" "}
                <strong>Long Beach State</strong> (97.3%).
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
      matchups: [matchup("UC Irvine", "Cal State Fullerton")],
      text: (
        <>
          <strong>UC Irvine&apos;s</strong> first big road test of league play.{" "}
          <strong>Cal State Fullerton</strong> wins 42% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 14",
      matchups: [matchup("UC Santa Barbara", "Utah Valley")],
      text: (
        <>
          <strong>Utah Valley</strong> already won at Nevada this season. It wins
          this one 27% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 30",
      matchups: [matchup("UC Irvine", "UC Santa Barbara")],
      text: (
        <>
          The first meeting of the two favorites. <strong>UC Santa Barbara</strong>{" "}
          wins 70% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 25",
      matchups: [matchup("UC Santa Barbara", "UC Irvine")],
      text: (
        <>
          The rematch, with first place likely on the line.{" "}
          <strong>UC Irvine</strong> wins 53% of the time at home, where an average
          Big West team would win 15% of the time.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big West later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default bigWest20261227;
