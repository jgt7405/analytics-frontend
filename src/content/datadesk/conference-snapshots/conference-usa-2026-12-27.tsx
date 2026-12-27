// State of Conference USA, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/conference-
// usa-2026-12-27.mjs. No CWV section: league play starts December 31. No bids-
// over-time or ceiling/floor section: it is a one-bid league in nearly every
// simulation. If the data refreshes before publishing, recapture every figure
// and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/conference-usa/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Conference USA");

const matchup = matchupBuilder(
  { "Western Kentucky": "western_kentucky.png", "Kennesaw State": "kennesaw_state.png", Liberty: "liberty.png", "Sam Houston": "sam_houston.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const conferenceUsa20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Conference USA",
  conferenceSlug: "conference-usa",
  date: "2026-12-27",
  title: "Western Kentucky Leads, With Three Real Challengers",
  dek: "Western Kentucky has been the favorite all season, but not by as much as it was at Thanksgiving. Sam Houston, Liberty and Kennesaw State are each within three projected wins.",
  description:
    "Where every Conference USA basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Delaware", "FIU", "Jacksonville State", "Kennesaw State", "Liberty",
    "Middle Tennessee", "Missouri State", "New Mexico State", "Sam Houston",
    "Western Kentucky",
  ],
  stats: [
    {
      value: "61%",
      label: "Western Kentucky finishes first",
      note: "ties included; it was 77% on Nov. 27",
    },
    {
      value: "4",
      label: "Teams with at least a 14% chance to finish first",
      note: "Western Kentucky, Sam Houston (25%), Liberty (21%) and Kennesaw State (14%)",
    },
    {
      value: "36%",
      label: "Western Kentucky wins the conference tournament",
      note: "and most likely a 13- or 14-seed; Sam Houston is at 19%",
    },
    {
      value: "61%",
      label: "Non-conference win percentage",
      note: "80-52; 12th of 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Western Kentucky by a Win and a Half",
      body: (
        <>
          <p>
            <strong>Western Kentucky</strong> is projected to win 13.1 of 18 league
            games. <strong>Sam Houston</strong> (11.5), <strong>Liberty</strong>{" "}
            (11.3) and <strong>Kennesaw State</strong> (10.6) are close enough to
            catch it.
          </p>
          <p>
            Four teams are in the Countdown tier, separated by less than a win:{" "}
            <strong>Delaware</strong> (9.0), <strong>FIU</strong> (8.6),{" "}
            <strong>Middle Tennessee</strong> (8.4) and{" "}
            <strong>New Mexico State</strong> (8.2). <strong>Delaware</strong> has
            the best chance of the four to finish first, at 4%.
          </p>
          <p>
            <strong>Jacksonville State</strong> is ninth at 6.6 wins, and{" "}
            <strong>Missouri State</strong> is well behind everyone at 3.0.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1390, 1142,
          "Box-and-whisker chart of projected Conference USA conference wins, with teams boxed into five tiers: In Orbit (Western Kentucky), Cleared to Launch (Sam Houston, Liberty, Kennesaw State), Countdown (Delaware, FIU, Middle Tennessee, New Mexico State), On Hold (Jacksonville State) and Scrubbed (Missouri State). Projected wins run from 13.1 for Western Kentucky to 3.0 for Missouri State.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Sam Houston Came From Nowhere to Chase Western Kentucky",
      body: (
        <>
          <p>
            <strong>Western Kentucky</strong> opened at 48% to finish first and{" "}
            <strong>Liberty</strong> at 34%. The <strong>Hilltoppers</strong>{" "}
            reached 77% on Nov. 27. A 79-65 loss at Evansville on Dec. 5 took them
            from 74% to 62%, and they&apos;ve stayed near there since.
          </p>
          <p>
            <strong>Sam Houston</strong> opened at 4%. The <strong>Bearkats</strong>{" "}
            won 83-69 at Boise State on Nov. 20 and got as high as 31% on Dec. 11.
            They&apos;re at 25% after a 79-68 win at Utah.
          </p>
          <p>
            <strong>Liberty</strong> fell to 7% on Nov. 27 but has worked back to
            21%. <strong>Kennesaw State</strong> has been the steadiest of the
            group, opening at 12% and sitting at 14% now.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2385, 1236,
          "Line chart of each Conference USA team's projected average finish from late October to December 27, with the same five tiers labeled at the right: In Orbit (Western Kentucky), Cleared to Launch (Sam Houston, Liberty, Kennesaw State), Countdown (Delaware, FIU, Middle Tennessee, New Mexico State), On Hold (Jacksonville State) and Scrubbed (Missouri State)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Conference USA team's chance to finish first, from late October to December 27, with Western Kentucky, Sam Houston, Liberty and Kennesaw State highlighted. Western Kentucky opens at 48%, peaks at 77% on November 27 and is at 61.0% now. Sam Houston opens at 4%, peaks at 31% on December 11 and is at 25.0% now. Liberty opens at 34%, peaks at 34% on October 31 and is at 20.7% now. Kennesaw State opens at 12%, peaks at 17% on November 22 and is at 14.1% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other six teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Sam Houston and Delaware Each Jump Five Spots",
      body: (
        <>
          <p>
            <strong>Sam Houston</strong> was projected 7th on November 1 and has
            been 2nd since November 15. <strong>Delaware</strong> has climbed just
            as far, from last to 5th, with most of it coming in December.
          </p>
          <p>
            <strong>New Mexico State</strong> has dropped the most, from 3rd to 8th.{" "}
            <strong>Western Kentucky</strong> has been 1st and{" "}
            <strong>Kennesaw State</strong> 4th on every date.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1097,
          "Grid of team logos showing the projected Conference USA order on five dates from November 1 to December 27. Western Kentucky is 1st now. Sam Houston rises from 7th to 2nd; New Mexico State falls from 3rd to 8th.",
          "Projected order of finish on each date, best (1) to worst (10).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A Double Round Robin, With Four Tough Road Trips",
      body: (
        <>
          <p>
            Each of the ten teams plays the other nine at home and on the road, so
            the better teams have slightly easier schedules. An average Conference
            USA team would win 9.4 games with{" "}
            <strong>Western Kentucky&apos;s</strong> schedule and 8.3 with{" "}
            <strong>Missouri State&apos;s</strong>.
          </p>
          <p>
            The hardest game in the league is at <strong>Western Kentucky</strong>,
            where an average Conference USA team would win 18% of the time.{" "}
            <strong>Sam Houston</strong> (25%), <strong>Liberty</strong> (26%) and{" "}
            <strong>Kennesaw State</strong> (30%) are next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 982,
          "Table of Conference USA schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Western Kentucky has the easiest schedule at 9.4 expected wins and Missouri State the hardest at 8.3.",
          "Expected wins for an average Conference USA team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Seven Teams Rank Between 98th and 145th",
      body: (
        <>
          <p>
            <strong>Western Kentucky</strong> (98th) and{" "}
            <strong>Kennesaw State</strong> (100th) have the best résumés in the
            league. <strong>Sam Houston</strong> (125th), <strong>FIU</strong>{" "}
            (127th), <strong>Liberty</strong> (133rd),{" "}
            <strong>Middle Tennessee</strong> (139th) and <strong>Delaware</strong>{" "}
            (145th) aren&apos;t far behind.
          </p>
          <p>
            <strong>Kennesaw State</strong> is 10-3 with a 90-82 win at South
            Florida, and its résumé is better than its projected finish of 4th.
          </p>
          <p>
            <strong>New Mexico State</strong> (242nd) and{" "}
            <strong>Missouri State</strong> (259th) are at the bottom.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 996,
          "Table of Conference USA teams ranked by True Win Value with actual and expected records. Western Kentucky 98th nationally at −1.3, Kennesaw State 100th nationally at −1.4 and Sam Houston 125th nationally at −2.2 lead. Missouri State 259th nationally at −5.4 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Conference USA tournament",
      heading: "Four Teams Have at Least a 1-in-8 Chance",
      body: (
        <>
          <p>
            <strong>Western Kentucky</strong> wins the Conference USA tournament in
            36% of simulations, down from a peak of 45% on Dec. 5.{" "}
            <strong>Sam Houston</strong> is at 19%, <strong>Liberty</strong> 16% and{" "}
            <strong>Kennesaw State</strong> 13%.
          </p>
          <p>
            <strong>Delaware</strong> has gone from 1% on opening day to 5%.{" "}
            <strong>New Mexico State</strong> opened at 14% and is at 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Conference USA team's chance to win the conference tournament over time, with Western Kentucky, Sam Houston, Liberty and Kennesaw State highlighted. Western Kentucky is at 35.9%. Sam Houston is at 18.9%. Liberty is at 15.9%. Kennesaw State is at 12.9%.",
          <>
            Chance to win the Conference USA tournament, from late October to today.
            Other teams as of December 27: <strong>Delaware</strong> 5.3%,{" "}
            <strong>FIU</strong> 3.6%, <strong>Middle Tennessee</strong> 3.2%,{" "}
            <strong>New Mexico State</strong> 3.1%,{" "}
            <strong>Jacksonville State</strong> 1.1% and{" "}
            <strong>Missouri State</strong> 0.1%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "One Bid, Most Likely a 14-Seed",
      body: (
        <>
          <p>
            Conference USA gets exactly one bid in every simulation. Its champion is
            a 14-seed 38% of the time, with a 13-seed (28%) and a 15-seed (27%)
            about equally likely.
          </p>
          <p>
            <strong>Western Kentucky</strong> would get the best seed, averaging a
            13.4 when it makes the field. <strong>Sam Houston</strong> averages a
            14.0, <strong>Liberty</strong> a 14.2 and{" "}
            <strong>Kennesaw State</strong> a 14.4.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1038,
          "Table of Conference USA NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Western Kentucky 36%, Sam Houston 19%, Liberty 16%, Kennesaw State 13% and Delaware 5%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The 12th-Best Median in the Country",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Western Kentucky</strong> would win that game 50% of the time,
            14th among the 32 conferences&apos; best teams.{" "}
            <strong>Sam Houston</strong> (39%), <strong>Liberty</strong> (38%) and{" "}
            <strong>Kennesaw State</strong> (34%) follow.
          </p>
          <p>
            The median Conference USA team is at 25%, 12th of 32 conferences,
            between the Missouri Valley and the MAC. <strong>Missouri State</strong>{" "}
            is the outlier at 6%. Nobody else is below 16%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Conference USA highlighted next to the 11 conferences closest to it. Conference USA runs from Western Kentucky at 50% to Missouri State at 6%, with a median of 25%.",
          "Each logo is one team. The dashed line is the conference median. Conference USA highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Two Big 12 Road Wins and a 61% Win Rate",
      body: (
        <>
          <p>
            Conference USA is 80-52 (61%) in non-conference games, 12th of 32
            conferences. Twenty-five of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 2-11 against the power five. Both wins came on the road against
            Big 12 teams: <strong>FIU</strong> at UCF and{" "}
            <strong>Sam Houston</strong> at Utah.
          </p>
          <p>
            <strong>Kennesaw State</strong> and <strong>Liberty</strong> have ten
            wins each, at 10-3 and 10-4. <strong>New Mexico State</strong> (5-8) and{" "}
            <strong>Missouri State</strong> (5-7) are the only teams with losing
            records.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3255,
          "Table of non-conference results by conference, expanded to show each Conference USA team. Conference USA is 2-11 against power conferences and 78-41 (66%) against everyone else, with an average TWV of −2.92.",
          "Non-conference results against power and non-power opponents, Conference USA expanded by team. Games against other Conference USA teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "The Best Wins All Came Away From Home, Led by Jacksonville State at Wichita State",
      figures: [
        fig(
          "11a-best-wins.webp", 1301, 1010,
          "Table of Conference USA's ten best wins this season, led by Jacksonville State's 80-79 road win over Wichita State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Jacksonville State&apos;s</strong> 80-79 win at Wichita
                State on Dec. 21 tops the list. The 50th-rated team would win that
                game 41.6% of the time. <strong>FIU&apos;s</strong> 85-76 win at UCF
                is second (44.0%). <strong>Western Kentucky</strong> beat George
                Washington 86-78 on a neutral floor (55.0%), and{" "}
                <strong>Sam Houston</strong> won at Boise State (55.6%). None of the
                ten was a home game.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1298, 1018,
          "Table of Conference USA's ten biggest upsets this season, led by Jacksonville State's 80-79 road win over Wichita State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The top two are the same. <strong>Jacksonville State</strong> had a
                4.7% chance at Wichita State, and <strong>FIU</strong> had an 8.4%
                chance at UCF. <strong>Missouri State&apos;s</strong> 67-65 win over
                Drake (23.9%) is the only home win of the ten.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1298, 1014,
          "Table of Conference USA's ten worst losses this season, led by Missouri State's 84-61 home loss to Lindenwood",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Jacksonville State</strong> shows up here, too, with four of
                the ten, including home and neutral losses to Louisiana Tech and
                Omaha. <strong>Missouri State</strong> has the worst, an 84-61 home
                loss to Lindenwood that the 50th-rated team would win 98.1% of the
                time. None of the top four teams is on the list.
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
      matchups: [matchup("Western Kentucky", "Kennesaw State")],
      text: (
        <>
          The favorite opens league play with one of its hardest games.{" "}
          <strong>Kennesaw State</strong> wins 46% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("Western Kentucky", "Liberty")],
      text: (
        <>
          As close as it gets: each team wins 50% of the time.{" "}
          <strong>Liberty</strong> also gets the <strong>Hilltoppers</strong> at{" "}
          <strong>Western Kentucky</strong> on Feb. 11, where it&apos;s at 28%.
        </>
      ),
    },
    {
      date: "Feb 4",
      matchups: [matchup("Western Kentucky", "Sam Houston")],
      text: (
        <>
          <strong>Sam Houston</strong> is a slight favorite at home, at 52%. The
          first meeting is Jan. 9 at <strong>Western Kentucky</strong>, where the{" "}
          <strong>Hilltoppers</strong> win 71% of the time.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("Liberty", "Sam Houston")],
      text: (
        <>
          Second place could be at stake. <strong>Sam Houston</strong> wins 63% of
          the time at home, and <strong>Liberty</strong> wins 61% of the time in the
          first game on Jan. 28.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on Conference USA later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default conferenceUsa20261227;
