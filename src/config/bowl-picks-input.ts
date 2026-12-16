// The bowl picks entry sheet (/football/inputbowlpicks/): who picks, and
// this season's postseason games. Edit this file when the schedule, a
// matchup or a line changes; the pages read nothing else for the game list.
//
// Team names are the site's (football team list), so they match the
// backend's team data; "Miami" is Miami (FL).
//
// Sources (checked 2026-12-07): schedule, kickoff times and TV from
// NCAA.com's 2026-27 bowl schedule (Dec. 6 update), with SI and CBS for the
// CFP quarterfinal networks. Spreads checked 2026-12-08: DraftKings via
// ESPN's schedule, cross-checked with ScoresAndOdds' bowl board (open and
// current lines) and Covers' moneylines; where they differ, the consensus.
// Lines move, so update them here.

/** Season these games belong to (checked against src/config/seasons.ts). */
export const BOWL_PICKS_INPUT_SEASON = "2026-27";

/** Picks are final: the entry sheets show read-only and Save is gone.
 *  The backend refuses saves on its own (PICKS_LOCKED in
 *  app/api/football/bowl_pick_entries.py, answered with 423 and with
 *  "locked": true on each saved sheet); keep the two in step. Set false
 *  to reopen entry. */
export const BOWL_PICKS_LOCKED = true;

/** Winners entered by hand, by game number, in this list's spelling. The
 *  results page uses one when the pipeline hasn't written that game's
 *  result yet (a result from the pipeline wins). A name that isn't one of
 *  the game's two teams is ignored. */
export const BOWL_PICK_MANUAL_WINNERS: Readonly<Record<number, string>> = {
  1: "Tulsa", // Salute to Veterans Bowl, Dec 15
};

/** Each person has a page at /football/inputbowlpicks/<name>/. */
export const BOWL_PICKS_PARTICIPANTS = [
  "Jacob",
  "Newland",
  "Abe",
  "Jeff",
  "Glen",
  "Ben",
  "Claire",
  "Logan",
  "Dallas",
] as const;

export type BowlPicksParticipant = (typeof BOWL_PICKS_PARTICIPANTS)[number];

export function isBowlPicksParticipant(value: string): value is BowlPicksParticipant {
  return (BOWL_PICKS_PARTICIPANTS as readonly string[]).includes(value);
}

/** The person a URL names, in any letter case (/inputbowlpicks/jeff/ 404'd
 *  in the Dec 7 error report), or undefined for a name not on the list. */
export function findBowlPicksParticipant(value: string): BowlPicksParticipant | undefined {
  const lower = value.toLowerCase();
  return BOWL_PICKS_PARTICIPANTS.find((person) => person.toLowerCase() === lower);
}

/** A team, or the winner of an earlier game in this list (by number), for
 *  CFP games whose teams depend on earlier results. */
export type BowlTeamRef = string | { winnerOf: number };

export type BowlRound = "bowl" | "cfpFirstRound" | "cfpQuarterfinal" | "cfpSemifinal" | "cfpChampionship";

export interface BowlPickGame {
  number: number;
  bowl: string;
  round: BowlRound;
  team1: BowlTeamRef;
  team2: BowlTeamRef;
  /** YYYY-MM-DD. */
  date: string;
  /** Kickoff, Eastern time. */
  time: string;
  tv: string;
  /** Favorite and line, e.g. "Tulsa -7.5"; null until a line is posted. */
  spread: string | null;
}

/** Points fixed by round. Every other game takes the points the person enters. */
export const FIXED_POINTS: Partial<Record<BowlRound, number>> = {
  cfpQuarterfinal: 40,
  cfpSemifinal: 60,
  cfpChampionship: 80,
};

export const fixedPoints = (game: BowlPickGame): number | null => FIXED_POINTS[game.round] ?? null;

const g = (
  number: number,
  bowl: string,
  team1: BowlTeamRef,
  team2: BowlTeamRef,
  date: string,
  time: string,
  tv: string,
  spread: string | null,
  round: BowlRound = "bowl",
): BowlPickGame => ({ number, bowl, round, team1, team2, date, time, tv, spread });

