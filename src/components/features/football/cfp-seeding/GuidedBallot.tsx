"use client";

// The guided CFP seeding ballot (/football/cfpseedingtest): questions, one
// set per team not playing ("who should be ranked higher?"), then ordering
// each section between those teams, then the Group of 5, then a review and
// submit. The logic (which questions, which options) is in
// src/lib/cfp-guided.ts; the order it builds is the same ballot the boards
// edit.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry, CfpSeedingGame } from "@/hooks/useFootballCfpSeeding";
import {
  assembleOrder,
  completeSection,
  guidedState,
  nextOptions,
  questionKey,
  withForced,
  type GuidedQuestion,
} from "@/lib/cfp-guided";
import type { BallotRules } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import LadderBoard from "./LadderBoard";

type Step =
  | { kind: "questions"; set: number }
  | { kind: "section"; section: number }
  | { kind: "g5" }
  | { kind: "review" };

function describe(entry: CfpSeedingEntry, games: readonly CfpSeedingGame[]): string {
  if (!entry.result) return "Not playing";
  const game = games.find((g) => g.team === entry.team_name || g.opponent === entry.team_name);
  const title = game ? `${game.conference} title game` : "title game";
  return entry.result === "W" ? `if they win the ${title}` : `if they lose the ${title}`;
}

function Logo({ entry, size = 28 }: { entry: CfpSeedingEntry; size?: number }) {
  return (
    <span className="pointer-events-none shrink-0">
      <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={size} noLink showTooltip={false} />
    </span>
  );
}

function ResultTag({ entry }: { entry: CfpSeedingEntry }) {
  if (!entry.result) return null;
  return (
    <span
      className={cn(
        "rounded px-1 text-[10px] leading-tight font-bold",
        entry.result === "W"
          ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
          : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
      )}
    >
      {entry.result}
    </span>
  );
}

/** One side of a "who's higher" question. */
function Choice({
  entry,
  games,
  chosen,
  onClick,
}: {
  entry: CfpSeedingEntry;
  games: readonly CfpSeedingGame[];
  chosen: boolean | undefined;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={chosen === true}
      className={cn(
        "flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-2 py-1.5 text-left",
        chosen === true && "border-blue-600 bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-950",
        chosen === false && "border-gray-200 opacity-50 dark:border-gray-700",
        chosen === undefined && "border-gray-300 bg-white hover:border-blue-400 dark:border-gray-600 dark:bg-slate-900",
      )}
    >
      <Logo entry={entry} />
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-sm font-semibold text-gray-800 dark:text-gray-100">
          <span className="truncate">{entry.team_name}</span>
          <ResultTag entry={entry} />
        </span>
        <span className="block text-[11px] leading-tight text-gray-500 dark:text-gray-400">{describe(entry, games)}</span>
      </span>
    </button>
  );
}

