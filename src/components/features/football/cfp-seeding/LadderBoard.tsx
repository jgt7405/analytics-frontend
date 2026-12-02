"use client";

// The simple view of one CFP seeding ballot section, as a ladder: one row
// per ballot place, top to bottom, on a vertical line. Teams not playing sit
// on the line and never move (fixed markers); a title-game winner (W) hangs
// off the left of the line, a loser (L) off the right. It starts in the
// ballot's starting order. Tap a W or L logo to pick it (its other card is
// ringed): "+" marks appear on its side at every gap it can move to; tap one
// to move it there, or use its arrows. Same order and rules as the stat-card
// board (BallotBoard).

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { allowedSpots, moveEntry, type BallotRules } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import { entryLabel } from "./EntryChip";

const NO_PLACED: ReadonlySet<string> = new Set();
const ROW = "grid grid-cols-[2.75rem_1fr_3rem_1fr] items-center";

export default function LadderBoard({
  order,
  byId,
  rules,
  corners,
  onChange,
}: {
  order: readonly string[];
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  rules: BallotRules;
  /** Possible seeds per entry id; the place in the list when missing. */
  corners?: ReadonlyMap<string, { text: string; title: string }>;
  /** Leave out for a read-only ladder (nothing can be picked). */
  onChange?: (order: string[]) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const cur = selected ? order.indexOf(selected) : -1;
  const picked = selected ? byId.get(selected) : undefined;
  const spots = useMemo(
    () => new Set(selected && cur >= 0 ? allowedSpots(order, selected, NO_PLACED, rules) : []),
    [selected, cur, order, rules],
  );
  // The gap just above row k (k = order.length: below the last row) as a
  // moveEntry target, or null for the picked card's own two edges.
  const gapTarget = (k: number): number | null => {
    if (cur < 0 || k === cur || k === cur + 1) return null;
    return k < cur ? k : k - 1;
  };
  const move = (to: number) => onChange?.(moveEntry(order, cur, to));
  const sorted = [...spots].sort((a, b) => a - b);
  const up = [...sorted].reverse().find((s) => s < cur);
  const down = sorted.find((s) => s > cur);

  // A "+" on the picked card's side of the gap above row k.
  const plus = (k: number, atBottom = false) => {
    const to = gapTarget(k);
    if (!picked || to === null || !spots.has(to)) return null;
    const place = to + 1;
    return (
      <button
        type="button"
        onClick={() => move(to)}
        aria-label={`Move ${entryLabel(picked)} to place ${place}`}
        title={`Move here (place ${place})`}
        className={cn(
          "absolute z-10 flex h-5 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-500 bg-emerald-50 text-sm leading-none font-bold text-emerald-700 shadow-sm hover:bg-emerald-500 hover:text-white dark:bg-emerald-950 dark:text-emerald-300",
          atBottom ? "top-full" : "top-0",
          // Beyond the tiles and the picked card's arrows, so it never covers a logo.
          picked.result === "L" ? "left-[5.25rem] sm:left-[6.25rem]" : "right-[5.25rem] sm:right-[6.25rem]",
        )}
      >
        +
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-md">
      <div className={cn(ROW, "mb-1 text-center text-[11px] font-medium text-gray-500 dark:text-gray-400")}>
        <span title={corners ? "Seeds it can get with your order" : "Place in the ballot"}>{corners ? "Seed" : "Place"}</span>
        <span className="text-green-700 dark:text-green-400">Wins title game</span>
        <span>Idle</span>
        <span className="text-red-700 dark:text-red-400">Loses title game</span>
      </div>
      <ol className="list-none pl-0">
        {order.map((id, i) => {
          const entry = byId.get(id);
          if (!entry) return null;
          const side = entry.result === "W" ? "left" : entry.result === "L" ? "right" : "center";
          const isSelected = id === selected;
          const isPartner = !!picked && !isSelected && entry.team_name === picked.team_name;
          const corner = corners?.get(id);
          const last = i === order.length - 1;

          const tile = (
            <button
              type="button"
              onClick={() => setSelected(isSelected ? null : id)}
              disabled={!onChange}
              aria-pressed={isSelected}
              aria-label={`${i + 1}. ${entryLabel(entry)}${isSelected ? ", picked" : ""}`}
              title={entryLabel(entry)}
              className={cn(
                "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-white dark:bg-slate-900",
                isSelected
                  ? "border-blue-600 bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-900"
                  : isPartner
                    ? "border-amber-400 ring-2 ring-amber-300"
                    : "border-gray-300 enabled:hover:border-blue-400 dark:border-gray-600",
              )}
            >
              <span className="pointer-events-none">
                <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={28} noLink showTooltip={false} />
              </span>
              <span
                className={cn(
                  "absolute -top-1.5 rounded px-0.5 text-[9px] leading-tight font-bold",
                  side === "left" ? "-left-1.5" : "-right-1.5",
                  entry.result === "W"
                    ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                    : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
                )}
              >
                {entry.result}
              </span>
            </button>
          );
          const arrows = isSelected && (
            <span className="flex flex-col gap-0.5">
              <button
                type="button"
                disabled={up === undefined}
                onClick={() => up !== undefined && move(up)}
                aria-label={`Move ${entryLabel(entry)} up one place`}
                className="h-[1.1rem] w-6 rounded border border-blue-300 bg-white text-[10px] leading-none text-blue-600 disabled:opacity-30 dark:bg-slate-800"
              >
                ▲
              </button>
              <button
                type="button"
                disabled={down === undefined}
                onClick={() => down !== undefined && move(down)}
                aria-label={`Move ${entryLabel(entry)} down one place`}
                className="h-[1.1rem] w-6 rounded border border-blue-300 bg-white text-[10px] leading-none text-blue-600 disabled:opacity-30 dark:bg-slate-800"
              >
                ▼
              </button>
            </span>
          );
          const connector = <span aria-hidden className="h-0.5 w-4 shrink-0 bg-gray-300 dark:bg-gray-600 sm:w-8" />;

          return (
            <li key={id} className={cn(ROW, "relative h-12")}>
              <span
                className="text-center text-[11px] font-semibold text-gray-500 tabular-nums dark:text-gray-400"
                title={corner?.title ?? `Place ${i + 1}`}
              >
                {corner?.text ?? i + 1}
              </span>
              <span className="relative flex items-center justify-end gap-1 self-stretch">
                {picked?.result === "W" && (
                  <>
                    {plus(i)}
                    {last && plus(order.length, true)}
                  </>
                )}
                {side === "left" && (
                  <>
                    {arrows}
                    {tile}
                    {connector}
                  </>
                )}
              </span>
              {/* The line: full row height, so the rows join into one. */}
              <span className="relative flex h-full items-center justify-center">
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-1/2 w-0.5 -translate-x-1/2 bg-gray-300 dark:bg-gray-600",
                    i === 0 ? "top-1/2" : "top-0",
                    last ? "bottom-1/2" : "bottom-0",
                  )}
                />
                {side === "center" ? (
                  <span
                    role="img"
                    aria-label={`${i + 1}. ${entryLabel(entry)}`}
                    title={`${entryLabel(entry)} (fixed)`}
                    className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-400 bg-gray-50 dark:border-gray-500 dark:bg-slate-800"
                  >
                    <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={26} noLink showTooltip={false} />
                  </span>
                ) : (
                  <span aria-hidden className="relative h-2.5 w-2.5 rounded-full bg-gray-400 dark:bg-gray-500" />
                )}
              </span>
              <span className="relative flex items-center justify-start gap-1 self-stretch">
                {picked?.result === "L" && (
                  <>
                    {plus(i)}
                    {last && plus(order.length, true)}
                  </>
                )}
                {side === "right" && (
                  <>
                    {connector}
                    {tile}
                    {arrows}
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
