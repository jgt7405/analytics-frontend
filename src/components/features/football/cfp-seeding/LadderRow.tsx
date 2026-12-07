"use client";

// The CFP seeding ballot as a sideways ladder (on /football/cfpseeding,
// above the stat cards): one column per ballot place, left to right, on a
// horizontal line. Teams not playing sit on the line and don't move here
// (tapping one picks its stat card); a
// title-game winner (W) hangs above the line, a loser (L) below it. Tap a W
// or L logo to pick it (its other card is ringed): green "+" marks appear on
// its side at every gap it can move to; tap one to move it there. Same order
// and rules as the stat-card board under it. An optional `tail` team sits in
// the last column, fixed (seed 12 once decided; user, 2026-12-05): a won
// title game shows as a W tile above the line. It can be picked (its stat
// card is picked too) but never moves, and nothing moves past it.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { allowedSpots, moveEntry, type BallotRules } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useRef } from "react";
import { entryLabel } from "./EntryChip";
import { useRevealInRow, useSelection, type SharedSelection } from "./selection";

const NO_PLACED: ReadonlySet<string> = new Set();

export default function LadderRow({
  order,
  byId,
  rules,
  corners,
  tail,
  onChange,
  selected: sharedSelected,
  onSelect,
  locked = false,
}: SharedSelection & {
  order: readonly string[];
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  rules: BallotRules;
  /** Possible seeds per entry id; the place in the list when missing. */
  corners?: ReadonlyMap<string, { text: string; title: string }>;
  /** A fixed last team and its column label. */
  tail?: { entry: CfpSeedingEntry; corner: string; title: string };
  onChange: (order: string[]) => void;
  /** Final seeding: nothing can be picked or moved. */
  locked?: boolean;
}) {
  // Shared with the stat cards under it. Locked: nothing is ever picked.
  const [pickedId, setPickedId] = useSelection({ selected: sharedSelected, onSelect });
  const selected = locked ? null : pickedId;
  const setSelected = locked ? () => undefined : setPickedId;
  const rowRef = useRef<HTMLDivElement>(null);
  useRevealInRow(rowRef, selected);
  const cur = selected ? order.indexOf(selected) : -1;
  const picked = selected ? byId.get(selected) : undefined;
  const spots = useMemo(
    () => new Set(selected && cur >= 0 ? allowedSpots(order, selected, NO_PLACED, rules) : []),
    [selected, cur, order, rules],
  );

  // The gap just left of column k (k = order.length: after the last) as a
  // moveEntry target, or null for the picked card's own two edges.
  const gapTarget = (k: number): number | null => {
    if (cur < 0 || k === cur || k === cur + 1) return null;
    return k < cur ? k : k - 1;
  };

  // A "+" on the picked card's side, in the gap left of column k (right of
  // the last column for k = order.length), in the strip past the tiles.
  const plus = (k: number, side: "top" | "bottom") => {
    const to = gapTarget(k);
    // A team not playing can be picked on the stat cards (it is ringed here),
    // but it moves there, not on the ladder.
    if (!picked?.result || to === null || !spots.has(to)) return null;
    if ((picked.result === "W") !== (side === "top")) return null;
    const atEnd = k === order.length;
    return (
      <button
        type="button"
        onClick={() => {
          onChange(moveEntry(order, cur, to));
        }}
        aria-label={`Move ${entryLabel(picked)} to place ${to + 1}`}
        title={`Move here (place ${to + 1})`}
        className={cn(
          "absolute z-10 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border border-emerald-500 bg-emerald-50 text-sm leading-none font-bold text-emerald-700 shadow-sm hover:bg-emerald-500 hover:text-white dark:bg-emerald-950 dark:text-emerald-300",
          atEnd ? "left-full" : "left-0",
          side === "top" ? "top-0" : "bottom-0",
        )}
      >
        +
      </button>
    );
  };

  return (
    <div ref={rowRef} className="overflow-x-auto pb-1">
      <div className="flex min-w-max">
        {/* Lane labels, kept in view while the row scrolls. */}
        <div
          aria-hidden
          className="sticky left-0 z-20 flex w-14 shrink-0 flex-col bg-white pr-1 text-right text-[10px] leading-tight font-medium text-gray-500 dark:bg-slate-900 dark:text-gray-400"
        >
          <span className="h-4">{corners ? "Seed" : "Place"}</span>
          <span className="flex h-[4.5rem] items-end pb-3 justify-end text-green-700 dark:text-green-400">Wins title game</span>
          <span className="flex h-11 items-center justify-end">Not playing</span>
          <span className="flex h-[4.5rem] items-start pt-3 justify-end text-red-700 dark:text-red-400">Loses title game</span>
        </div>
        <ol className="flex list-none pr-4 pl-0">
          {order.map((id, i) => {
            const entry = byId.get(id);
            if (!entry) return null;
            const isSelected = id === selected;
            const isPartner = !!picked && !isSelected && entry.team_name === picked.team_name;
            const corner = corners?.get(id);
            const last = i === order.length - 1;
            const tile = entry.result && (
              <button
                type="button"
                disabled={locked}
                onClick={() => setSelected(isSelected ? null : id)}
                aria-pressed={isSelected}
                aria-label={`${i + 1}. ${entryLabel(entry)}${isSelected ? ", picked" : ""}`}
                title={entryLabel(entry)}
                className={cn(
                  "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-white dark:bg-slate-900",
                  isSelected
                    ? "border-blue-600 bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-900"
                    : isPartner
                      ? "border-amber-400 ring-2 ring-amber-300"
                      : // A played title game: green outline won, red lost.
                        entry.played === "W"
                        ? "border-2 border-green-500"
                        : entry.played === "L"
                          ? "border-2 border-red-500"
                          : locked
                          ? "border-gray-300 dark:border-gray-600"
                          : "border-gray-300 hover:border-blue-400 dark:border-gray-600",
                )}
              >
                <span className="pointer-events-none">
                  <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={28} noLink showTooltip={false} />
                </span>
                <span
                  className={cn(
                    "absolute -right-1.5 rounded px-0.5 text-[9px] leading-tight font-bold",
                    entry.result === "W"
                      ? "-top-1.5 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                      : "-bottom-1.5 bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
                  )}
                >
                  {entry.result}
                </span>
              </button>
            );
            const connector = <span aria-hidden className="h-2 w-0.5 bg-gray-300 dark:bg-gray-600" />;
            return (
              <li key={id} data-entry={id} className="relative flex w-[3.25rem] shrink-0 flex-col items-center">
                <span
                  className="h-4 text-[10px] leading-4 font-semibold text-gray-500 tabular-nums dark:text-gray-400"
                  title={corner?.title ?? `Place ${i + 1}`}
                >
                  {corner?.text ?? i + 1}
                </span>
                {/* Winners: tile at the bottom of the lane, the + strip above it. */}
                <span className="relative flex h-[4.5rem] w-full flex-col items-center justify-end">
                  {plus(i, "top")}
                  {last && plus(order.length, "top")}
                  {entry.result === "W" && (
                    <>
                      {tile}
                      {connector}
                    </>
                  )}
                </span>
                {/* The line: full column width, so the columns join into one. */}
                <span className="relative flex h-11 w-full items-center justify-center">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-1/2 h-0.5 -translate-y-1/2 bg-gray-300 dark:bg-gray-600",
                      i === 0 ? "left-1/2" : "left-0",
                      last && !tail ? "right-1/2" : "right-0",
                    )}
                  />
                  {entry.result ? (
                    <span aria-hidden className="relative h-2.5 w-2.5 rounded-full bg-gray-400 dark:bg-gray-500" />
                  ) : (
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => setSelected(isSelected ? null : id)}
                      aria-pressed={isSelected}
                      aria-label={`${i + 1}. ${entryLabel(entry)}`}
                      title={`${entryLabel(entry)}: stays put on the ladder (moves on its stat card)`}
                      className={cn(
                        "relative flex h-10 w-10 items-center justify-center rounded-full border-2 bg-gray-50 dark:bg-slate-800",
                        isSelected
                          ? "border-blue-600 ring-2 ring-blue-500"
                          : "border-gray-400 dark:border-gray-500",
                      )}
                    >
                      <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={26} noLink showTooltip={false} />
                    </button>
                  )}
                </span>
                {/* Losers: tile at the top of the lane, the + strip below it. */}
                <span className="relative flex h-[4.5rem] w-full flex-col items-center justify-start">
                  {plus(i, "bottom")}
                  {last && plus(order.length, "bottom")}
                  {entry.result === "L" && (
                    <>
                      {connector}
                      {tile}
                    </>
                  )}
                </span>
              </li>
            );
          })}
          {tail && (
            <li className="relative flex w-[3.25rem] shrink-0 flex-col items-center">
              <span
                className="h-4 text-[10px] leading-4 font-semibold text-gray-500 tabular-nums dark:text-gray-400"
                title={tail.title}
              >
                {tail.corner}
              </span>
              <span className="relative flex h-[4.5rem] w-full flex-col items-center justify-end">
                <button
                  type="button"
                  data-entry={tail.entry.id}
                  disabled={locked}
                  onClick={() => setSelected(selected === tail.entry.id ? null : tail.entry.id)}
                  aria-pressed={selected === tail.entry.id}
                  aria-label={`${tail.corner}. ${entryLabel(tail.entry)} (fixed)`}
                  title={`${tail.title}: can't be moved`}
                  className={cn(
                    "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                    selected === tail.entry.id
                      ? "border-blue-600 bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-900"
                      : "border-2 border-green-500 bg-white dark:bg-slate-900",
                  )}
                >
                  <span className="pointer-events-none">
                    <TeamLogo logoUrl={tail.entry.logo_url} teamName={tail.entry.team_name} size={28} noLink showTooltip={false} />
                  </span>
                  <span className="absolute -top-1.5 -right-1.5 rounded bg-green-100 px-0.5 text-[9px] leading-tight font-bold text-green-700 dark:bg-green-900 dark:text-green-200">
                    W
                  </span>
                </button>
                <span aria-hidden className="h-2 w-0.5 bg-gray-300 dark:bg-gray-600" />
              </span>
              <span className="relative flex h-11 w-full items-center justify-center">
                <span aria-hidden className="absolute top-1/2 right-1/2 left-0 h-0.5 -translate-y-1/2 bg-gray-300 dark:bg-gray-600" />
                <span aria-hidden className="relative h-2.5 w-2.5 rounded-full bg-gray-400 dark:bg-gray-500" />
              </span>
              <span className="h-[4.5rem] w-full" />
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
