// State of the Missouri Valley, December 27, 2026. Numbers and images are from
// the December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/missouri-
// valley-2026-12-27.mjs.  If the data refreshes before publishing, recapture
// every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/missouri-valley/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Missouri Valley");

const matchup = matchupBuilder(
  { UIC: "uic.png", "Murray State": "murray_state.png", "Illinois State": "illinois_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const missouriValley20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Missouri Valley",
  conferenceSlug: "missouri-valley",
  date: "2026-12-27",
  title: "Murray State Has the Missouri Valley Almost Wrapped Up",
  dek: "Murray State is 13-1, at 97% to finish first and 88% to make the NCAA tournament. The question left is whether the Racers could get in without winning in March.",
  description:
    "Where every Missouri Valley basketball team stands on December 27, 2026, two games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Belmont", "Bradley", "Drake", "Evansville", "Illinois State", "Indiana State",
    "Murray State", "Northern Iowa", "Southern Illinois", "UIC", "Valparaiso",
  ],
  stats: [
    {
      value: "97%",
      label: "Murray State finishes first",
      note: "ties included; UIC was the opening-day favorite at 45%",
    },
    {
      value: "88%",
      label: "Murray State makes the NCAA tournament",
      note: "74% by winning the conference tournament and 14% as an at-large",
    },
    {
      value: "4.6",
      label: "Projected wins between 1st and 2nd",
      note: "Murray State at 18.2 of 20, Illinois State at 13.6",
    },
    {
      value: "37th",
      label: "Murray State in TWV",
      note: "13-1; its one loss was to NC State on a neutral floor",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Murray State Is Projected to Go 18-2",
      body: (
        <>
          <p>
            <strong>Murray State</strong> is projected to win 18.2 of 20 league
            games. Even a bad outcome for the <strong>Racers</strong>, 16 wins, is
            better than what <strong>Illinois State</strong> (13.6) and{" "}
            <strong>UIC</strong> (12.6) are expected to do.
          </p>
          <p>
            <strong>Drake</strong> (11.1), <strong>Belmont</strong> (10.7),{" "}
            <strong>Valparaiso</strong> (10.3) and{" "}
            <strong>Southern Illinois</strong> (9.9) are within about a win of each
            other. All four Skipped Leg Day.
          </p>
          <p>
            <strong>Northern Iowa</strong> is at 7.6, and{" "}
            <strong>Evansville</strong> (6.6), <strong>Indiana State</strong> (5.3)
            and <strong>Bradley</strong> (4.1) are all still looking for their first
            league win.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1521, 1142,
          "Box-and-whisker chart of projected Missouri Valley conference wins, with teams boxed into four tiers: Swole (Murray State), Spotters (Illinois State, UIC), Skipped Leg Day (Drake, Belmont, Valparaiso, Southern Illinois) and Hogging the Bench (Northern Iowa, Evansville, Indiana State, Bradley). Projected wins run from 18.2 for Murray State to 4.1 for Bradley.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Three Contenders on Opening Day, One Now",
      body: (
        <>
          <p>
            <strong>UIC</strong> opened as the favorite at 45%, with{" "}
            <strong>Murray State</strong> at 40% and <strong>Illinois State</strong>{" "}
            at 22%. The <strong>Racers</strong> took the lead on Nov. 3 and kept
            climbing.
          </p>
          <p>
            They were at 65% after a 94-57 win over Alcorn State on Nov. 10. They
            won by 26 over <strong>Illinois State</strong> on Dec. 17 and by 27 at{" "}
            <strong>Indiana State</strong> on Dec. 19, and reached 99% the next day.
          </p>
          <p>
            <strong>Illinois State</strong> is at 4% and <strong>UIC</strong> is at
            1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2387, 1234,
          "Line chart of each Missouri Valley team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Swole (Murray State), Spotters (Illinois State, UIC), Skipped Leg Day (Drake, Belmont, Valparaiso, Southern Illinois) and Hogging the Bench (Northern Iowa, Evansville, Indiana State, Bradley)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1235,
          "Line chart of each Missouri Valley team's chance to finish first, from late October to December 27, with Murray State, Illinois State and UIC highlighted. Murray State opens at 40%, peaks at 99% on December 20 and is at 97.4% now. Illinois State opens at 22%, peaks at 26% on October 31 and is at 3.8% now. UIC opens at 45%, peaks at 45% on October 30 and is at 1.3% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other eight teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1123, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "The Top Three Haven't Changed Since November",
      body: (
        <>
          <p>
            <strong>Murray State</strong>, <strong>Illinois State</strong> and{" "}
            <strong>UIC</strong> have been the top three on every date, with only
            the order changing. <strong>UIC</strong> was 1st on November 1 and has
            been 3rd since December 1.
          </p>
          <p>
            No team has moved more than three spots all season.{" "}
            <strong>Bradley</strong> has dropped three, from 8th to 11th, and{" "}
            <strong>Evansville</strong> and <strong>Southern Illinois</strong> have
            each climbed two.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1181,
          "Grid of team logos showing the projected Missouri Valley order on five dates from November 1 to December 27. Murray State is 1st now. Southern Illinois rises from 9th to 7th; Bradley falls from 8th to 11th.",
          "Projected order of finish on each date, best (1) to worst (11).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Everyone Has to Go to Murray State",
      body: (
        <>
          <p>
            Each of the eleven teams plays the other ten at home and on the road. An
            average Missouri Valley team would win 11.0 of 20 games with{" "}
            <strong>Murray State&apos;s</strong> schedule, since the{" "}
            <strong>Racers</strong> don&apos;t have to play themselves, and 9.6 with{" "}
            <strong>Bradley&apos;s</strong>.
          </p>
          <p>
            That average team would win at <strong>Murray State</strong> 6% of the
            time. Hosting the <strong>Racers</strong> (15%) is harder than any other
            road game in the league. A trip to <strong>Illinois State</strong> is
            next at 22%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1049,
          "Table of Missouri Valley schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Murray State has the easiest schedule at 11.0 expected wins and Bradley the hardest at 9.6.",
          "Expected wins for an average Missouri Valley team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Murray State Leads, With Drake Close Behind",
      body: (
        <>
          <p>
            Every team has played two league games. <strong>Murray State</strong>{" "}
            (+1.02), <strong>Drake</strong> (+0.85) and <strong>UIC</strong> (+0.59)
            are 2-0. <strong>Drake</strong> won at <strong>Evansville</strong> and
            beat <strong>Southern Illinois</strong> at home.
          </p>
          <p>
            <strong>Illinois State</strong> is 1-1 (+0.39) after a loss at{" "}
            <strong>Murray State</strong> and a home win over{" "}
            <strong>Belmont</strong>. <strong>Bradley</strong> (−1.15) and{" "}
            <strong>Evansville</strong> (−1.00) are at the bottom at 0-2.
          </p>
          <p>
            <strong>Indiana State</strong> is also 0-2 but at −0.45, because its
            games were against <strong>Murray State</strong> and at{" "}
            <strong>UIC</strong>.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1512, 2284,
          "Table of Missouri Valley teams by Conference Win Value, with every league game colored by difficulty. Murray State leads at +1.02 (2-0) and Bradley is last at −1.15 (0-2).",
          "CWV: league wins above (or below) what a .500 Missouri Valley team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Murray State Is 37th, and Nobody Else Is Close",
      body: (
        <>
          <p>
            <strong>Murray State&apos;s</strong> +1.0 means it has won one more game
            than the 50th-rated team would be expected to win against the same
            schedule. That&apos;s 37th in the country.
          </p>
          <p>
            <strong>Valparaiso</strong> (129th) is next, helped by a win at Purdue.{" "}
            <strong>UIC</strong> (142nd), <strong>Illinois State</strong> (158th),{" "}
            <strong>Belmont</strong> (168th) and <strong>Drake</strong> (199th)
            follow.
          </p>
          <p>
            <strong>Bradley</strong> is last at 340th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1066,
          "Table of Missouri Valley teams ranked by True Win Value with actual and expected records. Murray State 37th nationally at +1.0, Valparaiso 129th nationally at −2.4 and UIC 142nd nationally at −2.7 lead. Bradley 340th nationally at −7.5 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Missouri Valley tournament",
      heading: "Murray State Wins It 74% of the Time",
      body: (
        <>
          <p>
            <strong>Murray State</strong> wins the Missouri Valley tournament in 74%
            of simulations. It opened at 27% and was at a high of 75% on Dec. 21.
          </p>
          <p>
            <strong>Illinois State</strong> (10%), <strong>UIC</strong> (6%),{" "}
            <strong>Belmont</strong> (3%), <strong>Drake</strong> (3%) and{" "}
            <strong>Valparaiso</strong> (3%) are next. <strong>UIC</strong> opened
            as the favorite at 28%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1236,
          "Line chart of each Missouri Valley team's chance to win the conference tournament over time, with Murray State, Illinois State and UIC highlighted. Murray State is at 74.1%. Illinois State is at 9.7%. UIC is at 5.7%.",
          <>
            Chance to win the Missouri Valley tournament, from late October to
            today. Other teams as of December 27: <strong>Belmont</strong> 3.4%,{" "}
            <strong>Valparaiso</strong> 2.6%, <strong>Drake</strong> 2.6%,{" "}
            <strong>Southern Illinois</strong> 1.5%, <strong>Northern Iowa</strong>{" "}
            0.2%, <strong>Evansville</strong> 0.1% and <strong>Bradley</strong>{" "}
            0.1%. <strong>Indiana State</strong> is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "An 11-Seed if It's Murray State, a 14 or Worse if It Isn't",
      body: (
        <>
          <p>
            <strong>Murray State</strong> makes the NCAA tournament in 88% of
            simulations with an average seed of 10.8. The <strong>Racers</strong>{" "}
            get in as an at-large team in 14% of them, and they&apos;re the only
            Missouri Valley team with an at-large chance.
          </p>
          <p>
            For anyone else it takes a tournament win, and the seed would be worse.{" "}
            <strong>Illinois State</strong> averages a 13.8, <strong>UIC</strong> a
            14.2 and <strong>Belmont</strong> a 14.5.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1108,
          "Table of Missouri Valley NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Murray State 88%, Illinois State 10%, UIC 6%, Belmont 3% and Valparaiso 3%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Murray State Could Be a 9-Seed or on the Bubble",
      body: (
        <>
          <p>
            <strong>Murray State&apos;s</strong> ceiling is a 9-seed and its middle
            outcome is an 11. Its floor is the Next Four Out, so losing in the
            conference tournament could leave the <strong>Racers</strong> out.
          </p>
          <p>
            <strong>Illinois State</strong> tops out at a 14 and{" "}
            <strong>UIC</strong> at a 15. Nobody else has a ceiling in the field.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1901,
          "Missouri Valley NCAA seeding ceilings and floors. Murray State: ceiling 9-seed, floor Next Four Out. Illinois State: ceiling 14-seed, floor outside the field. UIC: ceiling 15-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "One Team at 79%, the Next at 44%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Murray State</strong> would win that game 79% of the time.
            That&apos;s 7th among the 32 conferences&apos; best teams, ahead of the
            Mountain West&apos;s.
          </p>
          <p>
            <strong>Illinois State</strong> (44%) and <strong>UIC</strong> (37%) are
            next. The median Missouri Valley team is at 27%, 11th of 32 conferences
            and between the American and Conference USA. <strong>Bradley</strong> is
            lowest at 9%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Missouri Valley highlighted next to the other top conferences. The Missouri Valley runs from Murray State at 79% to Bradley at 9%, with a median of 27%.",
          "Each logo is one team. The dashed line is the conference median. Missouri Valley highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "1.14 Bids, Close to the Season High",
      body: (
        <>
          <p>
            The Missouri Valley opened at 1.01 bids and peaked at 1.16 on Dec. 25.
            All of the growth is <strong>Murray State</strong>.
          </p>
          <p>
            There&apos;s an 86% chance of one bid and a 14% chance of two. A second
            bid would mean somebody else won the conference tournament and the{" "}
            <strong>Racers</strong> got in as an at-large.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the Missouri Valley highlighted and every other conference in gray. The Missouri Valley goes from 1.0 bids to 1.1.",
          <>
            Projected NCAA bids by conference since late October, Missouri Valley
            highlighted. Other conferences are in gray, labeled with their projected
            bids on December 27.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1021, 1455] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Wins Over Purdue, Wisconsin and Georgia Tech",
      body: (
        <>
          <p>
            The Missouri Valley is 75-53 (59%) in non-conference games, 13th of 32
            conferences. Eighteen of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 3-8 against the power five. <strong>Valparaiso</strong> won 83-80
            at Purdue on Nov. 6, and <strong>Murray State</strong> beat Wisconsin by
            17 and Georgia Tech by 11, both on neutral floors.
          </p>
          <p>
            <strong>Murray State</strong> (11-1), <strong>Valparaiso</strong> (8-3),{" "}
            <strong>UIC</strong> (8-4) and <strong>Belmont</strong> (8-4) have the
            best records. <strong>Bradley</strong> is 4-7.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3328,
          "Table of non-conference results by conference, expanded to show each Missouri Valley team. The Missouri Valley is 3-8 against power conferences and 72-45 (62%) against everyone else, with an average TWV of −3.14.",
          "Non-conference results against power and non-power opponents, Missouri Valley expanded by team. Games against other Missouri Valley teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Valparaiso Beat Purdue on the Road",
      figures: [
        fig(
          "11a-best-wins.webp", 1296, 1015,
          "Table of the Missouri Valley's ten best wins this season, led by Valparaiso's 83-80 road win over Purdue",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Valparaiso&apos;s</strong> win at Purdue is the best in the
                league: the 50th-rated team would win that game only 30.9% of the
                time. <strong>Murray State</strong> has half the list, led by a
                70-53 win over Wisconsin (54.5%) and an 83-65 win over Santa Clara
                (64.1%), both on neutral floors.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1293, 790,
          "Table of the Missouri Valley's seven biggest upsets this season, led by Valparaiso's 83-80 road win over Purdue",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Valparaiso</strong> had a 5.7% chance at Purdue.{" "}
                <strong>Bradley&apos;s</strong> 62-61 win over George Mason on a
                neutral floor is second at 7.6%. Only seven Missouri Valley wins
                this season came as an underdog, and <strong>Indiana State</strong>{" "}
                has two of them.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1298, 1011,
          "Table of the Missouri Valley's ten worst losses this season, led by Bradley's 57-49 home loss to Chicago State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Bradley</strong> has three of the ten, including the worst,
                a 57-49 home loss to Chicago State that the 50th-rated team would
                win 98.8% of the time. <strong>Illinois State</strong> lost to
                Chicago State as well (96.8%). <strong>Valparaiso&apos;s</strong>{" "}
                99-89 loss to Southern Miss is fifth (97.0%).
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
      matchups: [matchup("UIC", "Murray State")],
      text: (
        <>
          Two 2-0 teams, but <strong>Murray State</strong> wins 91% of the time at
          home.
        </>
      ),
    },
    {
      date: "Jan 30",
      matchups: [matchup("Illinois State", "UIC")],
      text: (
        <>
          The race for second. <strong>UIC</strong> wins 55% of the time at home and{" "}
          <strong>Illinois State</strong> 68% in the rematch on Feb. 15.
        </>
      ),
    },
    {
      date: "Feb 3",
      matchups: [matchup("Murray State", "UIC")],
      text: (
        <>
          The first of <strong>Murray State&apos;s</strong> toughest road games in
          February. <strong>UIC</strong> wins 21% of the time.
        </>
      ),
    },
    {
      date: "Feb 12",
      matchups: [matchup("Murray State", "Illinois State")],
      text: (
        <>
          The game <strong>Murray State</strong> is most likely to lose.{" "}
          <strong>Illinois State</strong> wins 27% of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Missouri Valley later in the season. Until then,
      the live pages linked under each chart update every day.
    </p>
  ),
};

export default missouriValley20261227;
