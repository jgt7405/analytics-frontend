import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { VenueProbabilities } from "@/content/datadesk/schedule-analysis/win-probability";

// Shared by the schedule analysis charts, whose x-axis is the opponent's
// composite rating rank, from No. 1 (left) to last (right).

export type Venue = keyof VenueProbabilities;

// Checked for color-blind separation and contrast on white and slate-900.
export const VENUES: ReadonlyArray<{ key: Venue; label: string; color: string }> = [
  { key: "home", label: "Home", color: "#0097B2" },
  { key: "neutral", label: "Neutral", color: "#8B5CF6" },
  { key: "away", label: "Away", color: "#EA580C" },
];

export const MARGIN = { top: 26, right: 14, bottom: 46, left: 46 };

/** Whole percents, without rounding a possible result to 0% or 100%. */
export function percent(p: number): string {
  if (p > 0.99) return ">99%";
  if (p < 0.01) return "<1%";
  return `${Math.round(p * 100)}%`;
}

/** Size, scale and the selected rank (pointer, touch or arrow keys). */
export function useRankChart(last: number, startRank: number) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const plotWidth = Math.max(0, size.width - MARGIN.left - MARGIN.right);
  const x = (rank: number) => MARGIN.left + ((rank - 1) / (last - 1)) * plotWidth;
  const select = (rank: number) => setActive(Math.min(last, Math.max(1, rank)));

  // Every 50th rank (every 100th on phones), and the last team unless its
  // label would run into the one before.
  const step = plotWidth < 480 ? 100 : 50;
  const ticks = [1];
  for (let rank = step; rank < last - step / 2; rank += step) ticks.push(rank);
  ticks.push(last);

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left;
    select(Math.round((offset / plotWidth) * (last - 1)) + 1);
  };

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const from = active ?? startRank;
    const jump = event.shiftKey ? 10 : 1;
    const next: Record<string, number> = {
      ArrowLeft: from - jump,
      ArrowRight: from + jump,
      Home: 1,
      End: last,
    };
    if (event.key === "Escape") setActive(null);
    if (!(event.key in next)) return;
    event.preventDefault();
    select(next[event.key]);
  };

  const tooltipLeft = (width: number) => {
    const at = x(active ?? 1);
    return at + 14 + width > size.width ? Math.max(0, at - 14 - width) : at + 14;
  };

  return {
    boxRef,
    size,
    plotWidth,
    x,
    ticks,
    active,
    tooltipLeft,
    handlers: {
      onPointerMove: pick,
      onPointerDown: pick,
      onPointerLeave: (event: PointerEvent<SVGSVGElement>) => {
        if (event.pointerType === "mouse") setActive(null);
      },
      onKeyDown,
      onBlur: () => setActive(null),
    },
  };
}
