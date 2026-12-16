"use client";

// One person's bowl picks entry sheet (/football/inputbowlpicks/<person>/).
// Games and lines come from src/config/bowl-picks-input.ts, JThom win
// probabilities from the teams' postseason schedules (fetched by the page). Picks save to the backend; a
// copy is kept in this browser so nothing is lost if the save fails. Once the
// picks are locked (BOWL_PICKS_LOCKED, or the backend's "locked" flag) the
// sheet shows the saved picks read-only, with no Save or Reset.

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BOWL_PICK_GAMES,
  BOWL_PICKS_INPUT_SEASON,
  BOWL_PICKS_LOCKED,
  ENTERED_POINTS_MAX,
  fixedPoints,
  parseSpread,
  pointsUsedElsewhere,
  prunePicks,
  resolveTeam,
  teamRefLabel,
  type BowlPickGame,
  type BowlPicks,
} from "@/config/bowl-picks-input";
import {
  picksFromRows,
  rowsFromPicks,
  useBowlPicksEntry,
  useSubmitBowlPicks,
} from "@/hooks/useFootballBowlPicksEntry";
import { matchupProbability, type BowlWinProbability } from "@/lib/bowl-picks-probability";
import { kickoffMinutes, nextSort, sortBowlRows, spreadSize, type BowlSortKey, type BowlSortState } from "@/lib/bowl-picks-sort";
import { LogoValue, PointsPicker, SortHeader, TeamCell, WinnerPicker } from "./BowlPicksInputCells";

interface Draft {
  picks: BowlPicks;
  /** Changed since the last successful save. */
  unsaved: boolean;
}

const draftKey = (person: string) => `bowlpicks-input:${BOWL_PICKS_INPUT_SEASON}:${person}`;

