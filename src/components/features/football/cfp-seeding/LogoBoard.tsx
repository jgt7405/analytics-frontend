"use client";

// The simple view of one CFP seeding ballot section: every entry as a logo
// tile (no stats), in ballot order, wrapping onto as many lines as needed.
// Tap a logo to pick it; the logos it can trade places with turn green.
// Tap a green logo and the picked one takes that spot (the rest shift).
// Same order, same rules as the stat-card board (BallotBoard).

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { allowedSpots, moveEntry, type BallotRules } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import { entryLabel } from "./EntryChip";

const NO_PLACED: ReadonlySet<string> = new Set();

export default function LogoBoard({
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
  onChange: (order: string[]) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const cur = selected ? order.indexOf(selected) : -1;
  // moveEntry(order, cur, i) leaves the picked entry at index i, so a spot
  // is also "the tile at index i" it would replace.
  const spots = useMemo(
    () => new Set(selected && cur >= 0 ? allowedSpots(order, selected, NO_PLACED, rules) : []),
    [selected, cur, order, rules],
  );

  const tap = (id: string, i: number) => {
    if (!selected || id === selected) {
      setSelected(id === selected ? null : id);
      return;
    }
    if (spots.has(i)) onChange(moveEntry(order, cur, i));
    else setSelected(id); // not reachable: pick this one instead
  };

  const sorted = [...spots].sort((a, b) => a - b);
  const prev = [...sorted].reverse().find((s) => s < cur);
  const next = sorted.find((s) => s > cur);
  const picked = selected ? byId.get(selected) : undefined;

  return (
    <div>
      <ol className="flex list-none flex-wrap gap-1.5 pl-0">
        {order.map((id, i) => {
          const entry = byId.get(id);
          if (!entry) return null;
          const isSelected = id === selected;
          const reach = !!selected && !isSelected && spots.has(i);
          const corner = corners?.get(id);
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => tap(id, i)}
                aria-pressed={isSelected}
                aria-label={`${i + 1}. ${entryLabel(entry)}${reach ? ", tap to move the picked team here" : ""}`}
                title={`${entryLabel(entry)}${corner ? ` · ${corner.title}` : ""}`}
                className={cn(
                  "relative flex h-[4.25rem] w-14 flex-col items-center justify-end rounded-lg border pb-1",
                  isSelected && "border-blue-600 bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-900",
                  reach && "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50",
                  selected && !isSelected && !reach && "border-gray-200 bg-gray-100 opacity-40 grayscale dark:border-gray-700 dark:bg-slate-800",
                  !selected && "border-gray-200 bg-white hover:border-blue-400 dark:border-gray-600 dark:bg-slate-900",
                )}
              >
                <span
                  className="absolute top-0.5 left-1 text-[10px] leading-none font-semibold text-gray-500 dark:text-gray-400"
                  title={corner?.title ?? `Place ${i + 1}`}
                >
                  {corner?.text ?? i + 1}
                </span>
                {entry.result && (
                  <span
                    className={cn(
                      "absolute top-0.5 right-0.5 rounded px-0.5 text-[9px] leading-tight font-bold",
                      entry.result === "W"
                        ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                        : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
                    )}
                  >
                    {entry.result}
                  </span>
                )}
                <span className="pointer-events-none">
                  <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={34} noLink showTooltip={false} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {picked && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
          <span>
            Picked: <strong>{entryLabel(picked)}</strong>, now {cur + 1}. Tap a green logo to move it there.
          </span>
          <button
            type="button"
            disabled={prev === undefined}
            onClick={() => prev !== undefined && onChange(moveEntry(order, cur, prev))}
            aria-label={`Move ${entryLabel(picked)} up one place`}
            className="h-6 w-7 rounded border border-blue-300 bg-white text-blue-600 disabled:opacity-30 dark:bg-slate-800"
          >
            ◀
          </button>
          <button
            type="button"
            disabled={next === undefined}
            onClick={() => next !== undefined && onChange(moveEntry(order, cur, next))}
            aria-label={`Move ${entryLabel(picked)} down one place`}
            className="h-6 w-7 rounded border border-blue-300 bg-white text-blue-600 disabled:opacity-30 dark:bg-slate-800"
          >
            ▶
          </button>
          <button type="button" onClick={() => setSelected(null)} className="underline">
            Done
          </button>
        </div>
      )}
    </div>
  );
}
