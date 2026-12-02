"use client";

// /football/cfpseeding: visitors rank the conference-title-game results,
// the backend stores the ballot and returns each team's seed odds. Ballot
// rules: src/lib/cfp-seeding.ts; backend app/api/football/cfp_seeding.py.

import BallotRow, { EntryChip, ResultBadge } from "@/components/features/football/cfp-seeding/BallotRow";
import TeamStatsPanel from "@/components/features/football/cfp-seeding/TeamStatsPanel";
import SeedingTable from "@/components/features/football/whatif/SeedingTable";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import TeamLogo from "@/components/ui/TeamLogo";
import {
  useCfpSeedingBallot,
  useCfpSeedingCrowd,
  useSubmitCfpSeeding,
  type CfpSeedRow,
  type CfpSeedingBallot,
  type CfpSeedingEntry,
} from "@/hooks/useFootballCfpSeeding";
import { allowedSpots, moveEntry, type BallotRules } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import type { TitleSeedRow } from "@/types/football";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

// Crowd totals stay hidden until switched on here (?crowd=1 previews them).
const SHOW_CROWD = false;
const CLIENT_ID_KEY = "cfpSeedingClientId";
const savedKey = (ballot: string) => `cfpSeeding:${ballot}`;

interface Saved {
  order: string[];
  g5Order: string[];
  rows: CfpSeedRow[];
}

interface Draft {
  order: string[];
  g5Order: string[];
  step: number;
  /** Lists as they were when each step started (Back / Edit). */
  history: { order: string[]; g5Order: string[] }[];
}