function readDraft(person: string): Draft | null {
  try {
    const raw = window.localStorage.getItem(draftKey(person));
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function writeDraft(person: string, draft: Draft) {
  try {
    window.localStorage.setItem(draftKey(person), JSON.stringify(draft));
  } catch {
    // Private mode or storage full: the sheet still works, unsaved.
  }
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

const pct = (p: number) => `${Math.round(p * 100)}%`;

const COLUMNS: readonly (readonly [BowlSortKey, string])[] = [
  ["number", "#"],
  ["bowl", "Bowl Name"],
  ["team1", "Team 1"],
  ["team2", "Team 2"],
  ["date", "Date"],
  ["time", "Time"],
  ["tv", "TV"],
  ["winner", "Winner"],
  ["points", "Points"],
  ["jthom", "JThom Win %"],
  ["spread", "Spread"],
  ["notes", "Notes"],
];

function csvFor(person: string, picks: BowlPicks): string {
  const cell = (v: string | number | null) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ["#", "Bowl Name", "Team 1", "Team 2", "Date", "Time", "TV", `${person} Winner`, `${person} Points`, `${person} Notes`];
  const rows = BOWL_PICK_GAMES.map((game) => {
    const pick = picks[game.number];
    return [
      game.number,
      game.bowl,
      teamRefLabel(game.team1),
      teamRefLabel(game.team2),
      game.date,
      game.time,
      game.tv,
      pick?.winner ?? "",
      fixedPoints(game) ?? pick?.points ?? "",
      pick?.notes ?? "",
    ];
  });
  return [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
}

export default function BowlPicksInputSheet({
  person,
  probabilities,
}: {
  person: string;
  probabilities: readonly BowlWinProbability[];
}) {
  const entry = useBowlPicksEntry(person);
  // Wait for the saved sheet (or its absence) so the form starts from it.
  if (entry.isLoading) return <p className="text-sm text-gray-600">Loading {person}&apos;s picks…</p>;
  return (
    <Sheet
      person={person}
      probabilities={probabilities}
      saved={entry.data ? picksFromRows(entry.data.picks) : null}
      locked={BOWL_PICKS_LOCKED || entry.data?.locked === true}
    />
  );
}

function Sheet({
  person,
  probabilities,
  saved,
  locked,
}: {
  person: string;
  probabilities: readonly BowlWinProbability[];
  saved: BowlPicks | null;
  /** Picks are final: show the saved sheet, no editing. */
  locked: boolean;
}) {
  const submit = useSubmitBowlPicks();

  // Locked: only the saved sheet counts. Otherwise a local draft with
  // unsaved changes wins over the saved sheet; then the saved sheet, then
  // any local copy.
  const [initial] = useState<Draft>(() => {
    if (locked) return { picks: saved ?? {}, unsaved: false };
    const draft = readDraft(person);
    if (draft?.unsaved) return draft;
    if (saved) return { picks: saved, unsaved: false };
    return { picks: draft?.picks ?? {}, unsaved: false };
  });
  const [picks, setPicks] = useState<BowlPicks>(() => prunePicks(initial.picks));
  const [sort, setSort] = useState<BowlSortState>({ key: "number", direction: "asc" });
  const [unsaved, setUnsaved] = useState(initial.unsaved);
  // The last saved sheet, which Reset goes back to (blank if never saved).
  const [lastSaved, setLastSaved] = useState<BowlPicks>(() => prunePicks(saved ?? {}));
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const update = (next: BowlPicks) => {
    if (locked) return;
    const pruned = prunePicks(next);
    setPicks(pruned);
    setUnsaved(true);
    setMessage(null);
    writeDraft(person, { picks: pruned, unsaved: true });
  };

  const edit = (game: BowlPickGame, change: Partial<BowlPicks[number]>) => {
    const current = picks[game.number] ?? { winner: "", points: null, notes: "" };
    update({ ...picks, [game.number]: { ...current, ...change } });
  };

  const totals = useMemo(() => {
    let picked = 0;
    let points = 0;
    for (const game of BOWL_PICK_GAMES) {
      const pick = picks[game.number];
      if (pick?.winner) picked += 1;
      points += fixedPoints(game) ?? pick?.points ?? 0;
    }
    const pointsLeft = ENTERED_POINTS_MAX - Object.values(picks).filter((pick) => pick.points != null).length;
    return { picked, points, pointsLeft };
  }, [picks]);

  const save = () => {
    const sheet = picks;
    const rows = rowsFromPicks(
      Object.fromEntries(
        BOWL_PICK_GAMES.map((game) => {
          const pick = sheet[game.number];
          return [game.number, { winner: pick?.winner ?? "", points: fixedPoints(game) ?? pick?.points ?? null, notes: pick?.notes ?? "" }];
        }),
      ),
    );
    submit.mutate(
      { season: BOWL_PICKS_INPUT_SEASON, person, picks: rows },
      {
        onSuccess: () => {
          setUnsaved(false);
          setLastSaved(sheet);
          writeDraft(person, { picks: sheet, unsaved: false });
          setMessage({ kind: "ok", text: "Picks saved." });
        },
        onError: (error) => {
          setMessage({
            kind: "error",
            text: `Couldn't save (${error.message}). Your picks are kept in this browser; try again, or use Download CSV.`,
          });
        },
      },
    );
  };

  // Reset: throw away unsaved changes and go back to the last saved picks,
  // after the person confirms. Nothing is sent to the server.
  const reset = () => {
    if (!window.confirm(`Discard ${person}'s unsaved changes and go back to the last saved picks?`)) return;
    setPicks(lastSaved);
    setUnsaved(false);
    writeDraft(person, { picks: lastSaved, unsaved: false });
    setMessage({ kind: "ok", text: "Back to the last saved picks." });
  };

  // One row per game with its resolved teams and a value per sortable column.
  const rows = useMemo(
    () =>
      BOWL_PICK_GAMES.map((game) => {
        const team1 = resolveTeam(game.team1, picks);
        const team2 = resolveTeam(game.team2, picks);
        const prob = team1 && team2 ? matchupProbability(team1, team2, probabilities) : null;
        const favorite =
          team1 && team2 && prob ? (prob.team1 >= prob.team2 ? { team: team1, p: prob.team1 } : { team: team2, p: prob.team2 }) : null;
        const pick = picks[game.number];
        const sortValues: Record<BowlSortKey, string | number | null> = {
          number: game.number,
          bowl: game.bowl,
          team1: team1 ?? teamRefLabel(game.team1),
          team2: team2 ?? teamRefLabel(game.team2),
          date: `${game.date} ${String(kickoffMinutes(game.time)).padStart(4, "0")}`,
          time: kickoffMinutes(game.time),
          tv: game.tv,
          winner: pick?.winner || null,
          points: fixedPoints(game) ?? pick?.points ?? null,
          jthom: favorite?.p ?? null,
          spread: spreadSize(game.spread),
          notes: pick?.notes?.trim() || null,
        };
        return { ...sortValues, number: game.number, game, team1, team2, favorite };
      }),
    [picks, probabilities],
  );

  const download = () => {
    const blob = new Blob([csvFor(person, picks)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bowl-picks-${BOWL_PICKS_INPUT_SEASON}-${person}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{person}&apos;s Bowl Picks</h1>
          <p className="text-sm text-gray-600">
            {BOWL_PICKS_INPUT_SEASON} postseason · {totals.picked} of {BOWL_PICK_GAMES.length} picked · {totals.pointsLeft} of {ENTERED_POINTS_MAX} point values left ·{" "}
            {totals.points} total points
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/football/inputbowlpicks/" className="text-sm text-blue-700 hover:underline">
            All entry sheets
          </Link>
          <Link href="/football/26-27bowlpickresults/" className="text-sm text-blue-700 hover:underline">
            Results
          </Link>
          {!locked && (
            <button
              type="button"
              onClick={reset}
              disabled={submit.isPending || !unsaved}
              title={unsaved ? "Go back to the last saved picks" : "No unsaved changes"}
              className="rounded border border-red-300 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
            >
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={download}
            className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
          >
            Download CSV
          </button>
          {!locked && (
            <button
              type="button"
              onClick={save}
              disabled={submit.isPending}
              className="rounded bg-blue-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {submit.isPending ? "Saving…" : "Save picks"}
            </button>
          )}
        </div>
      </div>

      {message && (
        <p role="status" className={`text-sm ${message.kind === "ok" ? "text-green-700" : "text-red-700"}`}>
          {message.text}
        </p>
      )}
      {locked && (
        <p role="status" className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          🔒 Picks are locked and can no longer be changed.{!saved && ` ${person} didn't save any picks.`}
        </p>
      )}
      {!locked && !message && unsaved && <p className="text-sm text-amber-700">Unsaved changes (kept in this browser until you save).</p>}

      {locked ? (
        <p className="text-xs text-gray-500">
          The ringed logo is {person}&apos;s pick. CFP quarterfinals are worth 40 points, semifinals 60 and the
          national championship 80. Click a column heading to sort. Times are Eastern.
        </p>
      ) : (
        <p className="text-xs text-gray-500">
          Click a logo to pick the winner (hover to see the team). Give each of the other {ENTERED_POINTS_MAX} games a
          different number from 1 to {ENTERED_POINTS_MAX}; a number you&apos;ve used drops out of the other lists. CFP
          quarterfinals are worth 40 points, semifinals 60 and the national championship 80. Click a column heading to sort. Later CFP games list the teams you picked to advance. Spreads are opening lines and may have moved. Times are Eastern.
        </p>
      )}

      {/* The table scrolls in its own box so the header row can stay pinned. */}
      <div className="max-h-[calc(100vh-8rem)] overflow-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600">
            <tr>
              {COLUMNS.map(([key, label]) => (
                <SortHeader
                  key={key}
                  label={label}
                  sortKey={key}
                  sort={sort}
                  onSort={(k) => setSort(nextSort(sort, k))}
                  className={`sticky top-0 bg-gray-50 shadow-[inset_0_-1px_0_#e5e7eb] ${key === "number" ? "left-0 z-20 text-center" : "z-10"}`}
                />
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortBowlRows(rows, sort).map(({ game, team1, team2, favorite }) => {
              const pick = picks[game.number];
              const fixed = fixedPoints(game);
              const spread = game.spread ? parseSpread(game.spread) : null;
              return (
                <tr key={game.number} className={game.round !== "bowl" ? "bg-blue-50/40" : undefined}>
                  <td className="sticky left-0 bg-white px-2 py-1.5 text-center tabular-nums text-gray-500">{game.number}</td>
                  <td className="whitespace-nowrap px-2 py-1.5 font-medium text-gray-900">{game.bowl}</td>
                  <td className="px-2 py-1.5"><TeamCell team={team1} fallback={teamRefLabel(game.team1)} /></td>
                  <td className="px-2 py-1.5"><TeamCell team={team2} fallback={teamRefLabel(game.team2)} /></td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-gray-700">{formatDate(game.date)}</td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-gray-700">{game.time}</td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-gray-700">{game.tv}</td>
                  <td className="px-2 py-1.5">
                    <WinnerPicker
                      game={game}
                      teams={team1 && team2 ? [team1, team2] : null}
                      winner={pick?.winner ?? ""}
                      onPick={(winner) => edit(game, { winner })}
                      disabled={locked}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    {fixed != null ? (
                      <span className="inline-block w-16 text-center font-semibold tabular-nums text-gray-800">{fixed}</span>
                    ) : (
                      <PointsPicker
                        game={game}
                        value={pick?.points ?? null}
                        used={pointsUsedElsewhere(picks, game.number)}
                        onChange={(points) => edit(game, { points })}
                        disabled={locked}
                      />
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-gray-700">
                    {favorite ? <LogoValue team={favorite.team} value={pct(favorite.p)} /> : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-gray-700">
                    {spread ? <LogoValue team={spread.favorite} value={spread.line} /> : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-2 py-1.5">
                    {locked ? (
                      <span className="block w-56 whitespace-pre-wrap break-words text-gray-700">{pick?.notes ?? ""}</span>
                    ) : (
                      <input
                        type="text"
                        maxLength={500}
                        aria-label={`Notes for game ${game.number}, ${game.bowl}`}
                        value={pick?.notes ?? ""}
                        onChange={(e) => edit(game, { notes: e.target.value })}
                        className="w-56 rounded border border-gray-300 px-1.5 py-1 text-sm"
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
