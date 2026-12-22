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
    "Michigan State": "michigan_state.png", "Ohio State": "ohio_state.png", Michigan: "michigan.png" },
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
      note: "32-39; tied with the ACC and Big East for the lowest of the six",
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
            ratings, which adore Illinois more than Indiana despite Indiana not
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
            following a loss to Texas Tech. However, one week later Illinois
            won at Duke and they have not looked back since.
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
                The Illini haven&apos;t always been this safe. After an 84-78
                loss at Texas Tech on Nov. 10, their chance to finish first
                fell to 43.6% by Nov. 17, while <strong>Michigan State</strong>{" "}
                climbed to 37.9%. Illinois then won 99-78 at Duke. That&apos;s
                now the best win by anyone in the country this season, just
                ahead of Texas Tech&apos;s win over Illinois. The Illini have
                been above 90% for most of December, and Indiana has climbed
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
      heading: "An unbalanced schedule, so the draw matters",
      body: (
        <>
          <p>
            Eighteen teams can&apos;t play a double round robin in 20 games.
            Each Big Ten team plays 17 opponents, three of them twice, so who
            you get twice matters. An average Big Ten team would win 10.9 games
            against Illinois&apos;s schedule, partly because Illinois never
            has to play itself. At the other end, it would win just 9.1
            against Northwestern&apos;s.
          </p>
          <p>
            The draw matters most on the bubble. <strong>Ohio State</strong>{" "}
            and <strong>Minnesota</strong> (10.3) have schedules worth half a
            win or more over <strong>Michigan</strong> (9.8) and{" "}
            <strong>Purdue</strong> (9.5). Ohio State has eight games in the
            easiest bucket, more than anyone else. Part of{" "}
            <strong>Indiana&apos;s</strong> edge over the Chase Pack is the
            draw: it (10.8) faces just two of the league&apos;s hardest games, while <strong>Michigan State</strong>{" "}
            (10.3) faces five.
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
      heading: "Early returns from league play",
      body: (
        <>
          <p>
            CWV is the conference-only version of TWV. It takes the league
            games a team has already played and compares its wins with what a
            .500 Big Ten team would expect to win in those same games. Everyone
            has played only two, so these are small numbers, but they show who
            banked the hard ones.
          </p>
          <p>
            By results, <strong>Indiana</strong> is first here too, at +1.0. It won at Iowa, a game a
            .500 team wins 33% of the time, and beat Rutgers at home.{" "}
            <strong>Michigan State</strong> and <strong>Illinois</strong> (+0.8)
            are next. The Illini&apos;s road win at Minnesota (38%) is the
            difference. The best single result belongs to{" "}
            <strong>Ohio State</strong>, which won at Nebraska (18%). Four days
            later it lost at home to Maryland (77%), and it&apos;s back to zero.
          </p>
          <p>
            <strong>Northwestern</strong> is last at −1.2 after a home loss to
            Wisconsin, a game a .500 team wins 77% of the time. CWV also
            separates records that look the same. <strong>Minnesota</strong>,{" "}
            <strong>Oregon</strong> and <strong>Washington</strong> are all
            0-2, but Minnesota lost at Michigan State and at home to Illinois,
            and a .500 team would be expected to go 0.3-1.7 in those games. Its
            CWV is only −0.3. Oregon and Washington sit at −0.7.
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
            This is where the two views split. The ratings make Illinois the
            better team, but the Illini lost at Texas Tech. Against the
            schedules each has played, Indiana (+3.7) has done more than
            Illinois (+3.2).
          </p>
          <p>
            After the top six there&apos;s a cliff. Next is{" "}
            <strong>Iowa</strong> at +0.5 (45th), then Minnesota at +0.2
            (50th). Michigan is even (55th), and the other nine teams are below
            zero. <strong>Purdue</strong> (−1.3, 99th) has the most ground to
            make up among the bubble teams.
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
            <strong>Illinois</strong> wins the Big Ten tournament in 66.2% of
            simulations. It opened at 43%, bottomed out at 29% on Nov. 17 and
            peaked at 73% on Dec. 13. <strong>Michigan State</strong> peaked
            on Nov. 17, at 30.7%; it&apos;s 6.7% now.
          </p>
          <p>
            <strong>Indiana</strong> is next at 9.6%, down from its season
            high of 11.6% a day earlier. The Chase Pack shares most of the
            rest: Michigan State, UCLA (6.6%), Nebraska (4.9%) and USC (3.2%).
            The other 12 teams combine for 2.8%.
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
            <strong>Illinois</strong> is a 1-seed in 91% of simulations.{" "}
            <strong>Indiana</strong> is the only other team with a real shot
            at the top line: a 1-seed 11% of the time, with an average seed of
            3.1. The Chase Pack is in the field every time, or nearly:
            Michigan State (4.3), UCLA (4.4), Nebraska (4.7) and USC (5.9).
          </p>
          <p>
            Then the bubble: <strong>Michigan</strong> (74%),{" "}
            <strong>Iowa</strong> (73%), <strong>Ohio State</strong> (51%),{" "}
            <strong>Minnesota</strong> (50%) and <strong>Purdue</strong> (42%).
            Rutgers (12%), Wisconsin (11%) and Oregon (10%) need a run.
            Maryland and the bottom three need a miracle.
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
      heading: "Illinois's floor is a 2-seed",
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
            <strong>Illinois</strong> is the only team whose bad-case outcome
            is still a 2-seed. <strong>Indiana</strong>{" "}
            can reach a 1-seed too and doesn&apos;t fall below a 6.{" "}
            <strong>Michigan State</strong>, <strong>UCLA</strong> and{" "}
            <strong>Nebraska</strong> can all reach a 2-seed, and none falls
            below an 8. <strong>USC</strong> ranges from a 3 to a 9. Those six
            are the only Big Ten teams that make the field in at least 95% of
            simulations.
          </p>
          <p>
            Every other team&apos;s floor is outside the tournament. Among
            the bubble teams, Michigan has the highest ceiling (a 6-seed),
            followed by Iowa (7), Ohio State and Minnesota (8) and Purdue (9).
            Wisconsin, Rutgers and Oregon can reach an 11-seed. Maryland,
            Penn State, Washington and Northwestern miss the field even in
            their best case.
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
            How often would each team beat the 100th-rated team in the country
            on a neutral floor? Here&apos;s every Big Ten team next to the
            other top conferences.
          </p>
          <p>
            This is the ratings view, and it&apos;s where Illinois pulls away.
            The Illini win that game 98% of the time, more than any team in
            the SEC (95%), Big 12 (96%), ACC (96%) or Big East (92%). Indiana
            (93%), UCLA, Michigan State and Nebraska are all above 90%. But the
            Big Ten&apos;s lane is long. Its median team (80%) trails the Big 12
            (85%) and SEC (84%), and Northwestern (33%) is one of the weakest
            power-conference teams.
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
      heading: "Down nearly two bids since opening day",
      body: (
        <>
          <p>
            The Big Ten projected 11.2 NCAA bids on opening day, second only to
            the SEC. It projects 9.2 now. That 1.9-bid drop is the biggest of
            any conference. Most of it came in late November, and it has
            climbed back only slightly since bottoming out at 8.8 on Dec. 18.
          </p>
          <p>
            Nine bids is the most likely outcome (42% of simulations), with
            ten (31%) and eight (18%) behind it. That puts the Big Ten
            third nationally, behind the SEC (11.3) and Big 12 (10.8) and just
            ahead of the ACC (8.3).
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
      heading: "About average, which wasn't enough",
      body: (
        <>
          <p>
            Against power-conference opponents, the Big Ten went 32-39. That
            45% win rate ties the ACC and Big East for the lowest of the six
            power conferences, though it&apos;s in line with the 43% a
            bubble-level team would manage against the same schedules. Against
            everyone else it&apos;s 111-10, a point better than a bubble
            team&apos;s 91%. That comes to +0.14 TWV per team, fifth among the
            six power conferences and ahead of only the Pac-12.
          </p>
          <p>
            The average hides a split. <strong>Indiana</strong> (5-0 against
            power teams, and the league&apos;s best non-conference TWV at +2.7), <strong>Nebraska</strong> (4-0),{" "}
            <strong>USC</strong> (3-0) and <strong>UCLA</strong> (2-0) didn&apos;t
            lose one. <strong>Ohio State</strong> (0-5), <strong>Maryland</strong>,{" "}
            <strong>Northwestern</strong> (each 0-4),{" "}
            <strong>Rutgers</strong> (0-3) and <strong>Oregon</strong> (0-2)
            didn&apos;t win one. Together those five went 0-18, which goes a long way toward explaining the
            shrinking bid count.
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
                <strong>Illinois&apos;s</strong> 99-78 win at Duke on Nov. 17
                tops the list: a bubble-level team would win that game 8.2%
                of the time. Duke lost to the Big Ten twice: Michigan State&apos;s
                79-73 neutral-site win over the Blue Devils is second, ahead of
                UCLA&apos;s neutral-site win over Arizona. UCLA and Michigan State have each
                beaten Gonzaga, too. Indiana isn&apos;t on the list: its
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
                <strong>Ohio State</strong>. Maryland won 66-65 in Columbus
                (19.9%) four days after the Buckeyes won 85-75 at Nebraska
                (21.1%). Wisconsin&apos;s 74-60 win over Auburn on Saturday is
                new to the list. <strong>Minnesota</strong> appears twice, at
                Cincinnati and against Oklahoma State.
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
                a 75-53 home loss to Columbia that a bubble team wins 94% of the
                time. The one that may matter most is{" "}
                <strong>Purdue&apos;s</strong> 83-80 home loss to Valparaiso
                (92.4%). With bid odds at 42%, the Boilermakers may want that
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
      date: "Jan 24",
      matchups: [matchup("Illinois", "Indiana")],
      text: "The forecast against the résumé. It's Illinois's toughest game on paper: a .500 Big Ten team would win it 13% of the time. If anyone catches the Illini, it probably starts here.",
    },
    {
      date: "Jan 30",
      matchups: [matchup("Ohio State", "Michigan")],
      text: "Two bubble teams, head to head: Michigan (74%) and Ohio State (51%).",
    },
    {
      date: "Mar 7",
      matchups: [matchup("Michigan", "Ohio State")],
      text: "The regular-season finale rematch, which could decide a bid.",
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
