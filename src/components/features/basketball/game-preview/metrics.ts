// Record and form metrics, conference position, and small text helpers.

import { type ComputedMetrics, type ConferenceStandingsTeam, type TeamGameData, type TeamInfo, type WinSeedCountEntry } from "@/types/gamePreview";

export const TEAL = "#0097b2";

// ─── Utility Functions ───────────────────────────────────────────────────────

export function computeMetrics(
  schedule: TeamGameData[],
  teamInfo: TeamInfo,
  confPosition: string,
): ComputedMetrics {
  const completedGames = schedule.filter(
    (g) => g.status === "W" || g.status === "L",
  );
  let streakCount = 0;
  let streakType = "";
  for (let i = completedGames.length - 1; i >= 0; i--) {
    const s = completedGames[i].status;
    if (streakType === "") {
      streakType = s;
      streakCount = 1;
    } else if (s === streakType) {
      streakCount++;
    } else {
      break;
    }
  }
  const currentStreak = streakCount > 0 ? `${streakType}${streakCount}` : "N/A";
  const lastN = (n: number) => {
    const recent = completedGames.slice(-n);
    return `${recent.filter((g) => g.status === "W").length}-${recent.filter((g) => g.status === "L").length}`;
  };
  const byLoc = (loc: string) => {
    const g = completedGames.filter((x) => x.location === loc);
    return `${g.filter((x) => x.status === "W").length}-${g.filter((x) => x.status === "L").length}`;
  };
  return {
    overallRecord: teamInfo.overall_record || "0-0",
    conferenceRecord: teamInfo.conference_record || "0-0",
    kenpomRank: teamInfo.kenpom_rank || null,
    currentStreak,
    last5: lastN(5),
    last10: lastN(10),
    homeRecord: byLoc("Home"),
    awayRecord: byLoc("Away"),
    neutralRecord: byLoc("Neutral"),
    currentConfStanding: teamInfo.current_conf_standing || null,
    confPosition,
  };
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Capitalize the first letter of a string. */
export function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function joinWithAnd(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function getLogoUrl(filename?: string): string | undefined {
  if (!filename) return undefined;
  if (filename.startsWith("http") || filename.startsWith("/")) return filename;
  return `/images/team_logos/${filename}`;
}

export function computeConfPosition(
  teamName: string,
  standings: ConferenceStandingsTeam[],
): string {
  if (!standings.length) return "—";
  const sorted = [...standings].sort((a, b) => {
    // Sort by conference wins (descending), then by conference losses (ascending)
    if (b.conf_wins !== a.conf_wins) return b.conf_wins - a.conf_wins;
    if (a.conf_losses !== b.conf_losses) return a.conf_losses - b.conf_losses;
    // If tied on wins/losses, maintain stable sort order
    return 0;
  });

  const positionMap = new Map<string, number>();
  let currentPosition = 1;
  let prevWins = -1;
  let prevLosses = -1;

  for (let i = 0; i < sorted.length; i++) {
    const team = sorted[i];

    // Check if this team has different record than previous
    if (team.conf_wins !== prevWins || team.conf_losses !== prevLosses) {
      // New record tier - update position to account for ties
      currentPosition = i + 1;
      prevWins = team.conf_wins;
      prevLosses = team.conf_losses;
    }

    positionMap.set(team.team_name, currentPosition);
  }

  const pos = positionMap.get(teamName);
  if (!pos) return "—";

  // Count how many teams are at this position
  const teamsAtPosition = Array.from(positionMap.values()).filter(
    (p) => p === pos,
  ).length;

  if (teamsAtPosition > 1) return `T-${ordinal(pos)}`;
  return ordinal(pos);
}


export function isPlayed(g: TeamGameData): boolean {
  return g.status === "W" || g.status === "L";
}

/**
 * The schedule row for the previewed game. An unplayed game's status holds
 * its ISO date, so match opponent + date first; fall back to the first
 * unplayed game against that opponent. (`date` is "MM/DD" and does not sort.)
 */
export function findPreviewGame(
  schedule: TeamGameData[],
  opponent: string,
  dateSort: string,
): TeamGameData | null {
  return (
    schedule.find((g) => g.opponent === opponent && g.status === dateSort) ??
    schedule.find((g) => g.opponent === opponent && !isPlayed(g)) ??
    null
  );
}

/** "home", "road" or "neutral-site", for "the 3rd toughest ___ game". */
export function locationAdjective(location: string | undefined): string {
  if (location === "Home") return "home";
  if (location === "Neutral") return "neutral-site";
  return "road";
}

/** A team's place in the all-teams TWV table: its rank of how many. */
export function twvRankOf(
  rows: { team_name: string; rank: number }[] | undefined,
  team: string,
): { rank: number; total: number } | null {
  const row = rows?.find((r) => r.team_name === team);
  return row && row.rank > 0 ? { rank: row.rank, total: rows!.length } : null;
}

/** Share of simulations a best case must cover. */
export const BEST_CASE_SHARE = 0.05;

/** The best seed a team reaches in at least `share` of its simulations,
 *  counting every scenario (missing the tournament included): the seed at
 *  which "this seed or better" first reaches that share. The single best
 *  seed in any simulation is noise: Dec 9, Utah State's 1 seed came from
 *  1 of 1,000 runs, while 3 or better was 9.3%. Null when no seeded
 *  scenarios reach the share. */
export function bestCaseSeed(entries: WinSeedCountEntry[], share = BEST_CASE_SHARE): number | null {
  const total = entries.reduce((sum, e) => sum + (e.Count > 0 ? e.Count : 0), 0);
  if (total <= 0) return null;
  const bySeed = new Map<number, number>();
  for (const e of entries) {
    const seed = parseInt(String(e.Seed), 10);
    if (Number.isNaN(seed) || e.Count <= 0) continue;
    bySeed.set(seed, (bySeed.get(seed) ?? 0) + e.Count);
  }
  let covered = 0;
  for (const seed of [...bySeed.keys()].sort((a, b) => a - b)) {
    covered += bySeed.get(seed)!;
    if (covered / total >= share) return seed;
  }
  return null;
}

/** "a 4 seed" / "an 8 seed" / "an 11 seed". */
export function aSeed(seed: number | string): string {
  const n = String(seed);
  return `${n === "8" || n === "11" || n === "18" ? "an" : "a"} ${n} seed`;
}

/** "1 game" / "3 games". */
export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Helper to get a readable location phrase from a location filter string. */
export function locationPhrase(locLabel: string): string {
  if (locLabel === "home") return "at home";
  if (locLabel === "neutral") return "on neutral courts";
  return "on the road";
}
