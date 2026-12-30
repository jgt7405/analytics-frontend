// State of the Big 12, December 31, 2026. Numbers and images are from the
// December 30 projections (1,000 simulated seasons); figures come from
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
  draft: true,
  sport: "basketball",
  conference: "Big 12",
  conferenceSlug: "big-12",
  date: "2026-12-31",
  dataDate: "2026-12-30",
  title: "State of the Big 12: Three Title Favorites, Eleven Likely Tournament Teams",
  dek: "Houston, Kansas and Arizona are playing for first. The eight teams behind them are in good shape for March, too.",
  description:
    "Where every Big 12 basketball team stands on December 30, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Arizona", "Arizona State", "Baylor", "BYU", "Cincinnati", "Colorado", "Houston",
    "Iowa State", "Kansas", "Kansas State", "Oklahoma State", "TCU", "Texas Tech",
    "UCF", "Utah", "West Virginia",
  ],
  stats: [
    {
      value: "53%",
      label: "Houston finishes first",
      note: "ties included; it was 78% on Dec. 5",
    },
    {
      value: "11",
      label: "Most likely number of NCAA bids",
      note: "it happens in about 60% of simulations",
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
            <strong>Houston</strong> (14.3 wins), <strong>Kansas</strong> (13.8) and{" "}
            <strong>Arizona</strong> (13.2) are in a group of their own. Here&apos;s
            how big the gap is: 14 wins would be a great season for{" "}
            <strong>West Virginia</strong>, the next team down. For{" "}
            <strong>Houston</strong>, it&apos;s a normal one.
          </p>
          <p>
            <strong>West Virginia</strong> (11.3) and <strong>Iowa State</strong>{" "}
            (11.2) are next. Then it gets crowded: the six teams from{" "}
            <strong>Texas Tech</strong> (10.3) to <strong>TCU</strong> (9.1) are
            within a win and a half of each other, and one good or bad week could
            shuffle that whole group.
          </p>
          <p>
            After <strong>TCU</strong> there&apos;s a drop of more than two wins to
            the Long Shots: <strong>Arizona State</strong> (6.5),{" "}
            <strong>UCF</strong> (5.8) and <strong>Colorado</strong> (5.2).{" "}
            <strong>Kansas State</strong> (3.0) is bad. <strong>Utah</strong> (1.5)
            is worse: it goes winless in the league in 17% of simulations, and wins
            more than three games in only 4%.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 2183, 1142,
          "Box-and-whisker chart of projected Big 12 conference wins, with teams boxed into six tiers: The Big Three (Houston, Kansas, Arizona), Best of the Rest (West Virginia, Iowa State), Dancing, Probably (Texas Tech, BYU, Oklahoma State, Cincinnati, Baylor, TCU), Long Shots (Arizona State, UCF, Colorado), Bad (Kansas State) and Send Help (Utah). Projected wins run from 14.3 for Houston to 1.5 for Utah.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Houston Is Still the Favorite, but a Loss to LSU Let Kansas and Arizona Back In",
      body: (
        <>
          <p>
            In mid-November this was <strong>Kansas&apos;s</strong> race. Then{" "}
            <strong>Houston</strong> beat the <strong>Jayhawks</strong> 92-83 on a
            neutral floor on November 19. That game didn&apos;t count in the league
            standings, but it flipped the odds, and by December 5 the{" "}
            <strong>Cougars</strong> were up to 78%.
          </p>
          <p>
            They&apos;ve given a lot of that back. The biggest drop came after a
            76-63 loss to LSU on December 13, which took them from 68% to 53%
            overnight, and they&apos;re still at 53% now. <strong>Kansas</strong> is
            at 38%, and <strong>Arizona</strong> has about doubled its chances since
            December 5, to 25%.
          </p>
          <p>
            It would be a surprise if anyone else won it:{" "}
            <strong>West Virginia</strong> is next at 6%. One of the big three gets
            the top seed in the Big 12 tournament in 89% of simulations, and
            they&apos;ve been the top three in projected finish every day since
            November 25. At the other end, <strong>Arizona State</strong>,{" "}
            <strong>UCF</strong>, <strong>Colorado</strong>,{" "}
            <strong>Kansas State</strong> and <strong>Utah</strong> have been the
            bottom five every day since October 30.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2381, 1229,
          "Line chart of each Big 12 team's projected average finish from late October to December 30, with the same six tiers labeled at the right: The Big Three (Houston, Kansas, Arizona), Best of the Rest (West Virginia, Iowa State), Dancing, Probably (Texas Tech, BYU, Oklahoma State, Cincinnati, Baylor, TCU), Long Shots (Arizona State, UCF, Colorado), Bad (Kansas State) and Send Help (Utah)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2443, 1228,
          "Line chart of each Big 12 team's chance to finish first, from late October to December 30, with Houston, Kansas and Arizona highlighted. Houston opens at 36%, peaks at 78% on December 5 and is at 52.7% now. Kansas opens at 28%, peaks at 56% on November 11 and is at 38.0% now. Arizona opens at 35%, peaks at 35% on October 30 and is at 24.8% now.",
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
            If you haven&apos;t checked in on <strong>West Virginia</strong> lately,
            you should. The <strong>Mountaineers</strong> are 12-2. Their only
            losses came on back-to-back days in November, by four to{" "}
            <strong>Kansas</strong> and then to Florida, and they haven&apos;t lost
            since. They&apos;re also 4-0 against the ACC, including a 34-point win
            over Pittsburgh.
          </p>
          <p>
            <strong>Oklahoma State</strong> is up three spots, from 11th to 8th.{" "}
            <strong>Baylor</strong> has gone the other way, from 7th to 10th, but
            its average finish is less than a spot and a half behind{" "}
            <strong>BYU</strong> in 7th, so there&apos;s plenty of time to fix that.{" "}
            <strong>Texas Tech</strong> has slipped to 6th after a 68-48 loss to
            Duke on December 21.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1599,
          "Grid of team logos showing the projected Big 12 order on five dates from November 1 to December 30. Houston is 1st now. West Virginia rises from 9th to 4th; Baylor falls from 7th to 10th.",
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
            <strong>UCF</strong> and <strong>Kansas State</strong> (8.3 each), and{" "}
            <strong>Iowa State</strong> (8.4) isn&apos;t far behind because it plays{" "}
            <strong>Kansas</strong> and <strong>West Virginia</strong> twice.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1376,
          "Table of Big 12 schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Kansas has the easiest schedule at 9.4 expected wins and UCF and Kansas State the hardest at 8.3 each.",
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
            <strong>Houston</strong> the answer is 3.8, the most in the country.{" "}
            <strong>Arizona</strong> is 4th, <strong>Kansas</strong> is 11th and{" "}
            <strong>West Virginia</strong> is 19th.
          </p>
          <p>
            <strong>TCU</strong> is the one that might surprise you. The{" "}
            <strong>Horned Frogs</strong> are 11th in projected finish, but at 12-2
            they have the 25th-best résumé in the country, ahead of{" "}
            <strong>Cincinnati</strong> (28th) and <strong>Texas Tech</strong>{" "}
            (30th). <strong>Iowa State</strong> is the opposite: 17th in the ratings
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
          "Table of Big 12 teams ranked by True Win Value with actual and expected records. Houston 1st nationally at +3.8, Arizona 4th nationally at +3.3 and Kansas 11th nationally at +2.9 lead. Utah 253rd nationally at −5.5 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big 12 tournament",
      heading: "Houston Is the Favorite, at About One in Three",
      body: (
        <>
          <p>
            <strong>Houston</strong> was better than a coin flip to win the
            tournament on December 5. The <strong>Cougars</strong> are at 34% now,
            with <strong>Arizona</strong> (23%) and <strong>Kansas</strong> (22%)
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
          "Line chart of each Big 12 team's chance to win the conference tournament over time, with Houston, Kansas and Arizona highlighted. Houston is at 34.4%. Kansas is at 22.2%. Arizona is at 22.7%.",
          <>
            Chance to win the Big 12 tournament, from late October to today. Other
            teams as of December 30: <strong>West Virginia</strong> 5.6%,{" "}
            <strong>Iowa State</strong> 5.5%, <strong>Texas Tech</strong> 2.6%,{" "}
            <strong>BYU</strong> 2.2%, <strong>Oklahoma State</strong> 1.6%,{" "}
            <strong>Cincinnati</strong> 1.4%, <strong>Baylor</strong> 1.3% and{" "}
            <strong>TCU</strong> 0.5%. <strong>Utah</strong>, <strong>UCF</strong>,{" "}
            <strong>Kansas State</strong>, <strong>Colorado</strong> and{" "}
            <strong>Arizona State</strong> are at 0.0%.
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
              <strong>Houston</strong>: 1-seed in 73% of simulations, average seed
              of 1.4
            </li>
            <li>
              <strong>Arizona</strong>: 37%, average of 2.1
            </li>
            <li>
              <strong>Kansas</strong>: 31%, average of 2.3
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
              <strong>Iowa State</strong> (99.7%)
            </li>
            <li>
              <strong>Texas Tech</strong> (99%)
            </li>
            <li>
              <strong>BYU</strong> (96%)
            </li>
            <li>
              <strong>Cincinnati</strong> (96%)
            </li>
            <li>
              <strong>TCU</strong> (95%)
            </li>
            <li>
              <strong>Oklahoma State</strong> (90%)
            </li>
            <li>
              <strong>Baylor</strong> (87%)
            </li>
          </ul>
          <p>
            <strong>Arizona State</strong> (22%) has work to do.{" "}
            <strong>UCF</strong> is at 3% and <strong>Colorado</strong> at 0.1%.{" "}
            <strong>Kansas State</strong> and <strong>Utah</strong> didn&apos;t make
            it in any of the 1,000 seasons.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1458,
          "Table of Big 12 NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Houston 100%, Arizona 100%, Kansas 100%, West Virginia 100% and Iowa State 100%.",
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
            <strong>Arizona</strong> and <strong>Kansas</strong> both go from a 1 to
            a 5.
          </p>
          <p>
            The ranges in the middle are huge. <strong>West Virginia</strong> could
            be a 2-seed or a 9-seed, <strong>Texas Tech</strong> a 3 or an 11, and{" "}
            <strong>Cincinnati</strong> a 4 or a 12. <strong>TCU</strong>,{" "}
            <strong>Oklahoma State</strong> and <strong>Baylor</strong> can each
            reach a 5-seed and can also miss the tournament. That&apos;s what two
            months of Big 12 games can do to you, in either direction.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1951,
          "Big 12 NCAA seeding ceilings and floors. Houston: ceiling 1-seed, floor 3-seed. Arizona: ceiling 1-seed, floor 5-seed. Kansas: ceiling 1-seed, floor 5-seed. West Virginia: ceiling 2-seed, floor 9-seed. Iowa State: ceiling 3-seed, floor 9-seed. Texas Tech: ceiling 3-seed, floor 11-seed. BYU: ceiling 4-seed, floor 11-seed. Cincinnati: ceiling 4-seed, floor 12-seed. TCU: ceiling 5-seed, floor First Four Out. Oklahoma State: ceiling 5-seed, floor Next Four Out. Baylor: ceiling 5-seed, floor Next Four Out. Arizona State: ceiling 11-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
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
            of the time, a little better than the SEC (83%) and well ahead of the
            Big Ten (80%).
          </p>
          <p>
            The bottom is the trade-off. <strong>Kansas State</strong> (42%) and{" "}
            <strong>Utah</strong> (23%) would both be underdogs, and{" "}
            <strong>Utah</strong> is the lowest-rated team in the power five.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1759,
          "Chart of each team's chance to beat the 100th-rated team, Big 12 highlighted next to the other top conferences. The Big 12 runs from Houston at 96% to Utah at 23%, with a median of 85%.",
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
            Big Ten. It&apos;s at 10.9 now. The Big Ten has lost two bids over the
            same stretch, and the Big 12 has been ahead of it every day since
            Thanksgiving.
          </p>
          <p>
            The SEC (11.2) is still first, but a lead that was 2.7 bids when the
            season started is down to 0.4. Eleven is the most likely number for the
            Big 12, at about 60% of simulations, followed by ten (24%) and twelve
            (14%).
          </p>
          <p>
            Three teams did most of the climbing: <strong>Oklahoma State</strong>{" "}
            (48% to 90%), <strong>TCU</strong> (53% to 95%) and{" "}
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
            bids on December 30.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1022, 1449] },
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
          "Table of non-conference results by conference, expanded to show each Big 12 team. The Big 12 is 43-32 against power conferences and 123-18 (87%) against everyone else, with an average TWV of +0.18.",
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
                November 10. A bubble team would win that game 10.5% of the time,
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
          "11b-upsets.webp", 1290, 792,
          "Table of the Big 12's seven biggest upsets this season, led by Texas Tech's 84-78 home win over Illinois",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                Only seven Big 12 wins came as an underdog.{" "}
                <strong>Texas Tech</strong> had a 20.7% chance against Illinois, the
                lowest of the group. <strong>Kansas State</strong> has the next two,
                over Wichita State (23.3%) and Creighton (23.8%), so a hard season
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
                to Air Force (97.5%) on December 29. <strong>Colorado</strong> and{" "}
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
  watch: [
    {
      date: "Jan 2",
      matchups: [matchup("Arizona", "Iowa State")],
      text: (
        <>
          One of the big three opens on the road against a top-20 team, and
          it&apos;s close to a coin flip: <strong>Iowa State</strong> wins 48% of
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
          <strong>Arizona State</strong> (22% NCAA odds) needs wins over teams like{" "}
          <strong>BYU</strong> (96%), and this one is at home.{" "}
          <strong>Arizona State</strong> wins 38% of the time.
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
      date: "Feb 20",
      matchups: [matchup("Kansas", "Arizona")],
      text: (
        <>
          <strong>Kansas&apos;s</strong> only regular-season game against{" "}
          <strong>Arizona</strong> is another road trip. <strong>Arizona</strong>{" "}
          wins 60% of the time.
        </>
      ),
    },
    {
      date: "Mar 6",
      matchups: [matchup("Arizona", "Houston")],
      text: (
        <>
          The second meeting between these two is on the last day of the regular
          season. If the race is still close, this could decide it.{" "}
          <strong>Houston</strong> wins 68% of the time.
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
