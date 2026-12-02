"use client";

// Small pieces of the CFP seeding ballot: a logo tile for an entry (used in
// the ranking lists) and the W / L badge.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { cn } from "@/lib/utils";

export function entryLabel(entry: CfpSeedingEntry): string {
  if (entry.result === "W") return `${entry.team_name} (wins title game)`;
  if (entry.result === "L") return `${entry.team_name} (loses title game)`;
  return `${entry.team_name} (not playing)`;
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

/** An entry as a logo with a small W / L corner badge (none for a team not
 *  playing). The name is in the tooltip and for screen readers. */
export function EntryChip({ entry, muted = false }: { entry: CfpSeedingEntry; muted?: boolean }) {
  const label = entryLabel(entry);
  return (
    <span
      title={label}
      aria-label={label}
      role="img"
      className={cn(
        "relative inline-flex h-8 w-8 items-center justify-center rounded-md border",
        muted
          ? "border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-slate-700"
          : "border-gray-300 bg-white dark:border-gray-600 dark:bg-slate-800",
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
