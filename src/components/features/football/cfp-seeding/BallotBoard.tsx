"use client";

// One section of the CFP seeding ballot: every entry as a stat card, in
// ballot order, in one row that scrolls sideways. Clicking a
// card picks it: the cards it can move among turn green and the
// rest gray. Dragging the picked card (mouse or touch) moves it; a drop in a
// gray area lands at the furthest spot it can reach that way. Its arrows
// move it one place. Every card can be picked, teams not playing too. An
// optional `tail` card sits after the last one, fixed (seed 12 once decided;
// user, 2026-12-05): it can be picked but never moves, and nothing moves
// past it.

import type { CfpSeedingEntry, CfpSeedingGame, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";
import { allowedSpots, clampSpot, entryStats, moveEntry, type BallotRules } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useRef, useState } from "react";
import { useRevealInRow, useSelection, type SharedSelection } from "./selection";
import { entryLabel } from "./EntryChip";
import TeamCard, { type CardTone } from "./TeamCard";

const NO_PLACED: ReadonlySet<string> = new Set();
/** Pointer travel (px) before a press on the picked card becomes a drag. */
const DRAG_START_PX = 6;

interface Drag {
  id: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moving: boolean;
  /** Was picked before this press (a press without a drag then un-picks it). */
  wasSelected: boolean;
  /** Spot it would land in (already clamped to where it can go). */
  target: number;
}

