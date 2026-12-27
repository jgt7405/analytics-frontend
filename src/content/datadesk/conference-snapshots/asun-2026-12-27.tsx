// State of the ASUN, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/asun-2026-12-27.mjs. No
// CWV section: league play starts January 7. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/asun/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "ASUN");

const matchup = matchupBuilder(
  { "Florida Gulf Coast": "florida_gulf_coast.png", Bellarmine: "bellarmine.png", "Queens (NC)": "queens_(nc).png", Jacksonville: "jacksonville.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const asun20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "ASUN",
  conferenceSlug: "asun",
  date: "2026-12-27",
  title: "Queens Leads, Florida Gulf Coast Chases and Lipscomb Fades",
  dek: "Lipscomb was the co-favorite as recently as mid-November and is down to sixth. Queens has been in front since November 21, and Florida Gulf Coast is the closest challenger.",
  description:
    "Where every ASUN basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Bellarmine", "Florida Gulf Coast", "Jacksonville", "Lipscomb", "North Florida",
    "Queens (NC)", "Stetson", "West Florida",
  ],
  stats: [
    {
      value: "57%",
      label: "Queens finishes first",
      note: "ties included; Florida Gulf Coast is next at 33%",
    },
    {
      value: "36%",
      label: "Queens wins the conference tournament",
      note: "Florida Gulf Coast is at 23%, and it's worth the league's only NCAA bid",
    },
    {
      value: "16",
      label: "Seed for the ASUN champion (74% of the simulations)",
      note: "a 15-seed in another 25%",
    },
    {
      value: "0-30",
      label: "Record against the power five",
      note: "49-41 against everyone else",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Queens and Florida Gulf Coast in Front, With Three Teams Close Behind",
      body: (
        <>
          <p>
            <strong>Queens</strong> is projected to win 9.9 of 14 league games, one
            more than <strong>Florida Gulf Coast</strong> (8.9).
          </p>
          <p>
            Three teams are in the Golden Hour, between 7.1 and 7.6 projected wins.{" "}
            <strong>Bellarmine</strong> has a 14% chance to finish first,{" "}
            <strong>North Florida</strong> 12% and <strong>Jacksonville</strong> 8%.
          </p>
          <p>
            <strong>Lipscomb</strong> (6.5) and <strong>Stetson</strong> (5.3) are
            Partly Cloudy, and <strong>West Florida</strong> is alone at the bottom
            with 3.2.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1130, 1142,
          "Box-and-whisker chart of projected ASUN conference wins, with teams boxed into four tiers: High Noon (Queens (NC), Florida Gulf Coast), Golden Hour (Bellarmine, North Florida, Jacksonville), Partly Cloudy (Lipscomb, Stetson) and Eclipse (West Florida). Projected wins run from 9.9 for Queens (NC) to 3.2 for West Florida.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Lipscomb Dropped From 49% to 5% in Five Weeks",
      body: (
        <>
          <p>
            <strong>Queens</strong> opened at 52% to finish first and{" "}
            <strong>Lipscomb</strong> at 38%. <strong>Lipscomb</strong> took the
            lead on Nov. 15 after winning 75-68 at Western Carolina, and it peaked
            at 49% on Nov. 18. A 75-60 home loss to UNC Asheville on Dec. 2 cut the{" "}
            <strong>Bisons</strong> from 31% to 16%, and they&apos;re at 5% now.
          </p>
          <p>
            <strong>Queens</strong> went the other way that same night. The{" "}
            <strong>Royals</strong> beat Coastal Carolina 86-62 and jumped from 40%
            to 56%. They have been in front since Nov. 21.
          </p>
          <p>
            <strong>Florida Gulf Coast</strong> is the new challenger. A 99-68 home
            win over Tarleton State on Dec. 19 moved the <strong>Eagles</strong>{" "}
            from 20% to 34%, and they&apos;re at 33% today.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2329, 1236,
          "Line chart of each ASUN team's projected average finish from late October to December 27, with the same four tiers labeled at the right: High Noon (Queens (NC), Florida Gulf Coast), Golden Hour (Bellarmine, North Florida, Jacksonville), Partly Cloudy (Lipscomb, Stetson) and Eclipse (West Florida)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each ASUN team's chance to finish first, from late October to December 27, with Queens (NC) and Florida Gulf Coast highlighted. Queens (NC) opens at 52%, peaks at 68% on December 18 and is at 57.3% now. Florida Gulf Coast opens at 9%, peaks at 36% on December 1 and is at 32.5% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other six teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Bellarmine and North Florida Rise as Lipscomb Falls",
      body: (
        <>
          <p>
            <strong>Bellarmine</strong> and <strong>North Florida</strong> have each
            climbed three spots since November 1, to 3rd and 4th.{" "}
            <strong>Florida Gulf Coast</strong> is up two, from 4th to 2nd.
          </p>
          <p>
            <strong>Lipscomb</strong> has dropped the furthest, from 2nd to 6th.{" "}
            <strong>Jacksonville</strong> and <strong>Stetson</strong> are each down
            two.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 928,
          "Grid of team logos showing the projected ASUN order on five dates from November 1 to December 27. Queens (NC) is 1st now. Bellarmine rises from 6th to 3rd; Lipscomb falls from 2nd to 6th.",
          "Projected order of finish on each date, best (1) to worst (8).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A Full Double Round Robin, so the Best Teams Get the Easiest Schedules",
      body: (
        <>
          <p>
            Each of the eight teams plays the other seven at home and on the road.
            The only difference between schedules is that nobody has to play itself.
          </p>
          <p>
            An average ASUN team would win 7.4 games with{" "}
            <strong>Queens&apos;s</strong> schedule and 6.5 with{" "}
            <strong>West Florida&apos;s</strong>.
          </p>
          <p>
            The hardest game in the league is at <strong>Queens</strong>, where an
            average ASUN team would win 21% of the time. At{" "}
            <strong>Florida Gulf Coast</strong> it&apos;s 26%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 852,
          "Table of ASUN schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Queens (NC) has the easiest schedule at 7.4 expected wins and West Florida the hardest at 6.5.",
          "Expected wins for an average ASUN team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "North Florida Edges Queens for the Best Résumé",
      body: (
        <>
          <p>
            <strong>North Florida</strong> (156th) and <strong>Queens</strong>{" "}
            (163rd) are the league&apos;s best by results, both about three wins
            short of what the 50th-rated team would be expected to have against the
            same schedules.
          </p>
          <p>
            <strong>Florida Gulf Coast</strong> is only 281st. The{" "}
            <strong>Eagles</strong> are 6-8, but the ratings, which also count how
            close the games were, put them second in the league. They lost by one at
            UCF and by four at Loyola Marymount.
          </p>
          <p>
            <strong>West Florida</strong> is 363rd at −9.7, close to the bottom of
            the country.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 856,
          "Table of ASUN teams ranked by True Win Value with actual and expected records. North Florida 156th nationally at −3.0, Queens (NC) 163rd nationally at −3.1 and Bellarmine 187th nationally at −3.8 lead. West Florida 363rd nationally at −9.7 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "ASUN tournament",
      heading: "Queens Is the Favorite, but the Field Is Open",
      body: (
        <>
          <p>
            <strong>Queens</strong> wins the ASUN tournament in 36% of simulations,
            so somebody else wins it nearly two times out of three.{" "}
            <strong>Florida Gulf Coast</strong> is next at 23%.
          </p>
          <p>
            <strong>Bellarmine</strong> (12%), <strong>North Florida</strong> (11%)
            and <strong>Jacksonville</strong> (9%) are close together after that.{" "}
            <strong>Lipscomb</strong> was tied with <strong>Queens</strong> at 32%
            on opening day and is down to 5%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each ASUN team's chance to win the conference tournament over time, with Queens (NC) and Florida Gulf Coast highlighted. Queens (NC) is at 36.3%. Florida Gulf Coast is at 23.3%.",
          <>
            Chance to win the ASUN tournament, from late October to today. Other
            teams as of December 27: <strong>Bellarmine</strong> 11.6%,{" "}
            <strong>North Florida</strong> 11.4%, <strong>Jacksonville</strong>{" "}
            9.2%, <strong>Lipscomb</strong> 5.2%, <strong>Stetson</strong> 2.5% and{" "}
            <strong>West Florida</strong> 0.5%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "One Bid, and Probably a 16-Seed",
      body: (
        <>
          <p>
            Every NCAA trip in the simulations comes from the automatic bid. The
            ASUN&apos;s representative is a 16-seed 74% of the time and a 15-seed
            25% of the time.
          </p>
          <p>
            <strong>Queens</strong> gives the league its best chance at something
            better. The <strong>Royals</strong> average a 15.4 seed when they make
            the field, and every other team averages 15.9 or worse.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 898,
          "Table of ASUN NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Queens (NC) 36%, Florida Gulf Coast 23%, Bellarmine 12%, North Florida 12% and Jacksonville 9%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "No Standout, and a Median That Ranks 23rd",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Queens</strong> would win that game 22% of the time, which ranks
            28th among the 32 conferences&apos; best teams.{" "}
            <strong>Florida Gulf Coast</strong> is at 17%, and nobody else is above
            12%.
          </p>
          <p>
            The median ASUN team is at 12%, 23rd of 32 and between the UAC and the
            Horizon League. <strong>West Florida</strong> has the lowest mark at 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, ASUN highlighted next to the 11 conferences closest to it. The ASUN runs from Queens (NC) at 22% to West Florida at 3%, with a median of 12%.",
          "Each logo is one team. The dashed line is the conference median. ASUN highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "0-30 Against the Power Five and 49-41 Against Everyone Else",
      body: (
        <>
          <p>
            The ASUN is 49-71 (41%) in non-conference games. Nineteen of the wins
            came against teams from outside Division I, so the league is 30-71
            against Division I opponents.
          </p>
          <p>
            It is 0-30 against the power five, with eight losses each to the Big 12
            and SEC. <strong>Jacksonville</strong> and <strong>Stetson</strong>{" "}
            played six of those games each.
          </p>
          <p>
            <strong>North Florida</strong> (9-6) and <strong>Bellarmine</strong>{" "}
            (9-7) are the only teams with winning records. <strong>Queens</strong>{" "}
            is 8-8.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3111,
          "Table of non-conference results by conference, expanded to show each ASUN team. The ASUN is 0-30 against power conferences and 49-41 (54%) against everyone else, with an average TWV of −5.37.",
          "Non-conference results against power and non-power opponents, ASUN expanded by team. Games against other ASUN teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Road Wins Lead the List, and Home Losses Fill the Other One",
      figures: [
        fig(
          "11a-best-wins.webp", 1303, 1018,
          "Table of the ASUN's ten best wins this season, led by North Florida's 93-89 road win over Columbia",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>North Florida&apos;s</strong> 93-89 win at Columbia on Nov.
                28 is the best of the season: the 50th-rated team would win that
                game 85.3% of the time. <strong>Queens</strong> is next for a 96-95
                win at Loyola Marymount (86.3%). Eight of the ten came on the road,
                with three each for <strong>North Florida</strong> and{" "}
                <strong>Bellarmine</strong>.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1297, 1017,
          "Table of the ASUN's ten biggest upsets this season, led by North Florida's 93-89 road win over Columbia",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>North Florida</strong> had a 23.3% chance at Columbia, and{" "}
                <strong>Lipscomb</strong> was almost the same at Western Carolina
                (23.7%). Eight of the ten games are also on the best-wins list. The
                two that aren&apos;t are <strong>West Florida&apos;s</strong> 87-69
                win over Green Bay (26.2%) and <strong>Stetson&apos;s</strong> 87-84
                win over Abilene Christian (45.3%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1345, 1016,
          "Table of the ASUN's ten worst losses this season, led by West Florida's 76-73 home loss to Navy",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                Nine of the ten came at home. <strong>West Florida</strong> has
                three, including the worst, a 76-73 loss to Navy that the 50th-rated
                team would win 99.0% of the time. <strong>Lipscomb&apos;s</strong>{" "}
                losses to UNC Asheville (98.5%) and Southeast Missouri State (98.3%)
                are part of why its odds have dropped.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 14",
      matchups: [matchup("Florida Gulf Coast", "Bellarmine")],
      text: (
        <>
          <strong>Bellarmine&apos;s</strong> first chance to show it belongs in the
          race. The <strong>Knights</strong> win 53% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Queens (NC)", "Florida Gulf Coast")],
      text: (
        <>
          The top two meet for the first time. <strong>Florida Gulf Coast</strong>{" "}
          wins 54% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 13",
      matchups: [matchup("Queens (NC)", "Jacksonville")],
      text: (
        <>
          The end of a two-game Florida trip for the favorite.{" "}
          <strong>Queens</strong> is favored at <strong>North Florida</strong> (54%)
          on Feb. 11 and at <strong>Jacksonville</strong> (57%) two days later, but
          not by much.
        </>
      ),
    },
    {
      date: "Feb 18",
      matchups: [matchup("Florida Gulf Coast", "Queens (NC)")],
      text: (
        <>
          The rematch. <strong>Queens</strong> wins 69% of the time at home, where
          an average ASUN team would win 21% of the time.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the ASUN later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default asun20261227;
