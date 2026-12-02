"use client";

// The open row of the CFP seeding ballot: the row's team and the teams it
// can be placed among, as stat cards side by side in ballot order. The
// row's card (highlighted) is dragged between the others (mouse or touch),
// or moved one place with its arrows. The cards at either end, grayed, are
// as far as it can go.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpOpponent, CfpSeedingEntry, CfpSeedingGame, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";
import { entryStats } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { entryLabel } from "./EntryChip";

const fmt = (v: number | null | undefined, digits = 2) => (v == null ? "–" : v.toFixed(digits));

function OpponentLines({ label, list }: { label: string; list: CfpOpponent[] }) {
  return (
    <div className="pt-1">
      <div className="text-gray-500 dark:text-gray-400">{label}</div>
      {list.length ? (
        <ul className="list-none pl-0">
          {list.map((o, i) => (
            <li key={`${o.team_name}-${i}`} className="flex justify-between gap-1">
              <span className="truncate">
                {o.team_name}
                {o.title && (
                  <span className="ml-1 rounded bg-amber-100 px-0.5 text-[9px] text-amber-800 dark:bg-amber-900 dark:text-amber-200" title="Conference title game">
                    title
                  </span>
                )}
              </span>
              <span className={cn("shrink-0", o.cfp_rank != null ? "text-blue-600 dark:text-blue-400" : "text-gray-400")}>
                {o.cfp_rank != null ? `CFP ${o.cfp_rank}` : o.rating_rank != null ? `Rtg ${o.rating_rank}` : "FCS"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-gray-400">None</div>
      )}
    </div>
  );
}

function StatLine({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-1 border-b border-gray-100 py-0.5 dark:border-gray-700">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="font-medium">{children}</span>
    </div>
  );
}

function TeamCard({
  entry,
  stats,
  tone,
}: {
  entry: CfpSeedingEntry;
  stats: CfpTeamStats | undefined;
  tone: "current" | "normal" | "placed" | "boundary";
}) {
  return (
    <div
      className={cn(
        "w-[9.5rem] shrink-0 rounded-lg border px-2 py-1.5 text-[11px] leading-snug text-gray-800 dark:text-gray-100",
        tone === "current" && "border-blue-500 bg-blue-50 shadow-md ring-2 ring-blue-400 dark:bg-blue-950",
        tone === "normal" && "border-gray-200 bg-white dark:border-gray-600 dark:bg-slate-900",
        tone === "placed" && "border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-slate-800",
        tone === "boundary" && "border-gray-200 bg-gray-100 opacity-45 grayscale dark:border-gray-700 dark:bg-slate-800",
      )}
    >
      <div className="mb-1 flex items-center gap-1 text-xs font-semibold">
        <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={18} noLink showTooltip={false} />
        <span className="truncate">{entry.team_name}</span>
        {entry.result && (
          <span
            className={cn(
              "ml-auto rounded px-1 text-[10px] font-bold",
              entry.result === "W"
                ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
            )}
          >
            {entry.result}
          </span>
        )}
        {!entry.result && <span className="ml-auto text-[10px] font-normal text-gray-400">idle</span>}
      </div>
      {stats ? (
        <>
          <StatLine label="Record">{stats.wins}-{stats.losses}</StatLine>
          <StatLine label="CFP rank">{stats.cfp_rank ?? "–"}</StatLine>
          <StatLine label="Rating">
            {fmt(stats.rating)} <span className="font-normal text-gray-400">#{stats.rating_rank ?? "–"}</span>
          </StatLine>
          <StatLine label="TWV">{fmt(stats.twv)}</StatLine>
          <StatLine label="CFP TWV">{fmt(stats.cfp_twv)}</StatLine>
          <OpponentLines label="Top 3 wins" list={stats.top_wins} />
          <OpponentLines label="Losses" list={stats.loss_list} />
        </>
      ) : null}
    </div>
  );
}

interface DragState {
  x: number;
  y: number;
  /** The spot the card would drop into. */
  target: number | null;
}

export default function BallotCompare({
  entry,
  order,
  spots,
  placed,
  byId,
  stats,
  games,
  onPick,
}: {
  entry: CfpSeedingEntry;
  /** The whole list, this entry included. */
  order: readonly string[];
  /** Indexes in `order` the entry can move to (allowedSpots). */
  spots: readonly number[];
  placed: ReadonlySet<string>;
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  stats: Record<string, CfpTeamStats> | undefined;
  /** Title games, to add each W / L entry's result to its stats. */
  games: readonly CfpSeedingGame[];
  onPick: (spot: number) => void;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const cur = order.indexOf(entry.id);
  // The list without the entry: spot j = just ahead of rest[j].
  const rest = order.filter((id) => id !== entry.id);
  const allowed = new Set(spots);
  const first = Math.min(...spots);
  const last = Math.max(...spots);
  // Shown: one grayed card past each end of the reachable range.
  const lo = Math.max(0, first - 1);
  const hi = Math.min(rest.length - 1, last);
  // Keep the row's card centered in the strip (phones show ~2 cards).
  useEffect(() => {
    const strip = stripRef.current;
    const card = strip?.querySelector<HTMLElement>("[data-current]");
    if (!strip || !card) return;
    strip.scrollLeft = card.offsetLeft - strip.clientWidth / 2 + card.offsetWidth / 2;
  }, [cur, entry.id]);
  const prevSpot = [...spots].reverse().find((s) => s < cur);
  const nextSpot = spots.find((s) => s > cur);

  // The spot for a pointer position: just behind every other card whose
  // middle is left of the pointer.
  const spotAt = (x: number): number | null => {
    const strip = stripRef.current;
    if (!strip) return null;
    let spot = lo;
    strip.querySelectorAll<HTMLElement>("[data-rest]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (x > r.left + r.width / 2) spot = Math.max(spot, Number(el.dataset.rest) + 1);
    });
    const clamped = Math.min(last, Math.max(first, spot));
    return allowed.has(clamped) ? clamped : null;
  };

  // Near either edge while dragging, scroll the strip.
  const autoScroll = (x: number) => {
    const strip = stripRef.current;
    if (!strip) return;
    const r = strip.getBoundingClientRect();
    if (x < r.left + 40) strip.scrollLeft -= 14;
    else if (x > r.right - 40) strip.scrollLeft += 14;
  };

  const marker = (spot: number) => (
    <div
      key={`gap-${spot}`}
      aria-hidden
      className={cn(
        "w-1 shrink-0 self-stretch rounded-full transition-colors",
        drag && drag.target === spot && spot !== cur ? "bg-blue-500" : "bg-transparent",
      )}
    />
  );

  const items: React.ReactNode[] = [];
  for (let i = lo; i <= hi + 1; i++) {
    // Before rest[i] is spot i.
    if (i === cur) {
      items.push(
        <div
          key="current"
          data-current
          title="Drag to a new spot"
          className={cn(
            "relative shrink-0 cursor-grab touch-none select-none [&_img]:pointer-events-none",
            drag && "cursor-grabbing opacity-40",
          )}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag({ x: e.clientX, y: e.clientY, target: cur });
          }}
          onPointerMove={(e) => {
            if (!drag) return;
            autoScroll(e.clientX);
            setDrag({ x: e.clientX, y: e.clientY, target: spotAt(e.clientX) });
          }}
          onPointerUp={(e) => {
            // Read the spot at release: the last move may not have rendered.
            const spot = drag ? spotAt(e.clientX) : null;
            if (spot != null && spot !== cur) onPick(spot);
            setDrag(null);
          }}
          onPointerCancel={() => setDrag(null)}
        >
          <TeamCard entry={entry} stats={entryStats(entry, stats, games)} tone="current" />
          <div className="absolute inset-x-0 -bottom-3 flex justify-center gap-1">
            <button
              type="button"
              disabled={prevSpot === undefined}
              onClick={() => prevSpot !== undefined && onPick(prevSpot)}
              aria-label={`Move ${entryLabel(entry)} up one place`}
              className="h-6 w-7 rounded border border-blue-300 bg-white text-xs text-blue-600 disabled:opacity-30 dark:bg-slate-800"
            >
              ◀
            </button>
            <button
              type="button"
              disabled={nextSpot === undefined}
              onClick={() => nextSpot !== undefined && onPick(nextSpot)}
              aria-label={`Move ${entryLabel(entry)} down one place`}
              className="h-6 w-7 rounded border border-blue-300 bg-white text-xs text-blue-600 disabled:opacity-30 dark:bg-slate-800"
            >
              ▶
            </button>
          </div>
        </div>,
      );
    } else if (i >= first && i <= last) {
      items.push(marker(i));
    }
    if (i > hi) break;
    const id = rest[i];
    const e = byId.get(id);
    if (!e) continue;
    const boundary = i < first || i >= last;
    items.push(
      <div key={id} data-rest={boundary ? undefined : i} aria-label={entryLabel(e)}>
        <TeamCard entry={e} stats={entryStats(e, stats, games)} tone={boundary ? "boundary" : placed.has(id) ? "placed" : "normal"} />
      </div>,
    );
  }

  return (
    <div className="relative">
      <div ref={stripRef} className="relative flex items-stretch gap-1 overflow-x-auto pb-4">
        {items}
      </div>
      {drag && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 opacity-90 shadow-xl"
          style={{ left: drag.x, top: drag.y }}
        >
          <TeamCard entry={entry} stats={entryStats(entry, stats, games)} tone="current" />
        </div>
      )}
    </div>
  );
}
