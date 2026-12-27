// State of the Southland, December 27, 2026. Numbers and images are from the
// December 27 projections (1,000 simulated seasons); figures come from
// scripts/datadesk/capture.mjs with scripts/datadesk/southland-2026-12-27.mjs.
// No bids-over-time or ceiling/floor section: it is a one-bid league in nearly
// every simulation. If the data refreshes before publishing, recapture every
// figure and update every number here.

import { conferencePagePath } from "@/lib/conference-pages";
import type { ConferenceSnapshot } from "../types";
import { figureBuilder, matchupBuilder } from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/southland/2026-12-27";
const live = (slug: string) => conferencePagePath("basketball", slug, "Southland");

const matchup = matchupBuilder(
  { "Stephen F. Austin": "stephen_f._austin.png", McNeese: "mcneese_state.png", "Texas A&M-Corpus Christi": "texas_a&m-corpus_christi.png" },
  live("schedule"),
);

const fig = figureBuilder(IMG);

const southland20261227: ConferenceSnapshot = {
  draft: false,
  sport: "basketball",
  conference: "Southland",
  conferenceSlug: "southland",
  date: "2026-12-27",
  title: "McNeese Is at 95%, and the Race for Second Has Six Teams",
  dek: "McNeese is 11-2, 4-0 in the league and projected to win four more games than anyone else. Second through seventh are separated by 2.4 projected wins.",
  description:
    "Where every Southland basketball team stands on December 27, 2026, three to four games into league play, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses.",
  teams: [
    "East Texas A&M", "Houston Christian", "Incarnate Word", "Lamar",
    "LSU New Orleans", "McNeese", "Nicholls", "Northwestern State",
    "Southeastern Louisiana", "Stephen F. Austin", "Texas A&M-Corpus Christi",
    "UTRGV",
  ],
  stats: [
    {
      value: "95%",
      label: "McNeese finishes first",
      note: "ties included; it was down to 68% on Nov. 30",
    },
    {
      value: "4.2",
      label: "Projected wins between 1st and 2nd",
      note: "McNeese at 18.9 of 22, Texas A&M-Corpus Christi at 14.7",
    },
    {
      value: "4-0",
      label: "Texas A&M-Corpus Christi in league play",
      note: "tied with McNeese for the best CWV at +1.90",
    },
    {
      value: "59%",
      label: "McNeese wins the conference tournament",
      note: "Stephen F. Austin is next at 16%",
    },
  ],
  sections: [
    {
      id: "wins",
      kicker: "Projected conference wins",
      heading: "McNeese, Then Six Teams Chasing Second",
      body: (
        <>
          <p>
            <strong>McNeese</strong> is projected to win 18.9 of 22 league games.{" "}
            <strong>Texas A&amp;M-Corpus Christi</strong> (14.7) and{" "}
            <strong>Stephen F. Austin</strong> (14.3) are next.
          </p>
          <p>
            Four more teams are Hanging On for Dear Life with them:{" "}
            <strong>Lamar</strong> (13.3), <strong>Northwestern State</strong>{" "}
            (12.8), <strong>Houston Christian</strong> (12.7) and{" "}
            <strong>UTRGV</strong> (12.3). <strong>Southeastern Louisiana</strong>{" "}
            is by itself at 10.0.
          </p>
          <p>
            <strong>East Texas A&amp;M</strong> (6.3),{" "}
            <strong>Incarnate Word</strong> (5.7), <strong>LSU New Orleans</strong>{" "}
            (5.5) and <strong>Nicholls</strong> (5.4) are at the bottom.
          </p>
        </>
      ),
      figures: [
        fig(
          "01-wins-tiers.webp", 1651, 1151,
          "Box-and-whisker chart of projected Southland conference wins, with teams boxed into four tiers: Big Hat (McNeese), Hanging On for Dear Life (Texas A&M-Corpus Christi, Stephen F. Austin, Lamar, Northwestern State, Houston Christian, UTRGV), Thrown (Southeastern Louisiana) and Rodeo Clowns (East Texas A&M, Incarnate Word, LSU New Orleans, Nicholls). Projected wins run from 18.9 for McNeese to 5.4 for Nicholls.",
          "Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",
          live("wins"),
          { displayWidth: 825 },
        ),
      ],
    },
    {
      id: "rankings-history",
      kicker: "Projected finish over time",
      heading: "The Challengers Beat Each Other",
      body: (
        <>
          <p>
            <strong>McNeese</strong> opened at 89% and has never lost the lead, but
            it dipped to 68% on Nov. 30, eight days after a 95-69 loss at Texas
            State.
          </p>
          <p>
            <strong>Stephen F. Austin</strong> was the closest challenger at 34% on
            Dec. 11. The <strong>Lumberjacks</strong> have lost three straight
            since, including league games at <strong>UTRGV</strong> and{" "}
            <strong>Texas A&amp;M-Corpus Christi</strong>, and are at a season low
            of 4%. <strong>Lamar</strong> got to 17% on Dec. 4 and dropped to 5%
            after a one-point home loss to <strong>Northwestern State</strong> the
            next day.
          </p>
          <p>
            <strong>McNeese</strong> hasn&apos;t lost since Texas State, and{" "}
            <strong>Texas A&amp;M-Corpus Christi</strong> (6%) is now the
            next-closest team.
          </p>
        </>
      ),
      figures: [
        fig(
          "02-rankings-tiers.webp", 2459, 1234,
          "Line chart of each Southland team's projected average finish from late October to December 27, with the same four tiers labeled at the right: Big Hat (McNeese), Hanging On for Dear Life (Texas A&M-Corpus Christi, Stephen F. Austin, Lamar, Northwestern State, Houston Christian, UTRGV), Thrown (Southeastern Louisiana) and Rodeo Clowns (East Texas A&M, Incarnate Word, LSU New Orleans, Nicholls)",
          "Projected average finish over time.",
          live("standings"),
          { wide: true },
        ),
        fig(
          "02-first-place-history.webp", 2442, 1235,
          "Line chart of each Southland team's chance to finish first, from late October to December 27, with McNeese, Texas A&M-Corpus Christi and Stephen F. Austin highlighted. McNeese opens at 89%, peaks at 95% on November 17 and is at 94.5% now. Texas A&M-Corpus Christi opens at 1%, peaks at 8% on December 11 and is at 6.3% now. Stephen F. Austin opens at 19%, peaks at 34% on December 11 and is at 3.8% now.",
          "Chance to finish first, ties included, from late October to today. The gray lines are the other nine teams.",
          live("standings"),
          { mobile: ["02-first-place-history-mobile.webp", 1121, 1592] },
        ),
      ],
    },
    {
      id: "standings-progression",
      kicker: "Projected standings",
      heading: "Northwestern State Climbs Five Spots",
      body: (
        <>
          <p>
            <strong>Northwestern State</strong> was projected 10th on November 1 and
            is now 5th. <strong>East Texas A&amp;M</strong> has climbed three, from
            12th to 9th.
          </p>
          <p>
            <strong>LSU New Orleans</strong> has dropped the most, from 5th to 11th.{" "}
            <strong>Nicholls</strong> is down three, from 9th to 12th.{" "}
            <strong>McNeese</strong> has been 1st on every date.
          </p>
        </>
      ),
      figures: [
        fig(
          "03-standings-progression.webp", 1074, 1265,
          "Grid of team logos showing the projected Southland order on five dates from November 1 to December 27. McNeese is 1st now. Northwestern State rises from 10th to 5th; LSU New Orleans falls from 5th to 11th.",
          "Projected order of finish on each date, best (1) to worst (12).",
          live("standings"),
          { displayWidth: 640 },
        ),
      ],
    },
    {
      id: "schedule",
      kicker: "Schedule difficulty",
      heading: "Everybody Plays Everybody Twice",
      body: (
        <>
          <p>
            Each of the twelve teams plays the other eleven at home and on the road.{" "}
            <strong>McNeese</strong> has the easiest schedule because it
            doesn&apos;t have to play itself: an average Southland team would win
            11.7 of 22 games with it, compared with 10.5 with{" "}
            <strong>Nicholls&apos;</strong> schedule.
          </p>
          <p>
            That average team would win at <strong>McNeese</strong> 10% of the time
            and at <strong>Stephen F. Austin</strong> 20%. Hosting{" "}
            <strong>McNeese</strong> is next at 23%.
          </p>
        </>
      ),
      figures: [
        fig(
          "04-schedule-difficulty.webp", 1236, 1122,
          "Table of Southland schedule difficulty: expected wins for an average conference team and games by win-probability bucket. McNeese has the easiest schedule at 11.7 expected wins and Nicholls the hardest at 10.5.",
          "Expected wins for an average Southland team playing each schedule, and how many games fall in each win-probability range.",
          live("schedule"),
          { wide: true, displayWidth: 760 },
        ),
      ],
    },
    {
      id: "cwv",
      kicker: "Conference Win Value",
      heading: "Two 4-0 Teams, Tied at +1.90",
      body: (
        <>
          <p>
            <strong>McNeese</strong> and{" "}
            <strong>Texas A&amp;M-Corpus Christi</strong> are both 4-0 and both at
            +1.90. <strong>McNeese&apos;s</strong> wins include a 73-70 game at{" "}
            <strong>Northwestern State</strong>. The <strong>Islanders</strong> beat{" "}
            <strong>Lamar</strong> and <strong>Stephen F. Austin</strong> at home on
            Dec. 19 and 21.
          </p>
          <p>
            <strong>UTRGV</strong> (+0.86) and{" "}
            <strong>Southeastern Louisiana</strong> (+0.74) are 3-1, and{" "}
            <strong>Northwestern State</strong> (+0.81) is 2-1 with a win at{" "}
            <strong>Lamar</strong>.
          </p>
          <p>
            <strong>LSU New Orleans</strong> is 0-4 and last at −2.09.{" "}
            <strong>Stephen F. Austin</strong> is 1-2 (−0.37).
          </p>
        </>
      ),
      figures: [
        fig(
          "05b-cwv.webp", 1630, 2446,
          "Table of Southland teams by Conference Win Value, with every league game colored by difficulty. McNeese leads at +1.90 (4-0) and LSU New Orleans is last at −2.09 (0-4).",
          "CWV: league wins above (or below) what a .500 Southland team would be expected to have against the same games so far.",
          live("cwv"),
          { wide: true },
        ),
      ],
    },
    {
      id: "twv",
      kicker: "True Win Value",
      heading: "McNeese Is 72nd",
      body: (
        <>
          <p>
            <strong>McNeese</strong> is 11-2 and half a win short of what the
            50th-rated team would be expected to have against the same schedule.
            That ranks 72nd in the country.
          </p>
          <p>
            <strong>Houston Christian</strong> (140th) is next at 9-4, followed by{" "}
            <strong>Texas A&amp;M-Corpus Christi</strong> (172nd),{" "}
            <strong>Stephen F. Austin</strong> (182nd) and{" "}
            <strong>Northwestern State</strong> (192nd).
          </p>
          <p>
            <strong>Nicholls</strong> is last at 346th.
          </p>
        </>
      ),
      figures: [
        fig(
          "05-twv.webp", 1114, 1138,
          "Table of Southland teams ranked by True Win Value with actual and expected records. McNeese 72nd nationally at −0.5, Houston Christian 140th nationally at −2.6 and Texas A&M-Corpus Christi 172nd nationally at −3.4 lead. Nicholls 346th nationally at −7.9 is last.",
          "TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",
          live("twv"),
          { wide: true, displayWidth: 700 },
        ),
      ],
    },
    {
      id: "conf-tourney",
      kicker: "Southland tournament",
      heading: "Stephen F. Austin Is the Second Choice in March",
      body: (
        <>
          <p>
            <strong>McNeese</strong> wins the Southland tournament in 59% of
            simulations, up from a low of 43% on Dec. 9.
          </p>
          <p>
            <strong>Stephen F. Austin</strong> (16%) is ahead of{" "}
            <strong>Texas A&amp;M-Corpus Christi</strong> (8%) even though the{" "}
            <strong>Islanders</strong> are projected to finish higher. The{" "}
            <strong>Lumberjacks</strong> have the better rating (148th to 199th).{" "}
            <strong>Lamar</strong>, <strong>Northwestern State</strong> and{" "}
            <strong>Houston Christian</strong> are each at about 5%.
          </p>
        </>
      ),
      figures: [
        fig(
          "06-conf-tourney-history.webp", 2443, 1236,
          "Line chart of each Southland team's chance to win the conference tournament over time, with McNeese, Texas A&M-Corpus Christi and Stephen F. Austin highlighted. McNeese is at 58.7%. Texas A&M-Corpus Christi is at 8.4%. Stephen F. Austin is at 15.5%.",
          <>
            Chance to win the Southland tournament, from late October to today.
            Other teams as of December 27: <strong>Lamar</strong> 5.3%,{" "}
            <strong>Northwestern State</strong> 4.7%,{" "}
            <strong>Houston Christian</strong> 4.7%, <strong>UTRGV</strong> 2.6% and{" "}
            <strong>Southeastern Louisiana</strong> 0.1%. <strong>Nicholls</strong>,{" "}
            <strong>LSU New Orleans</strong>, <strong>Incarnate Word</strong> and{" "}
            <strong>East Texas A&amp;M</strong> are at 0.0%.
          </>,
          live("conf-tourney"),
          { mobile: ["06-conf-tourney-history-mobile.webp", 1121, 1593] },
        ),
      ],
    },
    {
      id: "seeds",
      kicker: "NCAA tournament seeds",
      heading: "A 13 or 14 if It's McNeese",
      body: (
        <>
          <p>
            The Southland gets one bid in every simulation. A 13-seed (30%), a 14
            (29%) and a 15 (26%) are almost equally likely.
          </p>
          <p>
            <strong>McNeese</strong> averages a 13.5 seed when it makes the field.{" "}
            <strong>Stephen F. Austin</strong> averages a 14.8, and the rest of the
            contenders are between a 15.3 and a 15.6.
          </p>
        </>
      ),
      figures: [
        fig(
          "07-seed.webp", 2363, 1178,
          "Table of Southland NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: McNeese 59%, Stephen F. Austin 16%, Texas A&M-Corpus Christi 8%, Lamar 5% and Houston Christian 5%.",
          "Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",
          live("seed"),
          { wide: true },
        ),
      ],
    },
    {
      id: "vs-100",
      kicker: "Depth vs. the nation",
      heading: "McNeese Is Well Above the Rest",
      body: (
        <>
          <p>
            Looking at conference strength and distribution, this chart outlines the
            percent of time each team would be expected to beat the 100th-rated team
            on a neutral floor.
          </p>
          <p>
            <strong>McNeese</strong> would win that game 47% of the time, 17th among
            the 32 conferences&apos; best teams. <strong>Stephen F. Austin</strong>{" "}
            is next at 28%.
          </p>
          <p>
            The median Southland team is at 15%, 19th of 32 conferences and between
            the SoCon and Big Sky. <strong>Nicholls</strong> is lowest at 4%.
          </p>
        </>
      ),
      figures: [
        fig(
          "08-winprob-lanes.webp", 2431, 1761,
          "Chart of each team's chance to beat the 100th-rated team, Southland highlighted next to the 11 conferences closest to it. The Southland runs from McNeese at 47% to Nicholls at 4%, with a median of 15%.",
          "Each logo is one team. The dashed line is the conference median. Southland highlighted, next to the 11 conferences closest to it in order of median.",
          "/basketball/conf-data/",
          { wide: true, displayWidth: 1020 },
        ),
      ],
    },
    {
      id: "non-conference",
      kicker: "Non-conference results",
      heading: "East Texas A&M Has the Only Power-Five Win",
      body: (
        <>
          <p>
            The Southland is 50-63 (44%) in non-conference games, 22nd of 32
            conferences. Nineteen of the wins came against teams from outside
            Division I.
          </p>
          <p>
            It is 1-16 against the power five. <strong>East Texas A&amp;M</strong>{" "}
            won 68-64 at Oklahoma on Nov. 2.
          </p>
          <p>
            <strong>McNeese</strong> (7-2), <strong>Houston Christian</strong> (7-2)
            and <strong>Stephen F. Austin</strong> (7-3) have the best records.{" "}
            <strong>Lamar</strong> (5-4) is the only other team above .500, and{" "}
            <strong>Incarnate Word</strong> (1-9) has the worst record.
          </p>
        </>
      ),
      figures: [
        fig(
          "10-nonconf.webp", 2196, 3400,
          "Table of non-conference results by conference, expanded to show each Southland team. The Southland is 1-16 against power conferences and 49-47 (51%) against everyone else, with an average TWV of −3.09.",
          "Non-conference results against power and non-power opponents, Southland expanded by team. Games against other Southland teams excluded.",
          "/basketball/conf-data/",
          { wide: true },
        ),
      ],
    },
    {
      id: "season-info",
      kicker: "Best wins, upsets and worst losses",
      heading: "East Texas A&M Beat Oklahoma and Then Rice in Three Days",
      figures: [
        fig(
          "11a-best-wins.webp", 1302, 1013,
          "Table of the Southland's ten best wins this season, led by East Texas A&M's 68-64 road win over Oklahoma",
          "Wins where the 50th-rated team would have had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>East Texas A&amp;M&apos;s</strong> win at Oklahoma is the
                best of the season, a game the 50th-rated team would win only 48.1%
                of the time. <strong>McNeese&apos;s</strong> 86-84 win over Santa
                Clara on a neutral floor is second (64.1%).{" "}
                <strong>East Texas A&amp;M</strong> also won at Rice and Portland
                and has three of the ten, but it&apos;s 0-4 in the league.
              </p>
            ),
          },
        ),
        fig(
          "11b-upsets.webp", 1301, 1018,
          "Table of the Southland's ten biggest upsets this season, led by East Texas A&M's 68-64 road win over Oklahoma",
          "Wins where the team itself had the lowest chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>East Texas A&amp;M</strong> has the top three: Oklahoma
                (2.3%), Rice (12.2%) and Portland (18.9%). <strong>Nicholls</strong>{" "}
                is fourth for its 71-68 win over Louisiana Tech (22.2%).{" "}
                <strong>Northwestern State</strong>, <strong>Nicholls</strong> and{" "}
                <strong>Southeastern Louisiana</strong> have two each.
              </p>
            ),
          },
        ),
        fig(
          "11c-worst-losses.webp", 1343, 1015,
          "Table of the Southland's ten worst losses this season, led by Incarnate Word's 64-62 home loss to Nicholls",
          "Losses where the 50th-rated team would have had the best chance of winning.",
          "/basketball/season-info/",
          {
            wide: true,
            displayWidth: 820,
            commentary: (
              <p>
                <strong>Incarnate Word</strong> has the top two, home losses to{" "}
                <strong>Nicholls</strong> (99.0%) and Chicago State (98.8%).{" "}
                <strong>LSU New Orleans</strong> has three of the ten.{" "}
                <strong>Northwestern State&apos;s</strong> 69-62 home loss to UT
                Arlington (97.0%) and <strong>Houston Christian&apos;s</strong> to
                Georgia Southern (98.3%) are the only ones by teams in the top
                seven.
              </p>
            ),
          },
        ),
      ],
    },
  ],
  watch: [
    {
      date: "Jan 4",
      matchups: [matchup("Stephen F. Austin", "McNeese")],
      text: (
        <>
          The top two tournament favorites. <strong>McNeese</strong> wins 78% of the
          time at home.
        </>
      ),
    },
    {
      date: "Jan 18",
      matchups: [matchup("Texas A&M-Corpus Christi", "McNeese")],
      text: (
        <>
          The two unbeaten teams in league play meet for the first time.{" "}
          <strong>McNeese</strong> wins 85% of the time at home.
        </>
      ),
    },
    {
      date: "Jan 23",
      matchups: [matchup("McNeese", "Stephen F. Austin")],
      text: (
        <>
          The game <strong>McNeese</strong> is most likely to lose.{" "}
          <strong>Stephen F. Austin</strong> wins 43% of the time at home.
        </>
      ),
    },
    {
      date: "Feb 20",
      matchups: [matchup("McNeese", "Texas A&M-Corpus Christi")],
      text: (
        <>
          The return trip. The <strong>Islanders</strong> win 32% of the time at
          home.
        </>
      ),
    },
  ],
  outro: (
    <p>
      We&apos;ll check back on the Southland later in the season. Until then, the
      live pages linked under each chart update every day.
    </p>
  ),
};

export default southland20261227;
