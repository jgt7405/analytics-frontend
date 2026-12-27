// State of the CAA, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/caa-2026-12-27.mjs. No
// CWV section: league play starts December 31. No bids-over-time or
// ceiling/floor section: it is a one-bid league in nearly every simulation. If
// the data refreshes before publishing, recapture every figure and update
// every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/caa/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "CAA");

const matchup = matchupBuilder(
  { Towson: "towson.png", UNCW: "uncw.png", Charleston: "charleston.png", "William & Mary": "william_&_mary.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const caa20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "CAA",
  conferenceSlug: "caa",
  date: "2026-12-27",
  title: "UNCW Is Pulling Away, and Five Teams Are Chasing Second",
  dek: "UNCW is 12-1 and at a season high to finish first. Charleston was nearly even with the Seahawks in mid-November and Towson was closing in 10 days ago, but both have fallen back.",
  description:
    "Where every CAA basketball team stands on December 27, 2026, before league play starts, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "Campbell", "Charleston", "Drexel", "Elon", "Hampton", "Hofstra", "Monmouth",
    "North Carolina A&T", "Northeastern", "Stony Brook", "Towson", "UNCW",
    "William & Mary",
  ],
  stats: [
    {
      value: "79%",
      label: "UNCW finishes first",
      note: "ties included; its highest of the season, up from 53% on Nov. 19",
    },
    {
      value: "50%",
      label: "UNCW wins the conference tournament",
      note: "Towson (12%) and Charleston (11%) are next",
    },
    {
      value: "1.4",
      label: "Projected wins separating 2nd place from 6th",
      note: "Charleston at 11.3, Campbell at 9.9",
    },
    {
      value: "50%",
      label: "Non-conference win percentage",
      note: "88-87; 1-27 against the power five",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "UNCW Has a Three-Win Cushion",
      body: (
        <>
          <p>
            <strong>UNCW</strong> is projected to win 14.3 of 18 league games, three
            more than anyone else.
          </p>
          <p>
            The Life of the Party tier has five teams: <strong>Charleston</strong>{" "}
            (11.3), <strong>Towson</strong> (11.2), <strong>Stony Brook</strong>{" "}
            (10.6), <strong>William &amp; Mary</strong> (10.4) and{" "}
            <strong>Campbell</strong> (9.9). Each finishes first in between 4% and
            12% of simulations.
          </p>
          <p>
            <strong>Northeastern</strong>, <strong>Elon</strong>,{" "}
            <strong>Hofstra</strong> and <strong>Drexel</strong> are between 7.4 and
            8.8 wins. <strong>Monmouth</strong> (6.6),{" "}
            <strong>North Carolina A&amp;T</strong> (5.6) and{" "}
            <strong>Hampton</strong> (4.3) have already Called an Uber.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1780, 1142,
          "Box-and-whisker chart of projected CAA conference wins, with teams boxed into four tiers: The Host (UNCW), Life of the Party (Charleston, Towson, Stony Brook, William & Mary, Campbell), Guarding the Chips (Northeastern, Elon, Hofstra, Drexel) and Called an Uber (Monmouth, North Carolina A&T, Hampton). Projected wins run from 14.3 for UNCW to 4.3 for Hampton.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { wide: true },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "Charleston Caught Up, Then Lost Four Times in Three Weeks",
      body: (
        <>
          <p>
            <strong>UNCW</strong> has led all season, but it was close once. The{" "}
            <strong>Seahawks</strong> opened at 67% to finish first and fell to a
            low of 53% on Nov. 19, the day after a 115-114 loss at LIU.{" "}
            <strong>Charleston</strong> was at 47% that morning.
          </p>
          <p>
            Then <strong>Charleston</strong> lost at Drake, at Charlotte and at home
            to Davidson. Each loss cost about 10 points, there was a loss to UTEP in
            between, and the <strong>Cougars</strong> were down to 19% by Dec. 7.
            They&apos;re at 12% now.
          </p>
          <p>
            <strong>Towson</strong> had its turn next. The <strong>Tigers</strong>{" "}
            peaked at 28% on Dec. 17, then lost to George Mason and UCF in four days
            and dropped to 10%. <strong>UNCW</strong> beat Radford 92-64 in the same
            stretch and hasn&apos;t lost since LIU.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2391, 1236,
          "Line chart of each CAA team's projected average finish from late October to December 27, with the same four tiers labeled at the right: The Host (UNCW), Life of the Party (Charleston, Towson, Stony Brook, William & Mary, Campbell), Guarding the Chips (Northeastern, Elon, Hofstra, Drexel) and Called an Uber (Monmouth, North Carolina A&T, Hampton)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each CAA team's chance to finish first, from late October to December 27, with UNCW, Charleston and Towson highlighted. UNCW opens at 67%, peaks at 79% on December 27 and is at 79.2% now. Charleston opens at 24%, peaks at 47% on November 19 and is at 11.9% now. Towson opens at 4%, peaks at 28% on December 17 and is at 9.8% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other ten teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Northeastern and Campbell Rise While Hampton and Monmouth Fall Seven Spots",
      body: (
        <>
          <p>
            <strong>Northeastern</strong> has climbed five spots since November 1,
            from 12th to 7th. <strong>Stony Brook</strong>,{" "}
            <strong>William &amp; Mary</strong> and <strong>Campbell</strong> have
            each moved up four.
          </p>
          <p>
            <strong>Hampton</strong> and <strong>Monmouth</strong> have both dropped
            seven spots, <strong>Hampton</strong> from 6th to last and{" "}
            <strong>Monmouth</strong> from 4th to 11th. <strong>Hofstra</strong> has
            fallen six, from 3rd to 9th.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1348,
          "Grid of team logos showing the projected CAA order on five dates from November 1 to December 27. UNCW is 1st now. Northeastern rises from 12th to 7th; Monmouth falls from 4th to 11th.",
          "Projected order of finish on each date, best (1) to worst (13).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "UNCW Has to Play Charleston and Towson Twice",
      body: (
        <>
          <p>
            Each team plays 18 league games: six opponents twice and the other six
            once. An average CAA team would win 9.1 games with{" "}
            <strong>UNCW&apos;s</strong> schedule, right in the middle of the
            league, even though the <strong>Seahawks</strong> don&apos;t have to
            play themselves. They see <strong>Charleston</strong>,{" "}
            <strong>Towson</strong>, <strong>William &amp; Mary</strong> and{" "}
            <strong>Campbell</strong> twice each.
          </p>
          <p>
            <strong>Stony Brook</strong> has the easiest schedule (9.4), and it
            plays <strong>UNCW</strong>, <strong>Charleston</strong> and{" "}
            <strong>Towson</strong> once each. <strong>Campbell</strong> and{" "}
            <strong>North Carolina A&amp;T</strong> have the hardest (8.7).
          </p>
          <p>
            The toughest trip is to <strong>UNCW</strong>, where an average CAA team
            would win 13% of the time. <strong>Towson</strong> and{" "}
            <strong>Charleston</strong> are next at 27%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1184,
          "Table of CAA schedule difficulty: expected wins for an average conference team and games by win-probability bucket. Stony Brook has the easiest schedule at 9.4 expected wins and Campbell the hardest at 8.7.",
          "Expected wins for an average CAA team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "UNCW Is 63rd, and Nobody Else Is in the Top 130",
      body: (
        <>
          <p>
            <strong>UNCW</strong> is 12-1, almost exactly the record the 50th-rated
            team would be expected to have against the same schedule. At −0.2, the{" "}
            <strong>Seahawks</strong> rank 63rd nationally.
          </p>
          <p>
            <strong>William &amp; Mary</strong> (131st) and{" "}
            <strong>Stony Brook</strong> (141st) have the next-best résumés, ahead
            of <strong>Charleston</strong> (215th), which is projected to finish
            above both of them.
          </p>
          <p>
            <strong>Monmouth</strong> is 2-12 and ranks 356th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1206,
          "Table of CAA teams ranked by True Win Value with actual and expected records. UNCW 63rd nationally at −0.2, William & Mary 131st nationally at −2.4 and Stony Brook 141st nationally at −2.7 lead. Monmouth 356th nationally at −8.3 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "CAA tournament",
      heading: "UNCW Wins the Tournament Half the Time",
      body: (
        <>
          <p>
            <strong>UNCW</strong> wins the CAA tournament in 50% of simulations, up
            from 42% on opening day. The <strong>Seahawks</strong> were at a low of
            34% on Dec. 1.
          </p>
          <p>
            <strong>Towson</strong> (12%), <strong>Charleston</strong> (11%),{" "}
            <strong>William &amp; Mary</strong> (9%), <strong>Stony Brook</strong>{" "}
            (6%) and <strong>Campbell</strong> (5%) split most of the rest.{" "}
            <strong>Hofstra</strong> opened as the third choice at 16% and is down
            to 1%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each CAA team's chance to win the conference tournament over time, with UNCW, Charleston and Towson highlighted. UNCW is at 50.1%. Charleston is at 10.8%. Towson is at 11.5%.",
          <>
            Chance to win the CAA tournament, from late October to today. Other
            teams as of December 27: <strong>William &amp; Mary</strong> 8.9%,{" "}
            <strong>Stony Brook</strong> 6.2%, <strong>Campbell</strong> 5.3%,{" "}
            <strong>Northeastern</strong> 2.7%, <strong>Elon</strong> 2.3%,{" "}
            <strong>Hofstra</strong> 1.4%, <strong>Drexel</strong> 0.4%,{" "}
            <strong>Monmouth</strong> 0.3% and{" "}
            <strong>North Carolina A&amp;T</strong> 0.1%. <strong>Hampton</strong>{" "}
            is at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "UNCW Could Be a 13-Seed, and the Others Probably a 15",
      body: (
        <>
          <p>
            The CAA gets one bid in 99.7% of simulations. A 13-seed is the most
            likely result (32%), with a 15 (31%) almost as common, then a 14 (20%).
          </p>
          <p>
            The split comes down to who wins. <strong>UNCW</strong> averages a 13.1
            seed when it makes the field. <strong>Charleston</strong> and{" "}
            <strong>Towson</strong> average a 14.8, and every other team is close to
            a 15 or worse.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2388, 1248,
          "Table of CAA NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: UNCW 50%, Towson 12%, Charleston 11%, William & Mary 9% and Stony Brook 6%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "UNCW Is a Coin Flip Against the 100th-Rated Team",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>UNCW</strong> would win that game 50% of the time, 15th among
            the 32 conferences&apos; best teams. The <strong>Seahawks</strong> are
            rated 102nd in the country, so that&apos;s about what you&apos;d expect.
          </p>
          <p>
            <strong>Charleston</strong> and <strong>Towson</strong> are next at 28%.
            The median CAA team is at 18%, 15th of 32 conferences and a hair ahead
            of the Big West. <strong>Hampton</strong> is lowest at 6%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, CAA highlighted next to the 11 conferences closest to it. The CAA runs from UNCW at 50% to Hampton at 6%, with a median of 18%.",
          "Each logo is one team. The dashed line is the conference median. CAA highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "Campbell Has the Only Power-Five Win",
      body: (
        <>
          <p>
            The CAA is 88-87 (50%) in non-conference games, 20th of 32 conferences.
            Twenty of the wins came against teams from outside Division I.
          </p>
          <p>
            It is 1-27 against the power five, including 0-12 against the ACC. The
            one win is <strong>Campbell&apos;s</strong>, 80-70 at Kansas State on
            Nov. 20.
          </p>
          <p>
            <strong>UNCW</strong> (12-1) didn&apos;t play a power-five team.{" "}
            <strong>Stony Brook</strong> (10-4) and{" "}
            <strong>William &amp; Mary</strong> (9-5) have the next-best records,
            and <strong>Monmouth</strong> (2-12) has the worst.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3472,
          "Table of non-conference results by conference, expanded to show each CAA team. The CAA is 1-27 against power conferences and 87-60 (59%) against everyone else, with an average TWV of −4.34.",
          "Non-conference results against power and non-power opponents, CAA expanded by team. Games against other CAA teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "Campbell's Win at Kansas State Leads a List of Road Wins",
      figures: [
        fig(
          "11a-best-wins.webp", 1297, 1016,
          "Table of the CAA's ten best wins this season, led by Campbell's 80-70 road win over Kansas State",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Campbell&apos;s</strong> 80-70 win at Kansas State is the
                best of the season: the 50th-rated team would win that game 69.3% of
                the time. <strong>William &amp; Mary</strong> is second for beating
                Richmond 96-87 on the road (76.2%). Seven of the ten are road wins.{" "}
                <strong>Charleston</strong> and <strong>Elon</strong> have two each.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1293, 1018,
          "Table of the CAA's ten biggest upsets this season, led by Campbell's 80-70 road win over Kansas State",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Campbell</strong> also has the biggest upset, with a 19.1%
                chance at Kansas State. <strong>Drexel</strong> is next for its
                75-64 win over Saint Joseph&apos;s (25.9%). Eight of the ten are on
                the best-wins list, too. The exceptions are{" "}
                <strong>Northeastern&apos;s</strong> win at Vermont (40.7%) and{" "}
                <strong>Monmouth&apos;s</strong> over Cornell (42.7%).
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1294, 1011,
          "Table of the CAA's ten worst losses this season, led by Hofstra's 72-68 home loss to Bucknell",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Hofstra</strong> has three of the ten, including the worst,
                a 72-68 home loss to Bucknell that the 50th-rated team would win
                98.4% of the time. <strong>Hampton</strong> and{" "}
                <strong>Monmouth</strong> have two each. None of the top five teams
                in the projections is on the list.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 16",
      matchups: [matchup("Towson", "UNCW")],
      text: (
        <>
          <strong>Towson&apos;s</strong> first shot at the favorite.{" "}
          <strong>UNCW</strong> wins 80% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 18",
      matchups: [matchup("Towson", "Charleston")],
      text: (
        <>
          Two days later, <strong>Towson</strong> plays its closest competition for
          second. <strong>Charleston</strong> wins 62% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 4",
      matchups: [matchup("UNCW", "William & Mary")],
      text: (
        <>
          <strong>William &amp; Mary</strong> has the league&apos;s best résumé
          after <strong>UNCW&apos;s</strong>. The <strong>Tribe</strong> wins 36% of
          the time at home.
        </>
      ),
    },
    {
      date: "Feb 27",
      matchups: [matchup("UNCW", "Charleston")],
      text: (
        <>
          <strong>UNCW&apos;s</strong> trip to <strong>Charleston</strong> comes in
          the last week of February. The <strong>Cougars</strong> win 39% of the
          time at home, compared with 20% in Wilmington on Jan. 28.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the CAA later in the season. Until then, the live
      pages linked under each chart update every day.
    </p>
  ),
};

export default caa20261227;
