"use client";

// Team summary under the CFP seeding ballot: pick a team, see its chance of
// each seed with the visitor's ranking, each possible first opponent, and
// the chance the two actually play (src/lib/cfp-seeding.ts teamSummary).

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingBallot, CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { teamSummary } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

const DEFAULT_LOGO = "/images/team_logos/default.png";
const pct = (p: number) => (p >= 0.0005 ? `${(p * 100).toFixed(1)}%` : "");

export default function TeamSummary({
  ballot,
  order,
  g5Order,
  byId,
}: {
  ballot: CfpSeedingBallot;
  order: readonly string[];
  g5Order: readonly string[];
  byId: ReadonlyMap<string, CfpSeedingEntry>;
}) {
  const teams = useMemo(() => {
    const seen = new Map<string, string>();
    for (const e of [...ballot.entries, ...ballot.g5_entries]) {
      if (!seen.has(e.team_name)) seen.set(e.team_name, e.logo_url);
    }
    return [...seen].map(([name, logo]) => ({ name, logo }));
  }, [ballot]);
  const logoOf = useMemo(() => new Map(teams.map((t) => [t.name, t.logo])), [teams]);
  const [team, setTeam] = useState(teams[0]?.name ?? "");

  const summary = useMemo(
    () => teamSummary(team, order, g5Order, byId, ballot.games, ballot.ratings, ballot.win_model),
    [team, order, g5Order, byId, ballot],
  );

  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Team summary</h2>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">Team</span>
          <TeamLogo logoUrl={logoOf.get(team) ?? DEFAULT_LOGO} teamName={team} size={20} noLink showTooltip={false} />
          <select
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            className="rounded border border-gray-300 bg-white px-2 py-1 text-sm dark:border-gray-600 dark:bg-slate-800"
          >
            {teams.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          With your ranking above and our odds for each title game. Makes the field: {pct(summary.inField) || "0%"}
        </span>
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">Seed</h3>
        <div className="flex flex-wrap gap-1">
          {summary.seeds.map((p, i) => (
            <div
              key={i}
              className={cn(
                "w-14 rounded border px-1 py-1 text-center text-xs",
                p >= 0.0005
                  ? "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/40"
                  : "border-gray-200 text-gray-300 dark:border-gray-700 dark:text-gray-600",
              )}
            >
              <div className="text-[10px] text-gray-500 dark:text-gray-400">#{i + 1}</div>
              <div className="font-semibold">{pct(p) || "–"}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">First opponent</h3>
        {summary.opponents.length ? (
          <table className="text-xs">
            <thead>
              <tr className="text-gray-500 dark:text-gray-400">
                <th className="py-1 pr-4 text-left font-normal">Opponent</th>
                <th
                  className="py-1 pr-4 text-right font-normal"
                  title="Chance this team is in the bracket slot: the opponent, or for a 1-4 seed one of the two teams playing for the spot"
                >
                  In their path
                </th>
                <th className="py-1 text-right font-normal" title="Chance the two teams play each other in this team's next game">
                  They play
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.opponents.map((o) => (
                <tr key={o.team} className="border-t border-gray-100 dark:border-gray-700">
                  <td className="py-1 pr-4">
                    <span className="flex items-center gap-1.5">
                      <TeamLogo logoUrl={logoOf.get(o.team) ?? DEFAULT_LOGO} teamName={o.team} size={16} noLink showTooltip={false} />
                      {o.team}
                    </span>
                  </td>
                  <td className="py-1 pr-4 text-right">{pct(o.paired)}</td>
                  <td className="py-1 text-right font-semibold">{pct(o.plays)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">Not in the field with your ranking.</p>
        )}
        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          Seeds 5–12 play first (5 v 12, 6 v 11, 7 v 10, 8 v 9, at the higher seed). Seeds 1–4 have a bye and play the
          winner of 8 v 9, 7 v 10, 6 v 11 or 5 v 12, so &ldquo;They play&rdquo; also needs that team to win (our rating
          model, home field to the higher seed).
        </p>
      </div>
    </section>
  );
}
