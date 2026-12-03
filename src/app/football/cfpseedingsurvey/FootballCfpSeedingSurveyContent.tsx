"use client";

// /football/cfpseedingsurvey: one screen per title-game result ("If Georgia
// loses the SEC title game..."), listing every team it's compared with. The
// visitor sorts each into "ranked ahead" or "ranked behind", saves, and sees
// how everyone sorted them; the full results follow the last screen. Each
// sort is stored as the yes / no answer to its pair's question
// (lib/cfp-survey.ts; backend app/api/football/cfp_seeding_survey.py).

import { EntryChip } from "@/components/features/football/cfp-seeding/EntryChip";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import { useCfpSurvey, useCfpSurveyResults, useCfpSurveyVote, type CfpSurveyResult } from "@/hooks/useFootballCfpSeedingSurvey";
import { cfpClientId } from "@/lib/cfp-seeding";
import {
  aheadPct,
  answerFor,
  buildScreens,
  conferenceByTeam,
  entryPhrase,
  firstOpenScreen,
  loadAnswers,
  saveAnswers,
  screenDone,
  screenLead,
  sideOf,
  type Side,
  type SurveyAnswers,
  type SurveyScreen,
} from "@/lib/cfp-survey";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState, type ReactNode } from "react";

const TITLE = "CFP Seeding Survey";
type Entries = ReadonlyMap<string, CfpSeedingEntry>;
type Conferences = ReadonlyMap<string, string>;
type Draft = Readonly<Record<string, Side>>;

const BLUE_BUTTON = "rounded-md border-0 bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
const PLAIN_BUTTON =
  "rounded-md border border-solid border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:bg-slate-800 dark:text-gray-100 dark:hover:bg-slate-700";
const LINK_BUTTON = "border-0 bg-transparent p-0 text-xs text-gray-500 underline dark:text-gray-400";

/** The screen's rows placed from saved answers (a pair answered on another
 *  screen shows up already sorted). */
function draftFrom(screen: SurveyScreen, answers: SurveyAnswers): Draft {
  const draft: Record<string, Side> = {};
  for (const { question } of screen.rows) {
    const yes = answers[question.id];
    if (yes !== undefined) draft[question.id] = sideOf(question, screen.entry, yes);
  }
  return draft;
}

