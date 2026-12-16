import { useMutation, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import type { BowlPicks } from "@/config/bowl-picks-input";

// One person's bowl picks sheet (/football/inputbowlpicks/<person>/).
// Backend contract (docs/bowl-picks-input.md):
//   GET  /football/bowl-picks/entry/<person> -> { season, person, picks: [...], updated_at }
//        404 when nothing is saved yet.
//   POST /football/bowl-picks/submit  { season, person, picks: [...] }
//        replaces that person's picks for the season; 423 once the picks
//        are locked (the entry then says "locked": true).

export interface BowlPicksEntryRow {
  game: number;
  winner: string;
  points: number | null;
  notes?: string;
}

export interface BowlPicksEntry {
  season: string;
  person: string;
  picks: BowlPicksEntryRow[];
  updated_at?: string | null;
  /** True once the backend refuses changes to the sheets. */
  locked?: boolean;
}

export const picksFromRows = (rows: BowlPicksEntryRow[]): BowlPicks =>
  Object.fromEntries(rows.map((row) => [row.game, { winner: row.winner ?? "", points: row.points ?? null, notes: row.notes ?? "" }]));

export const rowsFromPicks = (picks: BowlPicks): BowlPicksEntryRow[] =>
  Object.entries(picks)
    .map(([game, pick]) => ({ game: Number(game), winner: pick.winner, points: pick.points, notes: pick.notes ?? "" }))
    .sort((a, b) => a.game - b.game);

/** The saved sheet, or null when there is none (or the backend doesn't
 *  have the endpoint yet: both answer 404). */
export const useBowlPicksEntry = (person: string) =>
  useQuery({
    queryKey: queryKeys.football.bowlPicksEntry(person),
    queryFn: async (): Promise<BowlPicksEntry | null> => {
      const res = await fetch(apiUrl("football.bowlPicksEntry", { person }));
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Failed to load picks: ${res.status}`);
      return res.json();
    },
    ...queryCachePolicy("uncached"),
    retry: false,
  });

export const useSubmitBowlPicks = () =>
  useMutation({
    mutationKey: ["football", "bowl-picks-submit"],
    mutationFn: async (body: BowlPicksEntry) => {
      const res = await fetch(apiUrl("football.bowlPicksSubmit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ season: body.season, person: body.person, picks: body.picks }),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw Object.assign(new Error(detail?.details || detail?.error || `Save failed: ${res.status}`), { status: res.status });
      }
      return res.json().catch(() => ({}));
    },
  });
