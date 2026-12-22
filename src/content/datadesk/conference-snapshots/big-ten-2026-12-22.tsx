// State of the Big Ten, December 22, 2026. Numbers and images are from the
// December 22 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/big-ten-2026-12-22.mjs.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/big-ten/2026-12-22";
const live = (slug: string) => conferencePagePath("basketball", slug, "Big Ten");

const matchup = matchupBuilder(
  { Illinois: "illinois.png", Indiana: "indiana.png", USC: "usc.png", Nebraska: "nebraska.png",
    "Michigan State": "michigan_state.png", "Ohio State": "ohio_state.png", Michigan: "michigan.png",
    Minnesota: "minnesota.png", Purdue: "purdue.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const TIERS_ALT = "Runaway (Illinois), Unbeaten (Indiana), Chase Pack (UCLA, Michigan State, Nebraska, USC), Bubble Battle (Ohio State, Iowa, Michigan, Minnesota, Purdue), Long Shots (Rutgers, Wisconsin, Oregon, Maryland), Playing for Pride (Washington, Penn State) and Lonely (Northwestern)";

const bigTen20261222: ConferenceSnapshot = {
  sport: "basketball",
  conference: "Big Ten",
  conferenceSlug: "big-ten",
  date: "2026-12-22",
  title: "An Analytics Darling, An Unbeaten, and A Strong Pack of 4 Headline the Big Ten So Far",
  dek: "The ratings-based projections say Illinois will run away with the league. Indiana, as only unbeaten, has a strong resume but lacks a top tier victory.",
  description:
    "Where every Big Ten basketball team stands on December 22, 2026, and where 1,000 simulated seasons say they're headed: projected wins, standings, Conference Win Value (CWV), TWV, title odds, NCAA seeds, seeding ceilings and floors, and the season's best wins and worst losses.",
  stats: [
    {
      value: "92%",
      label: "Illinois finishes first",
      note: "ties included; it was 44% on Nov. 17",
    },
    {
      value: "9.2",
      label: "Projected NCAA bids",
      note: "3rd most, down from 11.2 on opening day",
    },
    {
      value: "+1.0",
      label: "Indiana's Conference Win Value, the league's best",
      note: "13-0 overall, and 2nd nationally in TWV",
    },
    {
      value: "45%",
      label: "Win pct vs. other power conferences",
      note: "32-39; tied with the ACC and Big East for the lowest of the power five",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "A runaway, an unbeaten challenger and a crowded bubble",
      body: (
        <>
          <p>
            <strong>Illinois</strong> is projected to win 18.5 of 20 league
            games, a clear leader and almost 3 games expected above
            second-place <strong>Indiana</strong>. At 13-0 they are the Big
            Ten&apos;s last unbeaten team. The projections are based on team
            ratings, which adore <strong>Illinois</strong> more than <strong>Indiana</strong> despite <strong>Indiana</strong> not
            yet recording a blemish to their record.
          </p>
          <p>
            Behind them, four teams in the Chase Pack sit between 13.1 and
            14.5 projected wins. Then comes the Bubble Battle: five teams
            between 9.3 and 10.6 wins, each with NCAA odds between around 40%
            to 75%. Four Long Shots and two teams Playing for Pride follow.{" "}
            <strong>Northwestern</strong> is on its own at the bottom: 2.2
            projected wins, more than two behind anyone else.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 2432, 1142,
          `Box-and-whisker chart of projected Big Ten conference wins, with teams boxed into seven tiers: ${TIERS_ALT}`,
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "First place hasn't been in doubt since Nov. 17",
      body: (
        <>
          <p>
            <strong>Illinois</strong> is a heavy favorite to finish in first
            place in the regular season, currently achieving that in 92% of
            simulations. They&apos;ve held the top projected spot all season,
            but they fell to their low point of 43.6% in mid-November,
            following a loss to <strong>Texas Tech</strong>. However, one week later <strong>Illinois</strong>{" "}
            won at <strong>Duke</strong> and they have not looked back since.
          </p>
          <p>
            You can see a big break between the top six in the conference and
            all other teams. <strong>Ohio State</strong> leads that group, but
            is considerably lower than the top tiers in the conference.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2371, 1229,
          `Line chart of each Big Ten team's projected average finish from late October to December 22, with the same seven tiers labeled at the right: ${TIERS_ALT}`,
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1228,
          "Line chart of each Big Ten team's chance to finish first, from late October to December 22, with Illinois, Indiana and Michigan State highlighted. Illinois falls to 44% in mid-November, then climbs above 90%.",
          "Chance to finish first, ties included, from late October to today.",
          live("standings"),
          {
            mobile: ["02-first-place-history-mobile.webp", 1123, 1586],
            commentary: (
              <p>
                The <strong>Illini</strong> haven&apos;t always been this safe. After an 84-78
                loss at <strong>Texas Tech</strong> on Nov. 10, their chance to finish first
                fell to 43.6% by Nov. 17, while <strong>Michigan State</strong>{" "}
                climbed to 37.9%. <strong>Illinois</strong> then won 99-78 at <strong>Duke</strong>. That&apos;s
                now the best win by anyone in the country this season, just
                ahead of <strong>Texas Tech&apos;s</strong> win over <strong>Illinois</strong>. The <strong>Illini</strong> have
                been above 90% for most of December, and <strong>Indiana</strong> has climbed
                to 11.6%.
              </p>
            ),
          },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Indiana's Rise and Michigan's Descent",
      body: (
        <>
          <p>
            <strong>Indiana</strong> was projected 9th on November 1. Now, they
            are projected 2nd and are the largest riser since the start of the
            season. <strong>Iowa</strong> (12th to 8th) and{" "}
            <strong>Rutgers</strong> (16th to 12th) each rose four spots, and{" "}
            <strong>Minnesota</strong> (14th to 11th) rose three.
          </p>
          <p>
            The biggest faller is <strong>Michigan</strong> (4th to 9th),
            followed by <strong>Maryland</strong> (11th to 15th).{" "}
            <strong>Purdue</strong> (7th to 10th) and{" "}
            <strong>Wisconsin</strong> (10th to 13th) each slid three.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1767,
          "Grid of team logos showing the projected Big Ten order on five dates from November 1 to December 22",
          "Projected order of finish on each date, best (1) to worst (18).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Illinois Has Easiest Conference Schedule (They Don't Have to Play Against Themselves)",
      body: (
        <>
          <p>
            With eighteen teams in the conference, the schedules are
            unbalanced. Each team plays three conference foes twice, and once
            for all others. So who you play twice and where you play matters.
          </p>
          <p>
            An average Big Ten team would win 10.9 out of 20 conference games
            with <strong>Illinois&apos;s</strong> schedule, partly because{" "}
            <strong>Illinois</strong> never has to play itself. At the other end, they would win
            just 9.1 against <strong>Northwestern&apos;s</strong>.
          </p>
          <p>
            In the tight Bubble Battle group, the conference draw can make a
            big difference. <strong>Ohio State</strong> and{" "}
            <strong>Minnesota</strong> have the easiest conference schedules of
            that group (10.3 projected wins for an average conference team)
            while <strong>Purdue</strong> has the most difficult (9.5).
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1508,
          "Table of Big Ten schedule difficulty: expected wins for an average conference team and games by win-probability bucket",
          "Expected wins for an average Big Ten team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Indiana with Strongest Early Conference Results",
      body: (
        <>
          <p>
            Conference Win Value (CWV) compares how many wins each team has vs
            the number of wins that would be expected if a team went .500 with
            that conference schedule.
          </p>
          <p>
            Each team has played only 2 conference games, so current state is
            very preliminary, but <strong>Indiana</strong> has the best
            collection of conference wins so far. They won their 4th most
            difficult conference game (at <strong>Iowa</strong>) and at 2-0 in conference are 1
            full game ahead of the 1-1 record that would be expected in two
            games. <strong>Ohio State</strong> also won their 4th most
            difficult game (at <strong>Nebraska</strong>), but that was offset by losing at home
            to <strong>Maryland</strong>.
          </p>
          <p>
            <strong>Michigan State</strong> and <strong>Illinois</strong>{" "}
            (+0.8) are the next highest, with <strong>USC</strong> (+0.7) and{" "}
            <strong>UCLA</strong> (+0.6) close behind.
          </p>
          <p>
            <strong>Northwestern</strong> is last at −1.2 after a home loss to{" "}
            <strong>Wisconsin</strong> and road loss to <strong>Michigan</strong>.
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 2344, 2282,
          "Grid of Big Ten Conference Win Value: each team's CWV, its 20 league games ordered from hardest to easiest with wins and losses marked, its current record and the expected record of a .500 team. Indiana leads at +1.0, Northwestern trails at −1.2.",
          <>
            CWV: conference wins above (or below) what a .500 Big Ten team
            would be expected to have in the same games. Teams run from best to
            worst CWV. Each column lists that team&apos;s 20 league games from
            hardest to easiest for a .500 team: dark teal is a win, yellow a
            loss, light blue the next game, and gray dates are still to come.
          </>,
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Indiana's résumé is the league's best",
      body: (
        <>
          <p>
            Over the whole season, the top of the Big Ten has the résumés to
            match its ratings. <strong>Indiana</strong> is 13-0, 3.7 wins
            better than the 50th-rated team would be against the same
            schedule. That&apos;s 2nd nationally. <strong>Illinois</strong>{" "}
            (6th), <strong>Michigan State</strong> (7th) and{" "}
            <strong>USC</strong> (10th) are also in the top 10.{" "}
            <strong>UCLA</strong> (16th) and <strong>Nebraska</strong> (22nd)
            aren&apos;t far behind.
          </p>
          <p>
            After the top six there&apos;s a big drop off. There are 3 other
            teams with positive TWV values - <strong>Iowa</strong> at +0.5
            (45th), <strong>Minnesota</strong> at +0.2 (50th), and{" "}
            <strong>Michigan</strong> at +0.0 (55th).
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1554,
          "Table of Big Ten teams ranked by True Win Value with actual and expected records",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big Ten tournament",
      heading: "Illinois, then everyone else",
      body: (
        <>
          <p>
            <strong>Illinois</strong> wins the Big Ten tournament in 66% of
            simulations. It opened at 43%, bottomed out at 29% on Nov. 17 and
            peaked at 73% on Dec. 13. <strong>Michigan State</strong> peaked
            on Nov. 17, at 31%; they are down to 7% now.
          </p>
          <p>
            <strong>Indiana</strong> has second highest probability to win the
            conference tournament at 10%. The Chase Pack shares most of the
            rest: <strong>Michigan State</strong> (7%), <strong>UCLA</strong> (7%), <strong>Nebraska</strong> (5%) and <strong>USC</strong> (3%).
            The other 12 teams combine for 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1229,
          "Line chart of each Big Ten team's chance to win the conference tournament over time, with Illinois, Indiana and Michigan State highlighted",
          <>
            Chance to win the Big Ten tournament, from late October to today.
            Other teams as of December 22: UCLA 6.6%, Nebraska 4.9%, USC 3.2%,
            Ohio State 1.0%, Purdue 0.8%, Michigan 0.7%, and Iowa, Minnesota
            and Wisconsin 0.1% each. The other six teams are at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1123, 1587] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Six locks and a five-team bubble",
      body: (
        <>
          <p>
            Six teams make the NCAA tournament in 100% of simulations:
          </p>
          <ul>
            <li>
              <strong>Illinois</strong>, who projects as a 1-seed in 91% of
              simulations
            </li>
            <li>
              <strong>Indiana</strong>, with an average seed of 3.1 and 1-seed
              11% of the time
            </li>
            <li><strong>Michigan State</strong>, average of 4.3</li>
            <li><strong>UCLA</strong>, 4.4</li>
            <li><strong>Nebraska</strong>, 4.7</li>
            <li><strong>USC</strong>, 5.9</li>
          </ul>
          <p>
            On the bubble - teams and the probability they make the
            tournament: <strong>Michigan</strong> (74%),{" "}
            <strong>Iowa</strong> (73%), <strong>Ohio State</strong> (51%),{" "}
            <strong>Minnesota</strong> (50%) and <strong>Purdue</strong> (42%).
          </p>
          <p>
            <strong>Rutgers</strong> (12%), <strong>Wisconsin</strong> (11%) and <strong>Oregon</strong> (10%) need a run.{" "}
            <strong>Maryland</strong> and the bottom three need a miracle.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1598,
          "Table of Big Ten NCAA tournament seed probabilities, bid chances and bid type for each team",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "6 Teams with a Floor of 9-seed or better",
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1983,
          "Big Ten NCAA seeding ceilings and floors. Illinois and Indiana have 1-seed ceilings; Michigan State, UCLA and Nebraska have 2-seed ceilings; USC has a 3. Illinois's floor is a 2-seed, Indiana's a 6, Michigan State, UCLA and Nebraska's an 8 and USC's a 9. Michigan has a 6-seed ceiling, Iowa 7, Ohio State and Minnesota 8, Purdue 9, and Wisconsin, Rutgers and Oregon 11. Maryland, Penn State, Washington and Northwestern are outside the field even at their ceiling. The other 12 teams all have floors outside the tournament.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
      body: (
        <>
          <p>
            6 teams have a floor (meaning 95%+ of the simulations are that
            level or better) in the NCAA tournament, and those 6 have ceilings
            as top-3 seeds.
          </p>
          <p>
            <strong>Illinois</strong> is projected to be either a 1 or 2 seed.{" "}
            <strong>Indiana</strong> range is 1 to 6 seed.{" "}
            <strong>Michigan State</strong>, <strong>UCLA</strong> and{" "}
            <strong>Nebraska</strong> can all reach a 2-seed, and none falls
            below an 8. <strong>USC</strong> ranges from a 3 to a 9.
          </p>
          <p>
            For teams that could be on the bubble - <strong>Michigan</strong> has the best high
            end ceiling (at 6-seed), followed by <strong>Iowa</strong> (7), <strong>Ohio State</strong> and{" "}
            <strong>Minnesota</strong> (8) and <strong>Purdue</strong> (9). <strong>Wisconsin</strong>, <strong>Rutgers</strong> and <strong>Oregon</strong> can
            reach an 11-seed. <strong>Maryland</strong>, <strong>Penn State</strong>, <strong>Washington</strong> and <strong>Northwestern</strong>{" "}
            miss the field even in their best case.
          </p>
        </>
      ),
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The best team in the country, and a long tail",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart
            outlines the percent of time each team would be expected to beat
            the 100th-rated team on a neutral floor.
          </p>
          <p>
            Ranking all conferences by their median value, the Big Ten is the
            3rd strongest conference (behind the Big 12 and SEC).{" "}
            <strong>Illinois</strong> is the highest rated team in the country
            (expected to win vs the 100th rated team 98% of the time).{" "}
            <strong>Indiana</strong> (93%), <strong>UCLA</strong>,{" "}
            <strong>Michigan State</strong> and <strong>Nebraska</strong> are
            all above 90%.
          </p>
          <p>
            But the Big Ten&apos;s lane is long. <strong>Washington</strong>{" "}
            (52%), <strong>Penn State</strong> (45%) and{" "}
            <strong>Northwestern</strong> (33%) are 3 of the weakest teams
            among power conferences.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1759,
          "Chart of each team's chance to beat the 100th-rated team, Big Ten first, next to the other top conferences",
          "Each logo is one team. The dashed line is the conference median. Big Ten highlighted, next to the other top 10 conferences.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "~9 NCAA bids expected - down from 11",
      body: (
        <>
          <p>
            The Big Ten projected 11.2 NCAA bids on opening day, second only to
            the SEC. It projects 9.2 now, 3rd highest among all conferences.
            That 1.9-bid drop is the biggest of any conference.
          </p>
          <p>
            Four teams account for most of the slide.{" "}
            <strong>Wisconsin</strong> (77% to 11%) and{" "}
            <strong>Maryland</strong> (66% to 1%) have gone from likely
            tournament teams to long shots, and <strong>Purdue</strong> (97%
            to 42%) and <strong>Ohio State</strong> (97% to 51%) have gone from
            near-locks to the bubble. Together those four have cost the league
            about 2.3 projected bids, and <strong>Michigan</strong> (99% to
            74%) has slipped too. <strong>Indiana</strong> and{" "}
            <strong>USC</strong> (both now 100%), <strong>Minnesota</strong>{" "}
            (21% to 50%) and <strong>Iowa</strong> (59% to 73%) have made back
            some of it.
          </p>
          <p>
            Nine bids is the most likely outcome (42% of simulations), with
            ten (31%) and eight (18%) behind it.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1229,
          "Line chart of projected NCAA tournament bids by conference over time, with the Big Ten, SEC and Big 12 highlighted",
          <>
            Projected NCAA bids by conference since late October, Big Ten, SEC
            and Big 12 highlighted. Other conferences on December 22: ACC 8.3,
            Big East 5.7, Pac-12 3.2, Mountain West 1.5, Atlantic 10 1.3,
            American 1.2, Missouri Valley 1.2, WCC 1.1 and Big South 1.1.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1022, 1445] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Nonconference performance - weakest among Power 5",
      body: (
        <>
          <p>
            Against power-conference opponents, the Big Ten went 32-39. That
            45% win rate ties the ACC and Big East for the lowest of the five
            power conferences. Looking at the full non conference schedule, the
            Big Ten had an average TWV per team of +0.14 - which was lowest of
            the power five.
          </p>
          <p>
            The average hides a major performance split. Four teams did not
            lose against a power conference foe: <strong>Indiana</strong>{" "}
            (5-0), <strong>Nebraska</strong> (4-0), <strong>USC</strong> (3-0)
            and <strong>UCLA</strong> (2-0). On the other hand, five teams did
            not win a power 5 game: <strong>Ohio State</strong> (0-5),{" "}
            <strong>Maryland</strong> (0-4), <strong>Northwestern</strong>{" "}
            (0-4), <strong>Rutgers</strong> (0-3) and <strong>Oregon</strong>{" "}
            (0-2).
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2387,
          "Table of non-conference results by conference, expanded to show each Big Ten team",
          "Non-conference results against power and non-power opponents, Big Ten expanded by team. Games against other Big Ten teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "The games that built the résumés",
      figures: [
        fig(
          "11a-best-wins.webp", 1295, 1019,
          "Table of the Big Ten's ten best wins this season",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Illinois&apos;s</strong> 99-78 win at <strong>Duke</strong> on Nov. 17
                tops the list: a bubble-level team would win that game 8.2%
                of the time. <strong>Duke</strong> lost to the Big Ten twice: <strong>Michigan State&apos;s</strong>{" "}
                79-73 neutral-site win over the <strong>Blue Devils</strong> is second, ahead of{" "}
                <strong>UCLA&apos;s</strong> neutral-site win over <strong>Arizona</strong>. <strong>UCLA</strong> and <strong>Michigan State</strong> have each
                beaten <strong>Gonzaga</strong>, too. <strong>Indiana</strong> isn&apos;t on the list: its
                résumé is built on never losing, not on one marquee win.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1296, 1018,
          "Table of the Big Ten's ten biggest upsets this season",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The top two upsets both came in league play, and both involve{" "}
                <strong>Ohio State</strong>. <strong>Maryland</strong> won 66-65 in Columbus
                (19.9%) four days after the <strong>Buckeyes</strong> won 85-75 at <strong>Nebraska</strong>{" "}
                (21.1%). <strong>Wisconsin&apos;s</strong> 74-60 win over <strong>Auburn</strong> on Saturday is
                new to the list. <strong>Minnesota</strong> appears twice, at{" "}
                <strong>Cincinnati</strong> and against <strong>Oklahoma State</strong>.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1296, 1015,
          "Table of the Big Ten's ten worst losses this season",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Northwestern</strong> owns three of the ten, including
                a 75-53 home loss to <strong>Columbia</strong> that a bubble team wins 94% of the
                time. The one that may matter most is{" "}
                <strong>Purdue&apos;s</strong> 83-80 home loss to <strong>Valparaiso</strong>{" "}
                (92.4%). With bid odds at 42%, the <strong>Boilermakers</strong> may want that
                one back in March.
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
      matchups: [matchup("USC", "Indiana"), matchup("Michigan State", "Nebraska")],
      text: "Four Chase Pack teams meet as league play resumes.",
    },
    {
      date: "Jan 12",
      matchups: [matchup("Minnesota", "Michigan"), matchup("Ohio State", "Purdue")],
      text: (
        <>
          Four bubble teams in two games on one night:{" "}
          <strong>Michigan</strong> (74% NCAA odds) hosts{" "}
          <strong>Minnesota</strong> (50%), and <strong>Purdue</strong> (42%)
          hosts <strong>Ohio State</strong> (51%).
        </>
      ),
    },
    {
      date: "Jan 24",
      matchups: [matchup("Illinois", "Indiana")],
      text: (
        <>
          The forecast against the résumé. It&apos;s <strong>Illinois&apos;s</strong>{" "}
          toughest game on paper: a .500 Big Ten team would win it 13% of the
          time. If anyone catches the <strong>Illini</strong>, it probably
          starts here.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Indiana", "Nebraska")],
      text: (
        <>
          <strong>Indiana&apos;s</strong> toughest game outside the Illinois
          one: a .500 Big Ten team would win at <strong>Nebraska</strong> 17%
          of the time. If the unbeaten run survives January, this is the next
          big test.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big Ten later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default bigTen20261222;
