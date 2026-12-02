"use client";

// One row of the CFP seeding ballot: where the row's entry goes among its
// neighbors. The entries just outside the reachable range are grayed (it
// can't pass them); each gap inside it is a spot the visitor can pick,
// either by clicking its + or by dragging the entry there.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { cn } from "@/lib/utils";
import { useRef, useState } from "react";

/** A ballot entry as a logo, with a small W / L corner badge for a
 *  title-game result (none for a team not playing). The name is in the
 *  tooltip and for screen readers. */
export function EntryChip({
  entry,
  tone = "normal",
  className,
}: {
  entry: CfpSeedingEntry;
  tone?: "normal" | "boundary" | "placed" | "current";
  className?: string;
}) {
  const label =
    entry.result === "W"
      ? `${entry.team_name} (wins title game)`
      : entry.result === "L"
        ? `${entry.team_name} (loses title game)`
        : `${entry.team_name} (not playing)`;
  return (
    <span
      title={label}
      aria-label={label}
      role="img"
      className={cn(
        "relative inline-flex h-8 w-8 items-center justify-center rounded-md border",
        tone === "normal" && "border-gray-300 bg-white dark:border-gray-600 dark:bg-slate-800",
        tone === "placed" && "border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-slate-700",
        tone === "boundary" && "border-gray-200 bg-gray-100 opacity-40 grayscale dark:border-gray-700 dark:bg-slate-800",
        tone === "current" && "border-blue-500 bg-blue-50 ring-2 ring-blue-400 dark:bg-blue-950",
        className,
      )}
    >
      <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={20} noLink showTooltip={false} />
      {entry.result && (
        <span
          className={cn(
            "absolute -right-1 -bottom-1 rounded px-0.5 text-[9px] leading-tight font-bold",
            entry.result === "W"
              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
              : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
          )}
        >
          {entry.result}
        </span>
      )}
    </span>
  );
}

export function ResultBadge({ result }: { result: CfpSeedingEntry["result"] }) {
  if (result === "W") {
    return <span className="rounded bg-green-100 px-1 text-[10px] font-semibold text-green-700 dark:bg-green-900 dark:text-green-200">W</span>;
  }
  if (result === "L") {
    return <span className="rounded bg-red-100 px-1 text-[10px] font-semibold text-red-700 dark:bg-red-900 dark:text-red-200">L</span>;
  }
  return <span className="rounded bg-gray-100 px-1 text-[10px] text-gray-500 dark:bg-slate-700 dark:text-gray-300">idle</span>;
}

interface DragState {
  x: number;
  y: number;
  /** The spot the entry would drop into, or null outside the row. */
  target: number | null;
}

export default function BallotRow({
  entry,
  order,
  spots,
  placed,
  byId,
  onPick,
}: {
  entry: CfpSeedingEntry;
  /** The whole list, this entry included. */
  order: readonly string[];
  /** Indexes in `order` the entry can move to (allowedSpots). */
  spots: readonly number[];
  placed: ReadonlySet<string>;
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  onPick: (spot: number) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const cur = order.indexOf(entry.id);
  // The list without the entry: spot j = just ahead of rest[j].
  const rest = order.filter((id) => id !== entry.id);
  const allowed = new Set(spots);
  const first = Math.min(...spots);
  const last = Math.max(...spots);

  // Dragging (mouse or touch, via pointer events): the spot under the
  // pointer. Over a team chip, its left half means "ahead of it".
  const spotAt = (x: number, y: number): number | null => {
    const el = document.elementFromPoint(x, y);
    const row = rowRef.current;
    if (!el || !row || !row.contains(el)) return null;
    const slot = el.closest<HTMLElement>("[data-spot]");
    if (slot) return Number(slot.dataset.spot);
    const chipEl = el.closest<HTMLElement>("[data-chip]");
    if (!chipEl) return null;
    const rect = chipEl.getBoundingClientRect();
    const idx = Number(chipEl.dataset.chip);
    const spot = x < rect.left + rect.width / 2 ? idx : idx + 1;
    return Math.min(last, Math.max(first, spot));
  };
  const dropTarget = drag?.target != null && allowed.has(drag.target) ? drag.target : null;

  const chip = (idx: number, boundary: boolean) => {
    const id = rest[idx];
    if (id === undefined) return null;
    const e = byId.get(id);
    if (!e) return null;
    return (
      <span key={`chip-${id}`} data-chip={boundary ? undefined : idx}>
        <EntryChip entry={e} tone={boundary ? "boundary" : placed.has(id) ? "placed" : "normal"} />
      </span>
    );
  };

  const items: React.ReactNode[] = [];
  if (first > 0) items.push(chip(first - 1, true));
  for (let spot = first; spot <= last; spot++) {
    if (spot > first) items.push(chip(spot - 1, false));
    if (spot === cur) {
      items.push(
        <span
          key="current"
          data-spot={cur}
          title="Drag to a new spot"
          // The logo is an image: without this the browser starts its own
          // image drag, which cancels ours.
          className={cn("cursor-grab touch-none select-none [&_img]:pointer-events-none", drag && "cursor-grabbing opacity-40")}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag({ x: e.clientX, y: e.clientY, target: cur });
          }}
          onPointerMove={(e) => {
            if (drag) setDrag({ x: e.clientX, y: e.clientY, target: spotAt(e.clientX, e.clientY) });
          }}
          onPointerUp={(e) => {
            // Read the spot where the pointer is released: the last move's
            // state may not have rendered yet.
            const spot = drag ? spotAt(e.clientX, e.clientY) : null;
            if (spot != null && spot !== cur && allowed.has(spot)) onPick(spot);
            setDrag(null);
          }}
          onPointerCancel={() => setDrag(null)}
        >
          <EntryChip entry={entry} tone="current" />
        </span>,
      );
    } else {
      const ahead = rest[spot] ? byId.get(rest[spot])?.team_name : null;
      items.push(
        <button
          key={`spot-${spot}`}
          type="button"
          data-spot={spot}
          disabled={!allowed.has(spot)}
          onClick={() => onPick(spot)}
          aria-label={ahead ? `Place ${entry.team_name} ahead of ${ahead}` : `Place ${entry.team_name} last`}
          className={cn(
            "h-8 w-5 rounded-md border border-dashed border-blue-300 p-0 text-sm leading-none text-blue-500 hover:border-blue-500 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30 dark:border-blue-700 dark:hover:bg-blue-950",
            dropTarget === spot && "w-8 border-solid border-blue-500 bg-blue-100 dark:bg-blue-900",
          )}
        >
          +
        </button>,
      );
    }
  }
  items.push(chip(last, true));

  return (
    <div ref={rowRef} className="flex flex-wrap items-center gap-1.5">
      {items}
      {drag && (
        <span
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 shadow-lg"
          style={{ left: drag.x, top: drag.y }}
        >
          <EntryChip entry={entry} tone="current" />
        </span>
      )}
    </div>
  );
}