export default function BallotBoard({
  order,
  byId,
  rules,
  stats,
  games,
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
  stats: Record<string, CfpTeamStats> | undefined;
  games: readonly CfpSeedingGame[];
  /** Corner text per entry id (e.g. possible seeds); the place in the list
   *  when missing. */
  corners?: ReadonlyMap<string, { text: string; title: string }>;
  /** A fixed last card and its corner text. */
  tail?: { entry: CfpSeedingEntry; corner: string; title: string };
  onChange: (order: string[]) => void;
  /** Final seeding: the cards are shown only; nothing can be picked,
   *  dragged or moved. */
  locked?: boolean;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  // Shared with the sideways ladder on /football/cfpseeding.
  const [pickedId, setPickedId] = useSelection({ selected: sharedSelected, onSelect });
  const selected = locked ? null : pickedId;
  const setSelected = locked ? () => undefined : setPickedId;
  useRevealInRow(boardRef, selected);
  const [drag, setDrag] = useState<Drag | null>(null);

  const cur = selected ? order.indexOf(selected) : -1;
  const spots = useMemo(
    () => (selected && cur >= 0 ? allowedSpots(order, selected, NO_PLACED, rules) : []),
    [selected, cur, order, rules],
  );
  // The cards the picked one can pass: spot j is just ahead of rest[j], so
  // it can pass rest[first .. last - 1].
  const reach = useMemo(() => {
    if (!selected || !spots.length) return new Set<string>();
    const rest = order.filter((id) => id !== selected);
    return new Set(rest.slice(Math.min(...spots), Math.max(...spots)));
  }, [selected, spots, order]);

  const move = (to: number) => {
    if (!selected || to === cur) return;
    onChange(moveEntry(order, cur, to));
  };

  // The spot under the pointer: the card there, its left half meaning "just
  // ahead of it"; between cards, unchanged.
  const spotAt = (x: number, y: number, fallback: number): number => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-idx]");
    if (!el || !boardRef.current?.contains(el)) return fallback;
    const idx = Number(el.dataset.idx);
    if (idx === cur) return cur;
    const restIdx = idx < cur ? idx : idx - 1;
    const r = el.getBoundingClientRect();
    const target = x < r.left + r.width / 2 ? restIdx : restIdx + 1;
    return clampSpot(spots, cur, target);
  };

  const tailPicked = !!tail && selected === tail.entry.id;
  const toneFor = (entry: CfpSeedingEntry): CardTone => {
    if (entry.id === selected) return "selected";
    if (selected && !tailPicked) return reach.has(entry.id) ? "reach" : "out";
    return entry.result ? "normal" : "fixed"; // "fixed" = not playing (look only)
  };

  // Drop marker: just ahead of rest[target] (or after the last card).
  const markerBefore =
    drag?.moving && drag.target !== cur ? order.filter((id) => id !== selected)[drag.target] ?? "__end" : null;
  const marker = (key: string) => (
    <div key={key} aria-hidden className="w-1 shrink-0 self-stretch rounded-full bg-blue-500" />
  );
  const prevSpot = [...spots].reverse().find((s) => s < cur);
  const nextSpot = spots.find((s) => s > cur);

  return (
    <div className="relative">
      {/* One row that scrolls sideways (user, 2026-12-02); pb-8 leaves room
          for the picked card's arrows. */}
      <div ref={boardRef} className="flex items-stretch gap-x-1 overflow-x-auto pb-8">
        {order.map((id, i) => {
          const entry = byId.get(id);
          if (!entry) return null;
          const isSelected = id === selected;
          return [
            markerBefore === id ? marker(`m-${id}`) : null,
            <div
              key={id}
              data-idx={i}
              data-entry={id}
              aria-label={`${i + 1}. ${entryLabel(entry)}`}
              aria-pressed={locked ? undefined : isSelected}
              role={locked ? undefined : "button"}
              tabIndex={locked ? undefined : 0}
              className={cn(
                "relative [&_img]:pointer-events-none",
                !locked && "cursor-pointer select-none",
                isSelected && "cursor-grab touch-none",
                drag?.moving && isSelected && "cursor-grabbing opacity-40",
              )}
              onDragStart={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(isSelected ? null : id);
                }
              }}
              onPointerDown={(e) => {
                if (locked || (e.target as HTMLElement).closest("button")) return;
                // Touch: a first tap only picks the card, so swiping over
                // cards still scrolls the page. Mouse / pen: press and drag.
                if (!isSelected && e.pointerType === "touch") return;
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                setSelected(id);
                setDrag({
                  id,
                  startX: e.clientX,
                  startY: e.clientY,
                  x: e.clientX,
                  y: e.clientY,
                  moving: false,
                  wasSelected: isSelected,
                  target: order.indexOf(id),
                });
              }}
              onPointerMove={(e) => {
                if (!drag) return;
                // Near either edge while dragging, scroll the row.
                const board = boardRef.current;
                if (board && drag.moving) {
                  const r = board.getBoundingClientRect();
                  if (e.clientX < r.left + 48) board.scrollLeft -= 16;
                  else if (e.clientX > r.right - 48) board.scrollLeft += 16;
                }
                const moving =
                  drag.moving || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_START_PX;
                setDrag({
                  ...drag,
                  x: e.clientX,
                  y: e.clientY,
                  moving,
                  target: moving ? spotAt(e.clientX, e.clientY, drag.target) : drag.target,
                });
              }}
              onPointerUp={(e) => {
                if (drag) {
                  if (drag.moving) move(spotAt(e.clientX, e.clientY, drag.target));
                  else if (drag.wasSelected) setSelected(null);
                  setDrag(null);
                  return;
                }
                // Touch tap on a card not yet picked.
                if (!locked && !(e.target as HTMLElement).closest("button")) setSelected(id);
              }}
              onPointerCancel={() => setDrag(null)}
            >
              <TeamCard entry={entry} stats={entryStats(entry, stats, games)} tone={toneFor(entry)}
                corner={corners?.get(id)?.text ?? String(i + 1)}
                cornerTitle={corners?.get(id)?.title ?? `Place ${i + 1}`}
              />
              {isSelected && (
                <div className="absolute inset-x-0 -bottom-7 flex justify-center gap-1">
                  <button
                    type="button"
                    disabled={prevSpot === undefined}
                    onClick={() => prevSpot !== undefined && move(prevSpot)}
                    aria-label={`Move ${entryLabel(entry)} up one place`}
                    className="h-6 w-7 rounded border border-blue-300 bg-white text-xs text-blue-600 disabled:opacity-30 dark:bg-slate-800"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    disabled={nextSpot === undefined}
                    onClick={() => nextSpot !== undefined && move(nextSpot)}
                    aria-label={`Move ${entryLabel(entry)} down one place`}
                    className="h-6 w-7 rounded border border-blue-300 bg-white text-xs text-blue-600 disabled:opacity-30 dark:bg-slate-800"
                  >
                    ▶
                  </button>
                </div>
              )}
            </div>,
          ];
        })}
        {markerBefore === "__end" && marker("m-end")}
        {tail && (
          <div
            data-entry={tail.entry.id}
            role={locked ? undefined : "button"}
            tabIndex={locked ? undefined : 0}
            aria-pressed={locked ? undefined : tailPicked}
            aria-label={`${tail.corner}. ${entryLabel(tail.entry)} (fixed)`}
            title={`${tail.title}: can't be moved`}
            className={cn("relative [&_img]:pointer-events-none", !locked && "cursor-pointer select-none")}
            onClick={() => setSelected(tailPicked ? null : tail.entry.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelected(tailPicked ? null : tail.entry.id);
              }
            }}
          >
            <TeamCard
              entry={tail.entry}
              stats={entryStats(tail.entry, stats, games)}
              tone={tailPicked ? "selected" : "normal"}
              corner={tail.corner}
              cornerTitle={tail.title}
            />
            {tailPicked && (
              <div className="absolute inset-x-0 -bottom-6 text-center text-[10px] text-gray-500 dark:text-gray-400">
                Fixed at seed {tail.corner}
              </div>
            )}
          </div>
        )}
      </div>
      {drag?.moving && selected && byId.get(selected) && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 opacity-90 shadow-xl"
          style={{ left: drag.x, top: drag.y }}
        >
          <TeamCard entry={byId.get(selected)!} stats={entryStats(byId.get(selected)!, stats, games)} tone="selected" />
        </div>
      )}
    </div>
  );
}
