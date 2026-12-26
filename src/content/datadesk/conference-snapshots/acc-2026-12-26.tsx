// State of the ACC, December 26, 2026, before league play starts on
// December 29. Numbers and images are from the December 26 projections
// (1,000 simulated seasons); figures come from scripts/datadesk/capture.mjs
// with scripts/datadesk/acc-2026-12-26.mjs. No CWV section: nobody has played
// a league game yet. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/acc/2026-12-26";
const live = (slug: string) => conferencePagePath("basketball", slug, "ACC");

const matchup = matchupBuilder(
  { Duke: "duke.png", Miami: "miami.png", Virginia: "virginia.png", Louisville: "louisville.png",
    "Virginia Tech": "virginia_tech.png", Pittsburgh: "pittsburgh.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const TIERS_ALT = "Pole Position (Duke), In the Draft (Miami, Virginia), Cruising (Louisville), Mediocre Middle (Syracuse, NC State, Virginia Tech, SMU, Notre Dame, Wake Forest, Pittsburgh), Losing Ground (Florida State, North Carolina), Running on Fumes (California, Stanford, Clemson, Boston College) and Wreck (Georgia Tech)";

const acc20261226: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "ACC",
  conferenceSlug: "acc",
  date: "2026-12-26",
  title: "Projections Before ACC Play: Duke Favorite with Two Primary Challengers",
  dek: "Duke has led the projections for the whole season, but Miami and Virginia are close enough to make it a race. Behind them is Louisville, and then seven teams battling for an NCAA bid.",
  description:
    "Where every ACC basketball team stands on December 26, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, title odds, NCAA seeds, seeding ceilings and floors, and the season's best wins and worst losses.",
  teams: [
    "Boston College", "California", "Clemson", "Duke", "Florida State", "Georgia Tech",
    "Louisville", "Miami", "North Carolina", "NC State", "Notre Dame",
    "Pittsburgh", "SMU", "Stanford", "Syracuse", "Virginia", "Virginia Tech", "Wake Forest",
  ],
  stats: [
    {
      value: "60%",
      label: "Duke finishes first",
      note: "ties included; it was 83% on opening day and 46% on Nov. 29",
    },
    {
      value: "8.4",
      label: "Projected NCAA bids",
      note: "4th most; up from 7.3 on opening day, the biggest gain in the power five",
    },
    {
      value: "76%",
      label: "Non-conference win percentage",
      note: "186-59; 2nd highest of the power five, behind the SEC (79%) and a hair ahead of the Big 12",
    },
    {
      value: "3-4",
      label: "Bubble teams make the tournament (67% of the simulations)",
      note: "out of six bubble teams with 47% to 81% NCAA odds",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Duke on top, two challengers close behind and a large middle group fighting for a tourney bid",
      body: (
        <>
          <p>
            <strong>Duke</strong> is projected to win 15.2 of 18 league games,
            about a win ahead of <strong>Miami</strong> (14.3) and 1.3 ahead
            of <strong>Virginia</strong> (13.9).
          </p>
          <p>
            <strong>Louisville</strong> (12.0) sits alone in fourth: two wins
            behind Virginia and 1.6 ahead of anyone else. Then comes the
            Mediocre Middle: seven teams between 8.2 and 10.4 projected wins.
            Six of the seven are projected to be firmly on the NCAA tournament
            bubble, with odds between around 50% and 80%.{" "}
            <strong>Wake Forest</strong> is the lone team in that group that is
            much lower, at only 18% NCAA tournament odds.
          </p>
          <p>
            Two teams Losing Ground and four Running on Fumes follow.{" "}
            <strong>Georgia Tech</strong> is on its
            own at the bottom: 2.5 projected wins, more than three behind
            anyone else.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 2431, 1142,
          `Box-and-whisker chart of projected ACC conference wins, with teams boxed into seven tiers: ${TIERS_ALT}`,
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Duke has led throughout the season, but its grip has loosened",
      body: (
        <>
          <p>
            <strong>Duke</strong> has had the highest probability to finish
            first since opening day. The{" "}
            <strong>Blue Devils</strong> opened at 83% and peaked at 91% on
            Nov. 7. A 99-78 home loss to Illinois on Nov. 17 dropped them to
            59%, and they hit a low of 46% on Nov. 29, when{" "}
            <strong>Louisville</strong> climbed past 40% after beating St.
            John&apos;s and Tennessee. A win at Florida on Dec. 1 sent <strong>Duke</strong> back
            above 60%.
          </p>
          <p>
            <strong>Miami</strong> (33%) and <strong>Virginia</strong> (26%)
            have taken <strong>Louisville&apos;s</strong> place as the chasers.{" "}
            <strong>Louisville</strong> is down to 6% after losses to Texas, Michigan and Kentucky in the past
            two weeks.
          </p>
          <p>
            The top four have been the top four almost all season. The rest of
            the league is bunched far below them: nobody else has an average
            projected finish better than 6th.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2375, 1229,
          `Line chart of each ACC team's projected average finish from late October to December 26, with the same seven tiers labeled at the right: ${TIERS_ALT}`,
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1228,
          "Line chart of each ACC team's chance to finish first, from late October to December 26, with Duke, Miami and Virginia highlighted. Duke opens at 83%, peaks at 91% on November 7, falls to 46% on November 29 and is at 59.7% now. Miami is at 32.8% and Virginia at 26.1%. Louisville, in gray, peaks at 42% on November 30.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other 15 teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1123, 1586] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Pittsburgh and Syracuse Rise While Clemson Falls",
      body: (
        <>
          <p>
            <strong>Syracuse</strong> was projected 11th on November 1. Now
            it&apos;s 5th, the biggest climb in the league.{" "}
            <strong>Pittsburgh</strong> (15th to 11th) and{" "}
            <strong>Wake Forest</strong> (14th to 10th) rose four spots each,
            and <strong>Notre Dame</strong> (12th to 9th) three.
          </p>
          <p>
            The biggest faller by far is <strong>Clemson</strong>, from 6th to
            16th. <strong>North Carolina</strong> slid the next most: five
            spots (8th to 13th).
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1767,
          "Grid of team logos showing the projected ACC order on five dates from November 1 to December 26. Syracuse rises from 11th to 5th and Pittsburgh from 15th to 11th; Clemson falls from 6th to 16th and North Carolina from 8th to 13th.",
          "Projected order of finish on each date, best (1) to worst (18).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Of Top Contenders, Virginia Has the Most Difficult Draw",
      body: (
        <>
          <p>
            With eighteen teams in the conference, the schedules are
            unbalanced. Each team plays 18 league games: two opponents twice,
            fourteen once, and one not at all. So who you play twice and who you
            miss matters.
          </p>
          <p>
            An average ACC team would win 9.3 conference games with{" "}
            <strong>Duke&apos;s</strong> or <strong>Miami&apos;s</strong>{" "}
            schedule, but only 8.9 with <strong>Virginia&apos;s</strong>.
            Contributing to <strong>Virginia&apos;s</strong> difficult schedule
            is the fact that they play <strong>Duke</strong> twice.
          </p>
          <p>
            In the Mediocre Middle, the draw could decide a bid.{" "}
            <strong>Notre Dame</strong> (9.7) and <strong>NC State</strong>{" "}
            (9.6) have the two easiest schedules in the league.{" "}
            <strong>Pittsburgh</strong> has the second-hardest (8.4): it plays
            Miami and Syracuse twice and has seven games in the hardest
            bucket, more than anyone. Only <strong>North Carolina</strong> has
            it worse (8.1), with Duke and Louisville twice each.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1508,
          "Table of ACC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Notre Dame's schedule is easiest at 9.7 expected wins, North Carolina's hardest at 8.1.",
          "Expected wins for an average ACC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Virginia, Duke and Pittsburgh Have the Best Résumés",
      body: (
        <>
          <p>
            <strong>Virginia</strong> is 12-1, 2.9 wins better than the
            50th-rated team would be against the same schedule. That&apos;s
            12th nationally, just ahead of <strong>Duke</strong> (13th, also
            +2.9). <strong>Pittsburgh</strong> is the surprise at 15th: the{" "}
            <strong>Panthers</strong> are 13-1, and their only loss came
            against West Virginia.
          </p>
          <p>
            <strong>Louisville</strong> (24th) and <strong>SMU</strong> (28th)
            are next. <strong>Miami</strong> is only 36th, at +1.2: the
            ratings like the <strong>Hurricanes</strong> more than their three
            losses to Florida, TCU and Texas do.
          </p>
          <p>
            Ten ACC teams are above zero. At the bottom,{" "}
            <strong>Clemson</strong> (−2.8) and <strong>Georgia Tech</strong>{" "}
            (−3.2) are both more than two and a half wins behind what a bubble
            team would have.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1554,
          "Table of ACC teams ranked by True Win Value with actual and expected records. Virginia is 12th nationally at +2.9, Duke 13th at +2.9 and Pittsburgh 15th at +2.4. Georgia Tech is last at −3.2.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "ACC tournament",
      heading: "Duke Is the Favorite, but It Wins the ACC Tournament Less Than Half the Time",
      body: (
        <>
          <p>
            <strong>Duke</strong> wins the ACC tournament in 40% of
            simulations. It opened at 55%, peaked at 62% on Nov. 6 and bottomed
            out at 29% on Nov. 30.
          </p>
          <p>
            <strong>Virginia</strong> (24%, up from 13% on opening day) and{" "}
            <strong>Miami</strong> (24%, up from 12%) have closed the gap.{" "}
            <strong>Louisville</strong> peaked at 27% on Nov. 30 and is down to
            7%. The other 14 teams combine for 5%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1229,
          "Line chart of each ACC team's chance to win the conference tournament over time, with Duke, Miami and Virginia highlighted. Duke is at 40.2%, Virginia 24.1% and Miami 23.8%.",
          <>
            Chance to win the ACC tournament, from late October to today. Other
            teams as of December 26: Louisville 7.2%, NC State 1.4%, Syracuse
            1.2%, Virginia Tech 1.1%, SMU 0.7%, Pittsburgh 0.2% and North
            Carolina 0.1%. The other eight teams are at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1123, 1587] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Three locks, a safe bet and a six-team bubble",
      body: (
        <>
          <p>
            Four teams are close to locks: <strong>Duke</strong> and{" "}
            <strong>Virginia</strong> make the NCAA tournament in every
            simulation, <strong>Miami</strong> in 99.8% and{" "}
            <strong>Louisville</strong> in 98.5%:
          </p>
          <ul>
            <li>
              <strong>Duke</strong>, who projects as a 1-seed in 39% of
              simulations, with an average seed of 2.0
            </li>
            <li>
              <strong>Virginia</strong>, average of 3.2, and a 1-seed 9% of the
              time
            </li>
            <li><strong>Miami</strong>, 4.4</li>
            <li><strong>Louisville</strong>, 6.9</li>
          </ul>
          <p>On the bubble, with each team&apos;s chance to make the field:</p>
          <ul>
            <li><strong>Syracuse</strong> (81%)</li>
            <li><strong>Pittsburgh</strong> (79%)</li>
            <li><strong>SMU</strong> (65%)</li>
            <li><strong>Virginia Tech</strong> (61%)</li>
            <li><strong>Notre Dame</strong> (51%)</li>
            <li><strong>NC State</strong> (47%)</li>
          </ul>
          <p>
            <strong>North Carolina</strong> (23%), <strong>Wake Forest</strong>{" "}
            (18%), <strong>Florida State</strong> (11%) and{" "}
            <strong>California</strong> (8%) need a run.{" "}
            <strong>Stanford</strong>, <strong>Boston College</strong>,{" "}
            <strong>Clemson</strong> and <strong>Georgia Tech</strong> need a
            miracle.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1598,
          "Table of ACC NCAA tournament seed probabilities, bid chances and bid type for each team",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "4 Teams Have Top 4 Seeding Ceilings",
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 2101,
          "ACC NCAA seeding ceilings and floors. Duke and Virginia have 1-seed ceilings, Miami a 2 and Louisville a 4. Duke's floor is a 4-seed, Virginia's a 6, Miami's a 7 and Louisville's an 11. Syracuse has a 6-seed ceiling, Pittsburgh and Virginia Tech 7, SMU and NC State 8, Notre Dame 9, North Carolina 10, Wake Forest and Florida State 11, and California 12. Boston College, Stanford, Clemson and Georgia Tech are outside the field even at their ceiling. The other 14 teams all have floors outside the tournament.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
      body: (
        <>
          <p>
            4 teams have a floor (meaning 95%+ of the simulations are that
            level or better) in the NCAA tournament.
          </p>
          <p>
            <strong>Duke</strong>&apos;s range is a 1 to a 4 seed.{" "}
            <strong>Virginia</strong> can also reach a 1-seed and falls no
            lower than a 6. <strong>Miami</strong> ranges from a 2 to a 7, and{" "}
            <strong>Louisville</strong> from a 4 to an 11.
          </p>
          <p>
            For teams that could be on the bubble, <strong>Syracuse</strong>{" "}
            has the highest ceiling (a 6-seed), followed by{" "}
            <strong>Pittsburgh</strong> and <strong>Virginia Tech</strong> (7),{" "}
            <strong>SMU</strong> and <strong>NC State</strong> (8), and{" "}
            <strong>Notre Dame</strong> (9). <strong>North Carolina</strong>{" "}
            can reach a 10, <strong>Wake Forest</strong> and{" "}
            <strong>Florida State</strong> an 11, and{" "}
            <strong>California</strong> a 12. <strong>Stanford</strong>,{" "}
            <strong>Boston College</strong>, <strong>Clemson</strong> and{" "}
            <strong>Georgia Tech</strong> miss the field even in their best
            case.
          </p>
        </>
      ),
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "A Top Three that Matches Anyone, and a Thinner Middle",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart
            outlines the percent of time each team would be expected to beat
            the 100th-rated team on a neutral floor.
          </p>
          <p>
            <strong>Duke</strong> is the 3rd-highest-rated team in the country,
            behind Illinois and Houston: it would beat the 100th-rated team 96%
            of the time. <strong>Virginia</strong> (8th) and{" "}
            <strong>Miami</strong> (9th) are both at 94%.
          </p>
          <p>
            Below them, the ACC thins out. Its median team wins that game 73% of
            the time, a hair behind the Big East and the lowest of the power
            five. The Big 12 (85%), SEC (84%) and Big Ten (81%) are well
            ahead. <strong>Georgia Tech</strong> (29%) is the second-lowest-rated
            team in the power five, ahead of only Utah.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1759,
          "Chart of each team's chance to beat the 100th-rated team, ACC highlighted next to the other top conferences. The ACC runs from Duke at 96% to Georgia Tech at 29%, with a median of 73%.",
          "Each logo is one team. The dashed line is the conference median. ACC highlighted, next to the other top 10 conferences.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "~8.4 NCAA bids expected - up from 7.3",
      body: (
        <>
          <p>
            The ACC projected 7.3 NCAA bids on opening day, fourth among all
            conferences. It projects 8.4 now, still fourth, but the 1.2-bid gain
            is the biggest in the power five. Over the same stretch the SEC and
            Big Ten have each lost more than a bid.
          </p>
          <p>
            Three bubble teams account for most of the climb.{" "}
            <strong>Pittsburgh</strong> (5% to 79%), <strong>Syracuse</strong>{" "}
            (11% to 81%) and <strong>Notre Dame</strong> (3% to 51%) have gone
            from afterthoughts to the bubble, adding about 1.9 projected bids
            between them. <strong>SMU</strong> (37% to 65%) has helped, too.
            The biggest drops are <strong>Clemson</strong> (60% to 0%) and{" "}
            <strong>North Carolina</strong> (65% to 23%).
          </p>
          <p>
            Eight bids is the most likely outcome (37% of simulations), with
            nine (33%) close behind, then seven (14%) and ten (13%).
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1229,
          "Line chart of projected NCAA tournament bids by conference over time, with the ACC highlighted and every other conference in gray. The ACC rises from 7.3 to 8.4. On December 26 the SEC projects 11.2 bids, the Big 12 10.8, the Big Ten 9.2 and the Big East 5.8.",
          <>
            Projected NCAA bids by conference since late October, ACC
            highlighted. Other conferences are in gray, labeled with their
            projected bids on December 26.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1022, 1449] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "ACC with 2nd Highest Non Conf Win Percent at 76%",
      body: (
        <>
          <p>
            Overall, the ACC is 186-59 (76%) in non-conference games, second of
            the power five behind the SEC (79%) and a hair ahead of the Big 12
            (also 76%). Looking at the full non-conference schedule, the ACC
            had an average TWV per team of +0.29, fourth of the power five.
          </p>
          <p>
            Against power-conference opponents only, the ACC went 42-50. That
            46% win rate is third of the power five. The Big Ten and Big East
            are both at 45%, all well behind the Big 12 (57%) and SEC (56%).
            The ACC&apos;s results followed that order: it went 14-4 against
            the Big East and 9-6 against the Big Ten, but 14-27 against the SEC
            and 5-13 against the Big 12.
          </p>
          <p>
            <strong>Pittsburgh</strong> (6-1) and <strong>Virginia</strong>{" "}
            (5-1) were the best against power teams, with <strong>Duke</strong>{" "}
            (4-2) next. <strong>Florida State</strong> and{" "}
            <strong>Georgia Tech</strong> (both 0-4) and{" "}
            <strong>Stanford</strong> (0-2) didn&apos;t win one, and{" "}
            <strong>Clemson</strong> went 1-6. Against everyone else the league
            was 144-9.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2387,
          "Table of non-conference results by conference, expanded to show each ACC team. The ACC is 42-50 (46%) against power conferences and 144-9 (94%) against everyone else.",
          "Non-conference results against power and non-power opponents, ACC expanded by team. Games against other ACC teams excluded.",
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
          "11a-best-wins.webp", 1292, 1019,
          "Table of the ACC's ten best wins this season",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Duke&apos;s</strong> 74-63 win at Florida on Dec. 1
                tops the list: a bubble-level team would win that game 11.3% of
                the time. The <strong>Blue Devils</strong> have two more in the
                top six, over UConn and Texas Tech on neutral floors.{" "}
                <strong>Louisville</strong> has two, against St.
                John&apos;s and Texas Tech, and{" "}
                <strong>Virginia</strong> has two, over UConn and Marquette.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1294, 1013,
          "Table of the ACC's ten biggest upsets this season",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                The biggest upset came from <strong>Clemson</strong>, winning
                66-57 at South Carolina on Dec. 15 (the{" "}
                <strong>Tigers</strong> had a 27.7% chance of winning that
                game). <strong>Notre Dame&apos;s</strong> 78-73 win over
                Auburn (30.2%) is second, and it&apos;s on the best-wins list,
                too. One upset came inside the league: <strong>North
                Carolina</strong> beat <strong>NC State</strong> 86-84 on a
                neutral floor in a game that didn&apos;t count in the
                standings.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1300, 1012,
          "Table of the ACC's ten worst losses this season",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Georgia Tech</strong> and <strong>Clemson</strong> own
                five of the ten. The worst is the <strong>Yellow
                Jackets&apos;</strong> 92-81 home loss to Samford, a game a
                bubble team wins 95.8% of the time. The one that may matter
                most is <strong>NC State&apos;s</strong> 72-68 home loss to
                South Carolina (72.6%). With bid odds at 47%, the{" "}
                <strong>Wolfpack</strong> may want that one back in March.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Dec 30",
      matchups: [matchup("Louisville", "Virginia Tech")],
      text: (
        <>
          The only team in the Cruising tier opens on the road against the bubble.{" "}
          <strong>Louisville</strong> wins 54% of the time at{" "}
          <strong>Virginia Tech</strong>, whose NCAA odds are 61%.
        </>
      ),
    },
    {
      date: "Jan 2",
      matchups: [matchup("Miami", "Pittsburgh")],
      text: (
        <>
          <strong>Pittsburgh</strong> (79% NCAA odds) gets its first look at
          one of the challengers. The <strong>Panthers</strong> win it 26% of
          the time, and they play <strong>Miami</strong> twice.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("Virginia", "Miami")],
      text: (
        <>
          The two challengers meet once, in Coral Gables.{" "}
          <strong>Miami</strong> wins 61% of the time; a .500 ACC team would
          beat <strong>Virginia</strong> there 24% of the time.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Duke", "Virginia")],
      text: (
        <>
          The only game on <strong>Duke&apos;s</strong> schedule where it&apos;s
          the underdog: the <strong>Blue Devils</strong> win 48% of the time at{" "}
          <strong>Virginia</strong>, and a .500 ACC team would win there 11%
          of the time. They meet again in Durham on March 1.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the ACC later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default acc20261226;