export default function GuidedBallot({
  byId,
  rules,
  g5Rules,
  games,
  submitting,
  error,
  onSubmit,
}: {
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  rules: BallotRules;
  g5Rules: BallotRules;
  games: readonly CfpSeedingGame[];
  submitting: boolean;
  error: string | null;
  onSubmit: (order: string[], g5Order: string[]) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [picks, setPicks] = useState<Record<number, string[]>>({});
  const [g5Picks, setG5Picks] = useState<string[]>([]);
  const [stepIdx, setStepIdx] = useState(0);

  const state = useMemo(
    () => guidedState(rules, (id) => byId.get(id)?.result === null, answers),
    [rules, byId, answers],
  );

  // Each section's picks, cut back to what still fits the answers, and its
  // full order once there's no choice left.
  const sectionPicks = (s: number) => (state.sections ? withForced(state.sections[s], picks[s] ?? [], state.ahead) : []);
  const sectionOrder = (s: number) =>
    state.sections ? completeSection(state.sections[s], picks[s] ?? [], state.ahead) : null;

  // Steps so far: question sets up to the first one still open (later sets
  // depend on its answers), then the sections with a real choice, G5, review.
  const steps: Step[] = [];
  state.sets.forEach((qs, set) => {
    if (qs.length && set <= state.firstOpenSet) steps.push({ kind: "questions", set });
  });
  if (state.sections) {
    state.sections.forEach((section, s) => {
      if (completeSection(section, [], state.ahead) === null) steps.push({ kind: "section", section: s });
    });
    steps.push({ kind: "g5" }, { kind: "review" });
  }
  const idx = Math.min(stepIdx, steps.length - 1);
  const step = steps[idx];

  const stepDone = (st: Step): boolean => {
    if (st.kind === "questions") return state.sets[st.set].every((q) => answers[questionKey(q.card, q.anchor)] !== undefined);
    if (st.kind === "section") return sectionOrder(st.section) !== null;
    if (st.kind === "g5") return g5Picks.length > 0;
    return true;
  };

  const g5Order = [...g5Picks, ...g5Rules.defaults.filter((id) => !g5Picks.includes(id))];
  const fullOrder = state.sections
    ? (() => {
        const orders = state.sections.map((_, s) => sectionOrder(s));
        return orders.every((o) => o) ? assembleOrder(state.anchors, orders as string[][]) : null;
      })()
    : null;

  const anchorName = (i: number) => byId.get(state.anchors[i])?.team_name ?? "";
  const sectionTitle = (s: number) => {
    const n = state.anchors.length;
    if (n === 0) return "Rank the teams";
    if (s === 0) return `Rank the teams ahead of ${anchorName(0)}`;
    if (s === n) return `Rank the teams behind ${anchorName(n - 1)}`;
    return `Rank the teams between ${anchorName(s - 1)} and ${anchorName(s)}`;
  };

  const answer = (q: GuidedQuestion, cardHigher: boolean) =>
    setAnswers((a) => ({ ...a, [questionKey(q.card, q.anchor)]: cardHigher }));

  let body: React.ReactNode = null;
  if (step.kind === "questions") {
    const anchor = byId.get(state.anchors[step.set])!;
    body = (
      <>
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">
          Who should be ranked higher?
        </h3>
        <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
          {anchor.team_name} against the teams near it. Pick one in each row; questions your other answers already
          settle drop out.
        </p>
        <ul className="list-none space-y-2 pl-0">
          {state.sets[step.set].map((q) => {
            const card = byId.get(q.card)!;
            const a = answers[questionKey(q.card, q.anchor)];
            return (
              <li key={q.card} className="flex items-stretch gap-2">
                <Choice entry={anchor} games={games} chosen={a === undefined ? undefined : !a} onClick={() => answer(q, false)} />
                <span className="self-center text-xs text-gray-400">or</span>
                <Choice entry={card} games={games} chosen={a} onClick={() => answer(q, true)} />
              </li>
            );
          })}
        </ul>
      </>
    );
  } else if (step.kind === "section" && state.sections) {
    const s = step.section;
    const section = state.sections[s];
    const picked = sectionPicks(s);
    const done = sectionOrder(s);
    const options = nextOptions(section, picked, state.ahead);
    // Overall place of this section's first card.
    const first = state.sections.slice(0, s).reduce((n, sec) => n + sec.length, 0) + Math.min(s, state.anchors.length) + 1;
    const setPicked = (next: string[]) => setPicks((p) => ({ ...p, [s]: next }));
    const anchorRow = (i: number) => {
      const e = byId.get(state.anchors[i]);
      return e ? (
        <li className="flex items-center gap-2 rounded-md bg-gray-50 px-2 py-1 text-sm text-gray-500 dark:bg-slate-800 dark:text-gray-400">
          <Logo entry={e} size={22} />
          {e.team_name} <span className="text-[11px]">(not playing, stays put)</span>
        </li>
      ) : null;
    };
    const shown = done ?? picked;
    body = (
      <>
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">{sectionTitle(s)}</h3>
        <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
          Tap the team you want next. Only teams that can go there are offered, and a spot with only one
          possible team fills itself. Tap a placed team to undo from that spot.
        </p>
        <ol className="mb-3 list-none space-y-1 pl-0">
          {s > 0 && anchorRow(s - 1)}
          {section.map((_, i) => {
            const id = shown[i];
            const e = id ? byId.get(id) : undefined;
            return (
              <li key={i} className="flex items-center gap-2">
                <span className="w-6 text-right text-xs font-semibold text-gray-500 tabular-nums">{first + i}</span>
                {e ? (
                  <button
                    type="button"
                    onClick={() => setPicked(shown.slice(0, i))}
                    title="Undo from here"
                    className="flex items-center gap-2 rounded-md border border-blue-300 bg-blue-50 px-2 py-0.5 text-sm dark:border-blue-800 dark:bg-blue-950"
                  >
                    <Logo entry={e} size={22} />
                    {e.team_name} <ResultTag entry={e} />
                  </button>
                ) : (
                  <span className="h-8 flex-1 rounded-md border border-dashed border-gray-300 dark:border-gray-600" />
                )}
              </li>
            );
          })}
          {s < state.anchors.length && anchorRow(s)}
        </ol>
        {!done && (
          <div>
            <div className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-300">Who&apos;s #{first + picked.length}?</div>
            <div className="flex flex-wrap gap-2">
              {options.map((id) => {
                const e = byId.get(id)!;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPicked([...picked, id])}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm hover:border-blue-400 dark:border-gray-600 dark:bg-slate-900"
                  >
                    <Logo entry={e} size={24} />
                    <span>
                      {e.team_name} <ResultTag entry={e} />
                      <span className="block text-[10px] leading-tight text-gray-500 dark:text-gray-400">{describe(e, games)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </>
    );
  } else if (step.kind === "g5") {
    const options = g5Rules.defaults.filter((id) => !g5Picks.includes(id));
    body = (
      <>
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">Seed 12: Group of 5</h3>
        <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
          Pick the Group of 5 champions in order. The highest one that wins its title game is seed 12. Pick as
          many as you like; the rest follow in our order.
        </p>
        {g5Picks.length > 0 && (
          <ol className="mb-3 flex list-none flex-wrap gap-2 pl-0">
            {g5Picks.map((id, i) => {
              const e = byId.get(id)!;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setG5Picks(g5Picks.slice(0, i))}
                    title="Undo from here"
                    className="flex items-center gap-1 rounded-md border border-blue-300 bg-blue-50 px-2 py-0.5 text-sm dark:border-blue-800 dark:bg-blue-950"
                  >
                    <span className="text-xs text-gray-500">{i + 1}.</span>
                    <Logo entry={e} size={22} />
                    {e.team_name}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
        <div className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-300">Who&apos;s #{g5Picks.length + 1}?</div>
        <div className="flex flex-wrap gap-2">
          {options.map((id) => {
            const e = byId.get(id)!;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setG5Picks([...g5Picks, id])}
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm hover:border-blue-400 dark:border-gray-600 dark:bg-slate-900"
              >
                <Logo entry={e} size={24} />
                {e.team_name}
              </button>
            );
          })}
        </div>
      </>
    );
  } else if (step.kind === "review" && fullOrder) {
    body = (
      <>
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">Your ballot</h3>
        <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
          Here&apos;s the order your answers make. Go back to change anything, or submit to see your seed odds.
        </p>
        <LadderBoard order={fullOrder} byId={byId} rules={rules} />
        <div className="mt-3 flex flex-wrap items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
          <span className="font-medium">Group of 5:</span>
          {g5Order.slice(0, 5).map((id, i) => {
            const e = byId.get(id);
            return e ? (
              <span key={id} className="flex items-center gap-0.5" title={e.team_name}>
                {i + 1}. <Logo entry={e} size={18} />
              </span>
            ) : null;
          })}
          {g5Order.length > 5 && <span>…</span>}
        </div>
      </>
    );
  }

  const isLast = step.kind === "review";
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span>Step {idx + 1}</span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
          <span
            className="block h-full bg-blue-500"
            style={{ width: `${((idx + 1) / Math.max(steps.length, idx + 2)) * 100}%` }}
          />
        </span>
      </div>
      {body}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => setStepIdx(idx - 1)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40 dark:border-gray-600"
        >
          Back
        </button>
        {isLast ? (
          <button
            type="button"
            disabled={!fullOrder || submitting}
            onClick={() => fullOrder && onSubmit(fullOrder, g5Order)}
            className="rounded-md bg-blue-600 px-5 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Submitting…" : "Submit ballot"}
          </button>
        ) : (
          <button
            type="button"
            disabled={!stepDone(step)}
            onClick={() => setStepIdx(idx + 1)}
            className="rounded-md bg-blue-600 px-5 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Next
          </button>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