// Semifinal pairings follow the bracket: the Peach and Rose winners (1 and
// 4 seeds) meet in the Orange Bowl, the Fiesta and Cotton winners (2 and 3
// seeds) in the Sugar Bowl (checked 2026-12-08 against CBS, NBC, Fox and
// Wikipedia's 2026-27 CFP pages). Matchups, dates and kickoffs were checked
// the same day against ESPN's schedule.
export const BOWL_PICK_GAMES: readonly BowlPickGame[] = [
  g(1, "Salute to Veterans Bowl", "Kennesaw State", "Tulsa", "2026-12-15", "5:30 PM", "ESPN", "Tulsa -7"),
  g(2, "Frisco Football Classic", "North Texas", "Buffalo", "2026-12-15", "9:00 PM", "ESPN", "North Texas -11.5"),
  g(3, "San Juan Bowl", "Fresno State", "South Alabama", "2026-12-16", "7:30 PM", "CBSSN", "Fresno State -6"),
  g(4, "Boca Raton Bowl", "UConn", "Florida Atlantic", "2026-12-18", "11:00 AM", "ESPN", "UConn -3"),
  g(5, "Gasparilla Bowl", "Alabama", "Cincinnati", "2026-12-18", "2:30 PM", "ESPN", "Alabama -13.5"),
  g(6, "CFP First Round", "Indiana", "BYU", "2026-12-18", "8:00 PM", "ESPN", "BYU -1.5", "cfpFirstRound"),
  g(7, "CFP First Round", "Iowa", "Tennessee", "2026-12-19", "12:00 PM", "ABC/ESPN", "Tennessee -4", "cfpFirstRound"),
  g(8, "CFP First Round", "Boise State", "Texas", "2026-12-19", "3:30 PM", "TNT/truTV", "Texas -20.5", "cfpFirstRound"),
  g(9, "CFP First Round", "Texas Tech", "Miami", "2026-12-19", "7:30 PM", "TNT/truTV", "Miami -6.5", "cfpFirstRound"),
  g(10, "Myrtle Beach Bowl", "Appalachian State", "Middle Tennessee", "2026-12-21", "11:00 AM", "ESPN", "Appalachian State -3.5"),
  g(11, "Famous Idaho Potato Bowl", "Western Michigan", "Texas State", "2026-12-21", "2:30 PM", "ESPN", "Texas State -9.5"),
  g(12, "Puerto Rico Bowl", "Miami (OH)", "Delaware", "2026-12-22", "1:30 PM", "ESPN", "Miami (OH) -2.5"),
  g(13, "Cure Bowl", "Toledo", "Georgia Southern", "2026-12-22", "5:00 PM", "ESPN", "Georgia Southern -7.5"),
  g(14, "Independence Bowl", "Arizona State", "Washington", "2026-12-22", "8:30 PM", "ESPN", "Washington -4.5"),
  g(15, "New Orleans Bowl", "Jacksonville State", "Louisiana", "2026-12-23", "2:00 PM", "ESPN", "Jacksonville State -1.5"),
  g(16, "Armed Forces Bowl", "UTSA", "Air Force", "2026-12-23", "5:30 PM", "ESPN", "Air Force -7.5"),
  g(17, "Poinsettia Bowl", "Stanford", "Oregon State", "2026-12-23", "7:30 PM", "CW", "Oregon State -1.5"),
  g(18, "Frisco Bowl", "Liberty", "New Mexico", "2026-12-23", "9:00 PM", "ESPN", "Liberty -3"),
  g(19, "New Mexico Bowl", "Wyoming", "Tulane", "2026-12-24", "2:30 PM", "ESPN", "Wyoming -2.5"),
  g(20, "Hawai'i Bowl", "UNLV", "San Diego State", "2026-12-24", "7:00 PM", "ESPN", "UNLV -1.5"),
  g(21, "Pinstripe Bowl", "Virginia", "Northwestern", "2026-12-26", "12:00 PM", "ABC", "Northwestern -1.5"),
  g(22, "Fenway Bowl", "Pittsburgh", "James Madison", "2026-12-26", "2:00 PM", "ESPN", "James Madison -2.5"),
  g(23, "Duke's Mayo Bowl", "North Carolina", "Illinois", "2026-12-26", "3:30 PM", "ABC", "North Carolina -4"),
  g(24, "68 Ventures Bowl", "Marshall", "Central Michigan", "2026-12-26", "5:30 PM", "ESPN", "Marshall -2.5"),
  g(25, "Cactus Bowl", "Minnesota", "UCF", "2026-12-26", "7:30 PM", "ABC", "UCF -3.5"),
  g(26, "Military Bowl", "Virginia Tech", "Army", "2026-12-28", "2:00 PM", "ESPN", "Virginia Tech -3.5"),
  g(27, "Holiday Bowl", "Duke", "Arizona", "2026-12-28", "5:00 PM", "CW", "Arizona -5.5"),
  g(28, "Birmingham Bowl", "East Carolina", "South Carolina", "2026-12-29", "2:00 PM", "ESPN", "South Carolina -11.5"),
  g(29, "Pop-Tarts Bowl", "Clemson", "Oklahoma State", "2026-12-29", "5:30 PM", "ESPN", "Oklahoma State -2.5"),
  g(30, "Alamo Bowl", "Houston", "Oregon", "2026-12-29", "9:00 PM", "ESPN", "Oregon -4"),
  g(31, "Gator Bowl", "Louisville", "Auburn", "2026-12-30", "11:30 AM", "ESPN", "Auburn -7"),
  g(32, "Music City Bowl", "Penn State", "Kentucky", "2026-12-30", "3:00 PM", "ESPN", "Kentucky -3"),
  g(33, "CFP Quarterfinal (Fiesta Bowl)", "Utah", { winnerOf: 9 }, "2026-12-30", "7:30 PM", "TNT/truTV", null, "cfpQuarterfinal"),
  g(34, "ReliaQuest Bowl", "Florida", "Nebraska", "2026-12-31", "12:00 PM", "ESPN", "Florida -2.5"),
  g(35, "Sun Bowl", "SMU", "UCLA", "2026-12-31", "2:00 PM", "CBS", "UCLA -4.5"),
  g(36, "Las Vegas Bowl", "USC", "Ole Miss", "2026-12-31", "3:45 PM", "ESPN", "Ole Miss -1.5"),
  g(37, "Texas Bowl", "Baylor", "Missouri", "2026-12-31", "7:30 PM", "ESPN", "Missouri -2.5"),
  g(38, "CFP Quarterfinal (Cotton Bowl)", "Notre Dame", { winnerOf: 7 }, "2027-01-01", "12:00 PM", "TNT/truTV", null, "cfpQuarterfinal"),
  g(39, "CFP Quarterfinal (Peach Bowl)", "Georgia", { winnerOf: 6 }, "2027-01-01", "4:00 PM", "ABC/ESPN", null, "cfpQuarterfinal"),
  g(40, "CFP Quarterfinal (Rose Bowl)", "Wake Forest", { winnerOf: 8 }, "2027-01-01", "8:00 PM", "ABC/ESPN", null, "cfpQuarterfinal"),
  g(41, "Citrus Bowl", "Oklahoma", "Wisconsin", "2027-01-02", "12:00 PM", "ABC", "Oklahoma -4.5"),
  g(42, "First Responder Bowl", "Memphis", "Louisiana Tech", "2027-01-02", "3:30 PM", "ABC", "Louisiana Tech -2.5"),
  g(43, "Arizona Bowl", "Ohio", "North Dakota State", "2027-01-02", "4:30 PM", "CW", "North Dakota State -10"),
  g(44, "Liberty Bowl", "Iowa State", "LSU", "2027-01-02", "7:30 PM", "ABC", "LSU -6.5"),
  g(45, "CFP Semifinal (Orange Bowl)", { winnerOf: 39 }, { winnerOf: 40 }, "2027-01-14", "7:30 PM", "TNT/truTV", null, "cfpSemifinal"),
  g(46, "CFP Semifinal (Sugar Bowl)", { winnerOf: 33 }, { winnerOf: 38 }, "2027-01-15", "7:30 PM", "ABC/ESPN", null, "cfpSemifinal"),
  g(47, "CFP National Championship", { winnerOf: 45 }, { winnerOf: 46 }, "2027-01-25", "7:30 PM", "ABC", null, "cfpChampionship"),
];

