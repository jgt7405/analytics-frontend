// State of the Big 12, December 31, 2026. Numbers and images are from the
// December 31 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/big-12-2026-12-31.mjs. No
// CWV section: league play starts January 2. If the data refreshes before
// publishing, recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/big-12/2026-12-31";
const live = (slug: string) => conferencePagePath("basketball", slug, "Big 12");

const matchup = matchupBuilder(
  { Arizona: "arizona.png", "Iowa State": "iowa_state.png", "West Virginia": "west_virginia.png", Kansas: "kansas.png", BYU: "byu.png", "Arizona State": "arizona_state.png", Houston: "houston.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const big1220261231: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Big 12",
  conferenceSlug: "big-12",
  date: "2026-12-31",
  title: "State of the Big 12: Three Title Favorites, Eleven Likely Tournament Teams",
  dek: "Houston, Kansas and Arizona are playing for first. The eight teams behind them are in good shape for March, too.",
  description:
    "Where every Big 12 basketball team stands on December 31, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Arizona", "Arizona State", "Baylor", "BYU", "Cincinnati", "Colorado", "Houston",
    "Iowa State", "Kansas", "Kansas State", "Oklahoma State", "TCU", "Texas Tech",
    "UCF", "Utah", "West Virginia",
  ],
  stats: [
    {
      value: "56%",
      label: "Houston finishes first",
      note: "ties included; it was 78% on Dec. 5",
    },
    {
      value: "11",
      label: "Most likely number of NCAA bids",
      note: "it happens in about 64% of simulations",
    },
    {
      value: "43-32",
      label: "Record against other power conferences",
      note: "the best win rate of the power five",
    },
    {
      value: "85%",
      label: "Win probability for the Big 12's median team",
      note: "against the No. 100 team on a neutral floor; no league is higher",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Houston, Kansas and Arizona Have Pulled Away From Everyone Else",
      body: (
        <>
          <p>
            <strong>Houston</strong> (14.4 wins), <strong>Kansas</strong> (13.7) and{" "}
            <strong>Arizona</strong> (13.1) are in a group of their own in projected
            conference wins as conference play begins.
          </p>
          <p>
            <strong>West Virginia</strong> (11.4) and <strong>Iowa State</strong>{" "}
            (11.1) are next. Then it gets crowded: the six teams from{" "}
            <strong>Texas Tech</strong> (10.2) to <strong>TCU</strong> (9.0) are
            within around a win of each other, and one good or bad week could
            shuffle that whole group.
          </p>
          <p>
            After <strong>TCU</strong> there&apos;s a drop of more than two wins to
            the Long Shots: <strong>Arizona State</strong> (6.6),{" "}
            <strong>UCF</strong> (5.8) and <strong>Colorado</strong> (5.1).{" "}
            <strong>Kansas State</strong> (3.0) is bad. <strong>Utah</strong> (1.5)
            is worse: it goes winless in the league in 19% of simulations, and wins
            more than three games in only 5%.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 2183, 1142,
          "Box-and-whisker chart of projected Big 12 conference wins, with teams boxed into six tiers: The Big Three (Houston, Kansas, Arizona), Best of the Rest (West Virginia, Iowa State), Dancing, Probably (Texas Tech, BYU, Oklahoma State, Cincinnati, Baylor, TCU), Long Shots (Arizona State, UCF, Colorado), Bad (Kansas State) and Send Help (Utah). Projected wins run from 14.4 for Houston to 1.5 for Utah.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Houston, Kansas and Arizona Have Been Projected as the Top 3 Teams for Most of the Season",
      body: (
        <>
          <p>
            <strong>Houston</strong>, <strong>Kansas</strong> and{" "}
            <strong>Arizona</strong> have been jockeying for the top projected spot
            in the Big 12 during non-conference play. For most of early November,{" "}
            <strong>Kansas</strong> had the highest first-place projection.{" "}
            <strong>Houston</strong> edged ahead on November 19, then beat the{" "}
            <strong>Jayhawks</strong> 92-83 on a neutral floor that day. That game
            didn&apos;t count in the league standings, but it widened the gap, and
            by December 5 the <strong>Cougars</strong> peaked at 78% probability to
            at least tie for first.
          </p>
          <p>
            They&apos;ve given a lot of that back. The biggest drop came after a
            76-63 loss to LSU on December 13, which took them from 68% to 53%
            overnight. <strong>Kansas</strong> is at 35%, and{" "}
            <strong>Arizona</strong> has more than doubled its chances since
            December 5, to 26%.
          </p>
          <p>
            Right now, no other team outside the top three has a high probability to
            finish first. One of the big three gets the top seed in the Big 12
            tournament in 90% of simulations. <strong>West Virginia</strong> is the
            highest of the remaining teams at 6%.
          </p>
          <p>
            At the other end, <strong>Arizona State</strong>, <strong>UCF</strong>,{" "}
            <strong>Colorado</strong>, <strong>Kansas State</strong> and{" "}
            <strong>Utah</strong> have been the bottom five every day since the
            start of the season.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2381, 1229,
          "Line chart of each Big 12 team's projected average finish from late October to December 31, with the same six tiers labeled at the right: The Big Three (Houston, Kansas, Arizona), Best of the Rest (West Virginia, Iowa State), Dancing, Probably (Texas Tech, BYU, Oklahoma State, Cincinnati, Baylor, TCU), Long Shots (Arizona State, UCF, Colorado), Bad (Kansas State) and Send Help (Utah)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1228,
          "Line chart of each Big 12 team's chance to finish first, from late October to December 31, with Houston, Kansas and Arizona highlighted. Houston opens at 36%, peaks at 78% on December 5 and is at 56.4% now. Kansas opens at 28%, peaks at 56% on November 11 and is at 34.6% now. Arizona opens at 35%, peaks at 35% on October 30 and is at 25.6% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other thirteen teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1123, 1586] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "West Virginia Has Climbed From 9th to 4th, the Biggest Jump in the League",
      body: (
        <>
          <p>
            If you haven&apos;t tracked <strong>West Virginia</strong>, you should.
            The <strong>Mountaineers</strong> are 12-2. Their only losses came on
            back-to-back days in November, by four to <strong>Kansas</strong> and
            then to Florida, and they haven&apos;t lost since. They&apos;re also 4-0
            against the ACC, including a 34-point win over Pittsburgh. During that
            time their projected finish in the Big 12 improved from 9th to 4th.
          </p>
          <p>
            There has not been a lot of other movement in projected finishes for the
            conference. <strong>Oklahoma State</strong> is up three spots, from 11th
            to 8th. <strong>Baylor</strong> has gone the other way, from 7th to
            10th, but the middle group of teams is all close, so that&apos;s still
            very fluid.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1599,
          "Grid of team logos showing the projected Big 12 order on five dates from November 1 to December 31. Houston is 1st now. West Virginia rises from 9th to 4th; Baylor falls from 7th to 10th.",
          "Projected order of finish on each date, best (1) to worst (16).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Kansas Got the Easiest League Schedule, and Arizona Got a Tougher One",
      body: (
        <>
          <p>
            Everybody plays 18 league games: 12 opponents once and three of them
            twice. Who you get twice makes a real difference.
          </p>
          <p>
            <strong>Kansas</strong> gets <strong>Kansas State</strong>,{" "}
            <strong>Iowa State</strong> and <strong>Baylor</strong> twice, and sees{" "}
            <strong>Houston</strong> and <strong>Arizona</strong> only once each.
            The catch is that both of those are on the road.{" "}
            <strong>Houston</strong> and <strong>Arizona</strong> have to play each
            other twice, and <strong>Arizona</strong> has six games in the hardest
            bucket, more than anyone in the league.
          </p>
          <p>
            An average Big 12 team would win 9.4 games with{" "}
            <strong>Kansas&apos;s</strong> schedule and 8.8 with{" "}
            <strong>Arizona&apos;s</strong>. That&apos;s more than half a win, which
            matters in a race this close. The hardest schedules belong to{" "}
            <strong>UCF</strong> (8.2) and <strong>Kansas State</strong> (8.3), and{" "}
            <strong>Iowa State</strong> (8.4) isn&apos;t far behind because it plays{" "}
            <strong>Kansas</strong> and <strong>West Virginia</strong> twice.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1376,
          "Table of Big 12 schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Kansas has the easiest schedule at 9.4 expected wins and UCF the hardest at 8.2.",
          "Expected wins for an average Big 12 team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Houston Has the Best Résumé in the Country, and Ten More Big 12 Teams Are Above Zero",
      body: (
        <>
          <p>
            TWV asks a simple question: how many more games have you won than a
            bubble team would have against your schedule? For{" "}
            <strong>Houston</strong> the answer is 3.7, the most in the country.{" "}
            <strong>Arizona</strong> is 4th, <strong>Kansas</strong> is 11th and{" "}
            <strong>West Virginia</strong> is 18th.
          </p>
          <p>
            <strong>TCU</strong> is the one that might surprise you. The{" "}
            <strong>Horned Frogs</strong> are 11th in projected finish, but at 12-2
            they have the 25th-best résumé in the country, ahead of{" "}
            <strong>Cincinnati</strong> (30th) and <strong>Texas Tech</strong>{" "}
            (32nd). <strong>Iowa State</strong> is the opposite: 16th in the ratings
            and 40th in TWV.
          </p>
          <p>
            <strong>Arizona State</strong> (−0.6) is just below zero.{" "}
            <strong>Utah</strong> (−5.5) is 7-7 against a schedule where a bubble
            team would be about 12-2 or 13-1.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1414,
          "Table of Big 12 teams ranked by True Win Value with actual and expected records. Houston 1st nationally at +3.7, Arizona 4th nationally at +3.3 and Kansas 11th nationally at +2.9 lead. Utah 251st nationally at −5.5 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big 12 tournament",
      heading: "Houston Is the Favorite, at Better Than One in Three",
      body: (
        <>
          <p>
            <strong>Houston</strong> was better than a coin flip to win the
            tournament on December 5. The <strong>Cougars</strong> are at 36% now,
            with <strong>Kansas</strong> (24%) and <strong>Arizona</strong> (19%)
            next.
          </p>
          <p>
            A few games in a few days leaves a little room for a surprise, but not
            much. <strong>West Virginia</strong> and <strong>Iowa State</strong> are
            next at about 6% each, and somebody outside the big three wins it about
            one time in five.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2444, 1229,
          "Line chart of each Big 12 team's chance to win the conference tournament over time, with Houston, Kansas and Arizona highlighted. Houston is at 36.1%. Kansas is at 23.8%. Arizona is at 19.3%.",
          <>
            Chance to win the Big 12 tournament, from late October to today. Other
            teams as of December 31: <strong>West Virginia</strong> 6.1%,{" "}
            <strong>Iowa State</strong> 6.1%, <strong>Texas Tech</strong> 3.2%,{" "}
            <strong>Oklahoma State</strong> 1.7%, <strong>BYU</strong> 1.4%,{" "}
            <strong>Cincinnati</strong> 1.1%, <strong>TCU</strong> 0.8% and{" "}
            <strong>Baylor</strong> 0.4%. <strong>Utah</strong>,{" "}
            <strong>UCF</strong>, <strong>Kansas State</strong>,{" "}
            <strong>Colorado</strong> and <strong>Arizona State</strong> are at
            0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1123, 1587] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Eleven Teams Are in Good Shape for March, and Arizona State Is Trying to Join Them",
      body: (
        <>
          <p>
            Three teams make the NCAA tournament in every simulation, and all three
            have a real chance at a 1-seed:
          </p>
          <ul>
            <li>
              <strong>Houston</strong>: 1-seed in 74% of simulations, average seed
              of 1.4
            </li>
            <li>
              <strong>Arizona</strong>: 36%, average of 2.1
            </li>
            <li>
              <strong>Kansas</strong>: 34%, average of 2.2
            </li>
          </ul>
          <p>
            Eight more get in most of the time:
          </p>
          <ul>
            <li>
              <strong>West Virginia</strong> (99.9%)
            </li>
            <li>
              <strong>Iowa State</strong> (99.3%)
            </li>
            <li>
              <strong>Texas Tech</strong> (98.5%)
            </li>
            <li>
              <strong>Cincinnati</strong> (97%)
            </li>
            <li>
              <strong>BYU</strong> (96%)
            </li>
            <li>
              <strong>TCU</strong> (96%)
            </li>
            <li>
              <strong>Oklahoma State</strong> (91%)
            </li>
            <li>
              <strong>Baylor</strong> (89%)
            </li>
          </ul>
          <p>
            <strong>Arizona State</strong> (21%) has work to do.{" "}
            <strong>UCF</strong> is at 3% and <strong>Colorado</strong> at 0.1%.{" "}
            <strong>Kansas State</strong> and <strong>Utah</strong> didn&apos;t make
            it in any of the 1,000 seasons.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1458,
          "Table of Big 12 NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Houston 100%, Arizona 100%, Kansas 100%, West Virginia 100% and Iowa State 99%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Even a Bad Finish Leaves Houston With a 3-Seed",
      body: (
        <>
          <p>
            <strong>Houston</strong> ranges from a 1-seed to a 3.{" "}
            <strong>Arizona</strong> goes from a 1 to a 4, and{" "}
            <strong>Kansas</strong> from a 1 to a 5.
          </p>
          <p>
            The ranges in the middle are huge. <strong>West Virginia</strong> could
            be a 2-seed or an 8-seed, <strong>Texas Tech</strong> a 3 or an 11, and{" "}
            <strong>Cincinnati</strong> a 4 or a 12. <strong>Oklahoma State</strong>{" "}
            and <strong>Baylor</strong> can each reach a 5-seed and can also miss
            the tournament. That&apos;s what two months of Big 12 games can do to
            you, in either direction.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1971,
          "Big 12 NCAA seeding ceilings and floors. Houston: ceiling 1-seed, floor 3-seed. Arizona: ceiling 1-seed, floor 4-seed. Kansas: ceiling 1-seed, floor 5-seed. West Virginia: ceiling 2-seed, floor 8-seed. Iowa State: ceiling 3-seed, floor 9-seed. Texas Tech: ceiling 3-seed, floor 11-seed. Cincinnati: ceiling 4-seed, floor 12-seed. BYU: ceiling 4-seed, floor 12-seed. TCU: ceiling 5-seed, floor 12-seed. Oklahoma State: ceiling 5-seed, floor Next Four Out. Baylor: ceiling 5-seed, floor Next Four Out. Arizona State: ceiling 10-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Three of the Country's Five Highest-Rated Teams Are in the Big 12",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Houston</strong> is 2nd in the country, <strong>Kansas</strong>{" "}
            4th and <strong>Arizona</strong> 5th. Each would win that game about 95%
            of the time.
          </p>
          <p>
            It isn&apos;t only the top, either. The median Big 12 team wins it 85%
            of the time, a little better than the SEC (82%) and well ahead of the
            Big Ten (79%).
          </p>
          <p>
            The bottom is the trade-off. <strong>Kansas State</strong> (41%) and{" "}
            <strong>Utah</strong> (21%) would both be underdogs, and{" "}
            <strong>Utah</strong> is the lowest-rated team in the power five.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1759,
          "Chart of each team's chance to beat the 100th-rated team, Big 12 highlighted next to the other top conferences. The Big 12 runs from Houston at 96% to Utah at 21%, with a median of 85%.",
          "Each logo is one team. The dashed line is the conference median. Big 12 highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "The Big 12 Passed the Big Ten at Thanksgiving and Is Closing In on the SEC",
      body: (
        <>
          <p>
            In late October the Big 12 projected 9.9 bids, third behind the SEC and
            Big Ten. It&apos;s at 10.9 now. The Big Ten has lost 1.7 bids over the
            same stretch, and the Big 12 has been ahead of it every day since
            Thanksgiving.
          </p>
          <p>
            The SEC (11.1) is still first, but a lead that was 2.7 bids when the
            season started is down to about a quarter of a bid. Eleven is the most
            likely number for the Big 12, at about 64% of simulations, followed by
            ten (20%) and twelve (14%).
          </p>
          <p>
            Three teams did most of the climbing: <strong>Oklahoma State</strong>{" "}
            (48% to 91%), <strong>TCU</strong> (53% to 96%) and{" "}
            <strong>West Virginia</strong> (63% to 100%). <strong>UCF</strong> went
            the other way, from 38% to 3%.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1229,
          "Line chart of projected NCAA tournament bids by conference over time, with the Big 12 highlighted and every other conference in gray. The Big 12 goes from 9.9 bids to 10.9.",
          <>
            Projected NCAA bids by conference since late October, Big 12
            highlighted. Other conferences are in gray, labeled with their projected
            bids on December 31.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1021, 1449] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "The Best Win Rate in the Country Against Power-Conference Teams",
      body: (
        <>
          <p>
            The Big 12 is 43-32 (57%) against the other power conferences, just
            ahead of the SEC (56%). A bubble team would be expected to win about 47%
            of those games. The Big 12 went 13-5 against the ACC and 12-8 against
            the Big Ten, split 12 games with the Big East, and came up one game
            short against the SEC (12-13). The SEC played a tougher set of games, so
            it still comes out ahead once you adjust for schedule.
          </p>
          <p>
            <strong>Houston</strong> and <strong>West Virginia</strong> (both 5-1),{" "}
            <strong>Arizona</strong> (5-2), and <strong>Kansas</strong>,{" "}
            <strong>BYU</strong> and <strong>Cincinnati</strong> (all 4-1) did most
            of the work.
          </p>
          <p>
            The weak spot was the games you&apos;re supposed to win. The league has
            lost 18 times to teams from outside the power conferences, the most of
            the power five, and <strong>Utah</strong>, <strong>Colorado</strong> and{" "}
            <strong>Kansas State</strong> account for 12 of them.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2243,
          "Table of non-conference results by conference, expanded to show each Big 12 team. The Big 12 is 43-32 against power conferences and 123-18 (87%) against everyone else, with an average TWV of +0.16.",
          "Non-conference results against power and non-power opponents, Big 12 expanded by team. Games against other Big 12 teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "The Top of the League Collected Big Wins, and the Bottom Took the Bad Losses",
      figures: [
        fig(
          "11a-best-wins.webp", 1295, 1017,
          "Table of the Big 12's ten best wins this season, led by Texas Tech's 84-78 home win over Illinois",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Texas Tech</strong> beat Illinois 84-78 in Lubbock on
                November 10. A bubble team would win that game 10.8% of the time,
                and only Illinois&apos;s win over Duke rates higher nationally.{" "}
                <strong>Houston</strong> beat Florida and <strong>Kansas</strong> on
                back-to-back days, and <strong>Arizona</strong> has three of the
                ten. Don&apos;t skip over <strong>TCU</strong>, either: beating
                Miami by 13 on a neutral floor is a big reason its résumé looks so
                good.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1290, 710,
          "Table of the Big 12's six biggest upsets this season, led by Texas Tech's 84-78 home win over Illinois",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                Only six Big 12 wins came as an underdog.{" "}
                <strong>Texas Tech</strong> had a 20.7% chance against Illinois, the
                lowest of the group. <strong>Kansas State</strong> has the next two,
                over Wichita State (23.6%) and Creighton (23.7%), so a hard season
                has had its moments.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1299, 1016,
          "Table of the Big 12's ten worst losses this season, led by Utah's 80-77 home loss to California Baptist",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Utah</strong> has five of the ten, including home losses to
                California Baptist, a game a bubble team wins 98.1% of the time, and
                to Air Force (97.3%) on December 29. <strong>Colorado</strong> and{" "}
                <strong>Kansas State</strong> have two each, and{" "}
                <strong>UCF</strong> has the other. None of the top 12 teams in the
                projections has a loss on this list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watchHeading: "What to watch over the next month",
  watch: [
    {
      date: "Jan 2",
      matchups: [matchup("Arizona", "Iowa State")],
      text: (
        <>
          One of the big three opens on the road against a top-20 team, and
          it&apos;s close to a coin flip: <strong>Iowa State</strong> wins 49% of
          the time.
        </>
      ),
    },
    {
      date: "Jan 2",
      matchups: [matchup("West Virginia", "Kansas")],
      text: (
        <>
          <strong>West Virginia</strong> gets another shot at the{" "}
          <strong>Jayhawks</strong> after losing by four in November.{" "}
          <strong>Kansas</strong> wins 77% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 2",
      matchups: [matchup("BYU", "Arizona State")],
      text: (
        <>
          <strong>Arizona State</strong> (21% NCAA odds) needs wins over teams like{" "}
          <strong>BYU</strong> (96%), and this one is at home.{" "}
          <strong>Arizona State</strong> wins 38% of the time.
        </>
      ),
    },
    {
      date: "Jan 9",
      matchups: [matchup("Kansas", "BYU")],
      text: (
        <>
          <strong>Kansas&apos;s</strong> toughest game of January, going by the
          odds. <strong>BYU</strong> wins 36% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 30",
      matchups: [matchup("Arizona", "West Virginia")],
      text: (
        <>
          <strong>West Virginia&apos;s</strong> best chance to beat one of the big
          three, and the only time it plays <strong>Arizona</strong> in the regular
          season. The <strong>Mountaineers</strong> win 47% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 1",
      matchups: [matchup("Kansas", "Houston")],
      text: (
        <>
          The only time these two meet in the regular season.{" "}
          <strong>Houston</strong> wins 67% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 6",
      matchups: [matchup("Houston", "Arizona")],
      text: (
        <>
          The first of two meetings between these two; the second is March 6 in
          Houston. <strong>Arizona</strong> wins 54% of the time at home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big 12 later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default big1220261231;
