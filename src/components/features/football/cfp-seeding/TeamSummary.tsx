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
          With your ranking above and our odds for each title game.
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="text-xs">
          <thead>
            <tr className="text-gray-500 dark:text-gray-400">
              <th className="py-1 pr-3 text-left font-normal">Seed</th>
              {summary.seeds.map((_, i) => (
                <th key={i} className="w-12 py-1 text-center font-normal">
                  {i + 1}
                </th>
              ))}
              <th className="w-14 py-1 text-center font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-0 border-t border-solid border-gray-200 dark:border-gray-700">
              <td className="py-1.5 pr-3 text-gray-500 dark:text-gray-400">Chance</td>
              {summary.seeds.map((p, i) => (
                <td
                  key={i}
                  className={cn(
                    "py-1.5 text-center",
                    p >= 0.0005 ? "bg-blue-50 font-semibold dark:bg-blue-950/40" : "text-gray-300 dark:text-gray-600",
                  )}
                >
                  {pct(p) || "–"}
                </td>
              ))}
              <td className="py-1.5 text-center font-bold">{pct(summary.inField) || "0%"}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">First opponent</h3>
        {summary.opponents.some((o) => o.plays >= 0.0005) ? (
          <table className="text-xs">
            <thead>
              <tr className="text-gray-500 dark:text-gray-400">
                <th className="py-1 pr-6 text-left font-normal">Opponent</th>
                <th className="py-1 text-right font-normal" title="Chance the two teams play each other in this team's first game">
                  Chance they play
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.opponents
                .filter((o) => o.plays >= 0.0005)
                .map((o) => (
                  <tr key={o.team} className="border-0 border-t border-solid border-gray-100 dark:border-gray-700">
                    <td className="py-1 pr-6">
                      <span className="flex items-center gap-1.5">
                        <TeamLogo logoUrl={logoOf.get(o.team) ?? DEFAULT_LOGO} teamName={o.team} size={16} noLink showTooltip={false} />
                        {o.team}
                      </span>
                    </td>
                    <td className="py-1 text-right font-semibold">{pct(o.plays)}</td>
                  </tr>
                ))}
              <tr className="border-0 border-t border-solid border-gray-300 dark:border-gray-600">
                <td className="py-1 pr-6 font-semibold">Total</td>
                <td className="py-1 text-right font-bold">{pct(summary.opponents.reduce((t, o) => t + o.plays, 0))}</td>
              </tr>
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">Not in the field with your ranking.</p>
        )}
        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          Seeds 5–12 play first (5 v 12, 6 v 11, 7 v 10, 8 v 9, at the higher seed). Seeds 1–4 have a bye and play the
          winner of 8 v 9, 7 v 10, 6 v 11 or 5 v 12, so that team also has to win (our rating model, home field to the
          higher seed). The total is the chance of making the field.
        </p>
      </div>
    </section>
  );
}