// Logo files in public/images/team_logos are the lowercased name with
// underscores; these teams' files go by another name.
const LOGO_FILE_OVERRIDES: Record<string, string> = {
  UConn: "connecticut",
  Louisiana: "louisiana-lafayette",
};

export const teamLogoUrl = (team: string): string =>
  `/images/team_logos/${LOGO_FILE_OVERRIDES[team] ?? team.toLowerCase().replace(/ /g, "_")}.png`;

/** "Tulsa -7.5" -> { favorite: "Tulsa", line: "-7.5" }. */
export function parseSpread(spread: string): { favorite: string; line: string } {
  const i = spread.lastIndexOf(" ");
  return { favorite: spread.slice(0, i), line: spread.slice(i + 1) };
}

/** One person's pick for one game. */
export interface BowlPick {
  winner: string;
  /** Entered points, 1..ENTERED_POINTS_MAX, each used once; ignored for
   *  games with fixed points. */
  points: number | null;
  /** Free-form notes. */
  notes?: string;
}

/** Games without fixed points take entered points: the numbers 1 to the
 *  count of such games (40), each used on exactly one game. */
export const ENTERED_POINTS_MAX = BOWL_PICK_GAMES.filter((game) => fixedPoints(game) == null).length;

export const POINT_CHOICES: readonly number[] = Array.from({ length: ENTERED_POINTS_MAX }, (_, i) => i + 1);

