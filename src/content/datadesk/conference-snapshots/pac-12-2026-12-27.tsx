// State of the Pac-12, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/pac-12-2026-12-27.mjs. No
// CWV section: league play starts January 3. If the data refreshes before
// publishing, recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/pac-12/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Pac-12");

const matchup = matchupBuilder(
  { Gonzaga: "gonzaga.png", "Utah State": "utah_state.png", "San Diego State": "san_diego_state.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const pac1220261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Pac-12",
  conferenceSlug: "pac-12",
  date: "2026-12-27",
  title: "Utah State Has Pulled Even With Gonzaga in the Pac-12",
  dek: "Gonzaga opened at 96% to finish first and Utah State at 7%. Now both are projected to win 13.1 league games, and both are close to locks for the NCAA tournament.",
  description:
    "Where every Pac-12 basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Boise State", "Colorado State", "Fresno State", "Gonzaga", "Oregon State",
    "San Diego State", "Texas State", "Utah State", "Washington State",
  ],
  stats: [
    {
      value: "59% to 55%",
      label: "Gonzaga and Utah State finish first",
      note: "ties included; it was 96% to 7% on opening day",
    },
    {
      value: "3.08",
      label: "Projected NCAA tournament bids",
      note: "up from 1.92 on opening day",
    },
    {
      value: "85%",
      label: "San Diego State makes the NCAA tournament",
      note: "it opened at 16%",
    },
    {
      value: "13-12",
      label: "Record against the power five",
      note: "the third-best win percentage of the 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Gonzaga and Utah State Are Tied at 13.1",
      body: (
        <>
          <p>
            <strong>Gonzaga</strong> and <strong>Utah State</strong> are both
            projected to win 13.1 of 16 league games.{" "}
            <strong>San Diego State</strong> is third at 10.6.
          </p>
          <p>
            There&apos;s a gap of almost three games to the Shared Custody tier,
            where <strong>Oregon State</strong> (7.8), <strong>Texas State</strong>{" "}
            (7.7) and <strong>Boise State</strong> (7.5) are nearly even.{" "}
            <strong>Colorado State</strong> is at 6.3.
          </p>
          <p>
            <strong>Washington State</strong> (3.2) and{" "}
            <strong>Fresno State</strong> (2.8) are sleeping On the Couch.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1260, 1142,
          "Box-and-whisker chart of projected Pac-12 conference wins, with teams boxed into four tiers: Got the House (Gonzaga, Utah State), Alimony (San Diego State), Shared Custody (Oregon State, Texas State, Boise State, Colorado State) and On the Couch (Washington State, Fresno State). Projected wins run from 13.1 for Gonzaga to 2.8 for Fresno State.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Utah State Went From 7% to 72% in Six Weeks",
      body: (
        <>
          <p>
            <strong>Gonzaga</strong> opened at 96% and has lost five of its last 10
            games. <strong>Utah State</strong> passed it on Dec. 9 and got to 72% on
            Dec. 15, three days after the <strong>Bulldogs</strong> lost 73-69 at
            Creighton.
          </p>
          <p>
            The <strong>Aggies</strong> gave some of that back when they lost to
            George Washington by 12 on Dec. 21, falling from 68% to 55%. The lead
            has changed hands three times since.
          </p>
          <p>
            <strong>San Diego State</strong> opened at 2% and is at 9%, close to its
            high of 10%.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2353, 1236,
          "Line chart of each Pac-12 team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Got the House (Gonzaga, Utah State), Alimony (San Diego State), Shared Custody (Oregon State, Texas State, Boise State, Colorado State) and On the Couch (Washington State, Fresno State)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Pac-12 team's chance to finish first, from late October to December 27, with Gonzaga, Utah State and San Diego State highlighted. Gonzaga opens at 96%, peaks at 96% on November 10 and is at 58.6% now. Utah State opens at 7%, peaks at 72% on December 15 and is at 55.1% now. San Diego State opens at 2%, peaks at 10% on December 25 and is at 9.0% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other six teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Oregon State and Texas State Climb Two Spots Each",
      body: (
        <>
          <p>
            <strong>Oregon State</strong> has gone from 6th to 4th since November 1
            and <strong>Texas State</strong> from 7th to 5th.{" "}
            <strong>Boise State</strong> (4th to 6th) and{" "}
            <strong>Colorado State</strong> (5th to 7th) have each dropped two.
          </p>
          <p>
            <strong>Gonzaga</strong> and <strong>Utah State</strong> have been 1st
            and 2nd on every date, with <strong>Utah State</strong> ahead only in
            mid-December.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1013,
          "Grid of team logos showing the projected Pac-12 order on five dates from November 1 to December 27. Gonzaga is 1st now. Oregon State rises from 6th to 4th; Boise State falls from 4th to 6th.",
          "Projected order of finish on each date, best (1) to worst (9).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Two Trips Nobody Wants to Make",
      body: (
        <>
          <p>
            Each of the nine teams plays the other eight at home and on the road. An
            average Pac-12 team would win 8.7 of 16 games with{" "}
            <strong>Gonzaga&apos;s</strong> or <strong>Utah State&apos;s</strong>{" "}
            schedule and 7.4 with <strong>Washington State&apos;s</strong> or{" "}
            <strong>Fresno State&apos;s</strong>.
          </p>
          <p>
            That average team would win just 10% of the time at{" "}
            <strong>Gonzaga</strong> or at <strong>Utah State</strong>. Going to{" "}
            <strong>San Diego State</strong> (22%) and hosting{" "}
            <strong>Gonzaga</strong> (23%) are next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 916,
          "Table of Pac-12 schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Gonzaga has the easiest schedule at 8.7 expected wins and Fresno State the hardest at 7.4.",
          "Expected wins for an average Pac-12 team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Utah State and San Diego State Are Well Ahead of Gonzaga",
      body: (
        <>
          <p>
            <strong>Utah State</strong> (26th) and <strong>San Diego State</strong>{" "}
            (27th) are both at +1.4. They have the best résumés in the league by a
            wide margin.
          </p>
          <p>
            <strong>Gonzaga</strong> is 7-5 and only 54th, even though it&apos;s the
            highest-rated team in the league at 20th. <strong>Oregon State</strong>{" "}
            (55th) and <strong>Texas State</strong> (66th) are right behind it.
          </p>
          <p>
            <strong>Washington State</strong> is last at 260th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 926,
          "Table of Pac-12 teams ranked by True Win Value with actual and expected records. Utah State 26th nationally at +1.4, San Diego State 27th nationally at +1.4 and Gonzaga 54th nationally at +0.2 lead. Washington State 260th nationally at −5.4 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Pac-12 tournament",
      heading: "Utah State Is the Slight Favorite in March",
      body: (
        <>
          <p>
            <strong>Utah State</strong> wins the Pac-12 tournament in 44% of
            simulations and <strong>Gonzaga</strong> in 42%.{" "}
            <strong>Gonzaga</strong> opened at 74% and <strong>Utah State</strong>{" "}
            at 13%.
          </p>
          <p>
            <strong>San Diego State</strong> is at 9%, up from 4% on opening day.{" "}
            <strong>Texas State</strong> (2%) and <strong>Oregon State</strong> (1%)
            are the only others at 1% or better.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Pac-12 team's chance to win the conference tournament over time, with Gonzaga, Utah State and San Diego State highlighted. Gonzaga is at 42.4%. Utah State is at 44.2%. San Diego State is at 9.1%.",
          <>
            Chance to win the Pac-12 tournament, from late October to today. Other
            teams as of December 27: <strong>Texas State</strong> 2.1%,{" "}
            <strong>Oregon State</strong> 1.3%, <strong>Boise State</strong> 0.5%
            and <strong>Colorado State</strong> 0.4%.{" "}
            <strong>Washington State</strong> and <strong>Fresno State</strong> are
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
      heading: "Two Near-Locks and San Diego State Close Behind",
      body: (
        <>
          <p>
            <strong>Utah State</strong> makes the NCAA tournament in 99.7% of
            simulations with an average seed of 6.4. <strong>Gonzaga</strong> is at
            98.7% with an average of 7.1.
          </p>
          <p>
            <strong>San Diego State</strong> is at 85% and averages a 9.8 seed. Most
            of that is as an at-large, since it wins the conference tournament only
            9% of the time.
          </p>
          <p>
            <strong>Oregon State</strong> (13%) and <strong>Texas State</strong>{" "}
            (10%) also have a path as at-large teams.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 968,
          "Table of Pac-12 NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Utah State 100%, Gonzaga 99%, San Diego State 85%, Oregon State 13% and Texas State 10%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Utah State and Gonzaga Are in Even at Their Floors",
      body: (
        <>
          <p>
            <strong>Utah State&apos;s</strong> ceiling is a 4-seed, its middle
            outcome is a 6 and its floor is a 10. <strong>Gonzaga</strong> is one
            line lower on all three at 5, 7 and 11.
          </p>
          <p>
            <strong>San Diego State&apos;s</strong> ceiling is a 7 and its middle
            outcome is a 10, but its floor is out of the field.{" "}
            <strong>Oregon State</strong> and <strong>Texas State</strong> both top
            out at a 12 and are out in the middle outcome.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1943,
          "Pac-12 NCAA seeding ceilings and floors. Utah State: ceiling 4-seed, floor 10-seed. Gonzaga: ceiling 5-seed, floor 11-seed. San Diego State: ceiling 7-seed, floor outside the field. Oregon State: ceiling 12-seed, floor outside the field. Texas State: ceiling 12-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Seven Teams at 50% or Better",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Gonzaga</strong> and <strong>Utah State</strong> would each win
            that game 91% of the time, and <strong>San Diego State</strong> would
            win it 80%. <strong>Oregon State</strong> and{" "}
            <strong>Texas State</strong> (62% each) and <strong>Boise State</strong>{" "}
            (59%) are next, with <strong>Colorado State</strong> right at 50%.
          </p>
          <p>
            The median Pac-12 team is at 62%, sixth of 32 conferences. That&apos;s
            20 points better than the Atlantic 10 in seventh and 11 points behind
            the ACC and Big East. <strong>Fresno State</strong> is lowest at 23%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Pac-12 highlighted next to the other top conferences. The Pac-12 runs from Gonzaga at 91% to Fresno State at 23%, with a median of 62%.",
          "Each logo is one team. The dashed line is the conference median. Pac-12 highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "From Two Bids to Three",
      body: (
        <>
          <p>
            The Pac-12 opened at 1.92 projected bids and got as high as 3.42 on Dec.
            21. It&apos;s at 3.08 now.
          </p>
          <p>
            Three bids is the most likely outcome by far at 72%. Four or more
            happens 18% of the time and two or fewer 10%.
          </p>
          <p>
            <strong>San Diego State</strong> has made the biggest difference, going
            from 16% to 85%. <strong>Oregon State</strong> was as high as 48% before
            it lost to New Mexico and Santa Clara, and it&apos;s at 13%.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the Pac-12 highlighted and every other conference in gray. The Pac-12 goes from 1.9 bids to 3.1.",
          <>
            Projected NCAA bids by conference since late October, Pac-12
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
      heading: "Third-Best Record Against the Power Five",
      body: (
        <>
          <p>
            The Pac-12 is 88-37 (70%) in non-conference games, seventh of 32
            conferences. Only five of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 13-12 (52%) against the power five, behind only the Big 12 and
            SEC. Most of those games were against the Big 12 (6-5) and Big Ten
            (4-3).
          </p>
          <p>
            <strong>Utah State</strong> is 3-0 and <strong>Oregon State</strong> 2-0
            in those games. <strong>San Diego State</strong> is 3-2 and{" "}
            <strong>Gonzaga</strong> 3-5. <strong>Washington State</strong> (6-9) is
            the only team with a losing record overall.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 1740,
          "Table of non-conference results by conference, expanded to show each Pac-12 team. The Pac-12 is 13-12 against power conferences and 75-25 (75%) against everyone else, with an average TWV of −1.12.",
          "Non-conference results against power and non-power opponents, Pac-12 expanded by team. Games against other Pac-12 teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Utah State's Win at BYU Tops the List",
      figures: [
        fig(
          "11a-best-wins.webp", 1296, 1014,
          "Table of the Pac-12's ten best wins this season, led by Utah State's 95-82 road win over BYU",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The 50th-rated team would win at BYU 21.8% of the time, and{" "}
                <strong>Utah State</strong> won 95-82. The <strong>Aggies</strong>{" "}
                also have the second-best win, 78-74 over USC on a neutral floor
                (29.8%), and beat SMU by 34 (51.6%).{" "}
                <strong>San Diego State</strong> has three of the ten and{" "}
                <strong>Gonzaga</strong> and <strong>Oregon State</strong> two each.
                Eight of the ten were on neutral floors.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1296, 790,
          "Table of the Pac-12's seven biggest upsets this season, led by Fresno State's 68-56 home win over UC Santa Barbara",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                Pac-12 teams have won only seven games as underdogs.{" "}
                <strong>Fresno State&apos;s</strong> 68-56 win over UC Santa Barbara
                is the biggest at 26.5%. <strong>Washington State</strong> has three
                of the seven, led by UNLV on a neutral floor (32.9%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1300, 1015,
          "Table of the Pac-12's ten worst losses this season, led by Washington State's 95-86 home loss to North Dakota State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Washington State</strong> has four of the ten, including the
                top two: a 95-86 home loss to North Dakota State (97.0%) and a 76-75
                loss at Weber State (96.5%). <strong>Fresno State</strong> has
                three. None of the top three teams is on the list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 21",
      matchups: [matchup("Gonzaga", "Utah State")],
      text: (
        <>
          The first meeting of the top two. <strong>Utah State</strong> wins 61% of
          the time at home.
        </>
      ),
    },
    {
      date: "Feb 4",
      matchups: [matchup("Utah State", "San Diego State")],
      text: (
        <>
          One of <strong>Utah State&apos;s</strong> hardest road games.{" "}
          <strong>San Diego State</strong> wins 41% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Gonzaga", "San Diego State")],
      text: (
        <>
          <strong>San Diego State</strong> hosts <strong>Gonzaga</strong> two days
          after <strong>Utah State</strong> and wins 40% of the time.
        </>
      ),
    },
    {
      date: "Feb 13",
      matchups: [matchup("Utah State", "Gonzaga")],
      text: (
        <>
          The rematch comes three weeks after the first game.{" "}
          <strong>Gonzaga</strong> wins 63% of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Pac-12 later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default pac1220261227;
