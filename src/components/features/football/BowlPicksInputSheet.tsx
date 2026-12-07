"use client";

// One person's bowl picks entry sheet (/football/inputbowlpicks/<person>/).
// Games and lines come from src/config/bowl-picks-input.ts, JThom win
// probabilities from the future-games list. Picks save to the backend; a
// copy is kept in this browser so nothing is lost if the save fails.

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BOWL_PICK_GAMES,
  BOWL_PICKS_INPUT_SEASON,
  fixedPoints,
  parseSpread,
  prunePicks,
  resolveTeam,
  teamLogoUrl,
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
import { useFootballFutureGames } from "@/hooks/useFootballFutureGames";
import { matchupProbability } from "@/lib/bowl-picks-probability";
import TeamLogo from "@/components/ui/TeamLogo";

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

function csvFor(person: string, picks: BowlPicks): string {
  const cell = (v: string | number | null) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ["#", "Bowl Name", "Team 1", "Team 2", "Date", "Time", "TV", `${person} Winner`, `${person} Points`];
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
    ];
  });
  return [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
}

/** A team's logo (name on hover), or the "Winner of #n" label until the
 *  person has picked that earlier game. */
function TeamCell({ team, fallback }: { team: string | null; fallback: string }) {
  if (!team) return <span className="whitespace-nowrap text-xs text-gray-400">{fallback}</span>;
  return <TeamLogo logoUrl={teamLogoUrl(team)} teamName={team} size={28} noLink />;
}

/** The two teams' logos; click one to pick it, click it again to clear. */
function WinnerPicker({
  game,
  teams,
  winner,
  onPick,
}: {
  game: BowlPickGame;
  teams: [string, string] | null;
  winner: string;
  onPick: (team: string) => void;
}) {
  if (!teams) return <span className="whitespace-nowrap text-xs text-gray-400">Pick earlier games</span>;
  return (
    <div role="group" aria-label={`Winner of game ${game.number}, ${game.bowl}`} className="flex items-center gap-2">
      {teams.map((team) => {
        const selected = winner === team;
        return (
          <button
            key={team}
            type="button"
            aria-pressed={selected}
            aria-label={`Pick ${team}`}
            title={team}
            onClick={() => onPick(selected ? "" : team)}
            className={`rounded-full p-0.5 transition ${
              selected
                ? "ring-2 ring-blue-600 ring-offset-1"
                : winner
                  ? "opacity-30 grayscale hover:opacity-70 hover:grayscale-0"
                  : "hover:ring-2 hover:ring-gray-300"
            }`}
          >
            <TeamLogo logoUrl={teamLogoUrl(team)} teamName={team} size={28} noLink showTooltip={false} />
          </button>
        );
      })}
    </div>
  );
}

export default function BowlPicksInputSheet({ person }: { person: string }) {
  const entry = useBowlPicksEntry(person);
  // Wait for the saved sheet (or its absence) so the form starts from it.
  if (entry.isLoading) return <p className="text-sm text-gray-600">Loading {person}&apos;s picks…</p>;
  return <Sheet person={person} saved={entry.data ? picksFromRows(entry.data.picks) : null} />;
}