export type BowlPicks = Record<number, BowlPick>;

/**
 * The team a reference names for this person: a team name as is, or the
 * winner they picked in the referenced game (null until they pick it).
 */
export function resolveTeam(ref: BowlTeamRef, picks: BowlPicks): string | null {
  if (typeof ref === "string") return ref;
  return picks[ref.winnerOf]?.winner || null;
}

/** Label for a reference the person hasn't resolved yet. */
export function teamRefLabel(ref: BowlTeamRef): string {
  if (typeof ref === "string") return ref;
  const source = BOWL_PICK_GAMES.find((game) => game.number === ref.winnerOf);
  return `Winner of #${ref.winnerOf}${source ? ` (${source.bowl.replace(/^CFP /, "")})` : ""}`;
}

/**
 * Drop picks that no longer match their game's teams (after the person
 * changes an earlier CFP pick), repeating until nothing changes so a change
 * in the first round clears the quarterfinal, semifinal and title picks
 * that depended on it.
 */
export function prunePicks(picks: BowlPicks): BowlPicks {
  const next: BowlPicks = { ...picks };
  const usedPoints = new Set<number>();
  for (const game of BOWL_PICK_GAMES) {
    const pick = next[game.number];
    if (!pick) continue;
    let { winner, points } = pick;
    if (winner) {
      const teams = [resolveTeam(game.team1, next), resolveTeam(game.team2, next)];
      if (!teams.includes(winner)) winner = "";
    }
    // Entered points must be 1..max and unused by an earlier game (a sheet
    // saved before the one-use rule could repeat a number).
    if (points != null) {
      const valid = fixedPoints(game) == null && Number.isInteger(points) && points >= 1 && points <= ENTERED_POINTS_MAX;
      if (!valid || usedPoints.has(points)) points = null;
      else usedPoints.add(points);
    }
    if (winner !== pick.winner || points !== pick.points) next[game.number] = { ...pick, winner, points };
  }
  return next;
}

/** Entered point values used by games other than `gameNumber`. */
export function pointsUsedElsewhere(picks: BowlPicks, gameNumber: number): Set<number> {
  const used = new Set<number>();
  for (const [game, pick] of Object.entries(picks)) {
    if (Number(game) !== gameNumber && pick.points != null) used.add(pick.points);
  }
  return used;
}
