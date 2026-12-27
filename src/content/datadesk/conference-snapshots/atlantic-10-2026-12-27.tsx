// State of the Atlantic 10, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with
// scripts/datadesk/atlantic-10-2026-12-27.mjs. No CWV section: league play
// starts December 30. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/atlantic-10/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Atlantic 10");

const matchup = matchupBuilder(
  { VCU: "vcu.png", "George Washington": "george_washington.png", "Saint Louis": "saint_louis.png", Davidson: "davidson.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const atlantic1020261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Atlantic 10",
  conferenceSlug: "atlantic-10",
  date: "2026-12-27",
  title: "George Washington Crashes the VCU and Saint Louis Race",
  dek: "The preseason projections had this as a two-team league. George Washington was at 5% to finish first then and leads now, with VCU close behind and Saint Louis and Davidson still in range.",
  description:
    "Where every Atlantic 10 basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Davidson", "Dayton", "Duquesne", "Fordham", "George Mason", "George Washington",
    "La Salle", "Loyola Chicago", "Rhode Island", "Richmond", "Saint Joseph's",
    "Saint Louis", "St. Bonaventure", "VCU",
  ],
  stats: [
    {
      value: "46%",
      label: "George Washington finishes first",
      note: "ties included; it was 5% on opening day",
    },
    {
      value: "25%",
      label: "Chance the Atlantic 10 gets two or more NCAA bids",
      note: "1.26 projected bids, down from 1.65 on opening day",
    },
    {
      value: "73%",
      label: "Non-conference win percentage",
      note: "137-51; 6th of 32 conferences and just behind the Big East",
    },
    {
      value: "8-11",
      label: "Record against the power five",
      note: "Saint Louis went 3-0; the 42% win rate is the best outside the power five and the Pac-12",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Four Teams Within Two Wins at the Top",
      body: (
        <>
          <p>
            <strong>George Washington</strong> is projected to win 13.5 of 18 league
            games, with <strong>VCU</strong> (13.1) less than half a win back.{" "}
            <strong>Saint Louis</strong> (12.4) and <strong>Davidson</strong> (11.5)
            are next, and each has a real shot at first: 25% and 13%.
          </p>
          <p>
            <strong>George Mason</strong> (9.9) is on its own in fifth. Then six
            teams are separated by 1.2 projected wins, from{" "}
            <strong>Rhode Island</strong> (9.1) to <strong>St. Bonaventure</strong>{" "}
            (7.9), so almost any order is possible in the Skipping Class tier.
          </p>
          <p>
            <strong>Richmond</strong> (6.9) and <strong>Duquesne</strong> (5.6)
            trail that group, and <strong>La Salle</strong> got Expelled at 3.4.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1910, 1142,
          "Box-and-whisker chart of projected Atlantic 10 conference wins, with teams boxed into six tiers: Prom Court (George Washington, VCU), Cool Table (Saint Louis, Davidson), Hall Pass (George Mason), Skipping Class (Rhode Island, Saint Joseph's, Loyola Chicago, Fordham, Dayton, St. Bonaventure), Detention (Richmond, Duquesne) and Expelled (La Salle). Projected wins run from 13.5 for George Washington to 3.4 for La Salle.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "George Washington Went From 5% to the Favorite",
      body: (
        <>
          <p>
            <strong>Saint Louis</strong> (52%) and <strong>VCU</strong> (48%) were
            close to co-favorites on opening day. The <strong>Billikens</strong> got
            to 76% on Nov. 11, then lost four games in two weeks: High Point at
            home, Saint Mary&apos;s on the road, and Grand Canyon and South Florida
            on neutral floors. They&apos;re at 25% now.
          </p>
          <p>
            <strong>George Washington</strong> passed everyone with one win. The{" "}
            <strong>Revolutionaries</strong> beat Utah State 78-66 on a neutral
            floor on Dec. 21, and their odds jumped from 33% to 51% by the next
            morning. They&apos;re at 46%, with <strong>VCU</strong> at 38%.
          </p>
          <p>
            <strong>Davidson</strong> opened at 1% and has been as high as 18%. The{" "}
            <strong>Wildcats</strong> are 12-2 and haven&apos;t lost since Nov. 17.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2339, 1236,
          "Line chart of each Atlantic 10 team's projected average finish from late October to December 27, with the same six tiers labeled at the right: Prom Court (George Washington, VCU), Cool Table (Saint Louis, Davidson), Hall Pass (George Mason), Skipping Class (Rhode Island, Saint Joseph's, Loyola Chicago, Fordham, Dayton, St. Bonaventure), Detention (Richmond, Duquesne) and Expelled (La Salle)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Atlantic 10 team's chance to finish first, from late October to December 27, with George Washington, VCU, Saint Louis and Davidson highlighted. George Washington opens at 5%, peaks at 51% on December 22 and is at 45.8% now. VCU opens at 48%, peaks at 53% on October 31 and is at 38.2% now. Saint Louis opens at 52%, peaks at 76% on November 11 and is at 25.4% now. Davidson opens at 1%, peaks at 18% on December 8 and is at 12.8% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other ten teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Loyola Chicago Climbs Five Spots as Dayton Falls Seven",
      body: (
        <>
          <p>
            <strong>Loyola Chicago</strong> was projected 13th on November 1 and is
            now 8th. <strong>George Washington</strong>, <strong>Davidson</strong>,{" "}
            <strong>Rhode Island</strong> and <strong>Saint Joseph&apos;s</strong>{" "}
            have each climbed three spots.
          </p>
          <p>
            <strong>Dayton</strong> has had the biggest fall, from 3rd to 10th.{" "}
            <strong>Duquesne</strong> has dropped five spots, from 8th to 13th.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1433,
          "Grid of team logos showing the projected Atlantic 10 order on five dates from November 1 to December 27. George Washington is 1st now. Loyola Chicago rises from 13th to 8th; Dayton falls from 3rd to 10th.",
          "Projected order of finish on each date, best (1) to worst (14).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "George Washington and Davidson Got Good Draws",
      body: (
        <>
          <p>
            Each team plays 18 league games: five opponents twice and the other
            eight once. The contenders came out ahead. An average Atlantic 10 team
            would win 9.6 games with <strong>Davidson&apos;s</strong> schedule and
            9.5 with <strong>George Washington&apos;s</strong>, compared with 9.1
            for <strong>VCU</strong>.
          </p>
          <p>
            <strong>George Washington</strong> plays <strong>VCU</strong>,{" "}
            <strong>Saint Louis</strong> and <strong>Davidson</strong> only once
            each. <strong>VCU</strong> and <strong>Saint Louis</strong> play each
            other twice.
          </p>
          <p>
            <strong>Richmond</strong> and <strong>La Salle</strong> have the hardest
            schedules, at 8.4 expected wins. The toughest places to play are{" "}
            <strong>VCU</strong> and <strong>George Washington</strong>, where an
            average Atlantic 10 team would win 17% of the time.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1250,
          "Table of Atlantic 10 schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Davidson has the easiest schedule at 9.6 expected wins and La Salle the hardest at 8.4.",
          "Expected wins for an average Atlantic 10 team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Seven Teams Rank Between 65th and 87th",
      body: (
        <>
          <p>
            <strong>George Washington</strong> has the best résumé at 65th in the
            country, with <strong>VCU</strong> 70th. No Atlantic 10 team is above
            zero, which means none has a better record than the 50th-rated team
            would be expected to have against the same schedule.
          </p>
          <p>
            The next five are close behind: <strong>Fordham</strong> (74th),{" "}
            <strong>Saint Joseph&apos;s</strong> (79th), <strong>Davidson</strong>{" "}
            (83rd), <strong>George Mason</strong> (84th) and{" "}
            <strong>Rhode Island</strong> (87th). <strong>Fordham</strong> is 12-2,
            but the ratings have the <strong>Rams</strong> only 124th.
          </p>
          <p>
            <strong>Dayton</strong> is last at 226th. The <strong>Flyers</strong>{" "}
            are 7-7 with a win over Memphis.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1276,
          "Table of Atlantic 10 teams ranked by True Win Value with actual and expected records. George Washington 65th nationally at −0.2, VCU 70th nationally at −0.4 and Fordham 74th nationally at −0.5 lead. Dayton 226th nationally at −4.6 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Atlantic 10 tournament",
      heading: "VCU and George Washington Are Dead Even for March",
      body: (
        <>
          <p>
            <strong>VCU</strong> wins the Atlantic 10 tournament in 29.7% of
            simulations and <strong>George Washington</strong> in 29.5%.{" "}
            <strong>Saint Louis</strong> is next at 18%, and{" "}
            <strong>Davidson</strong> is at 10%.
          </p>
          <p>
            <strong>Saint Louis</strong> was as high as 50% on Nov. 11.{" "}
            <strong>George Washington</strong> opened at 6%, and{" "}
            <strong>Dayton</strong>, third on opening day at 16%, is below 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Atlantic 10 team's chance to win the conference tournament over time, with George Washington, VCU, Saint Louis and Davidson highlighted. George Washington is at 29.5%. VCU is at 29.7%. Saint Louis is at 17.7%. Davidson is at 9.9%.",
          <>
            Chance to win the Atlantic 10 tournament, from late October to today.
            Other teams as of December 27: <strong>George Mason</strong> 5.5%,{" "}
            <strong>Rhode Island</strong> 2.0%, <strong>Saint Joseph&apos;s</strong>{" "}
            1.6%, <strong>Loyola Chicago</strong> 1.2%, <strong>Richmond</strong>{" "}
            0.8%, <strong>Dayton</strong> 0.8%, <strong>St. Bonaventure</strong>{" "}
            0.6%, <strong>Fordham</strong> 0.5% and <strong>Duquesne</strong> 0.2%.{" "}
            <strong>La Salle</strong> is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Two Teams With an At-Large Path",
      body: (
        <>
          <p>
            <strong>George Washington</strong> makes the NCAA tournament in 41% of
            simulations and <strong>VCU</strong> in 39%. Both have about a 10% to
            12% chance of getting in as an at-large team. Everyone else mostly has
            to win the conference tournament:
          </p>
          <ul>
            <li>
              <strong>Saint Louis</strong> (21%), with a 4% at-large chance
            </li>
            <li>
              <strong>Davidson</strong> (11%)
            </li>
            <li>
              <strong>George Mason</strong> (6%)
            </li>
            <li>
              <strong>Rhode Island</strong> (2%)
            </li>
          </ul>
          <p>
            A 12-seed is the most likely landing spot. <strong>VCU</strong> averages
            an 11.5 seed when it makes the field, and{" "}
            <strong>George Washington</strong> an 11.6.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1318,
          "Table of Atlantic 10 NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: George Washington 41%, VCU 39%, Saint Louis 21%, Davidson 11% and George Mason 6%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "VCU Has the Highest Ceiling, a 10-Seed",
      body: (
        <>
          <p>
            <strong>VCU</strong> can reach a 10-seed and{" "}
            <strong>George Washington</strong> an 11. <strong>Saint Louis</strong>{" "}
            and <strong>Davidson</strong> top out at a 12, and{" "}
            <strong>George Mason</strong> at a 14.
          </p>
          <p>
            No team has a floor in the field. The middle outcome for both{" "}
            <strong>VCU</strong> and <strong>George Washington</strong> is the Next
            Four Out, so both are just off the bubble.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1975,
          "Atlantic 10 NCAA seeding ceilings and floors. George Washington: ceiling 11-seed, floor outside the field. VCU: ceiling 10-seed, floor outside the field. Saint Louis: ceiling 12-seed, floor outside the field. Davidson: ceiling 12-seed, floor outside the field. George Mason: ceiling 14-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The Best Median Outside the Top Six Conferences",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            The median Atlantic 10 team would win that game 42% of the time.
            That&apos;s 7th of 32 conferences, ahead of the Mountain West (37%) and
            WCC (33%).
          </p>
          <p>
            <strong>VCU</strong> (72%) and <strong>George Washington</strong> (71%)
            lead the way, followed by <strong>Saint Louis</strong> (66%),{" "}
            <strong>Davidson</strong> (58%) and <strong>George Mason</strong> (53%).
            The league&apos;s best team ranks only 11th among conferences, so the
            strength here is depth more than star power.
          </p>
          <p>
            <strong>La Salle</strong> (14%) is well below everyone else.{" "}
            <strong>Duquesne</strong> is next at 25%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Atlantic 10 highlighted next to the other top conferences. The Atlantic 10 runs from VCU at 72% to La Salle at 14%, with a median of 42%.",
          "Each logo is one team. The dashed line is the conference median. Atlantic 10 highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "1.26 Bids Expected, Down From 1.65",
      body: (
        <>
          <p>
            On opening day the Atlantic 10 projected 1.65 bids, with{" "}
            <strong>VCU</strong> at 63% and <strong>Saint Louis</strong> at 60% to
            make the field. The projection peaked at 1.78 on Nov. 14 and bottomed
            out at 1.16 on Dec. 21.
          </p>
          <p>
            <strong>Saint Louis</strong> is the biggest reason for the drop. The{" "}
            <strong>Billikens</strong> were as high as 90% and are at 21% now.{" "}
            <strong>VCU</strong> is down to 39%.
          </p>
          <p>
            <strong>George Washington</strong> (7% to 41%) has made up some of it.
            One bid is the most likely outcome at 75% of simulations, two happen 24%
            of the time and three 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the Atlantic 10 highlighted and every other conference in gray. The Atlantic 10 goes from 1.6 bids to 1.3.",
          <>
            Projected NCAA bids by conference since late October, Atlantic 10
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
      heading: "A 73% Win Rate, and a Winning Record Against the Big Ten",
      body: (
        <>
          <p>
            The Atlantic 10 is 137-51 (73%) in non-conference games, sixth of 32
            conferences. Only 10 of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 8-11 against the power five: 2-2 against the ACC, 2-1 against the
            Big Ten, 2-3 against the Big East, 1-1 against the SEC and 1-4 against
            the Big 12. <strong>Saint Louis</strong> has three of the wins, over
            Missouri, DePaul and Stanford.
          </p>
          <p>
            Six teams have two losses: <strong>George Washington</strong>,{" "}
            <strong>Davidson</strong> and <strong>Fordham</strong> are 12-2, and{" "}
            <strong>George Mason</strong>, <strong>Rhode Island</strong> and{" "}
            <strong>Saint Joseph&apos;s</strong> are 11-2. <strong>Dayton</strong>{" "}
            (7-7) is the only team without a winning record.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2100,
          "Table of non-conference results by conference, expanded to show each Atlantic 10 team. The Atlantic 10 is 8-11 against power conferences and 129-40 (76%) against everyone else, with an average TWV of −1.88.",
          "Non-conference results against power and non-power opponents, Atlantic 10 expanded by team. Games against other Atlantic 10 teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "George Washington's Win Over Utah State Stands Alone",
      figures: [
        fig(
          "11a-best-wins.webp", 1299, 1011,
          "Table of the Atlantic 10's ten best wins this season, led by George Washington's 78-66 neutral-site win over Utah State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>George Washington&apos;s</strong> 78-66 neutral-site win
                over Utah State on Dec. 21 is the best by a wide margin. The
                50th-rated team would win that game 23.5% of the time, and every
                other win on the list is above 50%. <strong>Saint Louis</strong> has
                three of the ten, over Missouri, DePaul and Stanford.{" "}
                <strong>VCU</strong> has two, including an 83-77 win at Santa Clara
                (51.7%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1296, 1017,
          "Table of the Atlantic 10's ten biggest upsets this season, led by George Washington's 78-66 neutral-site win over Utah State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The same game is the biggest upset, with{" "}
                <strong>George Washington</strong> at a 20.1% chance to win it.{" "}
                <strong>Dayton</strong> beat Memphis 78-70 with a 24.6% chance, and{" "}
                <strong>Loyola Chicago</strong> won 73-58 at Colorado State (30.6%).{" "}
                <strong>La Salle</strong> made the list twice for road wins at
                Drexel and Monmouth.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1299, 1014,
          "Table of the Atlantic 10's ten worst losses this season, led by Duquesne's 79-76 home loss to Niagara",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Duquesne</strong> has three of the ten, including the worst:
                a 79-76 home loss to Niagara that the 50th-rated team would win
                99.0% of the time. <strong>St. Bonaventure</strong> has two, at home
                against Mercyhurst and Youngstown State. Among the contenders, only{" "}
                <strong>Davidson</strong> appears, for a 64-58 home loss to Howard
                (95.5%).
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 9",
      matchups: [matchup("VCU", "George Washington")],
      text: (
        <>
          The top two meet once in the regular season, and it&apos;s in Washington.{" "}
          <strong>George Washington</strong> wins 61% of the time.
        </>
      ),
    },
    {
      date: "Feb 5",
      matchups: [matchup("VCU", "Saint Louis")],
      text: (
        <>
          The first of two meetings in two weeks. <strong>Saint Louis</strong> wins
          55% of the time at home, and <strong>VCU</strong> wins 69% of the time in
          the return game on Feb. 19.
        </>
      ),
    },
    {
      date: "Feb 24",
      matchups: [matchup("George Washington", "Davidson")],
      text: (
        <>
          One of the toughest road games on the favorite&apos;s schedule, and close
          to a coin flip. <strong>Davidson</strong> wins 48% of the time.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("Saint Louis", "George Washington")],
      text: (
        <>
          Three days later, the <strong>Revolutionaries</strong> host the preseason
          favorite. <strong>George Washington</strong> wins 68% of the time, and it
          could decide first place.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Atlantic 10 later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default atlantic1020261227;
