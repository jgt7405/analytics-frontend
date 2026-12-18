// State of the Big East, December 18, 2026. Numbers and images are as of
// that morning's projections (1,000 simulated seasons); they are not updated.

import TierLabel from "@/components/features/datadesk/TierLabel";
import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot, SnapshotFigure } from "../types";

const IMG = "/datadesk/basketball/conference-snapshot/big-east/2026-12-18";
const live = (slug: string) =>
  conferencePagePath("basketball", slug, "Big East");

const fig = (
  file: string,
  width: number,
  height: number,
  alt: string,
  caption: SnapshotFigure["caption"],
  livePath: string,
  opts: { wide?: boolean; mobile?: [string, number, number] } = {},
): SnapshotFigure => ({
  src: `${IMG}/${file}`,
  width,
  height,
  alt,
  caption,
  livePath,
  wide: opts.wide,
  mobile: opts.mobile && {
    src: `${IMG}/${opts.mobile[0]}`,
    width: opts.mobile[1],
    height: opts.mobile[2],
  },
});

const bigEast20261218: ConferenceSnapshot = {
  sport: "basketball",
  conference: "Big East",
  conferenceSlug: "big-east",
  date: "2026-12-18",
  title: "State of the Big East",
  dek: "Two heavyweights, one coin flip at the top, and a crowded middle where five teams are fighting over the same few NCAA tournament spots.",
  description:
    "Where every Big East basketball team stands on December 18, 2026, and where 1,000 simulated seasons say they're headed: projected wins, standings, title odds, NCAA seeds, TWV and the season's best wins and worst losses.",
  stats: [
    {
      value: "6.0",
      label: "Projected NCAA bids",
      note: "5th most of any conference",
    },
    {
      value: "50/50",
      label: "St. John's vs. UConn",
      note: "for first place, ties included",
    },
    {
      value: "11-1",
      label: "Seton Hall's record",
      note: "bid odds up from 10% to 61%",
    },
    {
      value: "93% → 40%",
      label: "Villanova's bid odds",
      note: "since the season opened",
    },
  ],
  intro: (
    <>
      <p>
        Conference play has barely started. Providence is 1-0, Butler is 0-1,
        and everyone else is still unbeaten in league games. But the
        non-conference season has said a lot, and the model has listened.
      </p>
      <p>
        Here&apos;s the Big East as our projections see it on December 18: who
        has played their way up, who has slipped, and what the next three months
        are likely to look like.
      </p>
    </>
  ),
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "Two favorites, a spoiler and a five-team brawl",
      body: (
        <>
          <p>
            Group the projections and the league sorts itself into five tiers.
          </p>
          <p>
            <TierLabel tone="navy">Title or Bust</TierLabel>
            <strong>St. John&apos;s</strong> (15.0 projected conference wins)
            and <strong>UConn</strong> (14.9) are a level above everyone else.
            Their boxes barely overlap with anyone else&apos;s, and both project
            to win 23 to 25 games overall. For these two, anything short of a
            Big East title is a letdown.
          </p>
          <p>
            <TierLabel tone="darkTeal">The Spoiler</TierLabel>
            <strong>Marquette</strong> (13.2) is the clear third, and the only
            other team with a real shot at first place: about one in six,
            counting ties.
          </p>
          <p>
            <TierLabel tone="teal">Handle With Care</TierLabel>
            <strong>Creighton</strong> (10.9) projects fourth, but it has the
            league&apos;s best TWV and four of its ten best wins. Nobody above
            it wants this matchup in March.
          </p>
          <p>
            <TierLabel tone="darkTeal">Bubble Battle</TierLabel>
            <strong>Providence</strong>, <strong>Xavier</strong>,{" "}
            <strong>Villanova</strong>, <strong>Seton Hall</strong> and{" "}
            <strong>DePaul</strong> are separated by just 1.2 projected wins,
            and their ranges overlap almost completely. Add up their NCAA
            chances and it comes to about two bids for five teams. One good week
            can move any of them three spots.
          </p>
          <p>
            <TierLabel tone="gray">Playing for Pride</TierLabel>
            <strong>Georgetown</strong> (6.1) and <strong>Butler</strong> (5.7)
            bring up the rear, with NCAA chances of 5% and under 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp",
          2040,
          1298,
          "Box-and-whisker chart of projected Big East conference wins, with teams boxed into five tiers: Title or Bust (St. John's, UConn), The Spoiler (Marquette), Handle With Care (Creighton), Bubble Battle (Providence, Xavier, Villanova, Seton Hall, DePaul) and Playing for Pride (Georgetown, Butler)",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles. Tier labels are ours.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "How we got here",
      heading: "Villanova's slide and Marquette's climb",
      body: (
        <>
          <p>
            The lines tell the story of the first seven weeks. On opening day,{" "}
            <strong>Villanova</strong> projected to finish 3.8th on average.
            Today it&apos;s 6.7th, the biggest fall in the league.{" "}
            <strong>Marquette</strong> went the other way, from 4.0 to 2.8, and
            has pulled clear of the pack.
          </p>
          <p>
            Lower down, <strong>Seton Hall</strong> (8.5 to 6.9) and{" "}
            <strong>DePaul</strong> (8.0 to 7.0) have climbed out of the bottom
            third, while <strong>Georgetown</strong> has drifted from 8.1 to
            9.1. At the top, St. John&apos;s dipped as low as 3.2 in early
            November before surging past UConn.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-history.webp",
          2040,
          1562,
          "Line chart of each Big East team's projected average finish from late October to December 18",
          "Projected average finish over time. Lower is better.",
          live("standings"),
          { mobile: ["02-rankings-history-mobile.webp", 1278, 2271] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "The order, then and now",
      body: (
        <p>
          The same shifts, as a ranking. UConn held the top spot on November 1
          and November 15; St. John&apos;s has led every snapshot since December
          1. Villanova went from 3rd to 5th to 7th. Seton Hall moved up from
          10th to 8th. And Butler hasn&apos;t moved at all: 11th in every
          column.
        </p>
      ),
      figures: [
        fig(
          "03-standings-progression.webp",
          2040,
          1594,
          "Grid of team logos showing the projected Big East order on five dates from November 1 to December 18",
          "Projected order of finish on each date, best (1) to worst (11).",
          live("standings"),
          { wide: true },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "The schedule won't decide this one",
      body: (
        <>
          <p>
            How many games would an average Big East team win against each
            team&apos;s conference schedule? The spread is less than one win:
            10.5 for the easiest schedules and 9.6 for the hardest.
          </p>
          <p>
            The two easiest belong to UConn and St. John&apos;s, for the
            simplest reason: neither has to play itself. Butler (9.6) and
            Georgetown (9.7) draw the toughest slates. In a league this
            balanced, how teams play will matter far more than who they play.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp",
          2040,
          1088,
          "Table of Big East schedule difficulty: expected wins for an average conference team and games by win-probability bucket",
          "Expected wins for an average Big East team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "Who has earned it so far",
      body: (
        <>
          <p>
            TWV compares a team&apos;s actual record with what the 50th-best
            team in the country would be expected to do against the same
            schedule. By that measure, <strong>Creighton</strong> and{" "}
            <strong>St. John&apos;s</strong> (+2.0 each) have the league&apos;s
            best résumés, both in the national top 20. Creighton&apos;s 9-3 came
            against a schedule where a typical bubble team goes 7-5.
          </p>
          <p>
            <strong>Seton Hall</strong> (+1.7, 11-1) and <strong>UConn</strong>{" "}
            (+1.6) aren&apos;t far behind. The surprise is{" "}
            <strong>Marquette</strong>: third in the projections, but -0.7 in
            TWV (76th nationally). The model rates the Golden Eagles highly;
            their results haven&apos;t caught up yet.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp",
          2040,
          1110,
          "Table of Big East teams ranked by True Win Value with actual and expected records",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule.",
          live("twv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Big East tournament",
      heading: "Madison Square Garden, two favorites",
      body: (
        <>
          <p>
            <strong>UConn</strong> (34.8%) and <strong>St. John&apos;s</strong>{" "}
            (32.5%) win the Big East tournament in two of every three
            simulations. UConn peaked at 49% in mid-November; St. John&apos;s
            bottomed out under 15% on November 8, then went on a run of big
            wins.
          </p>
          <p>
            <strong>Marquette</strong> has nearly doubled its chances since
            opening day (9.4% to 16.3%), and <strong>Creighton</strong> sits at
            6.9%. The other seven teams share the last 9.5%. A March surprise
            isn&apos;t impossible, but the model doesn&apos;t expect one.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp",
          2040,
          1632,
          "Line chart of each Big East team's chance to win the conference tournament over time",
          "Chance to win the Big East tournament, from late October to today.",
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1278, 2376] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "Two locks, two near-locks, and the bubble",
      body: (
        <>
          <p>
            UConn and St. John&apos;s make the field in every simulation, with
            average seeds of 3.8 and 3.9. Each reaches a 1-seed about one time
            in twenty, so there&apos;s room to climb. Creighton (93%) and
            Marquette (92%) are close behind, projected in the 7-to-9-seed
            range.
          </p>
          <p>
            After that, it&apos;s the bubble. <strong>Seton Hall</strong> (61%),{" "}
            <strong>Xavier</strong> (44%), <strong>Villanova</strong> (40%) and{" "}
            <strong>Providence</strong> (39%) all hover around a coin flip, and
            DePaul (21%) has a real path. Expect the league&apos;s middle to
            settle a lot of Selection Sunday arguments.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp",
          2200,
          969,
          "Table of Big East NCAA tournament seed probabilities, bid chances and bid type for each team",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "No soft spots",
      body: (
        <>
          <p>
            How often would each team beat the 100th-rated team in the country
            on a neutral floor? Here&apos;s every Big East team next to the
            other top conferences (muted).
          </p>
          <p>
            The Big East&apos;s lane is tight and high. Even its 11th-best team
            wins that game about 59% of the time, matched only by the SEC&apos;s
            weakest team. The Big 12, Big Ten and ACC each have teams below 35%.
            The other side of it: the Big East&apos;s best (92%) doesn&apos;t
            reach the Big Ten&apos;s top (98%). This is a deep league without a
            juggernaut.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp",
          2200,
          1403,
          "Chart of each team's chance to beat the 100th-rated team, Big East first, other top conferences muted",
          "Each logo is one team. The dashed line is the conference median. Big East highlighted; the other top 10 conferences muted.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "bids",
      kicker: "NCAA bids over time",
      heading: "Steady at six",
      body: (
        <>
          <p>
            The Big East projected 6.0 NCAA bids on opening day, and it projects
            6.0 now. It dipped to 5.4 in mid-November and touched 6.4 on
            Thanksgiving, but it has never strayed far.
          </p>
          <p>
            Six is the most likely outcome (46% of simulations), with five (25%)
            and seven (22%) close behind. That puts the Big East fifth
            nationally, behind the SEC (11.2), Big 12 (10.7), Big Ten (8.8) and
            ACC (8.5), and well ahead of the Pac-12 (3.3).
          </p>
        </>
      ),
      figures: [
        fig(
          "09-bid-trends.webp",
          2200,
          1226,
          "Line chart of projected NCAA tournament bids by conference over time, with the Big East highlighted",
          "Projected NCAA bids by conference since late October, Big East highlighted.",
          "/basketball/conf-data/",
          { mobile: ["09-bid-trends-mobile.webp", 1278, 2112] },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Taking care of business",
      body: (
        <>
          <p>
            Against non-power opponents, the Big East went 69-3. Against power
            conferences it&apos;s 25-30, a 46% win rate against schedules where
            a bubble-level team would win 42%. That&apos;s +0.15 TWV per team:
            solid, not spectacular.
          </p>
          <p>
            <strong>Seton Hall</strong> (4-1 vs. power teams),{" "}
            <strong>St. John&apos;s</strong> (4-2) and <strong>UConn</strong>{" "}
            (3-3 against a brutal slate) carried the league.{" "}
            <strong>Butler</strong> (0-3), <strong>Providence</strong> (1-3) and{" "}
            <strong>Marquette</strong> (2-4) are the teams that could have used
            one more big win.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp",
          2200,
          2053,
          "Table of non-conference results by conference, expanded to show each Big East team",
          "Non-conference results against power and non-power opponents, Big East expanded by team. Games against other Big East teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "The games that built the résumés",
      body: (
        <>
          <p>
            <strong>UConn&apos;s</strong> 84-77 win over Kansas on December 12
            is the league&apos;s best win: a bubble-level team would win that
            game just 20% of the time. St. John&apos;s owns the next two, over
            Iowa State and Arizona.
          </p>
          <p>
            <strong>Creighton</strong> is all over these lists. The Bluejays
            have four of the league&apos;s ten best wins, including Gonzaga
            twice and a 99-73 rout of Michigan, and four of its ten biggest
            upsets.
          </p>
        </>
      ),
      figures: [
        fig(
          "11a-best-wins.webp",
          1336,
          1052,
          "Table of the Big East's ten best wins this season",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          { wide: true },
        ),
        fig(
          "11b-upsets.webp",
          1336,
          1052,
          "Table of the Big East's ten biggest upsets this season",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          { wide: true },
        ),
        fig(
          "11c-worst-losses.webp",
          1336,
          1052,
          "Table of the Big East's ten worst losses this season",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          { wide: true },
        ),
      ],
      after: (
        <p>
          The worst loss belongs to <strong>Providence</strong>: 75-71 at Rhode
          Island, a game a bubble team wins 74% of the time. With bid odds at
          39%, that&apos;s one the Friars may want back in March.
        </p>
      ),
    },
  ],
  watch: [
    {
      date: "Dec 19",
      text: (
        <>
          Creighton at Villanova and Marquette at Xavier: two bubble-shaping
          games on the first full night of league play.
        </>
      ),
    },
    {
      date: "Dec 31",
      text: <>Creighton at Marquette: the 3-vs-4 game in the projections.</>,
    },
    {
      date: "Jan 29",
      text: (
        <>St. John&apos;s at UConn: the first meeting of the co-favorites.</>
      ),
    },
    {
      date: "Mar 2",
      text: (
        <>
          UConn at St. John&apos;s: the regular-season finale, and quite
          possibly the title game.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Big East later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default bigEast20261218;
