// State of the Mountain West, December 27, 2026. Numbers and images are from
// the December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/mountain-
// west-2026-12-27.mjs. No CWV section: league play starts January 2. If the
// data refreshes before publishing, recapture every figure and update every
// number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/mountain-west/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Mountain West");

const matchup = matchupBuilder(
  { Nevada: "nevada.png", "New Mexico": "new_mexico.png", "Grand Canyon": "grand_canyon.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const mountainWest20261227: ConferenceSnapshot = {
  draft: true,
  sport: "basketball",
  conference: "Mountain West",
  conferenceSlug: "mountain-west",
  date: "2026-12-27",
  title: "Grand Canyon Leads a League That Could Send Two",
  dek: "Grand Canyon is 11-2 with an 84% chance to make the NCAA tournament. Nevada and New Mexico each have about a one-in-three chance to join it.",
  description:
    "Where every Mountain West basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Air Force", "Grand Canyon", "Hawai'i", "Nevada", "New Mexico", "San José State",
    "UC Davis", "UNLV", "UTEP", "Wyoming",
  ],
  stats: [
    {
      value: "68%",
      label: "Grand Canyon finishes first",
      note: "ties included; it was down to 48% on Dec. 3",
    },
    {
      value: "56%",
      label: "Chance the Mountain West gets two or more bids",
      note: "1.61 projected bids, up from 1.42 on opening day",
    },
    {
      value: "84%",
      label: "Grand Canyon makes the NCAA tournament",
      note: "including a 34% chance as an at-large",
    },
    {
      value: "69%",
      label: "Non-conference win percentage",
      note: "89-40; eighth of 32 conferences",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Three High Rollers, With Grand Canyon Out Front",
      body: (
        <>
          <p>
            <strong>Grand Canyon</strong> is projected to win 14.6 of 18 league
            games. <strong>Nevada</strong> and <strong>New Mexico</strong> are tied
            for second at 13.0, and <strong>Wyoming</strong> is fourth at 11.0.
          </p>
          <p>
            <strong>UNLV</strong> (9.3) rounds out the top half.{" "}
            <strong>San José State</strong> (7.5), <strong>Hawai&apos;i</strong> and{" "}
            <strong>UTEP</strong> (6.7 each) are in the Breaking Even tier.
          </p>
          <p>
            <strong>UC Davis</strong> (5.1) and <strong>Air Force</strong> (3.1) are
            at the bottom.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1390, 1142,
          "Box-and-whisker chart of projected Mountain West conference wins, with teams boxed into four tiers: High Rollers (Grand Canyon, Nevada, New Mexico), In the Black (Wyoming, UNLV), Breaking Even (San José State, Hawai'i, UTEP) and In the Red (UC Davis, Air Force). Projected wins run from 14.6 for Grand Canyon to 3.1 for Air Force.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 760 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Grand Canyon Lost 21 Points in a Day and Got Them Back",
      body: (
        <>
          <p>
            <strong>Grand Canyon</strong> opened at 75% to finish first and was at
            69% when it played at Oklahoma State on Dec. 2. It lost by 19 and fell
            to 48% the next morning. The <strong>Lopes</strong> have beaten Santa
            Clara and Memphis since, and played Florida to within four points.
          </p>
          <p>
            Three teams have taken a turn as the main challenger.{" "}
            <strong>New Mexico</strong> peaked at 46% on Nov. 9, before an 85-60
            loss at Wichita State. <strong>Wyoming</strong> got to 22% on Dec. 4 and
            has since lost at Colorado State and Loyola Marymount.
          </p>
          <p>
            <strong>Nevada</strong> has come on last. It hit 32% on Dec. 20 and is
            at 25%, level with <strong>New Mexico</strong> (24%).
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2331, 1236,
          "Line chart of each Mountain West team's projected average finish from late October to December 27, with the same four tiers labeled at the right: High Rollers (Grand Canyon, Nevada, New Mexico), In the Black (Wyoming, UNLV), Breaking Even (San José State, Hawai'i, UTEP) and In the Red (UC Davis, Air Force)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Mountain West team's chance to finish first, from late October to December 27, with Grand Canyon, Nevada, New Mexico and Wyoming highlighted. Grand Canyon opens at 75%, peaks at 78% on November 24 and is at 68.1% now. Nevada opens at 10%, peaks at 32% on December 20 and is at 24.8% now. New Mexico opens at 26%, peaks at 46% on November 9 and is at 24.0% now. Wyoming opens at 0%, peaks at 22% on December 4 and is at 4.7% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other six teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "The Same Top Three All Season",
      body: (
        <>
          <p>
            <strong>Grand Canyon</strong>, <strong>New Mexico</strong> and{" "}
            <strong>Nevada</strong> have been projected 1st, 2nd and 3rd on every
            date.
          </p>
          <p>
            There hasn&apos;t been much movement below them, either.{" "}
            <strong>Wyoming</strong> passed <strong>UNLV</strong> for 4th by
            December 1, and no team has moved more than one spot from where it was
            on November 1.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1097,
          "Grid of team logos showing the projected Mountain West order on five dates from November 1 to December 27. Grand Canyon is 1st now. Wyoming rises from 5th to 4th; UNLV falls from 4th to 5th.",
          "Projected order of finish on each date, best (1) to worst (10).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "A Double Round Robin, With Grand Canyon the Toughest Trip",
      body: (
        <>
          <p>
            Each of the ten teams plays the other nine at home and on the road. An
            average Mountain West team would win 9.6 games with{" "}
            <strong>Grand Canyon&apos;s</strong> schedule and 8.3 with{" "}
            <strong>Air Force&apos;s</strong>.
          </p>
          <p>
            That average team would win at <strong>Grand Canyon</strong> 11% of the
            time, at <strong>New Mexico</strong> 17% and at <strong>Nevada</strong>{" "}
            18%. Hosting <strong>Grand Canyon</strong> is the next-hardest game at
            25%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 982,
          "Table of Mountain West schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Grand Canyon has the easiest schedule at 9.6 expected wins and Air Force the hardest at 8.3.",
          "Expected wins for an average Mountain West team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Three Teams Above Zero",
      body: (
        <>
          <p>
            <strong>Grand Canyon</strong> (+1.3) ranks 29th in the country.{" "}
            <strong>New Mexico</strong> (+0.3) is 50th and <strong>Nevada</strong>{" "}
            (+0.2) is 53rd. All three have won at least as many games as the
            50th-rated team would be expected to win against their schedules.
          </p>
          <p>
            It drops off from there. <strong>UNLV</strong> (117th) and{" "}
            <strong>Wyoming</strong> (118th) are next, and{" "}
            <strong>Air Force</strong> is last at 205th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 996,
          "Table of Mountain West teams ranked by True Win Value with actual and expected records. Grand Canyon 29th nationally at +1.3, New Mexico 50th nationally at +0.3 and Nevada 53rd nationally at +0.2 lead. Air Force 205th nationally at −4.1 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Mountain West tournament",
      heading: "Grand Canyon Is a Coin Flip Against the Field",
      body: (
        <>
          <p>
            <strong>Grand Canyon</strong> wins the Mountain West tournament in 50%
            of simulations, up from 32% on Dec. 5. <strong>Nevada</strong> is at
            21%, <strong>New Mexico</strong> 18% and <strong>Wyoming</strong> 7%.
          </p>
          <p>
            <strong>New Mexico</strong> was as high as 35% on Nov. 20 and{" "}
            <strong>Wyoming</strong> 18% on Dec. 5. <strong>Nevada</strong> peaked
            at 24% last week.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Mountain West team's chance to win the conference tournament over time, with Grand Canyon, Nevada, New Mexico and Wyoming highlighted. Grand Canyon is at 49.8%. Nevada is at 20.7%. New Mexico is at 17.9%. Wyoming is at 7.4%.",
          <>
            Chance to win the Mountain West tournament, from late October to today.
            Other teams as of December 27: <strong>UNLV</strong> 2.7%,{" "}
            <strong>Hawai&apos;i</strong> 0.6%, <strong>San José State</strong>{" "}
            0.5%, <strong>UTEP</strong> 0.2% and <strong>UC Davis</strong> 0.2%.{" "}
            <strong>Air Force</strong> is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Three Teams With an At-Large Path",
      body: (
        <>
          <p>
            <strong>Grand Canyon</strong> makes the NCAA tournament in 84% of
            simulations with an average seed of 10.3. That includes a 34% chance as
            an at-large.
          </p>
          <p>
            <strong>Nevada</strong> (34%) and <strong>New Mexico</strong> (31%) each
            have a 13% to 14% chance as an at-large, and both average close to a
            12-seed when they get in. <strong>Wyoming</strong> (7%) and{" "}
            <strong>UNLV</strong> (3%) would have to win the conference tournament.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1038,
          "Table of Mountain West NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: Grand Canyon 84%, Nevada 34%, New Mexico 31%, Wyoming 7% and UNLV 3%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "seed-ceiling-floor",
      kicker: "Tournament seeding ceiling/floor",
      heading: "Grand Canyon Could Be an 8-Seed",
      body: (
        <>
          <p>
            <strong>Grand Canyon&apos;s</strong> ceiling is an 8-seed and its middle
            outcome is an 11. Its floor is out of the field.
          </p>
          <p>
            <strong>Nevada</strong> and <strong>New Mexico</strong> both top out at
            an 11. In the middle outcome, <strong>Nevada</strong> is in the Next
            Four Out and <strong>New Mexico</strong> is out altogether.{" "}
            <strong>Wyoming&apos;s</strong> ceiling is a 13.
          </p>
        </>
      ),
      figures: [
        fig(
          "07b-ceiling-floor.webp", 1046, 1879,
          "Mountain West NCAA seeding ceilings and floors. Grand Canyon: ceiling 8-seed, floor outside the field. Nevada: ceiling 11-seed, floor outside the field. New Mexico: ceiling 11-seed, floor outside the field. Wyoming: ceiling 13-seed, floor outside the field. Every other team is outside the field even at its ceiling.",
          "The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",
          live("seed"),
          { displayWidth: 560 },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "The Eighth-Best Median, With Three Teams Above 65%",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>Grand Canyon</strong> would win that game 78% of the time, 8th
            among the 32 conferences&apos; best teams. <strong>Nevada</strong> and{" "}
            <strong>New Mexico</strong> are both at 67%.
          </p>
          <p>
            The median Mountain West team is at 37%, also 8th, between the Atlantic
            10 (42%) and WCC (33%). The spread is wide, with{" "}
            <strong>Air Force</strong> at 10% and <strong>UC Davis</strong> at 19%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Mountain West highlighted next to the other top conferences. The Mountain West runs from Grand Canyon at 78% to Air Force at 10%, with a median of 37%.",
          "Each logo is one team. The dashed line is the conference median. Mountain West highlighted, next to the other top 12 conferences by projected NCAA bids.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "1.61 Bids, Near the High for the Season",
      body: (
        <>
          <p>
            The Mountain West opened at 1.42 projected bids, fell to 1.28 on Nov. 23
            and peaked at 1.64 on Dec. 25.
          </p>
          <p>
            Two bids (51%) is now more likely than one (44%). There&apos;s a 5%
            chance of three.
          </p>
          <p>
            <strong>Nevada</strong> has made the biggest difference. It opened with
            an 18% chance to make the field and is at 34%.{" "}
            <strong>New Mexico</strong> is at 31% after getting as high as 57%.
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp", 2372, 1236,
          "Line chart of projected NCAA tournament bids by conference over time, with the Mountain West highlighted and every other conference in gray. The Mountain West goes from 1.4 bids to 1.6.",
          <>
            Projected NCAA bids by conference since late October, Mountain West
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
      heading: "69% Overall, With Two Power-Five Wins",
      body: (
        <>
          <p>
            The Mountain West is 89-40 (69%) in non-conference games, eighth of 32
            conferences and only seven of the wins were against teams from outside
            Division I.
          </p>
          <p>
            It is 2-9 against the power five. <strong>Grand Canyon</strong> beat
            Colorado 79-73 on a neutral floor, and <strong>UNLV</strong> beat
            Stanford 76-68 at home.
          </p>
          <p>
            Every team has a winning record. <strong>Grand Canyon</strong> and{" "}
            <strong>Nevada</strong> are both 11-2, <strong>New Mexico</strong> is
            10-3 and <strong>Wyoming</strong> is 10-4.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 1812,
          "Table of non-conference results by conference, expanded to show each Mountain West team. The Mountain West is 2-9 against power conferences and 87-31 (74%) against everyone else, with an average TWV of −1.99.",
          "Non-conference results against power and non-power opponents, Mountain West expanded by team. Games against other Mountain West teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "New Mexico and Grand Canyon Have Four Each",
      figures: [
        fig(
          "11a-best-wins.webp", 1294, 1016,
          "Table of the Mountain West's ten best wins this season, led by New Mexico's 77-71 home win over Utah State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>New Mexico&apos;s</strong> 77-71 win over Utah State is the
                best of the season. The 50th-rated team would win that game 34.4% of
                the time, even at home. <strong>Grand Canyon&apos;s</strong> 84-78
                win at Memphis is second (45.5%), and <strong>Nevada&apos;s</strong>{" "}
                96-95 win over Saint Mary&apos;s is third (53.4%).{" "}
                <strong>New Mexico</strong> also beat Saint Mary&apos;s by one
                (65.0%).
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1296, 1014,
          "Table of the Mountain West's ten biggest upsets this season, led by Air Force's 107-93 home win over Loyola Chicago",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Air Force</strong> had a 22.1% chance when it beat Loyola
                Chicago 107-93. <strong>New Mexico</strong> was at 26.3% against
                Utah State. Nine of the ten teams are on the list, and{" "}
                <strong>Hawai&apos;i</strong> is on it twice, for beating Seattle
                and winning at Loyola Marymount.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1298, 1010,
          "Table of the Mountain West's ten worst losses this season, led by UC Davis's 75-68 home loss to Alabama State",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>UC Davis</strong> has three of the ten, all at home,
                including the worst: a 75-68 loss to Alabama State that the
                50th-rated team would win 98.9% of the time.{" "}
                <strong>Nevada&apos;s</strong> 73-71 home loss to Utah Valley is the
                only one from the top tier (94.0%).
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 5",
      matchups: [matchup("Nevada", "New Mexico")],
      text: (
        <>
          The teams tied for second. <strong>New Mexico</strong> wins 62% of the
          time at home, and <strong>Nevada</strong> is at the same 62% in the
          rematch on March 6.
        </>
      ),
    },
    {
      date: "Jan 16",
      matchups: [matchup("Grand Canyon", "Nevada")],
      text: (
        <>
          <strong>Grand Canyon&apos;s</strong> first test against one of the other
          two contenders, and it&apos;s close to even: <strong>Nevada</strong> wins
          49% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("Grand Canyon", "New Mexico")],
      text: (
        <>
          A week later, it&apos;s the same story in Albuquerque, where{" "}
          <strong>New Mexico</strong> wins 49% of the time.
        </>
      ),
    },
    {
      date: "Feb 13",
      matchups: [matchup("Nevada", "Grand Canyon")],
      text: (
        <>
          <strong>Nevada&apos;s</strong> trip to <strong>Grand Canyon</strong> comes
          a week after <strong>New Mexico&apos;s</strong>. The{" "}
          <strong>Lopes</strong> win 73% of the time in both.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Mountain West later in the season. Until then,
      the live pages linked under each chart update every day.
    </p>
  ),
};

export default mountainWest20261227;