function Sheet({ person, saved }: { person: string; saved: BowlPicks | null }) {
  const futureGames = useFootballFutureGames();
  const submit = useSubmitBowlPicks();

  // A local draft with unsaved changes wins over the saved sheet;
  // otherwise the saved sheet, then any local copy.
  const [initial] = useState<Draft>(() => {
    const draft = readDraft(person);
    if (draft?.unsaved) return draft;
    if (saved) return { picks: saved, unsaved: false };
    return { picks: draft?.picks ?? {}, unsaved: false };
  });
  const [picks, setPicks] = useState<BowlPicks>(initial.picks);
  const [unsaved, setUnsaved] = useState(initial.unsaved);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const update = (next: BowlPicks) => {
    const pruned = prunePicks(next);
    setPicks(pruned);
    setUnsaved(true);
    setMessage(null);
    writeDraft(person, { picks: pruned, unsaved: true });
  };

  const setWinner = (game: BowlPickGame, winner: string) =>
    update({ ...picks, [game.number]: { winner, points: picks[game.number]?.points ?? null } });

  const setPoints = (game: BowlPickGame, value: string) => {
    const n = value === "" ? null : Math.max(0, Math.floor(Number(value)));
    update({ ...picks, [game.number]: { winner: picks[game.number]?.winner ?? "", points: Number.isFinite(n) ? n : null } });
  };

  const totals = useMemo(() => {
    let picked = 0;
    let points = 0;
    for (const game of BOWL_PICK_GAMES) {
      const pick = picks[game.number];
      if (pick?.winner) picked += 1;
      points += fixedPoints(game) ?? pick?.points ?? 0;
    }
    return { picked, points };
  }, [picks]);

  const save = () => {
    const rows = rowsFromPicks(
      Object.fromEntries(
        BOWL_PICK_GAMES.map((game) => {
          const pick = picks[game.number];
          return [game.number, { winner: pick?.winner ?? "", points: fixedPoints(game) ?? pick?.points ?? null }];
        }),
      ),
    );
    submit.mutate(
      { season: BOWL_PICKS_INPUT_SEASON, person, picks: rows },
      {
        onSuccess: () => {
          setUnsaved(false);
          writeDraft(person, { picks, unsaved: false });
          setMessage({ kind: "ok", text: "Picks saved." });
        },
        onError: (error) => {
          const status = (error as { status?: number }).status;
          setMessage({
            kind: "error",
            text:
              status === 404
                ? "Saving isn't set up on the server yet. Your picks are kept in this browser; use Download CSV to send them in."
                : `Couldn't save (${error.message}). Your picks are kept in this browser.`,
          });
        },
      },
    );
  };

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
            {BOWL_PICKS_INPUT_SEASON} postseason · {totals.picked} of {BOWL_PICK_GAMES.length} picked · {totals.points} total points
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/football/inputbowlpicks/" className="text-sm text-blue-700 hover:underline">
            All entry sheets
          </Link>
          <button
            type="button"
            onClick={download}
            className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
          >
            Download CSV
          </button>
          <button
            type="button"
            onClick={save}
            disabled={submit.isPending}
            className="rounded bg-blue-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {submit.isPending ? "Saving…" : "Save picks"}
          </button>
        </div>
      </div>

      {message && (
        <p role="status" className={`text-sm ${message.kind === "ok" ? "text-green-700" : "text-red-700"}`}>
          {message.text}
        </p>
      )}
      {!message && unsaved && <p className="text-sm text-amber-700">Unsaved changes (kept in this browser until you save).</p>}

      <p className="text-xs text-gray-500">
        Click a logo to pick the winner (hover to see the team). CFP quarterfinals are worth 40 points, semifinals 60 and the
        national championship 80. Later CFP games list the teams you picked to advance. Spreads are opening lines and may have moved. Times are Eastern.
      </p>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
            <tr>
              <th className="sticky left-0 bg-gray-50 px-2 py-2 text-center">#</th>
              <th className="px-2 py-2">Bowl Name</th>
              <th className="px-2 py-2">Team 1</th>
              <th className="px-2 py-2">Team 2</th>
              <th className="px-2 py-2">Date</th>
              <th className="px-2 py-2">Time</th>
              <th className="px-2 py-2">TV</th>
              <th className="px-2 py-2">Winner</th>
              <th className="px-2 py-2">Points</th>
              <th className="px-2 py-2">JThom Win %</th>
              <th className="px-2 py-2">Spread</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {BOWL_PICK_GAMES.map((game) => {
              const team1 = resolveTeam(game.team1, picks);
              const team2 = resolveTeam(game.team2, picks);
              const pick = picks[game.number];
              const fixed = fixedPoints(game);
              const prob = team1 && team2 ? matchupProbability(team1, team2, futureGames.data?.games) : null;
              const favorite = prob ? (prob.team1 >= prob.team2 ? { team: team1, p: prob.team1 } : { team: team2, p: prob.team2 }) : null;
              const isCfp = game.round !== "bowl";
              return (
                <tr key={game.number} className={isCfp ? "bg-blue-50/40" : undefined}>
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
                      onPick={(team) => setWinner(game, team)}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    {fixed != null ? (
                      <span className="inline-block w-16 text-center font-semibold tabular-nums text-gray-800">{fixed}</span>
                    ) : (
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        aria-label={`Points for game ${game.number}, ${game.bowl}`}
                        value={pick?.points ?? ""}
                        onChange={(e) => setPoints(game, e.target.value)}
                        className="w-16 rounded border border-gray-300 px-1.5 py-1 text-right tabular-nums"
                      />
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-gray-700">
                    {favorite?.team ? (
                      <span className="inline-flex items-center gap-1.5">
                        <TeamLogo logoUrl={teamLogoUrl(favorite.team)} teamName={favorite.team} size={20} noLink />
                        {pct(favorite.p)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 tabular-nums text-gray-700">
                    {game.spread ? (
                      <span className="inline-flex items-center gap-1.5">
                        <TeamLogo logoUrl={teamLogoUrl(parseSpread(game.spread).favorite)} teamName={parseSpread(game.spread).favorite} size={20} noLink />
                        {parseSpread(game.spread).line}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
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