function clientId(): string {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

function toTableRows(rows: CfpSeedRow[]): TitleSeedRow[] {
  return rows
    .filter((r) => r.in_field > 0)
    .map((r, i) => ({
      team_id: i + 1,
      team_name: r.team_name,
      conference: r.conference ?? "",
      logo_url: r.logo_url ?? "/images/team_logos/default.png",
      in_title_game: true,
      title_current: 0,
      title_whatif: null,
      seeds_current: r.seeds,
      seeds_whatif: null,
      avg_seed_current: r.avg_seed,
      avg_seed_whatif: null,
    }));
}

function freshDraft(ballot: CfpSeedingBallot): Draft {
  return {
    order: ballot.entries.map((e) => e.id),
    g5Order: ballot.g5_entries.map((e) => e.id),
    step: 0,
    history: [],
  };
}

export default function FootballCfpSeedingContent() {
  const searchParams = useSearchParams();
  const showCrowd = SHOW_CROWD || searchParams.get("crowd") === "1";
  const { data: ballot, isLoading, error } = useCfpSeedingBallot();
  const crowd = useCfpSeedingCrowd(showCrowd);
  const submit = useSubmitCfpSeeding();

  const [draftState, setDraftState] = useState<Draft | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  // Until the first pick, the draft is the starting order.
  const draft = useMemo(
    () => draftState ?? (ballot ? freshDraft(ballot) : null),
    [draftState, ballot],
  );
  const setDraft = (update: (d: Draft) => Draft) => {
    if (ballot) setDraftState((d) => update(d ?? freshDraft(ballot)));
  };

  // A ballot already submitted from this browser (localStorage exists only
  // after hydration, so this can't be the initial state).
  const ballotId = ballot?.ballot;
  useEffect(() => {
    if (!ballotId) return;
    try {
      const raw = localStorage.getItem(savedKey(ballotId));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage once
      if (raw) setSaved(JSON.parse(raw) as Saved);
    } catch {
      // A bad saved copy just means starting over.
    }
  }, [ballotId]);

  // Bring the newly opened row into view after Next / Back / Change (not on load).
  const step = draft?.step ?? 0;
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    document.querySelector("[data-active-row]")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [step]);

  const logos = useMemo(
    () => new Map([...(ballot?.entries ?? []), ...(ballot?.g5_entries ?? [])].map((e) => [e.team_name, e.logo_url])),
    [ballot],
  );
  const byId = useMemo(
    () => new Map([...(ballot?.entries ?? []), ...(ballot?.g5_entries ?? [])].map((e) => [e.id, e])),
    [ballot],
  );
  const mainRules: BallotRules | null = useMemo(
    () =>
      ballot
        ? { defaults: ballot.entries.map((e) => e.id), maxMove: ballot.max_move, pairs: ballot.win_before_loss }
        : null,
    [ballot],
  );
  const g5Rules: BallotRules | null = useMemo(
    () => (ballot ? { defaults: ballot.g5_entries.map((e) => e.id), maxMove: ballot.max_move, pairs: [] } : null),
    [ballot],
  );
  // Rows: every title-game result in starting order, then the G5 winners.
  const rows = useMemo(
    () =>
      ballot
        ? [
            ...ballot.entries.filter((e) => e.result !== null).map((e) => ({ id: e.id, group: "main" as const })),
            ...ballot.g5_entries.map((e) => ({ id: e.id, group: "g5" as const })),
          ]
        : [],
    [ballot],
  );

  const title = "CFP Seeding Ballot";
  if (error) {
    return (
      <PageLayoutWrapper title={title} hideTitle isLoading={false}>
        <p className="text-sm text-red-600">The ballot couldn&apos;t load. Please refresh the page.</p>
      </PageLayoutWrapper>
    );
  }
  if (isLoading || !ballot || !draft || !mainRules || !g5Rules) {
    return <PageLayoutWrapper title={title} hideTitle isLoading>{null}</PageLayoutWrapper>;
  }

  const done = draft.step >= rows.length;
  const placedIn = (group: "main" | "g5") =>
    new Set(rows.slice(0, draft.step).filter((r) => r.group === group).map((r) => r.id));

  const pick = (group: "main" | "g5", id: string, spot: number) =>
    setDraft((d) => {
      const list = group === "main" ? d.order : d.g5Order;
      const moved = moveEntry(list, list.indexOf(id), spot);
      return group === "main" ? { ...d, order: moved } : { ...d, g5Order: moved };
    });
  const next = () =>
    setDraft((d) => ({ ...d, step: d.step + 1, history: [...d.history, { order: d.order, g5Order: d.g5Order }] }));
  const goTo = (step: number) =>
    setDraft((d) => {
      if (step >= d.step) return d;
      // history[k] is the state after row k was placed; row `step` starts from history[step - 1].
      const start = step === 0 ? { order: freshDraft(ballot).order, g5Order: freshDraft(ballot).g5Order } : d.history[step - 1];
      return { ...d, ...start, step, history: d.history.slice(0, step) };
    });

  const onSubmit = () => {
    submit.mutate(
      { client_id: clientId(), order: draft.order, g5_order: draft.g5Order },
      {
        onSuccess: (result) => {
          const value = { order: draft.order, g5Order: draft.g5Order, rows: result.seed_rows };
          setSaved(value);
          localStorage.setItem(savedKey(ballot.ballot), JSON.stringify(value));
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  };
  const startOver = () => {
    setDraftState(null);
    setSaved(null);
    submit.reset();
  };

  const mainGames = ballot.games.filter((g) => g.group === "main");
  const g5Games = ballot.games.filter((g) => g.group === "g5");

  const renderRow = (row: (typeof rows)[number], k: number) => {
    const entry = byId.get(row.id) as CfpSeedingEntry;
    const list = row.group === "main" ? draft.order : draft.g5Order;
    const rules = row.group === "main" ? mainRules : g5Rules;
    const active = k === draft.step;
    const past = k < draft.step;
    const label = (
      <div className="flex w-44 shrink-0 items-center gap-1.5">
        <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={20} noLink showTooltip={false} />
        <span className="font-medium">{entry.team_name}</span>
        <ResultBadge result={entry.result} />
      </div>
    );
    if (!active) {
      const idx = list.indexOf(entry.id);
      const prev = idx > 0 ? byId.get(list[idx - 1])?.team_name : null;
      return (
        <li key={row.id} className={cn("flex items-center gap-3 px-3 py-1.5 text-sm", !past && "opacity-40")}>
          {label}
          {past && (
            <>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {prev ? `behind ${byId.get(list[idx - 1])?.result === "L" ? `losing ${prev}` : byId.get(list[idx - 1])?.result === "W" ? `winning ${prev}` : prev}` : "first"}
              </span>
              <button type="button" onClick={() => goTo(k)} className="ml-auto text-xs text-blue-600 hover:underline dark:text-blue-400">
                Change
              </button>
            </>
          )}
        </li>
      );
    }
    const placed = placedIn(row.group);
    const spots = allowedSpots(list, entry.id, placed, rules);
    // The teams this row can be placed among (the row's window), row team first.
    const rest = list.filter((id) => id !== entry.id);
    const windowTeams = rest
      .slice(Math.max(0, Math.min(...spots) - 1), Math.max(...spots) + 1)
      .map((id) => byId.get(id)?.team_name)
      .filter((t): t is string => !!t);
    const compareTeams = [...new Set([entry.team_name, ...windowTeams])];
    return (
      <li key={row.id} data-active-row className="scroll-mt-24 rounded-lg border border-blue-200 bg-blue-50/40 px-3 py-3 dark:border-blue-900 dark:bg-blue-950/30">
        <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
          {label}
          <span className="text-xs text-gray-600 dark:text-gray-300">
            {spots.length === 1
              ? "Only one place is possible for this team."
              : "Drag it or pick a + to move it, or keep it where it is."}
          </span>
        </div>
        <BallotRow
          entry={entry}
          order={list}
          spots={spots}
          placed={placed}
          byId={byId}
          onPick={(spot) => pick(row.group, entry.id, spot)}
        />
        {ballot.team_stats && (
          <div className="mt-3">
            <TeamStatsPanel teams={compareTeams} stats={ballot.team_stats} logos={logos} highlight={entry.team_name} />
          </div>
        )}
        <div className="mt-3 flex gap-2">
          {k > 0 && (
            <button type="button" onClick={() => goTo(k - 1)} className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600">
              Back
            </button>
          )}
          <button type="button" onClick={next} className="rounded-md bg-blue-600 px-4 py-1 text-sm font-medium text-white hover:bg-blue-700">
            {k === rows.length - 1 ? "Review" : "Next"}
          </button>
        </div>
      </li>
    );
  };

  const mainRows = rows.map((r, k) => [r, k] as const).filter(([r]) => r.group === "main");
  const g5Rows = rows.map((r, k) => [r, k] as const).filter(([r]) => r.group === "g5");

  return (
    <ErrorBoundary level="page">
      <PageLayoutWrapper title={title} hideTitle isLoading={false}>
        <div className="-mt-2 space-y-5 md:-mt-6">
          <div>
            <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
              CFP Seeding Ballot
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-gray-600 dark:text-gray-300">
              Rank each conference championship result the way you think the committee will: a winning
              and a losing version of each team. Teams not playing stay in their current order, and the
              Big Ten loser is out. Seed 12 goes to the Group of 5 champion you rank highest. Each team
              can move up to {ballot.max_move} places. We combine your ranking with our odds for every
              title game to show the chance each team lands at each seed.
            </p>
          </div>

          <section className="card">
            <h2 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">Title game odds</h2>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600 dark:text-gray-300">
              {[...mainGames, ...g5Games].map((g) => (
                <span key={g.team}>
                  <span className="text-gray-400">{g.conference}:</span>{" "}
                  {g.winner ? (
                    <strong>{g.winner} won</strong>
                  ) : (
                    <>
                      {g.team} {g.team_prob.toFixed(0)}% – {g.opponent} {(100 - g.team_prob).toFixed(0)}%
                    </>
                  )}
                </span>
              ))}
            </div>
          </section>

          {saved && (
            <section className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Your CFP seed odds</h2>
                <button type="button" onClick={startOver} className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600">
                  Change my ballot
                </button>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                % chance at each seed, from your ranking and our title-game odds.
              </p>
              <SeedingTable rows={toTableRows(saved.rows)} hasCalculated={false} />
              <RankingList title="Your ranking" ids={saved.order} byId={byId} />
              <RankingList title="Your Group of 5 order" ids={saved.g5Order} byId={byId} />
            </section>
          )}

          {!saved && (
            <>
              <section className="card">
                <h2 className="mb-1 text-lg font-semibold text-slate-700 dark:text-slate-200">Seeds 1–11</h2>
                <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                  Grayed teams at either end are as far as this team can go.
                </p>
                <ol className="list-none space-y-1 pl-0">{mainRows.map(([r, k]) => renderRow(r, k))}</ol>
              </section>
              <section className="card">
                <h2 className="mb-1 text-lg font-semibold text-slate-700 dark:text-slate-200">Seed 12: Group of 5 champion</h2>
                <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                  Rank the possible champions. The highest one that wins its title game is seed 12.
                </p>
                <ol className="list-none space-y-1 pl-0">{g5Rows.map(([r, k]) => renderRow(r, k))}</ol>
              </section>
              {done && (
                <section className="card space-y-3">
                  <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Review and submit</h2>
                  <RankingList title="Your ranking" ids={draft.order} byId={byId} />
                  <RankingList title="Your Group of 5 order" ids={draft.g5Order} byId={byId} />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => goTo(rows.length - 1)} className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600">
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={onSubmit}
                      disabled={submit.isPending}
                      className="rounded-md bg-blue-600 px-4 py-1 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {submit.isPending ? "Submitting…" : "Submit ballot"}
                    </button>
                  </div>
                  {submit.error && <p className="text-sm text-red-600">{submit.error.message}</p>}
                </section>
              )}
            </>
          )}

          {showCrowd && crowd.data && (
            <section className="card space-y-3">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">
                Everyone&apos;s ballots ({crowd.data.ballots.toLocaleString()})
              </h2>
              {crowd.data.ballots > 0 && (
                <>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Seed odds averaged over every visitor&apos;s latest ballot.
                  </p>
                  <SeedingTable rows={toTableRows(crowd.data.seed_rows)} hasCalculated={false} />
                  <RankingList title="Consensus ranking (by average place)" ids={crowd.data.entries.map((e) => e.id)} byId={byId} />
                  <RankingList title="Consensus Group of 5 order" ids={crowd.data.g5_entries.map((e) => e.id)} byId={byId} />
                </>
              )}
            </section>
          )}
        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}

function RankingList({
  title,
  ids,
  byId,
}: {
  title: string;
  ids: readonly string[];
  byId: ReadonlyMap<string, CfpSeedingEntry>;
}) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">{title}</h3>
      <ol className="flex flex-wrap gap-1">
        {ids.map((id, i) => {
          const entry = byId.get(id);
          return entry ? (
            <li key={id} className="flex items-center gap-0.5 text-xs text-gray-400">
              <span>{i + 1}.</span>
              <EntryChip entry={entry} tone={entry.result === null ? "placed" : "normal"} />
            </li>
          ) : null;
        })}
      </ol>
    </div>
  );
}
