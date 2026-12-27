// State of the MAC, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/mac-2026-12-27.mjs. No
// bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/mac/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "MAC");

const matchup = matchupBuilder(
  { "Miami (OH)": "miami_(oh).png", Akron: "akron.png", "Kent State": "kent_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const mac20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "MAC",
  conferenceSlug: "mac",
  date: "2026-12-27",
  title: "Akron and Miami (OH) Have Traded the Lead, and Kent State Is 4-0",
  dek: "Akron was the favorite, then Miami (OH), then Akron again. Kent State has the best start in the league and is the only other team above 2% to finish first.",
  description:
    "Where every MAC basketball team stands on December 27, 2026, three to four games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Akron", "Ball State", "Bowling Green", "Buffalo", "Central Michigan",
    "Eastern Michigan", "Kent State", "Miami (OH)", "Ohio", "Toledo", "UMass",
    "Western Michigan",
  ],
  stats: [
    {
      value: "66%",
      label: "Akron finishes first",
      note: "ties included; it was 32% on Nov. 28",
    },
    {
      value: "4-0",
      label: "Kent State in league play",
      note: "the only team without a loss besides Akron (3-0)",
    },
    {
      value: "10-2",
      label: "Miami (OH) overall",
      note: "and 73rd in TWV, the best résumé in the league",
    },
    {
      value: "63%",
      label: "Non-conference win percentage",
      note: "64-38; ninth of 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Akron, Miami (OH) and a Kent State Team That's Closing In",
      body: (
        <>
          <p>
            <strong>Akron</strong> is projected to win 16.8 of 22 league games and{" "}
            <strong>Miami (OH)</strong> 15.7. They finish first in 66% and 37% of
            simulations.
          </p>
          <p>
            <strong>Kent State</strong> is third at 14.0 wins and 13%.{" "}
            <strong>Ohio</strong> (12.2) and <strong>Western Michigan</strong>{" "}
            (12.0) are Middle Managers with the <strong>Golden Flashes</strong>, but
            neither is above 2% to finish first.
          </p>
          <p>
            Five teams are Stuck in Meetings, within about a win of each other:{" "}
            <strong>Toledo</strong> (10.8), <strong>Eastern Michigan</strong> and{" "}
            <strong>UMass</strong> (10.4 each), <strong>Bowling Green</strong>{" "}
            (10.1) and <strong>Buffalo</strong> (9.5). <strong>Ball State</strong>{" "}
            (5.3) and <strong>Central Michigan</strong> (4.9) are well behind.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1651, 1142,
          "Box-and-whisker chart of projected MAC conference wins, with teams boxed into four tiers: Corner Office (Akron, Miami (OH)), Middle Managers (Kent State, Ohio, Western Michigan), Stuck in Meetings (Toledo, Eastern Michigan, UMass, Bowling Green, Buffalo) and Pink Slips (Ball State, Central Michigan). Projected wins run from 16.8 for Akron to 4.9 for Central Michigan.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 825 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "The Lead Flipped on November 19 and Again on December 6",
      body: (
        <>
          <p>
            <strong>Akron</strong> opened at 61% to finish first and reached 77% on
            Nov. 11. A 53-49 loss at Bucknell on Nov. 17 started a slide, and two
            losses the next week had the <strong>Zips</strong> at 32% by Nov. 28.{" "}
            <strong>Miami (OH)</strong> was at 64% that day.
          </p>
          <p>
            <strong>Miami (OH)</strong> gave it back on Dec. 5 with a 75-72 loss at{" "}
            <strong>Buffalo</strong>. The <strong>RedHawks</strong> went from 57% to
            42%, and <strong>Akron</strong> went from 41% to 60% without playing. A
            92-69 loss to High Point a week later dropped{" "}
            <strong>Miami (OH)</strong> another 11 points.
          </p>
          <p>
            <strong>Kent State</strong> was at 0% on Nov. 26. It has won all four of
            its league games since, and peaked at 24% on Dec. 13.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2377, 1236,
          "Line chart of each MAC team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Corner Office (Akron, Miami (OH)), Middle Managers (Kent State, Ohio, Western Michigan), Stuck in Meetings (Toledo, Eastern Michigan, UMass, Bowling Green, Buffalo) and Pink Slips (Ball State, Central Michigan)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1233,
          "Line chart of each MAC team's chance to finish first, from late October to December 27, with Akron, Miami (OH) and Kent State highlighted. Akron opens at 61%, peaks at 77% on November 11 and is at 66.1% now. Miami (OH) opens at 37%, peaks at 64% on November 28 and is at 36.6% now. Kent State opens at 12%, peaks at 24% on December 13 and is at 13.1% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other nine teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Kent State Dropped to Eighth and Came Back",
      body: (
        <>
          <p>
            <strong>Kent State</strong> was projected 3rd on November 1, fell to 8th
            by mid-November and is 3rd again. <strong>Akron</strong> and{" "}
            <strong>Miami (OH)</strong> have been the top two on every date, with{" "}
            <strong>Miami (OH)</strong> ahead on December 1.
          </p>
          <p>
            <strong>Eastern Michigan</strong> has climbed three spots, from 10th to
            7th. Nobody has moved more than that. <strong>Western Michigan</strong>{" "}
            has gone the other way since December 1, from 3rd to 5th, and{" "}
            <strong>Toledo</strong> has slipped from 4th to 6th since the season
            started.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1266,
          "Grid of team logos showing the projected MAC order on five dates from November 1 to December 27. Akron is 1st now. Eastern Michigan rises from 10th to 7th; Toledo falls from 4th to 6th.",
          "Projected order of finish on each date, best (1) to worst (12).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A Full Double Round Robin",
      body: (
        <>
          <p>
            Each of the twelve teams plays the other eleven at home and on the road,
            so nobody can complain about the draw. An average MAC team would win
            11.5 games with <strong>Akron&apos;s</strong> schedule and 10.5 with{" "}
            <strong>Central Michigan&apos;s</strong>.
          </p>
          <p>
            The hardest trip is to <strong>Akron</strong>, where an average MAC team
            would win 17% of the time. <strong>Miami (OH)</strong> is close at 19%,
            and there&apos;s a big gap after that to <strong>Kent State</strong> at
            31%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1115,
          "Table of MAC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Akron has the easiest schedule at 11.5 expected wins and Ball State the hardest at 10.5.",
          "Expected wins for an average MAC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Kent State Leads at +1.69",
      body: (
        <>
          <p>
            <strong>Kent State</strong> has won all four of its league games, two of
            them on the road. An average MAC team would be expected to go 2.3-1.7
            against the same schedule.
          </p>
          <p>
            <strong>Akron</strong> is second at +1.12 and 3-0.{" "}
            <strong>Miami (OH)</strong> (+0.54) and <strong>Ohio</strong> (+0.38)
            are both 3-1.
          </p>
          <p>
            <strong>Eastern Michigan</strong> is 2-2 but at −0.55, because an
            average MAC team would be expected to go 2.5-1.5 against its schedule.{" "}
            <strong>Central Michigan</strong> is 0-4 and last at −1.77.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1630, 2438,
          "Table of MAC teams by Conference Win Value, with every league game colored by difficulty. Kent State leads at +1.69 (4-0) and Central Michigan is last at −1.77 (0-4).",
          "CWV: league wins above (or below) what a .500 MAC team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Miami (OH) Has the Best Résumé",
      body: (
        <>
          <p>
            <strong>Miami (OH)</strong> is 10-2 and ranks 73rd, half a win short of
            what the 50th-rated team would be expected to have against the same
            schedule.
          </p>
          <p>
            <strong>Kent State</strong> (108th) and <strong>Ohio</strong> (110th)
            come next, both ahead of <strong>Akron</strong> (119th). The{" "}
            <strong>Zips</strong> lost three times in nine days in November, to
            Bucknell, Wright State and Appalachian State.
          </p>
          <p>
            <strong>Ball State</strong> is last at 288th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1136,
          "Table of MAC teams ranked by True Win Value with actual and expected records. Miami (OH) 73rd nationally at −0.5, Kent State 108th nationally at −1.7 and Ohio 110th nationally at −1.8 lead. Ball State 288th nationally at −5.9 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "MAC tournament",
      heading: "A Toss-Up Between Akron and Miami (OH)",
      body: (
        <>
          <p>
            <strong>Akron</strong> wins the MAC tournament in 34% of simulations and{" "}
            <strong>Miami (OH)</strong> in 32%. The favorite has changed eight times
            this season, most recently on Dec. 13.
          </p>
          <p>
            <strong>Kent State</strong> (9%), <strong>Western Michigan</strong> (8%)
            and <strong>Ohio</strong> (5%) are next.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each MAC team's chance to win the conference tournament over time, with Akron, Miami (OH) and Kent State highlighted. Akron is at 33.5%. Miami (OH) is at 32.3%. Kent State is at 8.9%.",
          <>
            Chance to win the MAC tournament, from late October to today. Other
            teams as of December 27: <strong>Western Michigan</strong> 7.6%,{" "}
            <strong>Ohio</strong> 5.2%, <strong>Toledo</strong> 2.9%,{" "}
            <strong>Eastern Michigan</strong> 2.8%, <strong>UMass</strong> 2.6%,{" "}
            <strong>Bowling Green</strong> 2.5%, <strong>Buffalo</strong> 1.5%,{" "}
            <strong>Central Michigan</strong> 0.1% and <strong>Ball State</strong>{" "}
            0.1%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "One Bid, Most Likely a 13- or 14-Seed",
      body: (
        <>
          <p>
            The MAC gets one bid in 99.7% of simulations. A 13-seed (37%) and a
            14-seed (33%) are the most common results, with a 15 at 23%.
          </p>
          <p>
            <strong>Miami (OH)</strong> would have a slightly better seed than{" "}
            <strong>Akron</strong>, averaging a 13.3 to{" "}
            <strong>Akron&apos;s</strong> 13.6 when it makes the field.{" "}
            <strong>Kent State</strong> averages a 14.2.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1178,
          "Table of MAC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Akron 34%, Miami (OH) 33%, Kent State 9%, Western Michigan 8% and Ohio 5%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Ten Teams Between 20% and 50%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Akron</strong> would win that game 50% of the time and{" "}
            <strong>Miami (OH)</strong> 47%. <strong>Akron</strong> is 16th among
            the 32 conferences&apos; best teams.
          </p>
          <p>
            The median MAC team is at 23%, 13th of 32 conferences. Only{" "}
            <strong>Central Michigan</strong> (10%) and <strong>Ball State</strong>{" "}
            (8%) are below 20%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2441, 1759,
          "Chart of each team's chance to beat the 100th-rated team, MAC highlighted next to the 11 conferences closest to it. The MAC runs from Akron at 50% to Ball State at 8%, with a median of 23%.",
          "Each logo is one team. The dashed line is the conference median. MAC highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Ninth in the Country, Without a Power-Five Win",
      body: (
        <>
          <p>
            The MAC is 64-38 (63%) in non-conference games, ninth of 32 conferences.
            By average TWV it ranks seventh, just ahead of the Atlantic 10. Nineteen
            of the wins came against teams from outside Division I.
          </p>
          <p>
            It is 0-14 against the power five, including 0-8 against the ACC.
            Against everyone else it&apos;s 64-24.
          </p>
          <p>
            <strong>Miami (OH)</strong> is 7-1 and <strong>Western Michigan</strong>{" "}
            is 7-2. <strong>Ball State</strong> (3-5) and <strong>Buffalo</strong>{" "}
            (4-5) are the only teams below .500.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3400,
          "Table of non-conference results by conference, expanded to show each MAC team. The MAC is 0-14 against power conferences and 64-24 (73%) against everyone else, with an average TWV of −1.86.",
          "Non-conference results against power and non-power opponents, MAC expanded by team. Games against other MAC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Kent State and Miami (OH) Have Three Each",
      figures: [
        fig(
          "11a-best-wins.webp", 1298, 1015,
          "Table of the MAC's ten best wins this season, led by Miami (OH)'s 86-77 road win over James Madison",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Miami (OH)&apos;s</strong> 86-77 win at James Madison on
                Nov. 2 tops the list. The 50th-rated team would win that game 71.8%
                of the time. <strong>Kent State</strong> is next for beating Wyoming
                78-75 on a neutral floor (72.7%). The two teams have three wins each
                on the list.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1297, 1013,
          "Table of the MAC's ten biggest upsets this season, led by Kent State's 78-75 neutral-site win over Wyoming",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Kent State</strong> had a 27.7% chance against Wyoming.{" "}
                <strong>Toledo</strong> has the next two, at <strong>Ohio</strong>{" "}
                (31.4%) and at Marshall (31.5%), and <strong>Buffalo&apos;s</strong>{" "}
                win over <strong>Miami (OH)</strong> is fourth (32.0%). It was the{" "}
                <strong>RedHawks&apos;</strong> first loss of the season.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1299, 1015,
          "Table of the MAC's ten worst losses this season, led by Kent State's 65-49 home loss to Eastern Kentucky",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The worst belongs to <strong>Kent State</strong>, a 65-49 home loss
                to Eastern Kentucky that the 50th-rated team would win 98.2% of the
                time. <strong>Ball State</strong> has four of the ten, three of them
                at home. <strong>Akron&apos;s</strong> loss at Bucknell is fifth
                (96.0%).
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 8",
      matchups: [matchup("Miami (OH)", "Akron")],
      text: (
        <>
          The first meeting of the top two. <strong>Akron</strong> wins 64% of the
          time at home.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("Miami (OH)", "Kent State")],
      text: (
        <>
          <strong>Kent State&apos;s</strong> first game against one of the
          favorites, and it&apos;s close: the <strong>Golden Flashes</strong> win
          45% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 22",
      matchups: [matchup("Akron", "Miami (OH)")],
      text: (
        <>
          The rematch two weeks later. <strong>Miami (OH)</strong> wins 60% of the
          time at home.
        </>
      ),
    },
    {
      date: "Mar 5",
      matchups: [matchup("Kent State", "Akron")],
      text: (
        <>
          If <strong>Kent State</strong> is still in it, this is its last big test.{" "}
          <strong>Akron</strong> wins 78% of the time at home, compared with 57% at{" "}
          <strong>Kent State</strong> on Feb. 13.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the MAC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default mac20261227;