export default function FootballCfpSeedingSurveyContent() {
  const { data: survey, isLoading, error } = useCfpSurvey();
  const vote = useCfpSurveyVote();
  // null until browser storage has been read (after hydration).
  const [answers, setAnswers] = useState<SurveyAnswers | null>(null);
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<"sort" | "screenResults" | "results">("sort");
  const [draft, setDraft] = useState<Draft>({});
  const results = useCfpSurveyResults(view !== "sort");

  const surveyId = survey?.survey;
  const screens = useMemo(() => (survey ? buildScreens(survey.questions, survey.entries) : []), [survey]);
  useEffect(() => {
    if (!surveyId) return;
    const saved = loadAnswers(surveyId);
    const start = firstOpenScreen(screens, saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage once
    setAnswers(saved);
    if (start === screens.length) {
      setView("results");
    } else {
      setIndex(start);
      setDraft(draftFrom(screens[start], saved));
    }
  }, [surveyId, screens]);

  const byId = useMemo(() => new Map((survey?.entries ?? []).map((e) => [e.id, e])), [survey]);
  const conferences = useMemo(() => conferenceByTeam(survey?.games ?? []), [survey]);

  if (error) {
    return (
      <PageLayoutWrapper title={TITLE} hideTitle isLoading={false}>
        <p className="text-sm text-red-600">The survey couldn&apos;t load. Please refresh the page.</p>
      </PageLayoutWrapper>
    );
  }
  if (isLoading || !survey || answers === null) {
    return (
      <PageLayoutWrapper title={TITLE} hideTitle isLoading>
        {null}
      </PageLayoutWrapper>
    );
  }

  const screen = screens[index];
  const done = screens.filter((s) => screenDone(s, answers)).length;
  const open = (i: number) => {
    vote.reset();
    setIndex(i);
    setDraft(draftFrom(screens[i], answers));
    setView("sort");
    window.scrollTo({ top: 0 });
  };
  const nextOpen = (from: SurveyAnswers) => screens.findIndex((s, i) => i > index && !screenDone(s, from));
  // On to the next screen with something unsorted; the results once every
  // screen is done.
  const next = () => {
    const after = nextOpen(answers);
    if (after === -1) {
      setView("results");
      window.scrollTo({ top: 0 });
    } else {
      open(after);
    }
  };
  const save = () => {
    // Only what changed: a pair already answered the same way isn't resent.
    const changed = screen.rows
      .filter(({ question }) => draft[question.id] !== undefined)
      .map(({ question }) => ({ question_id: question.id, answer: answerFor(question, screen.entry, draft[question.id]) }))
      .filter(({ question_id, answer }) => answers[question_id] !== answer);
    const finish = (saved: SurveyAnswers) => {
      setAnswers(saved);
      saveAnswers(survey.survey, saved);
      setView("screenResults");
      void results.refetch();
    };
    if (!changed.length) {
      finish(answers);
      return;
    }
    vote.mutate(
      { client_id: cfpClientId(), answers: changed },
      { onSuccess: () => finish({ ...answers, ...Object.fromEntries(changed.map((c) => [c.question_id, c.answer])) }) },
    );
  };

  return (
    <ErrorBoundary level="page">
      <PageLayoutWrapper title={TITLE} hideTitle isLoading={false}>
        <div className="-mt-2 space-y-5 md:-mt-6">
          <div>
            <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
              {TITLE}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-gray-700 dark:text-gray-200">
              How should the CFP committee rank teams after the conference championship games? Take one result at a
              time, sort the teams around it into ranked ahead or behind, then see how everyone else sorted them.
            </p>
          </div>

          {view === "results" || !screen ? (
            <AllResults
              screens={screens}
              answers={answers}
              byId={byId}
              conferences={conferences}
              data={results.data}
              loading={results.isLoading}
              failed={Boolean(results.error)}
              onOpen={open}
            />
          ) : (
            <section className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span>
                  Result {index + 1} of {screens.length} · {done} done
                </span>
                <button type="button" onClick={() => setView("results")} className={LINK_BUTTON}>
                  See all results
                </button>
              </div>
              <div className="h-1.5 overflow-hidden rounded bg-gray-200 dark:bg-slate-700" aria-hidden>
                <div className="h-full bg-blue-600" style={{ width: `${(done / screens.length) * 100}%` }} />
              </div>
              {view === "sort" ? (
                <>
                  <SortBoard screen={screen} byId={byId} conferences={conferences} draft={draft} onChange={setDraft} />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={save}
                      disabled={vote.isPending || !screen.rows.some((r) => draft[r.question.id])}
                      className={BLUE_BUTTON}
                    >
                      {vote.isPending ? "Saving…" : "Save and see how everyone sorted"}
                    </button>
                    <button type="button" onClick={next} disabled={vote.isPending} className={cn(LINK_BUTTON, "text-sm")}>
                      Skip this one
                    </button>
                    {vote.error && <p className="w-full text-sm text-red-600">Not saved: {vote.error.message}</p>}
                  </div>
                </>
              ) : (
                <>
                  <ScreenResults
                    screen={screen}
                    byId={byId}
                    conferences={conferences}
                    answers={answers}
                    data={results.data?.results}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={next} autoFocus className={BLUE_BUTTON}>
                      {nextOpen(answers) === -1 ? "See all results" : "Next result"}
                    </button>
                    <button type="button" onClick={() => open(index)} className={PLAIN_BUTTON}>
                      Change my sort
                    </button>
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}

/** The screen's result in the middle, teams sorted above it (ranked ahead)
 *  and below it (ranked behind); teams not sorted yet wait at the top. */
function SortBoard({
  screen,
  byId,
  conferences,
  draft,
  onChange,
}: {
  screen: SurveyScreen;
  byId: Entries;
  conferences: Conferences;
  draft: Draft;
  onChange: (draft: Draft) => void;
}) {
  const entry = byId.get(screen.entry);
  if (!entry) return null;
  const name = entry.team_name;
  const rowsOn = (side: Side | undefined) => screen.rows.filter((r) => draft[r.question.id] === side);
  const unsorted = rowsOn(undefined);
  const placeAll = (side: Side) => onChange({ ...draft, ...Object.fromEntries(unsorted.map((r) => [r.question.id, side])) });

  const row = (r: SurveyScreen["rows"][number], side: Side | undefined) => {
    const other = byId.get(r.other);
    if (!other) return null;
    return (
      <li
        key={r.question.id}
        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-solid border-gray-200 bg-white px-2 py-1.5 dark:border-gray-700 dark:bg-slate-800"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm text-gray-800 dark:text-gray-100">
          <EntryChip entry={other} />
          {entryPhrase(other, conferences)}
        </span>
        <span className="flex gap-1">
          {(["ahead", "behind"] as const).map((s) =>
            s === side ? null : (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ ...draft, [r.question.id]: s })}
                aria-label={`${entryPhrase(other, conferences)}: ranked ${s === "ahead" ? "ahead of" : "behind"} ${name}`}
                className={side === undefined ? cn(PLAIN_BUTTON, "px-2 py-1") : cn(PLAIN_BUTTON, "px-2 py-0.5 text-xs")}
              >
                {side === undefined ? (s === "ahead" ? "↑ Ahead" : "↓ Behind") : s === "ahead" ? "↑ Move ahead" : "↓ Move behind"}
              </button>
            ),
          )}
        </span>
      </li>
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-base text-gray-700 dark:text-gray-200">
        {screenLead(entry, conferences)}, which of these should be ranked <strong>ahead of {name}</strong>, and which{" "}
        <strong>behind</strong>?
      </p>
      {unsorted.length > 0 && (
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">To sort ({unsorted.length})</h3>
            {unsorted.length > 1 && (
              <span className="flex gap-3">
                <button type="button" onClick={() => placeAll("ahead")} className={LINK_BUTTON}>
                  all ahead
                </button>
                <button type="button" onClick={() => placeAll("behind")} className={LINK_BUTTON}>
                  all behind
                </button>
              </span>
            )}
          </div>
          <ul className="m-0 list-none space-y-1.5 p-0">{unsorted.map((r) => row(r, undefined))}</ul>
        </div>
      )}
      <Zone title={`Ranked ahead of ${name}`} empty="No teams ahead yet">
        {rowsOn("ahead").map((r) => row(r, "ahead"))}
      </Zone>
      <div className="flex items-center gap-3 rounded-md bg-amber-50 px-3 py-2 ring-1 ring-amber-300 dark:bg-amber-950/40 dark:ring-amber-700">
        <TeamLogo logoUrl={entry.logo_url} teamName={name} size={28} noLink showTooltip={false} />
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{entryPhrase(entry, conferences)}</span>
      </div>
      <Zone title={`Ranked behind ${name}`} empty="No teams behind yet">
        {rowsOn("behind").map((r) => row(r, "behind"))}
      </Zone>
    </div>
  );
}

function Zone({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">{title}</h3>
      {children.length ? (
        <ul className="m-0 list-none space-y-1.5 p-0">{children}</ul>
      ) : (
        <p className="rounded-md border border-dashed border-gray-300 px-2 py-2 text-xs text-gray-400 dark:border-gray-600">{empty}</p>
      )}
    </div>
  );
}

/** Ahead % / behind % of everyone who sorted the row's team. */
function SplitBar({ ahead, total, mine }: { ahead: number | null; total: number; mine?: Side }) {
  if (ahead === null || !total) {
    return <p className="text-xs text-gray-500 dark:text-gray-400">No votes yet.</p>;
  }
  const a = Math.round(ahead);
  return (
    <div className="space-y-0.5">
      <div className="flex h-6 overflow-hidden rounded text-xs font-semibold" role="img" aria-label={`Ahead ${a}%, behind ${100 - a}%`}>
        {a > 0 && (
          <div className="flex items-center whitespace-nowrap bg-blue-600 px-2 text-white" style={{ width: `${a}%` }}>
            {a >= 20 && `Ahead ${a}%`}
          </div>
        )}
        {a < 100 && (
          <div className="flex flex-1 items-center justify-end whitespace-nowrap bg-gray-300 px-2 text-gray-800 dark:bg-slate-600 dark:text-gray-100">
            {100 - a >= 20 && `Behind ${100 - a}%`}
          </div>
        )}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {total.toLocaleString()} {total === 1 ? "vote" : "votes"}
        {mine && ` · you: ${mine}`}
      </p>
    </div>
  );
}

function ResultRows({
  screen,
  byId,
  conferences,
  answers,
  resultById,
}: {
  screen: SurveyScreen;
  byId: Entries;
  conferences: Conferences;
  answers: SurveyAnswers;
  resultById: ReadonlyMap<string, CfpSurveyResult>;
}) {
  return (
    <ul className="m-0 list-none space-y-2 p-0">
      {screen.rows.map(({ question, other: otherId }) => {
        const other = byId.get(otherId);
        if (!other) return null;
        const result = resultById.get(question.id);
        const yes = answers[question.id];
        return (
          <li key={question.id} className="grid gap-1 sm:grid-cols-[minmax(0,18rem)_1fr] sm:items-center sm:gap-3">
            <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
              <EntryChip entry={other} />
              {entryPhrase(other, conferences)}
            </span>
            <SplitBar
              ahead={result?.yes_pct == null ? null : aheadPct(question, screen.entry, result.yes_pct)}
              total={result?.total ?? 0}
              mine={yes === undefined ? undefined : sideOf(question, screen.entry, yes)}
            />
          </li>
        );
      })}
    </ul>
  );
}

function ScreenResults({
  screen,
  byId,
  conferences,
  answers,
  data,
}: {
  screen: SurveyScreen;
  byId: Entries;
  conferences: Conferences;
  answers: SurveyAnswers;
  data: CfpSurveyResult[] | undefined;
}) {
  const entry = byId.get(screen.entry);
  if (!entry) return null;
  return (
    <div className="space-y-3">
      <p className="text-base text-gray-700 dark:text-gray-200">
        {screenLead(entry, conferences)}: how everyone ranked each team against {entry.team_name}.
      </p>
      {data ? (
        <ResultRows screen={screen} byId={byId} conferences={conferences} answers={answers} resultById={new Map(data.map((r) => [r.id, r]))} />
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading results…</p>
      )}
    </div>
  );
}

function AllResults({
  screens,
  answers,
  byId,
  conferences,
  data,
  loading,
  failed,
  onOpen,
}: {
  screens: SurveyScreen[];
  answers: SurveyAnswers;
  byId: Entries;
  conferences: Conferences;
  data: { voters: number; results: CfpSurveyResult[] } | undefined;
  loading: boolean;
  failed: boolean;
  onOpen: (index: number) => void;
}) {
  const open = firstOpenScreen(screens, answers);
  const remaining = screens.filter((s) => !screenDone(s, answers)).length;
  const resultById = new Map((data?.results ?? []).map((r) => [r.id, r]));
  return (
    <section className="card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">
          How everyone sorted{data ? ` (${data.voters.toLocaleString()} ${data.voters === 1 ? "person" : "people"})` : ""}
        </h2>
        <div className="flex flex-wrap gap-2">
          {remaining > 0 && (
            <button type="button" onClick={() => onOpen(open)} className={BLUE_BUTTON}>
              Sort {remaining} more {remaining === 1 ? "result" : "results"}
            </button>
          )}
          {remaining < screens.length && (
            <button type="button" onClick={() => onOpen(0)} className={PLAIN_BUTTON}>
              Change my answers
            </button>
          )}
        </div>
      </div>
      {failed && <p className="text-sm text-red-600">The results couldn&apos;t load. Please refresh the page.</p>}
      {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Loading results…</p>}
      {data &&
        screens.map((screen, i) => {
          const entry = byId.get(screen.entry);
          if (!entry) return null;
          return (
            <div key={screen.entry} className="space-y-2">
              <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                <EntryChip entry={entry} />
                {screenLead(entry, conferences)}: ranked ahead of {entry.team_name}?
                <button type="button" onClick={() => onOpen(i)} className={LINK_BUTTON}>
                  {screenDone(screen, answers) ? "change" : "sort"}
                </button>
              </h3>
              <ResultRows screen={screen} byId={byId} conferences={conferences} answers={answers} resultById={resultById} />
            </div>
          );
        })}
    </section>
  );
}
