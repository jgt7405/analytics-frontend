// State of the SoCon, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/socon-2026-12-27.mjs. No
// bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/socon/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "SoCon");

const matchup = matchupBuilder(
  { "Tennessee Tech": "tennessee_tech.png", Furman: "furman.png", "East Tennessee State": "east_tennessee_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const socon20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "SoCon",
  conferenceSlug: "socon",
  date: "2026-12-27",
  title: "Tennessee Tech Has Taken the SoCon From Furman",
  dek: "Furman opened at 59% to finish first and Tennessee Tech at 7%. Eight weeks later Tennessee Tech is 12-3, 3-0 in the league and at a season-high 84%.",
  description:
    "Where every SoCon basketball team stands on December 27, 2026, two to three games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Chattanooga", "East Tennessee State", "Furman", "Mercer", "Samford",
    "Tennessee Tech", "The Citadel", "UNCG", "VMI", "Western Carolina", "Wofford",
  ],
  stats: [
    {
      value: "84%",
      label: "Tennessee Tech finishes first",
      note: "ties included; its highest of the season, up from 4% on Nov. 8",
    },
    {
      value: "24%",
      label: "Furman finishes first",
      note: "its lowest of the season, down from 70% on Nov. 10",
    },
    {
      value: "47%",
      label: "Tennessee Tech wins the conference tournament",
      note: "Furman is at 30%, and nobody else is above 8%",
    },
    {
      value: "59%",
      label: "Non-conference win percentage",
      note: "75-53; 14th of 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two Games Between Tennessee Tech and Furman",
      body: (
        <>
          <p>
            <strong>Tennessee Tech</strong> is projected to win 16.5 of 20 league
            games and <strong>Furman</strong> 14.5.
          </p>
          <p>
            <strong>East Tennessee State</strong> is third at 12.6 and leads the
            Still Simmering tier, ahead of <strong>Mercer</strong> (11.2),{" "}
            <strong>Western Carolina</strong> (10.9) and <strong>Samford</strong>{" "}
            (10.0). The <strong>Buccaneers</strong> are 3-0, but they finish first
            in only 7% of simulations.
          </p>
          <p>
            <strong>Chattanooga</strong> (8.7), <strong>Wofford</strong> (7.8),{" "}
            <strong>VMI</strong> (6.9) and <strong>UNCG</strong> (6.3) are next.{" "}
            <strong>The Citadel</strong> is Inedible at 4.5.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1521, 1142,
          "Box-and-whisker chart of projected SoCon conference wins, with teams boxed into four tiers: Chef's Kiss (Tennessee Tech, Furman), Still Simmering (East Tennessee State, Mercer, Western Carolina, Samford), Microwaved (Chattanooga, Wofford, VMI, UNCG) and Inedible (The Citadel). Projected wins run from 16.5 for Tennessee Tech to 4.5 for The Citadel.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Tennessee Tech Went From 4% to 84% in Seven Weeks",
      body: (
        <>
          <p>
            <strong>Furman</strong> led the odds until Nov. 28 and was as high as
            70%. <strong>Tennessee Tech</strong> was at 4% on Nov. 8 and climbed in
            big steps after road wins: from 5% to 15% after beating UNC Asheville by
            21, from 39% to 54% after beating Eastern Kentucky by 25 and from 52% to
            66% after winning at Middle Tennessee.
          </p>
          <p>
            The last step came on Dec. 22. <strong>Tennessee Tech</strong> beat{" "}
            <strong>Mercer</strong> 95-86 the same day <strong>Furman</strong> lost
            86-84 at <strong>East Tennessee State</strong>, and{" "}
            <strong>Furman</strong> fell from 36% to 24%.
          </p>
          <p>
            <strong>East Tennessee State</strong> opened second at 25%. It dropped
            to 2% on Dec. 1 and is back up to 7%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2351, 1234,
          "Line chart of each SoCon team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Chef's Kiss (Tennessee Tech, Furman), Still Simmering (East Tennessee State, Mercer, Western Carolina, Samford), Microwaved (Chattanooga, Wofford, VMI, UNCG) and Inedible (The Citadel)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each SoCon team's chance to finish first, from late October to December 27, with Tennessee Tech, Furman and East Tennessee State highlighted. Tennessee Tech opens at 7%, peaks at 84% on December 27 and is at 83.5% now. Furman opens at 59%, peaks at 70% on November 10 and is at 23.5% now. East Tennessee State opens at 25%, peaks at 29% on November 17 and is at 7.4% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other eight teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Tennessee Tech Up Five, Samford and Western Carolina Down Two",
      body: (
        <>
          <p>
            <strong>Tennessee Tech</strong> was projected 6th on November 1 and has
            been 1st since December 1. <strong>Furman</strong> has been 2nd over the
            same stretch.
          </p>
          <p>
            <strong>Chattanooga</strong> has moved the most in between. It climbed
            from 8th to 3rd by December 1 and has since fallen back to 7th.{" "}
            <strong>Western Carolina</strong> (3rd to 5th) and{" "}
            <strong>Samford</strong> (4th to 6th) are each down two.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1181,
          "Grid of team logos showing the projected SoCon order on five dates from November 1 to December 27. Tennessee Tech is 1st now. Tennessee Tech rises from 6th to 1st; Western Carolina falls from 3rd to 5th.",
          "Projected order of finish on each date, best (1) to worst (11).",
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
            Each of the eleven teams plays the other ten at home and on the road. An
            average SoCon team would win 10.7 of 20 games with{" "}
            <strong>Tennessee Tech&apos;s</strong> schedule and 9.5 with{" "}
            <strong>The Citadel&apos;s</strong>.
          </p>
          <p>
            The hardest trip is to <strong>Tennessee Tech</strong>, where an average
            SoCon team would win 12% of the time. <strong>Furman</strong> (18%) is
            next. Hosting <strong>Tennessee Tech</strong> (27%) is harder than going
            to <strong>East Tennessee State</strong> (31%).
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1051,
          "Table of SoCon schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Tennessee Tech has the easiest schedule at 10.7 expected wins and The Citadel the hardest at 9.5.",
          "Expected wins for an average SoCon team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "East Tennessee State Has the Best Start",
      body: (
        <>
          <p>
            <strong>East Tennessee State</strong> (+1.36) is just ahead of{" "}
            <strong>Tennessee Tech</strong> (+1.23). Both are 3-0, but the{" "}
            <strong>Buccaneers</strong> have a win over <strong>Furman</strong>.
          </p>
          <p>
            <strong>Mercer</strong> (+0.77), <strong>Furman</strong> (+0.64) and{" "}
            <strong>Western Carolina</strong> (+0.48) are 2-1.{" "}
            <strong>Mercer&apos;s</strong> loss was at{" "}
            <strong>Tennessee Tech</strong>.
          </p>
          <p>
            <strong>UNCG</strong> is 0-3 and last at −1.26.{" "}
            <strong>Chattanooga</strong> (−1.20) has played one fewer game but lost
            both at home, to <strong>Mercer</strong> and <strong>Samford</strong>.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1512, 2284,
          "Table of SoCon teams by Conference Win Value, with every league game colored by difficulty. East Tennessee State leads at +1.36 (3-0) and UNCG is last at −1.26 (0-3).",
          "CWV: league wins above (or below) what a .500 SoCon team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Tennessee Tech Is 62nd",
      body: (
        <>
          <p>
            At 12-3, <strong>Tennessee Tech</strong> (−0.1) has almost exactly the
            record the 50th-rated team would be expected to have against the same
            schedule. That&apos;s 62nd in the country, 46 spots better than its
            rating.
          </p>
          <p>
            <strong>Furman</strong> (116th) is also 12-3, against an easier
            schedule. <strong>East Tennessee State</strong> is next at 160th, and{" "}
            <strong>UNCG</strong> is last at 315th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1066,
          "Table of SoCon teams ranked by True Win Value with actual and expected records. Tennessee Tech 62nd nationally at −0.1, Furman 116th nationally at −2.2 and East Tennessee State 160th nationally at −3.1 lead. UNCG 315th nationally at −6.4 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "SoCon tournament",
      heading: "Tennessee Tech 47%, Furman 30%",
      body: (
        <>
          <p>
            <strong>Tennessee Tech</strong> wins the SoCon tournament in 47% of
            simulations. It opened at 8%, while <strong>Furman</strong> opened as
            the favorite at 33%.
          </p>
          <p>
            <strong>East Tennessee State</strong> (8%), <strong>Samford</strong>{" "}
            (5%) and <strong>Mercer</strong> (4%) are next. <strong>Samford</strong>{" "}
            has better odds than <strong>Mercer</strong> and{" "}
            <strong>Western Carolina</strong> even though it&apos;s projected to
            finish behind both.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1236,
          "Line chart of each SoCon team's chance to win the conference tournament over time, with Tennessee Tech, Furman and East Tennessee State highlighted. Tennessee Tech is at 47.1%. Furman is at 29.5%. East Tennessee State is at 7.5%.",
          <>
            Chance to win the SoCon tournament, from late October to today. Other
            teams as of December 27: <strong>Samford</strong> 4.8%,{" "}
            <strong>Mercer</strong> 4.3%, <strong>Western Carolina</strong> 3.1%,{" "}
            <strong>Chattanooga</strong> 1.9%, <strong>UNCG</strong> 0.8%,{" "}
            <strong>Wofford</strong> 0.4%, <strong>VMI</strong> 0.3% and{" "}
            <strong>The Citadel</strong> 0.3%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1123, 1593] },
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
            The SoCon gets one bid in 99.8% of simulations. Its champion is a
            14-seed 36% of the time, a 13-seed 26%, a 15-seed 22% and a 16-seed 14%.
          </p>
          <p>
            <strong>Tennessee Tech</strong> averages a 13.5 seed when it makes the
            field and <strong>Furman</strong> a 14.3.{" "}
            <strong>East Tennessee State</strong> would be about a 15.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1108,
          "Table of SoCon NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Tennessee Tech 47%, Furman 30%, East Tennessee State 8%, Samford 5% and Mercer 4%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Tennessee Tech at 47%, the Median at 17%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Tennessee Tech</strong> would win that game 47% of the time,
            18th among the 32 conferences&apos; best teams. <strong>Furman</strong>{" "}
            is at 36% and <strong>East Tennessee State</strong> at 21%.
          </p>
          <p>
            The median SoCon team is at 17%, also 18th, just behind the Sun Belt and
            ahead of the Southland. <strong>The Citadel</strong> is lowest at 5%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, SoCon highlighted next to the 11 conferences closest to it. The SoCon runs from Tennessee Tech at 47% to The Citadel at 5%, with a median of 17%.",
          "Each logo is one team. The dashed line is the conference median. SoCon highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "71% Outside the Power Five",
      body: (
        <>
          <p>
            The SoCon is 75-53 (59%) in non-conference games, 14th of 32
            conferences. Thirty-three of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 1-23 against the power five and 74-30 against everyone else. The
            one win is <strong>Samford&apos;s</strong>, 92-81 at Georgia Tech on
            Nov. 24. The league is 0-13 in its other games against the ACC.
          </p>
          <p>
            <strong>Furman</strong> (10-2) and <strong>Tennessee Tech</strong> (9-3)
            have the best records. <strong>Wofford</strong> and{" "}
            <strong>The Citadel</strong> are 6-6, and <strong>Mercer</strong> (5-7),{" "}
            <strong>Western Carolina</strong> (5-6) and <strong>UNCG</strong> (5-6)
            are below .500.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3328,
          "Table of non-conference results by conference, expanded to show each SoCon team. The SoCon is 1-23 against power conferences and 74-30 (71%) against everyone else, with an average TWV of −2.87.",
          "Non-conference results against power and non-power opponents, SoCon expanded by team. Games against other SoCon teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Samford Won at Georgia Tech and UAB",
      figures: [
        fig(
          "11a-best-wins.webp", 1309, 1018,
          "Table of the SoCon's ten best wins this season, led by Samford's 92-81 road win over Georgia Tech",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Samford&apos;s</strong> 92-81 win at Georgia Tech is the
                best of the season, and the 50th-rated team would win that game
                81.2% of the time. <strong>Samford</strong> also has the wins at UAB
                (86.7%) and <strong>Chattanooga</strong> (90.3%).{" "}
                <strong>Tennessee Tech</strong> is second and third, with a 97-94
                win over Western Kentucky (82.7%) and an 81-73 win at Middle
                Tennessee (85.4%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1295, 1020,
          "Table of the SoCon's ten biggest upsets this season, led by The Citadel's 77-74 road win over North Florida",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>The Citadel&apos;s</strong> 77-74 win at North Florida is
                the biggest upset at 19.1%, followed by{" "}
                <strong>Samford&apos;s</strong> at Georgia Tech (23.9%).{" "}
                <strong>Samford</strong> and <strong>Wofford</strong> have three
                each, including <strong>Wofford&apos;s</strong> 74-72 win at{" "}
                <strong>Samford</strong> (25.8%). Nine of the ten were on the road.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1319, 1013,
          "Table of the SoCon's ten worst losses this season, led by Chattanooga's 85-74 home loss to Alabama A&M",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Chattanooga</strong> has four of the ten, all at home,
                including the worst: an 85-74 loss to Alabama A&amp;M that the
                50th-rated team would win 98.5% of the time.{" "}
                <strong>East Tennessee State&apos;s</strong> 76-67 loss to
                Charleston Southern is third (98.0%).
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
      matchups: [matchup("Tennessee Tech", "Furman")],
      text: (
        <>
          The top two meet right away in January, and it&apos;s a coin flip.{" "}
          <strong>Furman</strong> wins 51% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 13",
      matchups: [matchup("Tennessee Tech", "East Tennessee State")],
      text: (
        <>
          <strong>East Tennessee State</strong> has already beaten{" "}
          <strong>Furman</strong> at home. It wins this one 34% of the time.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Furman", "Tennessee Tech")],
      text: (
        <>
          The rematch three weeks after the first game.{" "}
          <strong>Tennessee Tech</strong> wins 72% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 31",
      matchups: [matchup("East Tennessee State", "Furman")],
      text: (
        <>
          <strong>Furman</strong> gets another shot at the{" "}
          <strong>Buccaneers</strong>, this time at home, where it wins 77% of the
          time.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the SoCon later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default socon20261227;
