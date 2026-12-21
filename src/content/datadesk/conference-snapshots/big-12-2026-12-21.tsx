// State of the Big 12, December 21, 2026. Numbers and images are from that
// morning's projections (1,000 simulated seasons), before that day's games.
// Figures: scripts/datadesk/big-12-2026-12-21.mjs. Anything marked mayDrop
// shows in red while we decide whether to keep it.

import Link from "next/link";
import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const live = (slug: string) => conferencePagePath("basketball", slug, "Big 12");

const matchup = matchupBuilder(
  { Houston: "houston.png", Kansas: "kansas.png", Arizona: "arizona.png",
    "West Virginia": "west_virginia.png", "Iowa State": "iowa_state.png" },
  live("schedule"),
);

const fig = figureBuilder("/datadesk/basketball/conference-snapshot/big-12/2026-12-21");

const big1220261221: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Big 12",
  conferenceSlug: "big-12",
  date: "2026-12-21",
  title: "State of the Big 12: Three Title Favorites, Eleven Likely Tournament Teams",
  dek: "Houston, Kansas and Arizona are playing for first. The eight teams behind them are in good shape for March, too.",
  description:
    "Where every Big 12 basketball team stands on December 21, 2026, before league play starts: projected wins, the title race, schedule difficulty, résumés, NCAA bids and seeds, and the season's best wins and worst losses, from 1,000 simulated seasons.",
  stats: [
    {
      value: "52%",
      label: "Houston finishes first",
      note: "Ties included; it was 78% on Dec. 5",
    },
    {
      value: "11",
      label: "Most likely number of NCAA bids",
      note: "It happens in 60% of simulations",
    },
    {
      value: "43-31",
      label: "Record against other power conferences",
      note: "The best win rate of any league",
    },
    {
      value: "86%",
      label: "Win probability for the Big 12's median team",
      note: "Against the No. 100 team on a neutral floor; no league is higher",
    },
  ],
  intro: (
    <p>
      Big 12 play tips off January 2, so this is a good time to take stock. The
      short version: the top is loaded, the middle is deep, and four teams at
      the bottom have had a rough couple of months.
    </p>
  ),
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Houston, Kansas and Arizona have pulled away from everyone else",
      figures: [
        fig(
          "01-wins-tiers.webp", 2170, 1142,
          "Box-and-whisker chart of projected Big 12 conference wins, with teams boxed into five tiers: The Big Three (Houston 14.3, Kansas 13.8, Arizona 13.0), Best of the Rest (West Virginia 11.4, Texas Tech 11.2, Iowa State 11.0), Dancing, Probably (BYU 10.0, Oklahoma State 9.8, TCU 9.4, Cincinnati 9.4, Baylor 9.1), Bubble (Arizona State 6.7) and Long Winter (UCF 5.3, Colorado 4.9, Kansas State 2.9, Utah 1.9)",
          "Projected wins in an 18-game league schedule. Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles. The tier names are ours.",
          live("wins"),
          { wide: true },
        ),
      ],
      body: (
        <>
          <p>
            <strong>Houston</strong> (14.3 wins), <strong>Kansas</strong> (13.8)
            and <strong>Arizona</strong> (13.0) are in a group of their own.
            Here&apos;s how big the gap is: 14 wins would be a great season for{" "}
            <strong>West Virginia</strong>, the next team down. For Houston,
            it&apos;s a normal one.
          </p>
          <p>
            Then it gets crowded. West Virginia, <strong>Texas Tech</strong> and{" "}
            <strong>Iowa State</strong> are within half a win of each other, and
            the five teams after them are all between 9.1 and 10.0. One good or
            bad week could shuffle that whole group.
          </p>
          <p>
            After Baylor there&apos;s a drop of more than two wins to{" "}
            <strong>Arizona State</strong>. UCF, Colorado, Kansas State and Utah
            are looking at a long winter.
          </p>
        </>
      ),
    },
    {
      id: "title-race",
      kicker: "The race for first",
      heading: "Houston is still the favorite, but a loss to LSU let Kansas and Arizona back in",
      figures: [
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Big 12 team's chance to finish first since late October. Houston peaks at 78% on December 5 and falls to 51.5%; Kansas is at 37.9% and Arizona at 23.8%. No other team is above 7%.",
          "Chance to finish first, ties included, so the numbers add up to more than 100%. The gray lines are the other 13 teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
      body: (
        <>
          <p>
            A month ago this was <strong>Kansas&apos;s</strong> race. Then{" "}
            <strong>Houston</strong> beat the Jayhawks 92-83 on a neutral floor
            on November 19. That game didn&apos;t count in the league standings,
            but it flipped the odds, and by December 5 the Cougars were up to
            78%.
          </p>
          <p>
            They&apos;ve given a lot of that back. The biggest drop came after a
            76-63 loss to LSU on December 13, which took them from 68% to 53%
            overnight. Kansas is at 38% now, and <strong>Arizona</strong> has
            about doubled its chances since early December, to 24%.
          </p>
          <p>
            It would be a surprise if anyone else won it. One of these three
            gets the top seed in the Big 12 tournament in 88% of simulations.
            They&apos;re the favorites to{" "}
            <Link
              href={live("conf-tourney")}
              className="font-semibold text-[#007F98] underline decoration-[#007F98]/30 underline-offset-4 hover:decoration-current dark:text-[#41B8D5]"
            >
              win that tournament
            </Link>, too:
            Houston 31%, Kansas 25% and Arizona 22%.
          </p>
        </>
      ),
    },
    {
      id: "finish-history",
      kicker: "Projected finish over time",
      heading: "The bottom five haven't changed since October, but the middle keeps moving",
      mayDrop: true,
      figures: [
        fig(
          "03b-finish-history.webp", 2428, 1234,
          "Line chart of every Big 12 team's average projected finish since late October. Houston (1.9), Kansas (2.3) and Arizona (3.1) are at the top. West Virginia (5.0) through Baylor (8.3) are bunched in the middle. Arizona State (11.3), UCF (12.7), Colorado (13.0), Kansas State (14.7) and Utah (15.4) are at the bottom.",
          "Average projected finish by date. Lower is better.",
          live("standings"),
          { mobile: ["03b-finish-history-mobile.webp", 1099, 1593] },
        ),
      ],
      body: (
        <>
          <p>
            <strong>Arizona State</strong>, <strong>UCF</strong>,{" "}
            <strong>Colorado</strong>, <strong>Kansas State</strong> and{" "}
            <strong>Utah</strong> have been the bottom five every single day
            since October 30. They&apos;ve traded places with each other, but
            none of them has climbed out.
          </p>
          <p>
            The top has settled down, too. <strong>Texas Tech</strong> was ahead
            of Arizona for parts of November, but Houston, Kansas and Arizona
            have been the top three every day since the 25th. The fun is in the
            middle, where eight teams from West Virginia (5.0) to Baylor (8.3)
            keep trading spots.
          </p>
        </>
      ),
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "West Virginia has climbed from 9th to 4th, the biggest jump in the league",
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1601,
          "Grid of team logos showing the projected Big 12 order on five dates from November 1 to December 21. West Virginia rises from 9th to 4th, Oklahoma State from 11th to 8th; Baylor falls from 7th to 11th.",
          "Projected order of finish on each date, best (1) to worst (16).",
          live("standings"),
          { displayWidth: 600 },
        ),
      ],
      body: (
        <>
          <p>
            If you haven&apos;t checked in on <strong>West Virginia</strong>{" "}
            lately, you should. The Mountaineers are 11-2. Their only losses
            came on back-to-back days in November, by four to Kansas and then to
            Florida, and they haven&apos;t lost since. They&apos;re also 4-0
            against the ACC, including a 34-point win over Pittsburgh.
          </p>
          <p>
            <strong>Oklahoma State</strong> is up three spots, from 11th to 8th.{" "}
            <strong>Baylor</strong> has gone the other way, from 7th to 11th,
            but it&apos;s less than a win behind BYU in 7th, so
            there&apos;s plenty of time to fix that.
          </p>
        </>
      ),
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Kansas got the easiest league schedule, and Arizona got a tough one",
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1378,
          "Table of Big 12 schedule difficulty. An average Big 12 team would win 9.4 games against Kansas's schedule, 9.0 against Houston's, 8.8 against Arizona's and 8.2 against UCF's.",
          "Expected wins for an average Big 12 team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
      body: (
        <>
          <p>
            Everybody plays 18 league games: 12 opponents once and three of them
            twice. Who you get twice makes a real difference.
          </p>
          <p>
            <strong>Kansas</strong> gets Kansas State, Iowa State and Baylor
            twice, and sees Houston and Arizona only once each. The catch is
            that both of those are on the road. <strong>Houston</strong> and{" "}
            <strong>Arizona</strong> have to play each other twice, and Arizona
            has six games in the hardest bucket, more than anyone in the league.
          </p>
          <p>
            An average Big 12 team would win 9.4 games with Kansas&apos;s
            schedule and 8.8 with Arizona&apos;s. That&apos;s more than half a
            win, which matters in a race this close. The hardest schedule
            belongs to <strong>UCF</strong> (8.2), which really didn&apos;t need
            the extra trouble.
          </p>
        </>
      ),
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "The Big 12 has the best win rate in the country against power-conference teams",
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2244,
          "Table of non-conference results by conference, expanded to show each Big 12 team. The Big 12 is 43-31 (58%) against power conferences and 98-17 (85%) against everyone else.",
          "Non-conference results against power and non-power opponents, Big 12 expanded by team. Games between Big 12 teams are left out. Exp Win % is what the 50th-rated team, roughly a bubble team, would do against the same schedule.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
      body: (
        <>
          <p>
            The Big 12 went 43-31 against the other power conferences. A bubble
            team would be expected to win 45% of those games, and the Big 12 won
            58%. It went 13-4
            against the ACC and 12-8 against the Big Ten, split 12 games with the
            Big East, and came up one game short against the SEC (12-13). The SEC played a tougher
            set of games, so it still comes out ahead once you adjust for
            schedule.
          </p>
          <p>
            <strong>Houston</strong> and <strong>West Virginia</strong> (both
            5-1), <strong>Arizona</strong> (5-2), and <strong>Kansas</strong>,{" "}
            <strong>BYU</strong> and <strong>Cincinnati</strong> (all 4-1) did
            most of the work.
          </p>
          <p>
            The weak spot was the games you&apos;re supposed to win. The league
            lost 17 times to teams from outside the power conferences, and{" "}
            <strong>Utah</strong>, <strong>Colorado</strong> and{" "}
            <strong>Kansas State</strong> account for 11 of them.
          </p>
        </>
      ),
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Houston has the best résumé in the country, and ten more Big 12 teams are above the bubble line",
      figures: [
        fig(
          "05-twv.webp", 1114, 1416,
          "Table of Big 12 teams ranked by True Win Value with actual and expected records. Houston is 1st nationally at +3.9, Arizona 5th at +3.4 and Kansas 10th at +3.0. Eleven teams are above zero.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { displayWidth: 700 },
        ),
      ],
      body: (
        <>
          <p>
            TWV asks a simple question: how many more games have you won than a
            bubble team would have against your schedule? For{" "}
            <strong>Houston</strong> the answer is 3.9, the most in the country.{" "}
            <strong>Arizona</strong> is 5th and <strong>Kansas</strong> is 10th.
          </p>
          <p>
            <strong>TCU</strong> is the one that might surprise you. The Horned
            Frogs project to finish 9th or 10th in the league, but at 10-2 they
            have the 25th-best résumé in the country, just ahead of Texas Tech.
          </p>
          <p>
            Eleven teams are above zero. <strong>Arizona State</strong> (−0.5) is
            close. <strong>Utah</strong> (−4.5) is 6-6 against a schedule where a
            bubble team would be about 10-2.
          </p>
        </>
      ),
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Everyone starts at zero, and West Virginia and TCU get their hardest game first",
      mayDrop: true,
      figures: [
        fig(
          "05b-cwv.webp", 2106, 2130,
          "Conference Win Value table for the Big 12. All 16 teams are 0-0 with a value of 0.0. Each team's 18 league games are listed by date from hardest to easiest, with the January 2 openers highlighted.",
          "Each team's 18 league games, hardest at the top. The highlighted games are the January 2 openers.",
          live("cwv"),
          { wide: true, displayWidth: 900 },
        ),
      ],
      body: (
        <>
          <p>
            CWV compares your league wins with what a .500 team would have
            against the same schedule. Nobody has played a league game yet, so
            all 16 teams are sitting at 0.0.
          </p>
          <p>
            What you can see is who has the rough start. All 16 teams play on
            January 2, and <strong>West Virginia</strong> (at Kansas) and{" "}
            <strong>TCU</strong> (at Houston) open with their hardest game of
            the whole league season. <strong>Baylor</strong> and{" "}
            <strong>UCF</strong> get their easiest, at home against Kansas State
            and Utah.
          </p>
        </>
      ),
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "Three of the country's four highest-rated teams are in the Big 12",
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, with the Big 12 highlighted next to the other top conferences. The Big 12 runs from Houston at 96% to Utah at 26%, with a median of 86%.",
          "Each logo is one team's chance to beat the 100th-rated team on a neutral floor. The dashed line is the conference median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
      body: (
        <>
          <p>
            Illinois has the top rating in the country. The next three are{" "}
            <strong>Houston</strong>, <strong>Kansas</strong> and{" "}
            <strong>Arizona</strong>. Each would beat the 100th-rated team about
            95% of the time or better on a neutral floor.
          </p>
          <p>
            It isn&apos;t only the top, either. The median Big 12 team wins that
            game 86% of the time, a little better than the SEC (84%) and well
            ahead of the Big Ten (79%).
          </p>
          <p>
            The bottom is the trade-off. <strong>Kansas State</strong> (42%) and{" "}
            <strong>Utah</strong> (26%) would both be underdogs, and Utah is the
            lowest-rated team in any of the five biggest conferences.
          </p>
        </>
      ),
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "The Big 12 passed the Big Ten at Thanksgiving and is closing in on the SEC",
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference since late October. The Big 12 rises from 9.9 to 10.8, the SEC falls from 12.5 to 11.3 and the Big Ten falls from 11.2 to 9.1.",
          "Average projected NCAA bids. The gray lines are other conferences; the closest are the ACC (8.3) and Big East (5.7).",
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1020, 1455] },
        ),
      ],
      body: (
        <>
          <p>
            In late October the Big 12 projected 9.9 bids, third behind the SEC
            and Big Ten. It&apos;s at 10.8 now. The Big Ten has lost about two
            bids over the same stretch, and the Big 12 has been ahead of it every day
            since Thanksgiving.
          </p>
          <p>
            The SEC (11.3) is still first, but that lead was 2.7 bids when the
            season started and it&apos;s half a bid today. Eleven is the most
            likely number for the Big 12, at 60% of simulations. Twelve (13%) is
            possible, but it probably takes a run from Arizona State.
          </p>
        </>
      ),
    },
    {
      id: "conf-tourney",
      kicker: "Conference tournament",
      heading: "Houston's lead in the Big 12 tournament odds is down to five points",
      mayDrop: true,
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each team's chance to win the Big 12 tournament since late October. Houston peaks at 52% on December 5 and is now at 30.5%; Kansas is at 25.4% and Arizona at 22.2%. No other team is above 7%.",
          "Chance to win the Big 12 tournament. The gray lines are the other 13 teams.",
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
      body: (
        <>
          <p>
            This one looks a lot like the race for first.{" "}
            <strong>Houston</strong> was better than a coin flip to win the
            tournament on December 5. The LSU loss cost the Cougars ten points,
            and they&apos;re at 31% now, with <strong>Kansas</strong> (25%) and{" "}
            <strong>Arizona</strong> (22%) right behind.
          </p>
          <p>
            A few games in a few days leaves a little more room for a
            surprise, but not much. <strong>Texas Tech</strong> and{" "}
            <strong>Iowa State</strong> are next at 6% each, and somebody
            outside the big three wins it a bit more than one time in five.
          </p>
        </>
      ),
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Eleven teams are in good shape for March, and Arizona State is the one trying to join them",
      figures: [
        fig(
          "07-seed.webp", 2388, 1458,
          "Table of Big 12 NCAA tournament seed probabilities. Houston, Arizona and Kansas make the field in every simulation; eleven teams are at 85% or better; Arizona State is at 22% and UCF at 1%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          {
            wide: true,
            commentary: (
              <>
                <p>
                  <strong>Houston</strong> is a 1-seed in 71% of simulations.{" "}
                  <strong>Arizona</strong> (37%) and <strong>Kansas</strong>{" "}
                  (35%) each get there more than a third of the time. West
                  Virginia, Texas Tech and Iowa State are all at 99% or better to
                  make the field.
                </p>
                <p>
                  Next come TCU (97%), Cincinnati (95%), BYU (94%), Oklahoma
                  State (90%) and Baylor (85%). Nobody in that group is a lock,
                  but they&apos;d all have to stumble to miss.{" "}
                  <strong>Arizona State</strong> (22%) has work to do. UCF is at
                  1%, and Colorado, Kansas State and Utah didn&apos;t make it in
                  any of the 1,000 seasons.
                </p>
              </>
            ),
          },
        ),
        fig(
          "07b-ceiling-floor.webp", 1046, 1973,
          "Big 12 NCAA seeding ceilings and floors. Ceilings: Houston, Arizona and Kansas 1; West Virginia and Texas Tech 2; Iowa State 3; TCU 4; BYU and Cincinnati 5; Oklahoma State and Baylor 6; Arizona State 10; the other four are out. Floors: Houston 3; Arizona and Kansas 5; West Virginia and Texas Tech 9; Iowa State 10; TCU and Cincinnati 12; BYU First Four Out; Oklahoma State Next Four Out; the other six are out.",
          "The ceiling is the best seed or tournament status a team reaches or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          {
            title: "Even a bad finish leaves Houston with a 3-seed",
            displayWidth: 540,
            commentary: (
              <p>
                The ranges in the middle are huge. <strong>TCU</strong> could
                be a 4-seed or a 12-seed, and <strong>Cincinnati</strong> could
                be a 5 or a 12. <strong>BYU</strong> can reach a 5-seed and can
                also miss the tournament. That&apos;s what two months of Big 12
                games can do to you, in either direction.
              </p>
            ),
          },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins and worst losses",
      heading: "The top of the league collected big wins, and the bottom took the bad losses",
      figures: [
        fig(
          "11a-best-wins.webp", 1292, 1011,
          "Table of the Big 12's ten best wins this season, led by Texas Tech 84-78 over Illinois, Houston 92-83 over Kansas and Houston 86-76 over Florida",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            title: "Texas Tech has the best win in the country",
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Texas Tech</strong> beat Illinois 84-78 in Lubbock on
                November 10. A bubble team would win that game about one time in
                ten, and nobody in the country has a better win.{" "}
                <strong>Houston</strong> beat Florida and Kansas on back-to-back
                days, and both of those are in the national top 10. Don&apos;t
                skip over <strong>TCU</strong>, either: beating Miami by 13 on a
                neutral floor is a big reason its résumé looks so good.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1289, 866,
          "Table of the Big 12's eight upset wins this season, led by Kansas State 75-69 over Wichita State (18.9%), Kansas State 89-82 over Creighton (21.7%) and Texas Tech 84-78 over Illinois (24.4%)",
          "Wins where the team itself had the lowest chance of winning that game. Only eight Big 12 wins came as an underdog.",
          "/basketball/season-info/",
          {
            title: "Kansas State pulled off the league's two biggest upsets",
            mayDrop: true,
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                It&apos;s been a hard season for <strong>Kansas State</strong>,
                but the Wildcats have had their moments. They beat Creighton at
                home with a 22% chance and Wichita State on a neutral floor with
                a 19% chance. Texas Tech over Illinois and TCU over Miami show
                up here, too, so there&apos;s some overlap with the list of best
                wins.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1298, 1016,
          "Table of the Big 12's ten worst losses this season. Utah has five, Colorado and Kansas State two each and UCF one.",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            title: "The ten worst losses all belong to the bottom four teams",
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Utah</strong> has five of the ten, including a home loss
                to California Baptist that a bubble team avoids 98% of the time.{" "}
                <strong>Colorado</strong> and <strong>Kansas State</strong> have
                two each, and <strong>UCF</strong> has the other. The good news
                for everyone else is that none of the 12 teams still in the
                tournament picture has a loss on this list.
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
      matchups: [matchup("Arizona", "Iowa State"), matchup("West Virginia", "Kansas")],
      text: "What an opening day. Arizona at Iowa State is a coin flip, and West Virginia gets another shot at the Jayhawks after losing by four in November.",
    },
    {
      date: "Feb 1",
      matchups: [matchup("Kansas", "Houston")],
      text: "The only time these two meet in the regular season. Houston is a 66% favorite at home.",
    },
    {
      date: "Feb 6",
      matchups: [matchup("Houston", "Arizona")],
      text: "Five days later, Houston goes to Tucson. Arizona is a slight favorite at 54%.",
    },
    {
      date: "Feb 20",
      matchups: [matchup("Kansas", "Arizona")],
      text: "Kansas's only game against Arizona, and it's another road trip.",
    },
    {
      date: "Mar 6",
      matchups: [matchup("Arizona", "Houston")],
      text: "The last day of the regular season. If the race is still close, this could decide it.",
    },
  ],
  outro: (
    <p>
      We&apos;ll check back in once league play has had time to sort some of this
      out. Until then, the live pages linked under each chart update every day.
    </p>
  ),
};

export default big1220261221;
