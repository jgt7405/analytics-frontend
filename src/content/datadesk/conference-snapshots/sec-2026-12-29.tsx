// State of the SEC, December 29, 2026. Numbers and images are from the
// December 29 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/sec-2026-12-29.mjs. No
// CWV section: league play starts January 2. If the data refreshes before
// publishing, recapture every figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/sec/2026-12-29";
const live = (slug: string) => conferencePagePath("basketball", slug, "SEC");

const matchup = matchupBuilder(
  { Florida: "florida.png", Texas: "texas.png", Tennessee: "tennessee.png", Auburn: "auburn.png", Vanderbilt: "vanderbilt.png", LSU: "lsu.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const sec20261229: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "SEC",
  conferenceSlug: "sec",
  date: "2026-12-29",
  title: "Three Unbeatens and Florida's Slide Turn the SEC Into a Five-Team Race",
  dek: "Florida opened at 84% to finish first. Now Vanderbilt leads at 42%, Texas and LSU are unbeaten, too, and Ole Miss is close enough to matter.",
  description:
    "Where every SEC basketball team stands on December 29, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Alabama", "Arkansas", "Auburn", "Florida", "Georgia", "Kentucky", "LSU",
    "Mississippi State", "Missouri", "Oklahoma", "Ole Miss", "South Carolina",
    "Tennessee", "Texas", "Texas A&M", "Vanderbilt",
  ],
  stats: [
    {
      value: "42%",
      label: "Vanderbilt finishes first",
      note: "ties included; it was 3% on opening day, when Florida was at 84%",
    },
    {
      value: "3 of 4",
      label: "Unbeaten teams in the country are in the SEC",
      note: "LSU is 14-0, and Vanderbilt and Texas are 13-0; Indiana is the other",
    },
    {
      value: "11.3",
      label: "Projected NCAA bids",
      note: "most of any conference, but down from 12.5 on opening day",
    },
    {
      value: "80%",
      label: "Non-conference win percentage",
      note: "171-43; the best of the 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Five Teams Within 1.5 Wins at the Top, Then a Big Drop",
      body: (
        <>
          <p>
            <strong>Vanderbilt</strong> is projected to win 13.4 of 18 league games
            and <strong>Florida</strong> 12.9. <strong>LSU</strong> (12.5),{" "}
            <strong>Texas</strong> (12.2) and <strong>Ole Miss</strong> (11.9) are
            close behind. All five have a wide range of outcomes: five or six wins
            separate their good seasons from their bad ones.
          </p>
          <p>
            Then there&apos;s a drop of almost three wins to{" "}
            <strong>Alabama</strong> (9.2), the first of six Bottle Rockets packed
            between 7.9 and 9.2. <strong>Tennessee</strong>,{" "}
            <strong>Auburn</strong>, <strong>Arkansas</strong>,{" "}
            <strong>Texas A&amp;M</strong> and <strong>Kentucky</strong> are the
            others. The order inside that group means very little right now.
          </p>
          <p>
            <strong>Georgia</strong> (6.9), <strong>Missouri</strong> (6.4) and{" "}
            <strong>Mississippi State</strong> (6.2) are the Sparklers.{" "}
            <strong>Oklahoma</strong> (5.1) and <strong>South Carolina</strong>{" "}
            (5.0) are projected at the bottom.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 2170, 1142,
          "Box-and-whisker chart of projected SEC conference wins, with teams boxed into five tiers: Grand Finale (Vanderbilt, Florida), Crowd Pleasers (LSU, Texas, Ole Miss), Bottle Rockets (Alabama, Tennessee, Auburn, Arkansas, Texas A&M, Kentucky), Sparklers (Georgia, Missouri, Mississippi State) and Duds (Oklahoma, South Carolina). Projected wins run from 13.4 for Vanderbilt to 5.0 for South Carolina.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Florida Had This Race to Itself Until December",
      body: (
        <>
          <p>
            <strong>Florida</strong> opened at 84% to finish first. A loss to
            Houston on Nov. 18 took it from 80% to 69%, and a home loss to Duke on
            Dec. 1 took it from 63% to 49%. The <strong>Gators</strong> haven&apos;t
            lost since, but they&apos;re down to 31%, their lowest mark of the
            season.
          </p>
          <p>
            <strong>Vanderbilt</strong> passed them for good on Dec. 13. The{" "}
            <strong>Commodores</strong> were at 3% on opening day, peaked at 50% on
            Dec. 16 and are at 42% now.
          </p>
          <p>
            <strong>LSU</strong> (24%), <strong>Texas</strong> (18%) and{" "}
            <strong>Ole Miss</strong> (17%) all have a real chance, too.{" "}
            <strong>LSU</strong> and <strong>Ole Miss</strong> both opened below 1%.{" "}
            <strong>LSU</strong> jumped from 3% to 14% after beating Houston on Dec.
            13, and <strong>Texas</strong> from 11% to 23% after winning at
            Louisville on Dec. 1.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2353, 1234,
          "Line chart of each SEC team's projected average finish from late October to December 29, with the same five tiers labeled at the right: Grand Finale (Vanderbilt, Florida), Crowd Pleasers (LSU, Texas, Ole Miss), Bottle Rockets (Alabama, Tennessee, Auburn, Arkansas, Texas A&M, Kentucky), Sparklers (Georgia, Missouri, Mississippi State) and Duds (Oklahoma, South Carolina)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each SEC team's chance to finish first, from late October to December 29, with Vanderbilt, Florida, Texas, LSU and Ole Miss highlighted. Vanderbilt opens at 3%, peaks at 50% on December 16 and is at 42.3% now. Florida opens at 84%, peaks at 84% on October 30 and is at 30.8% now. Texas opens at 6%, peaks at 23% on December 2 and is at 18.2% now. LSU opens at 0%, peaks at 25% on December 21 and is at 23.6% now. Ole Miss opens at 0%, peaks at 16% on December 29 and is at 16.5% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other eleven teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "LSU Climbs Ten Spots and Ole Miss Nine",
      body: (
        <>
          <p>
            <strong>LSU</strong> was projected 13th on November 1 and{" "}
            <strong>Ole Miss</strong> 14th. Now they&apos;re 3rd and 5th.{" "}
            <strong>Vanderbilt</strong> went from 5th to 1st.
          </p>
          <p>
            The teams they passed include <strong>Alabama</strong> (2nd to 6th),{" "}
            <strong>Tennessee</strong> (4th to 7th) and <strong>Kentucky</strong>{" "}
            (7th to 11th). <strong>Oklahoma</strong> had the biggest fall, from 9th
            to 16th.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1601,
          "Grid of team logos showing the projected SEC order on five dates from November 1 to December 29. Vanderbilt is 1st now. LSU rises from 13th to 3rd; Oklahoma falls from 9th to 16th.",
          "Projected order of finish on each date, best (1) to worst (16).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Texas A&M Has the Hardest Draw, and the Top Five Got Similar Ones",
      body: (
        <>
          <p>
            Each team plays 18 league games: three opponents twice and the other
            twelve once.
          </p>
          <p>
            The schedule shouldn&apos;t decide the title. An average SEC team would
            win 9.4 games with <strong>Ole Miss&apos;s</strong> schedule, 9.3 with{" "}
            <strong>Vanderbilt&apos;s</strong>, <strong>Florida&apos;s</strong> or{" "}
            <strong>Texas&apos;s</strong>, and 9.2 with <strong>LSU&apos;s</strong>.{" "}
            <strong>Florida</strong> and <strong>Texas</strong> do play each other
            twice, while <strong>Vanderbilt</strong> plays each of the other four
            contenders once.
          </p>
          <p>
            It matters more in the middle. <strong>Texas A&amp;M</strong> has the
            hardest schedule at 8.4 expected wins, because the three teams it plays
            twice are <strong>Vanderbilt</strong>, <strong>Texas</strong> and{" "}
            <strong>LSU</strong>. <strong>Kentucky</strong> (8.6) and{" "}
            <strong>Auburn</strong> (8.7) are next.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1378,
          "Table of SEC schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Ole Miss has the easiest schedule at 9.4 expected wins and Texas A&M the hardest at 8.4.",
          "Expected wins for an average SEC team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Six of the Top 20 Résumés in the Country",
      body: (
        <>
          <p>
            <strong>LSU</strong> is 3rd in the country and <strong>Texas</strong>{" "}
            5th. Both are unbeaten, about three and a half wins better than the
            50th-rated team would be against the same schedule.{" "}
            <strong>Florida</strong> is 8th even with two losses, since they came
            against Houston and Duke.
          </p>
          <p>
            <strong>Vanderbilt</strong> is 14th. It&apos;s the highest-rated team in
            the league and hasn&apos;t lost, but it has played an easier schedule
            than <strong>LSU</strong> or <strong>Texas</strong>.{" "}
            <strong>Ole Miss</strong> (17th) and <strong>Texas A&amp;M</strong>{" "}
            (19th) are also in the top 20.
          </p>
          <p>
            Two teams stand out further down. <strong>South Carolina</strong> is
            projected near the bottom of the league, but its 11-2 record is 46th in
            TWV. <strong>Auburn</strong> is the opposite: 29th in the ratings and
            80th in TWV after a 9-4 start.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1416,
          "Table of SEC teams ranked by True Win Value with actual and expected records. LSU 3rd nationally at +3.6, Texas 5th nationally at +3.4 and Florida 8th nationally at +3.1 lead. Oklahoma 105th nationally at −1.6 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "SEC tournament",
      heading: "Vanderbilt Leads, but Four Others Have a Shot",
      body: (
        <>
          <p>
            <strong>Vanderbilt</strong> wins the SEC tournament in 30% of
            simulations, up from 5% on opening day. <strong>Florida</strong> is at
            23%, down from 52%.
          </p>
          <p>
            <strong>Texas</strong> (16%), <strong>LSU</strong> (15%) and{" "}
            <strong>Ole Miss</strong> (10%) are next. The other 11 teams combine for
            about 6%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each SEC team's chance to win the conference tournament over time, with Vanderbilt, Florida, Texas, LSU and Ole Miss highlighted. Vanderbilt is at 29.7%. Florida is at 22.5%. Texas is at 16.0%. LSU is at 15.1%. Ole Miss is at 10.4%.",
          <>
            Chance to win the SEC tournament, from late October to today. Other
            teams as of December 29: <strong>Texas A&amp;M</strong> 1.4%,{" "}
            <strong>Alabama</strong> 1.4%, <strong>Tennessee</strong> 1.0%,{" "}
            <strong>Auburn</strong> 1.0%, <strong>Arkansas</strong> 0.7%,{" "}
            <strong>Kentucky</strong> 0.5% and <strong>Georgia</strong> 0.3%.{" "}
            <strong>South Carolina</strong>, <strong>Oklahoma</strong>,{" "}
            <strong>Missouri</strong> and <strong>Mississippi State</strong> are at
            0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Five Locks, Six More Likely Bids and Georgia on the Bubble",
      body: (
        <>
          <p>
            Five teams make the NCAA tournament in every simulation. Four of them
            have a real chance at a 1-seed:
          </p>
          <ul>
            <li>
              <strong>Vanderbilt</strong>: 1-seed in 34% of simulations, average
              seed of 2.3
            </li>
            <li>
              <strong>Florida</strong>: 23%, average of 2.7
            </li>
            <li>
              <strong>LSU</strong>: 22%, average of 2.7
            </li>
            <li>
              <strong>Texas</strong>: 14%, average of 3.0
            </li>
            <li>
              <strong>Ole Miss</strong>: 3%, average of 4.2
            </li>
          </ul>
          <p>
            Six more get in most of the time:
          </p>
          <ul>
            <li>
              <strong>Texas A&amp;M</strong> (98%)
            </li>
            <li>
              <strong>Tennessee</strong> (93%)
            </li>
            <li>
              <strong>Alabama</strong> (92%)
            </li>
            <li>
              <strong>Kentucky</strong> (88%)
            </li>
            <li>
              <strong>Arkansas</strong> (76%)
            </li>
            <li>
              <strong>Auburn</strong> (74%)
            </li>
          </ul>
          <p>
            <strong>Georgia</strong> (44%) is the truest bubble team.{" "}
            <strong>Mississippi State</strong> (24%),{" "}
            <strong>South Carolina</strong> (19%) and <strong>Missouri</strong>{" "}
            (16%) need a strong league season, and <strong>Oklahoma</strong> (3%)
            needs a lot more than that.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1458,
          "Table of SEC NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Vanderbilt 100%, Florida 100%, LSU 100%, Texas 100% and Ole Miss 100%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Four Teams Can Reach a 1-Seed",
      body: (
        <>
          <p>
            <strong>Vanderbilt</strong>, <strong>Florida</strong> and{" "}
            <strong>LSU</strong> all range from a 1-seed to a 5.{" "}
            <strong>Texas</strong> goes from a 1 to a 6, and{" "}
            <strong>Ole Miss</strong> from a 2 to a 7.
          </p>
          <p>
            <strong>Texas A&amp;M</strong> is the only other team with a floor
            inside the field, from a 4-seed to a 12. <strong>Tennessee</strong> and{" "}
            <strong>Alabama</strong> can reach a 5, and <strong>Kentucky</strong>,{" "}
            <strong>Arkansas</strong> and <strong>Auburn</strong> a 6, but all five
            miss the tournament at their floor.
          </p>
          <p>
            <strong>Georgia&apos;s</strong> ceiling is an 8-seed.{" "}
            <strong>Missouri</strong> and <strong>Mississippi State</strong> can
            reach a 10 and <strong>South Carolina</strong> an 11.{" "}
            <strong>Oklahoma</strong> is the only team outside the field even at its
            ceiling.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 2069,
          "SEC NCAA seeding ceilings and floors. Vanderbilt: ceiling 1-seed, floor 5-seed. Florida: ceiling 1-seed, floor 5-seed. LSU: ceiling 1-seed, floor 5-seed. Texas: ceiling 1-seed, floor 6-seed. Ole Miss: ceiling 2-seed, floor 7-seed. Texas A&M: ceiling 4-seed, floor 12-seed. Tennessee: ceiling 5-seed, floor First Four Out. Alabama: ceiling 5-seed, floor First Four Out. Kentucky: ceiling 6-seed, floor Next Four Out. Arkansas: ceiling 6-seed, floor outside the field. Auburn: ceiling 6-seed, floor outside the field. Georgia: ceiling 8-seed, floor outside the field. Mississippi State: ceiling 10-seed, floor outside the field. South Carolina: ceiling 11-seed, floor outside the field. Missouri: ceiling 10-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "No Easy Games: Even the Lowest-Rated Team Wins This 64% of the Time",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Vanderbilt</strong> would win that game 95% of the time and is
            the 6th-highest-rated team in the country. <strong>Florida</strong>{" "}
            (7th), <strong>Texas</strong> (11th), <strong>LSU</strong> (12th) and{" "}
            <strong>Ole Miss</strong> (17th) are all above 90%.
          </p>
          <p>
            What sets the SEC apart is the other end. <strong>Oklahoma</strong> is
            its lowest-rated team, and it still wins 64% of the time. No other
            conference&apos;s lowest-rated team is above 56%. The SEC&apos;s median
            of 84% is second to the Big 12&apos;s 85%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, SEC highlighted next to the other top conferences. The SEC runs from Vanderbilt at 95% to Oklahoma at 64%, with a median of 84%.",
          "Each logo is one team. The dashed line is the conference median. SEC highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "Still the Most Bids in the Country, at 11.3",
      body: (
        <>
          <p>
            The SEC opened at 12.5 projected NCAA bids and is at 11.3 now.
            That&apos;s still first, but the Big 12 has closed from 9.9 to 10.8.
          </p>
          <p>
            Most of the drop comes from three teams: <strong>Oklahoma</strong> (93%
            to 3%), <strong>Missouri</strong> (73% to 16%) and{" "}
            <strong>Georgia</strong> (82% to 44%). <strong>Arkansas</strong> (98% to
            76%) and <strong>Auburn</strong> (92% to 74%) have slipped, too.{" "}
            <strong>Ole Miss</strong> (55% to 100%) and <strong>LSU</strong> (63% to
            100%) went the other way.
          </p>
          <p>
            Eleven bids is the most likely outcome (41% of simulations), followed by
            twelve (32%) and ten (16%).
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the SEC highlighted and every other conference in gray. The SEC goes from 12.5 bids to 11.3.",
          <>
            Projected NCAA bids by conference since late October, SEC highlighted.
            Other conferences are in gray, labeled with their projected bids on
            December 29.
          </>,
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1020, 1455] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "The Best Non-Conference Record in the Country",
      body: (
        <>
          <p>
            The SEC is 171-43 (80%) in non-conference games, the best win percentage
            of the 32 conferences. Its average TWV per team is +1.11. The Big East
            is second at +0.35.
          </p>
          <p>
            Against power-conference opponents it&apos;s 50-40 (56%), just behind
            the Big 12 (57%). Most of that came against the ACC, where the SEC went
            27-14. It was 13-12 against the Big 12 and 5-3 against the Big East, but
            only 5-11 against the Big Ten.
          </p>
          <p>
            <strong>Vanderbilt</strong> (5-0), <strong>Texas</strong> (4-0) and{" "}
            <strong>LSU</strong> (4-0) are unbeaten against power teams, and{" "}
            <strong>Texas A&amp;M</strong> is 5-1. <strong>Missouri</strong> (1-5),{" "}
            <strong>Auburn</strong> (1-4) and <strong>Arkansas</strong> (1-4) have
            one win each.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 2244,
          "Table of non-conference results by conference, expanded to show each SEC team. The SEC is 50-40 against power conferences and 121-3 (98%) against everyone else, with an average TWV of +1.11.",
          "Non-conference results against power and non-power opponents, SEC expanded by team. Games against other SEC teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "LSU's Houston Win Tops the List, and Oklahoma Has the Loss to Forget",
      figures: [
        fig(
          "11a-best-wins.webp", 1292, 1012,
          "Table of the SEC's ten best wins this season, led by LSU's 76-63 neutral-site win over Houston",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>LSU&apos;s</strong> 76-63 win over Houston on a neutral
                floor is the best of the group: a bubble-level team would win that
                game 10.6% of the time. <strong>Kentucky&apos;s</strong> 76-73 win
                at Virginia (11.7%) is next. <strong>LSU</strong>,{" "}
                <strong>Florida</strong> and <strong>Texas</strong> have two each,
                and none of the ten came at home. <strong>Vanderbilt</strong>, the
                favorite, doesn&apos;t have one on the list.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1293, 1015,
          "Table of the SEC's ten biggest upsets this season, led by Kentucky's 76-73 road win over Virginia",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Kentucky&apos;s</strong> win at Virginia is the biggest
                upset, too: <strong>Kentucky</strong> had a 15.9% chance of winning
                that game. <strong>Missouri&apos;s</strong> 69-64 win over Marquette
                (22.3%) and <strong>Oklahoma&apos;s</strong> 79-75 win over Oklahoma
                State (23.5%) follow. <strong>Oklahoma</strong> has another on the
                list, over Purdue.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1298, 1013,
          "Table of the SEC's ten worst losses this season, led by Oklahoma's 68-64 home loss to East Texas A&M",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Oklahoma</strong> lost 68-64 at home to East Texas A&amp;M
                on Nov. 2, a game a bubble team wins 98.5% of the time.{" "}
                <strong>South Carolina&apos;s</strong> 66-57 home loss to Clemson
                (80.8%) is a distant second. <strong>Oklahoma</strong>,{" "}
                <strong>Mississippi State</strong> and <strong>Missouri</strong>{" "}
                have two each. None of the ten belong to the top five teams.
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
      matchups: [matchup("Florida", "Texas")],
      text: (
        <>
          The first day of league play has two of the five contenders.{" "}
          <strong>Texas</strong> wins 58% of the time at home, and they meet again
          in Gainesville on February 6.
        </>
      ),
    },
    {
      date: "Jan 6",
      matchups: [matchup("Tennessee", "Auburn")],
      text: (
        <>
          <strong>Auburn</strong> (74% NCAA odds) is short on quality wins, and{" "}
          <strong>Tennessee</strong> (93%) is a good one to get.{" "}
          <strong>Auburn</strong> wins 64% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 9",
      matchups: [matchup("Vanderbilt", "Florida")],
      text: (
        <>
          The top two teams in the projections play only once in the regular season,
          and it&apos;s in Gainesville. <strong>Florida</strong> wins 59% of the
          time.
        </>
      ),
    },
    {
      date: "Jan 19",
      matchups: [matchup("Texas", "LSU")],
      text: (
        <>
          Both are unbeaten so far and have the two best TWVs in the SEC.{" "}
          <strong>LSU</strong> wins 62% of the time at home in their only
          regular-season meeting.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the SEC later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default sec20261229;
