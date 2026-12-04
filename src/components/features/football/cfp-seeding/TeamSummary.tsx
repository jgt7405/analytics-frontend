"use client";

// Team summary under the CFP seeding ballot, with the visitor's ranking:
// every team's chance of each seed (seeds across the top, totals below;
// the totals row above was dropped, user 2026-12-02), then for the team picked in the dropdown (highlighted in the
// table) each possible first opponent and the chance the two play.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingBallot, CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { possibleFields, seedMatrix, teamSummary } from "@/lib/cfp-seeding";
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

  // Every team that can make the field, best average seed first. Totals
  // come from the rows shown (a hidden sliver can leave a seed a hair under
  // 100%).
  const matrix = useMemo(() => {
    const m = seedMatrix(possibleFields(order, g5Order, byId, ballot.games));
    const avg = (s: number[]) => {
      const t = s.reduce((a, b) => a + b, 0);
      return t ? s.reduce((a, p, i) => a + p * (i + 1), 0) / t : 99;
    };
    // Rows under 0.05% (they'd show blank) are left out; ties on average
    // seed (the G5 teams, all 12) go to the likelier one.
    return [...m]
      .map(([name, seeds]) => ({ name, seeds, total: seeds.reduce((a, b) => a + b, 0) }))
      .filter((r) => r.total >= 0.0005)
      .sort((a, b) => avg(a.seeds) - avg(b.seeds) || b.total - a.total);
  }, [order, g5Order, byId, ballot]);
  const seedTotals = Array.from({ length: 12 }, (_, i) => matrix.reduce((t, r) => t + r.seeds[i], 0));
  const grandTotal = seedTotals.reduce((a, b) => a + b, 0);

  const summary = useMemo(
    () => teamSummary(team, order, g5Order, byId, ballot.games, ballot.ratings, ballot.win_model),
    [team, order, g5Order, byId, ballot],
  );

  // First-opponent table: the seeds this team can get across the top,
  // each opponent's chance of being its first game at that seed.
  const teamSeeds = summary.seeds.map((p, i) => (p >= 0.0005 ? i + 1 : 0)).filter(Boolean);
  const oppRows = summary.opponents.filter((o) => o.plays >= 0.0005);
  const oppTotalsRow = (key: string) => (
    <tr
      key={key}
      className={cn(
        "border-0 border-solid border-gray-300 font-semibold text-gray-600 dark:border-gray-600 dark:text-gray-300",
        key === "top" ? "border-b" : "border-t",
      )}
    >
      <td className="py-1 pr-6">Total</td>
      {teamSeeds.map((s) => (
        <td key={s} className="py-1 text-center">
          {pct(oppRows.reduce((t, o) => t + o.playsBySeed[s - 1], 0))}
        </td>
      ))}
      <td className="py-1 text-center">{pct(oppRows.reduce((t, o) => t + o.plays, 0))}</td>
    </tr>
  );

  const totalsRow = (key: string) => (
    <tr
      key={key}
      className={cn(
        "border-0 border-solid border-gray-300 font-semibold text-gray-600 dark:border-gray-600 dark:text-gray-300",
        key === "top" ? "border-b" : "border-t",
      )}
    >
      <td className="py-1 pr-3">Total</td>
      {seedTotals.map((p, i) => (
        <td key={i} className="py-1 text-center">
          {pct(p) || "–"}
        </td>
      ))}
      {/* Each seed is 100%, so the grand total is the field size. */}
      <td className="py-1 text-center">{grandTotal ? `${Math.round(grandTotal)} teams` : "–"}</td>
    </tr>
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
              {seedTotals.map((_, i) => (
                <th key={i} className="w-12 py-1 text-center font-semibold">
                  {i + 1}
                </th>
              ))}
              <th className="w-14 py-1 text-center font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map((r) => (
              <tr
                key={r.name}
                onClick={() => setTeam(r.name)}
                className={cn(
                  "cursor-pointer border-0 border-t border-solid border-gray-100 dark:border-gray-700",
                  r.name === team && "outline outline-2 outline-blue-400",
                )}
              >
                <td className="py-1 pr-3 whitespace-nowrap">
                  <span className="flex items-center gap-1.5">
                    <TeamLogo logoUrl={logoOf.get(r.name) ?? DEFAULT_LOGO} teamName={r.name} size={16} noLink showTooltip={false} />
                    <span className={cn(r.name === team && "font-semibold")}>{r.name}</span>
                  </span>
                </td>
                {r.seeds.map((p, i) => (
                  <td
                    key={i}
                    className="py-1 text-center"
                    // Shade by chance, like a heat map.
                    style={p >= 0.0005 ? { backgroundColor: `rgba(0, 151, 178, ${0.08 + 0.5 * p})` } : undefined}
                  >
                    {pct(p)}
                  </td>
                ))}
                <td className="py-1 text-center font-semibold">{pct(r.total) || "–"}</td>
              </tr>
            ))}
            {totalsRow("bottom")}
          </tbody>
        </table>
        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          Click a row to see that team&apos;s first opponents below.
        </p>
      </div>

      <div>
        <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">First opponent</h3>
        {oppRows.length ? (
          <div className="overflow-x-auto">
            <table className="text-xs">
              <thead>
                <tr className="text-gray-500 dark:text-gray-400">
                  <th className="py-1 pr-6 text-left font-normal">
                    {team} as seed
                  </th>
                  {teamSeeds.map((s) => (
                    <th key={s} className="w-16 py-1 text-center font-semibold">
                      {s}
                    </th>
                  ))}
                  <th className="w-16 py-1 text-center font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {oppTotalsRow("top")}
                {oppRows.map((o) => (
                  <tr key={o.team} className="border-0 border-t border-solid border-gray-100 dark:border-gray-700">
                    <td className="py-1 pr-6 whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <TeamLogo logoUrl={logoOf.get(o.team) ?? DEFAULT_LOGO} teamName={o.team} size={16} noLink showTooltip={false} />
                        {o.team}
                      </span>
                    </td>
                    {teamSeeds.map((s) => {
                      const p = o.playsBySeed[s - 1];
                      return (
                        <td
                          key={s}
                          className="py-1 text-center"
                          title={p >= 0.0005 ? `${team} as the ${s} seed plays ${o.team} ${pct(p)} of the time` : undefined}
                          style={p >= 0.0005 ? { backgroundColor: `rgba(0, 151, 178, ${0.08 + 0.5 * p})` } : undefined}
                        >
                          {pct(p)}
                        </td>
                      );
                    })}
                    <td className="py-1 text-center font-semibold">{pct(o.plays)}</td>
                  </tr>
                ))}
                {oppTotalsRow("bottom")}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">Not in the field with your ranking.</p>
        )}
        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          Seeds 5–12 play first (5 v 12, 6 v 11, 7 v 10, 8 v 9, at the higher seed). Seeds 1–4 have a bye and play the
          winner of 8 v 9, 7 v 10, 6 v 11 or 5 v 12, so that team also has to win (our rating model, home field to the
          higher seed). Each seed&apos;s total is the chance of getting that seed; the overall total is the chance of
          making the field.
        </p>
      </div>
    </section>
  );
}
