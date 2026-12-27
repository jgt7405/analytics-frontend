// State of the WCC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/wcc-2026-12-27.mjs. No
// CWV section: league play starts January 2. If the data refreshes before
// publishing, recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/wcc/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "WCC");

const matchup = matchupBuilder(
  { "Santa Clara": "santa_clara.png", "Saint Mary's": "saint_mary's.png", Seattle: "seattle.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const wcc20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "WCC",
  conferenceSlug: "wcc",
  date: "2026-12-27",
  title: "Saint Mary's Leads the WCC, and Seattle Has Joined the Race",
  dek: "Saint Mary's is at 69% to finish first, down from 93% a month ago. Seattle was below 1% in mid-November and is now at 21%, close behind Santa Clara.",
  description:
    "Where every WCC basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Denver", "Loyola Marymount", "Pacific", "Pepperdine", "Portland", "Saint Mary's",
    "San Diego", "San Francisco", "Santa Clara", "Seattle",
  ],
  stats: [
    {
      value: "69%",
      label: "Saint Mary's finishes first",
      note: "ties included; it was 93% on Nov. 27",
    },
    {
      value: "21%",
      label: "Seattle finishes first",
      note: "it is 11-3 and has won six straight",
    },
    {
      value: "14%",
      label: "Chance the WCC gets two or more bids",
      note: "1.14 projected bids, down from a high of 1.29 on Dec. 5",
    },
    {
      value: "58%",
      label: "Saint Mary's makes the NCAA tournament",
      note: "including a 13% chance as an at-large",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Three Teams at 11 Wins or More",
      body: (
        <>
          <p>
            <strong>Saint Mary&apos;s</strong> is projected to win 12.9 of 16 league
            games. <strong>Santa Clara</strong> (11.3) and <strong>Seattle</strong>{" "}
            (11.0) are the only teams within four wins.
          </p>
          <p>
            <strong>San Diego</strong> leads the Straight From the Box tier at 8.8,
            followed by <strong>Pacific</strong> (7.6), <strong>Pepperdine</strong>{" "}
            (7.2) and <strong>San Francisco</strong> (7.0).
          </p>
          <p>
            <strong>Loyola Marymount</strong> (5.4), <strong>Portland</strong> and{" "}
            <strong>Denver</strong> (4.5 each) are Basically Vinegar.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1390, 1142,
          "Box-and-whisker chart of projected WCC conference wins, with teams boxed into four tiers: Grand Cru (Saint Mary's), Decanted (Santa Clara, Seattle), Straight From the Box (San Diego, Pacific, Pepperdine, San Francisco) and Basically Vinegar (Loyola Marymount, Portland, Denver). Projected wins run from 12.9 for Saint Mary's to 4.5 for Denver.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Saint Mary's Has Given Back 24 Points in a Month",
      body: (
        <>
          <p>
            <strong>Saint Mary&apos;s</strong> and <strong>Santa Clara</strong>{" "}
            traded the lead four times in the first two weeks.{" "}
            <strong>Saint Mary&apos;s</strong> took it for good on Nov. 14 and got
            to 93% on Nov. 27, the day after it beat UCLA by 15. It has since lost
            to Texas by three, at Oklahoma State by 22 and at New Mexico by one.
          </p>
          <p>
            <strong>Santa Clara</strong> bottomed out at 11% on Nov. 27 and is at
            26%. It lost three straight in December, then beat Boise State and
            Oregon State on neutral floors.
          </p>
          <p>
            <strong>Seattle</strong> jumped from 14% to 23% after beating Washington
            State by 30 on Dec. 19.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2433, 1236,
          "Line chart of each WCC team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Grand Cru (Saint Mary's), Decanted (Santa Clara, Seattle), Straight From the Box (San Diego, Pacific, Pepperdine, San Francisco) and Basically Vinegar (Loyola Marymount, Portland, Denver)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1235,
          "Line chart of each WCC team's chance to finish first, from late October to December 27, with Saint Mary's, Santa Clara and Seattle highlighted. Saint Mary's opens at 57%, peaks at 93% on November 27 and is at 69.3% now. Santa Clara opens at 50%, peaks at 71% on November 4 and is at 26.1% now. Seattle opens at 9%, peaks at 23% on December 23 and is at 21.2% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other seven teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "San Diego Up Four, Loyola Marymount Down Four",
      body: (
        <>
          <p>
            <strong>San Diego</strong> was projected 8th on November 1 and has been
            4th since November 15. <strong>Loyola Marymount</strong> has gone from
            4th to 8th.
          </p>
          <p>
            <strong>Saint Mary&apos;s</strong> passed <strong>Santa Clara</strong>{" "}
            for 1st by November 15, and the top three have been the same since
            December 1. Nobody else is more than one spot from where it started.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1097,
          "Grid of team logos showing the projected WCC order on five dates from November 1 to December 27. Saint Mary's is 1st now. San Diego rises from 8th to 4th; Loyola Marymount falls from 4th to 8th.",
          "Projected order of finish on each date, best (1) to worst (10).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Seven Opponents Twice, Two Once",
      body: (
        <>
          <p>
            Each team plays seven league opponents twice and the other two once. An
            average WCC team would win 8.5 of 16 games with{" "}
            <strong>Saint Mary&apos;s</strong> schedule and 7.7 with{" "}
            <strong>Pepperdine&apos;s</strong> or{" "}
            <strong>Loyola Marymount&apos;s</strong>.
          </p>
          <p>
            The hardest trip is to <strong>Saint Mary&apos;s</strong>, where an
            average WCC team would win 12% of the time. <strong>Santa Clara</strong>{" "}
            (18%) and <strong>Seattle</strong> (20%) are next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 982,
          "Table of WCC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Saint Mary's has the easiest schedule at 8.5 expected wins and Loyola Marymount the hardest at 7.7.",
          "Expected wins for an average WCC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Saint Mary's Is the Only Team Above Zero",
      body: (
        <>
          <p>
            <strong>Saint Mary&apos;s</strong> (+0.1) is 11-4 and ranks 58th in the
            country. <strong>Santa Clara</strong> is 95th,{" "}
            <strong>San Diego</strong> 99th and <strong>Seattle</strong> 112th.
          </p>
          <p>
            <strong>Seattle</strong> has the fewest losses in the league at 11-3,
            but one of them was by 27 points at home to UTSA.
          </p>
          <p>
            <strong>Denver</strong> is last at 312th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 996,
          "Table of WCC teams ranked by True Win Value with actual and expected records. Saint Mary's 58th nationally at +0.1, Santa Clara 95th nationally at −1.2 and San Diego 99th nationally at −1.3 lead. Denver 312th nationally at −6.4 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "WCC tournament",
      heading: "Seattle Is Up to 20% in March",
      body: (
        <>
          <p>
            <strong>Saint Mary&apos;s</strong> wins the WCC tournament in 45% of
            simulations, down from 65% on Dec. 1.
          </p>
          <p>
            <strong>Santa Clara</strong> is at 26% and <strong>Seattle</strong> 20%.{" "}
            <strong>Seattle</strong> opened at 9% and was as low as 2% on Nov. 16.{" "}
            <strong>San Diego</strong> (5%) and <strong>Pepperdine</strong> (3%) are
            the only others above 2%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1236,
          "Line chart of each WCC team's chance to win the conference tournament over time, with Saint Mary's, Santa Clara and Seattle highlighted. Saint Mary's is at 44.6%. Santa Clara is at 25.7%. Seattle is at 19.6%.",
          <>
            Chance to win the WCC tournament, from late October to today. Other
            teams as of December 27: <strong>San Diego</strong> 4.9%,{" "}
            <strong>Pepperdine</strong> 2.6%, <strong>Pacific</strong> 1.4%,{" "}
            <strong>San Francisco</strong> 0.7% and{" "}
            <strong>Loyola Marymount</strong> 0.5%. <strong>Portland</strong> and{" "}
            <strong>Denver</strong> are at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Only Saint Mary's Has a Real At-Large Path",
      body: (
        <>
          <p>
            <strong>Saint Mary&apos;s</strong> makes the NCAA tournament in 58% of
            simulations with an average seed of 11.6. That includes a 13% chance as
            an at-large.
          </p>
          <p>
            <strong>Santa Clara</strong> (27%) and <strong>Seattle</strong> (20%)
            would almost certainly have to win the conference tournament. Each has
            an at-large chance of 1% or less. <strong>Santa Clara</strong> averages
            a 12.5 seed when it gets in and <strong>Seattle</strong> a 12.9.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1038,
          "Table of WCC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Saint Mary's 58%, Santa Clara 27%, Seattle 20%, San Diego 5% and Pepperdine 3%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Saint Mary's Is a 13-Seed in the Middle",
      body: (
        <>
          <p>
            <strong>Saint Mary&apos;s</strong> ceiling is a 10-seed and its middle
            outcome is a 13. Its floor is out of the field.
          </p>
          <p>
            <strong>Santa Clara</strong> tops out at a 12, <strong>Seattle</strong>{" "}
            at a 13 and <strong>San Diego</strong> at a 15. All three are out in
            their middle outcomes.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1901,
          "WCC NCAA seeding ceilings and floors. Saint Mary's: ceiling 10-seed, floor outside the field. Santa Clara: ceiling 12-seed, floor outside the field. Seattle: ceiling 13-seed, floor outside the field. San Diego: ceiling 15-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Three Teams at 60% or Better",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Saint Mary&apos;s</strong> would win that game 73% of the time,
            9th among the 32 conferences&apos; best teams.{" "}
            <strong>Santa Clara</strong> is at 63% and <strong>Seattle</strong> at
            60%.
          </p>
          <p>
            The median WCC team is at 33%, also 9th, between the Mountain West (37%)
            and American (31%). <strong>Portland</strong> and{" "}
            <strong>Denver</strong> are lowest at 15%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, WCC highlighted next to the other top conferences. The WCC runs from Saint Mary's at 73% to Denver at 15%, with a median of 33%.",
          "Each logo is one team. The dashed line is the conference median. WCC highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "1.14 Bids, Down From 1.29",
      body: (
        <>
          <p>
            The WCC opened at 1.03 projected bids and peaked at 1.29 on Dec. 5. It
            has come down since as <strong>Saint Mary&apos;s</strong> lost two road
            games in a week.
          </p>
          <p>
            There&apos;s an 86% chance of one bid and a 14% chance of two.
          </p>
          <p>
            <strong>Saint Mary&apos;s</strong> opened with a 39% chance to make the
            field, got as high as 88% and is at 58%. A second bid most likely takes{" "}
            <strong>Saint Mary&apos;s</strong> losing the conference tournament and
            getting in as an at-large.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2373, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the WCC highlighted and every other conference in gray. The WCC goes from 1.0 bids to 1.1.",
          <>
            Projected NCAA bids by conference since late October, WCC highlighted.
            Other conferences are in gray, labeled with their projected bids on
            December 27.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1021, 1455] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "UCLA and Colorado Are the Power-Five Wins",
      body: (
        <>
          <p>
            The WCC is 92-56 (62%) in non-conference games, 10th of 32 conferences.
            Fourteen of the wins came against teams from outside Division I.
          </p>
          <p>
            It is 2-10 against the power five. <strong>Saint Mary&apos;s</strong>{" "}
            beat UCLA 85-70 on a neutral floor, and <strong>Portland</strong> won
            77-74 at Colorado.
          </p>
          <p>
            <strong>Seattle</strong> is 11-3, and <strong>Saint Mary&apos;s</strong>{" "}
            and <strong>Pepperdine</strong> are both 11-4.{" "}
            <strong>Loyola Marymount</strong> (7-8), <strong>Portland</strong> (7-8)
            and <strong>Denver</strong> (6-9) are the only teams below .500.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 1812,
          "Table of non-conference results by conference, expanded to show each WCC team. The WCC is 2-10 against power conferences and 90-46 (66%) against everyone else, with an average TWV of −3.28.",
          "Non-conference results against power and non-power opponents, WCC expanded by team. Games against other WCC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Santa Clara Has Four of the Best Wins",
      figures: [
        fig(
          "11a-best-wins.webp", 1298, 1016,
          "Table of the WCC's ten best wins this season, led by Saint Mary's's 85-70 neutral-site win over UCLA",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Saint Mary&apos;s</strong> win over UCLA is the best by a
                lot. The 50th-rated team would win that game 21.0% of the time.{" "}
                <strong>Santa Clara</strong> has four of the ten: Oregon State
                (65.5%), Boise State (67.7%), New Mexico (70.5%) and North Texas
                (79.0%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1294, 1016,
          "Table of the WCC's ten biggest upsets this season, led by Portland's 77-74 road win over Colorado",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Portland</strong> had a 7.0% chance at Colorado and has
                three of the ten. <strong>San Francisco</strong> was at 14.1% before
                its 64-52 win at Texas State, and <strong>Saint Mary&apos;s</strong>{" "}
                was at 18.9% against UCLA.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1302, 1010,
          "Table of the WCC's ten worst losses this season, led by Portland's 94-88 home loss to East Texas A&M",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Portland</strong> also has four of the ten here, led by a
                94-88 home loss to East Texas A&amp;M that the 50th-rated team would
                win 98.5% of the time. <strong>Seattle&apos;s</strong> 86-59 home
                loss to UTSA is second (98.0%), and it&apos;s the only one by a team
                in the top three.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 30",
      matchups: [matchup("Santa Clara", "Saint Mary's")],
      text: (
        <>
          The first game between any of the top three.{" "}
          <strong>Saint Mary&apos;s</strong> wins 71% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Saint Mary's", "Seattle")],
      text: (
        <>
          <strong>Seattle&apos;s</strong> best shot at the favorite is close to a
          coin flip. It wins 48% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 16",
      matchups: [matchup("Santa Clara", "Seattle")],
      text: (
        <>
          The rematch of their Feb. 3 game at <strong>Santa Clara</strong>.{" "}
          <strong>Seattle</strong> wins 59% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("Saint Mary's", "Santa Clara")],
      text: (
        <>
          The last game among the top three. <strong>Santa Clara</strong> wins 52%
          of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the WCC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default wcc20261227;
