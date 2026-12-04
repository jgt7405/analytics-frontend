"use client";

// The picked entry, shared between the boards on one page (pick a team in
// the sideways ladder and its stat card is picked too, and the reverse), or
// kept by the board itself when no shared value is passed.

import { useEffect, useState, type RefObject } from "react";

export interface SharedSelection {
  selected?: string | null;
  onSelect?: (id: string | null) => void;
}

export function useSelection({ selected, onSelect }: SharedSelection) {
  const [own, setOwn] = useState<string | null>(null);
  return selected !== undefined && onSelect ? ([selected, onSelect] as const) : ([own, setOwn] as const);
}

/** When the picked entry changes, scroll the row sideways (only) so its
 *  element (`[data-entry="<id>"]`) is in view; the page doesn't move. */
export function useRevealInRow(row: RefObject<HTMLElement | null>, selected: string | null) {
  useEffect(() => {
    const box = row.current;
    if (!box || !selected) return;
    const el = box.querySelector<HTMLElement>(`[data-entry="${CSS.escape(selected)}"]`);
    if (!el) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.left >= b.left && r.right <= b.right) return;
    box.scrollBy({ left: r.left - b.left - (b.width - r.width) / 2, behavior: "smooth" });
  }, [row, selected]);
}
