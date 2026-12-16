"use client";

// Cells and headers for the bowl picks entry sheet (BowlPicksInputSheet).

import TeamLogo from "@/components/ui/TeamLogo";
import { POINT_CHOICES, teamLogoUrl, type BowlPickGame } from "@/config/bowl-picks-input";
import type { BowlSortKey, BowlSortState } from "@/lib/bowl-picks-sort";
import { TEAL_COLOR } from "./whatif/data";

/** A team's logo (name on hover), or the "Winner of #n" label until the
 *  person has picked that earlier game. */
export function TeamCell({ team, fallback }: { team: string | null; fallback: string }) {
  if (!team) return <span className="whitespace-nowrap text-xs text-gray-400">{fallback}</span>;
  // The team's page opens in a new tab so the sheet (and unsaved picks) stays put.
  return (
    <a
      href={`/football/team/${encodeURIComponent(team)}/`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${team} team page (opens in a new tab)`}
      className="inline-block rounded-full hover:ring-2 hover:ring-gray-300"
    >
      <TeamLogo logoUrl={teamLogoUrl(team)} teamName={team} size={28} noLink />
    </a>
  );
}

/** A team's logo followed by a value, e.g. a win % or a line. */
export function LogoValue({ team, value }: { team: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <TeamLogo logoUrl={teamLogoUrl(team)} teamName={team} size={20} noLink />
      {value}
    </span>
  );
}

/** The two teams' logos; click one to pick it, click it again to clear. */
export function WinnerPicker({
  game,
  teams,
  winner,
  onPick,
  disabled = false,
}: {
  game: BowlPickGame;
  teams: [string, string] | null;
  winner: string;
  onPick: (team: string) => void;
  /** Locked picks: the logos show the pick but can't be clicked. */
  disabled?: boolean;
}) {
  if (!teams) return <span className="whitespace-nowrap text-xs text-gray-400">{disabled ? "—" : "Pick earlier games"}</span>;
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
            disabled={disabled}
            onClick={() => onPick(selected ? "" : team)}
            // The picked team gets the what-if page's teal ring, thicker
            // than the gray one around the other team.
            style={{ border: selected ? `4px solid ${TEAL_COLOR}` : "2px solid #d1d5db", padding: selected ? 0 : 2 }}
            className={`rounded-full bg-white transition ${disabled ? "cursor-default" : ""} ${
              selected
                ? ""
                : winner
                  ? `opacity-30 grayscale ${disabled ? "" : "hover:opacity-70 hover:grayscale-0"}`
                  : disabled
                    ? "opacity-60"
                    : "hover:border-gray-400"
            }`}
          >
            <TeamLogo logoUrl={teamLogoUrl(team)} teamName={team} size={28} noLink showTooltip={false} />
          </button>
        );
      })}
    </div>
  );
}

/** Points 1-40: only numbers no other game uses are offered. */
export function PointsPicker({
  game,
  value,
  used,
  onChange,
  disabled = false,
}: {
  game: BowlPickGame;
  value: number | null;
  used: Set<number>;
  onChange: (points: number | null) => void;
  /** Locked picks: the number as plain text. */
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <span className={`inline-block w-16 text-center tabular-nums ${value == null ? "text-gray-400" : "font-semibold text-gray-900"}`}>
        {value ?? "—"}
      </span>
    );
  }
  return (
    <select
      aria-label={`Points for game ${game.number}, ${game.bowl}`}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={`w-16 rounded border px-1 py-1 text-right tabular-nums ${value == null ? "border-gray-300 text-gray-400" : "border-blue-300 bg-blue-50 font-semibold text-gray-900"}`}
    >
      <option value="">—</option>
      {POINT_CHOICES.filter((n) => n === value || !used.has(n)).map((n) => (
        <option key={n} value={n}>
          {n}
        </option>
      ))}
    </select>
  );
}

/** A column header that sorts by its column; click again to reverse. */
export function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  className = "",
}: {
  label: string;
  sortKey: BowlSortKey;
  sort: BowlSortState;
  onSort: (key: BowlSortKey) => void;
  className?: string;
}) {
  const active = sort.key === sortKey;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
      className={`px-2 py-2 ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1 whitespace-nowrap border-0 bg-transparent p-0 font-semibold uppercase tracking-wide hover:text-gray-900 ${active ? "text-gray-900" : ""}`}
      >
        {label}
        <span aria-hidden className={active ? "text-blue-700" : "text-gray-300"}>
          {active ? (sort.direction === "asc" ? "▲" : "▼") : "↕"}
        </span>
      </button>
    </th>
  );
}
