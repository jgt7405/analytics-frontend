"use client";

// One row of the CFP seeding ballot: where the row's entry goes among its
// neighbors. The entries just outside the reachable range are grayed (it
// can't pass them); each gap inside it is a spot the visitor can pick.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { cn } from "@/lib/utils";

export function EntryChip({
  entry,
  tone = "normal",
  className,
}: {
  entry: CfpSeedingEntry;
  tone?: "normal" | "boundary" | "placed" | "current";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-xs whitespace-nowrap",
        tone === "normal" && "border-gray-300 bg-white text-gray-800 dark:border-gray-600 dark:bg-slate-800 dark:text-gray-100",
        tone === "placed" && "border-gray-300 bg-gray-100 text-gray-700 dark:border-gray-600 dark:bg-slate-700 dark:text-gray-200",
        tone === "boundary" && "border-gray-200 bg-gray-100 text-gray-400 opacity-60 dark:border-gray-700 dark:bg-slate-800 dark:text-gray-500",
        tone === "current" && "border-blue-500 bg-blue-50 text-blue-900 ring-2 ring-blue-400 dark:bg-blue-950 dark:text-blue-100",
        className,
      )}
    >
      <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={16} noLink showTooltip={false} />
      <span>{entry.team_name}</span>
      <ResultBadge result={entry.result} />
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
  const cur = order.indexOf(entry.id);
  // The list without the entry: spot j = just ahead of rest[j].
  const rest = order.filter((id) => id !== entry.id);
  const allowed = new Set(spots);
  const first = Math.min(...spots);
  const last = Math.max(...spots);

  const chip = (idx: number, boundary: boolean) => {
    const id = rest[idx];
    if (id === undefined) return null;
    const e = byId.get(id);
    if (!e) return null;
    return (
      <EntryChip
        key={`chip-${id}`}
        entry={e}
        tone={boundary ? "boundary" : placed.has(id) ? "placed" : "normal"}
      />
    );
  };

  const items: React.ReactNode[] = [];
  if (first > 0) items.push(chip(first - 1, true));
  for (let spot = first; spot <= last; spot++) {
    if (spot > first) items.push(chip(spot - 1, false));
    if (spot === cur) {
      items.push(<EntryChip key="current" entry={entry} tone="current" />);
    } else {
      const ahead = rest[spot] ? byId.get(rest[spot])?.team_name : null;
      items.push(
        <button
          key={`spot-${spot}`}
          type="button"
          disabled={!allowed.has(spot)}
          onClick={() => onPick(spot)}
          aria-label={ahead ? `Place ${entry.team_name} ahead of ${ahead}` : `Place ${entry.team_name} last`}
          className="h-7 min-w-[1.75rem] rounded-md border border-dashed border-blue-300 px-1 text-xs text-blue-500 hover:border-blue-500 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30 dark:border-blue-700 dark:hover:bg-blue-950"
        >
          ＋
        </button>,
      );
    }
  }
  items.push(chip(last, true));

  return <div className="flex flex-wrap items-center gap-1">{items}</div>;
}
