"use client";

// /football/cfpseedingsurvey: one yes / no question at a time about the
// title-week results ("If Georgia loses the SEC title game, should they be
// ranked behind Texas winning it?"). Each answer is stored at once and the
// page shows how everyone answered that question; the full results follow
// the last question. Questions: backend app/api/football/cfp_seeding_survey.py.

import { EntryChip } from "@/components/features/football/cfp-seeding/EntryChip";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import {
  useCfpSurvey,
  useCfpSurveyResults,
  useCfpSurveyVote,
  type CfpSurveyQuestion,
  type CfpSurveyResult,
} from "@/hooks/useFootballCfpSeedingSurvey";
import { cfpClientId } from "@/lib/cfp-seeding";
import {
  conferenceByTeam,
  entryPhrase,
  firstOpen,
  groupByCard,
  loadAnswers,
  questionLead,
  saveAnswers,
  type SurveyAnswers,
} from "@/lib/cfp-survey";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

const TITLE = "CFP Seeding Survey";

export default function FootballCfpSeedingSurveyContent() {
  const { data: survey, isLoading, error } = useCfpSurvey();
  const vote = useCfpSurveyVote();
  // null until browser storage has been read (after hydration).
  const [answers, setAnswers] = useState<SurveyAnswers | null>(null);
  const [pos, setPos] = useState(0);
  const [view, setView] = useState<"questions" | "results">("questions");
  // The question just answered, with everyone's totals.
  const [shown, setShown] = useState<{ result: CfpSurveyResult; answer: boolean } | null>(null);
  const results = useCfpSurveyResults(view === "results");

  const surveyId = survey?.survey;
  const questions = useMemo(() => survey?.questions ?? [], [survey]);
  useEffect(() => {
    if (!surveyId) return;
    const saved = loadAnswers(surveyId);
    const start = firstOpen(questions, saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage once
    setAnswers(saved);
    setPos(start);
    if (start === questions.length) setView("results");
  }, [surveyId, questions]);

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
    return <PageLayoutWrapper title={TITLE} hideTitle isLoading>{null}</PageLayoutWrapper>;
  }

  const answered = questions.filter((q) => answers[q.id] !== undefined).length;
  const question = questions[pos];

  const answer = (q: CfpSurveyQuestion, yes: boolean) => {
    vote.mutate(
      { client_id: cfpClientId(), question_id: q.id, answer: yes },
      {
        onSuccess: (result) => {
          const next = { ...answers, [q.id]: yes };
          setAnswers(next);
          saveAnswers(survey.survey, next);
          setShown({ result, answer: yes });
        },
      },
    );
  };
  // On to the next question not answered yet after this one; the results
  // once there are none.
  const next = () => {
    setShown(null);
    vote.reset();
    const after = questions.findIndex((q, i) => i > pos && answers[q.id] === undefined);
    if (after === -1) setView("results");
    else setPos(after);
  };
  const resume = (from: number) => {
    setShown(null);
    vote.reset();
    setPos(from);
    setView("questions");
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
              How should the CFP committee rank teams after the conference championship games? Answer one question
              at a time, then see how everyone else voted. Answer as many as you like: each one counts as soon as you
              pick.
            </p>
          </div>

          {view === "questions" && question ? (
            <section className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span>
                  Question {pos + 1} of {questions.length} · {answered} answered
                </span>
                <button type="button" onClick={() => setView("results")} className="border-0 bg-transparent p-0 text-xs text-gray-500 underline dark:text-gray-400">
                  See results so far
                </button>
              </div>
              <div className="h-1.5 overflow-hidden rounded bg-gray-200 dark:bg-slate-700" aria-hidden>
                <div className="h-full bg-blue-600" style={{ width: `${(answered / questions.length) * 100}%` }} />
              </div>
              <Question question={question} byId={byId} conferences={conferences} />
              {shown ? (
                <div className="space-y-3">
                  <ResultBar result={shown.result} mine={shown.answer} />
                  <button
                    type="button"
                    onClick={next}
                    autoFocus
                    className="rounded-md border-0 bg-blue-600 px-5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    {questions.some((q, i) => i > pos && answers[q.id] === undefined) ? "Next question" : "See all results"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {[true, false].map((yes) => (
                    <button
                      key={String(yes)}
                      type="button"
                      disabled={vote.isPending}
                      onClick={() => answer(question, yes)}
                      className={cn(
                        "min-w-24 rounded-md px-5 py-2 text-sm font-semibold disabled:opacity-50",
                        yes ? "border-0 bg-blue-600 text-white hover:bg-blue-700" : "border border-solid border-gray-300 bg-white text-gray-800 hover:bg-gray-100 dark:border-gray-600 dark:bg-slate-800 dark:text-gray-100 dark:hover:bg-slate-700",
                      )}
                    >
                      {yes ? "Yes" : "No"}
                    </button>
                  ))}
                  <button type="button" onClick={next} disabled={vote.isPending} className="border-0 bg-transparent px-2 text-sm text-gray-500 underline dark:text-gray-400">
                    Skip
                  </button>
                  {answers[question.id] !== undefined && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      You said {answers[question.id] ? "yes" : "no"}; answering again replaces it.
                    </span>
                  )}
                  {vote.error && <p className="w-full text-sm text-red-600">Your answer wasn&apos;t saved: {vote.error.message}</p>}
                </div>
              )}
            </section>
          ) : (
            <Results
              questions={questions}
              answers={answers}
              byId={byId}
              conferences={conferences}
              data={results.data}
              loading={results.isLoading}
              failed={Boolean(results.error)}
              onResume={resume}
            />
          )}
        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}

function Question({
  question,
  byId,
  conferences,
}: {
  question: CfpSurveyQuestion;
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  conferences: ReadonlyMap<string, string>;
}) {
  const card = byId.get(question.card);
  const other = byId.get(question.other);
  if (!card || !other) return null;
  return (
    <div className="space-y-3">
      <p className="text-base text-gray-700 dark:text-gray-200">{questionLead(card, question.ask, conferences)}…</p>
      <div className="flex flex-wrap items-center gap-3">
        <TeamLogo logoUrl={card.logo_url} teamName={card.team_name} size={40} noLink showTooltip={false} />
        <span className="text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">{question.ask}</span>
        <TeamLogo logoUrl={other.logo_url} teamName={other.team_name} size={40} noLink showTooltip={false} />
      </div>
      <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">{entryPhrase(other, conferences)}?</p>
    </div>
  );
}

function ResultBar({ result, mine }: { result: CfpSurveyResult; mine?: boolean }) {
  if (!result.total || result.yes_pct === null) {
    return <p className="text-xs text-gray-500 dark:text-gray-400">No votes yet.</p>;
  }
  const yes = Math.round(result.yes_pct);
  return (
    <div className="space-y-1">
      <div className="flex h-6 overflow-hidden rounded text-xs font-semibold" role="img" aria-label={`Yes ${yes}%, No ${100 - yes}%`}>
        {yes > 0 && (
          <div className="flex items-center bg-blue-600 px-2 text-white" style={{ width: `${yes}%` }}>
            {yes >= 12 && `Yes ${yes}%`}
          </div>
        )}
        {yes < 100 && (
          <div className="flex flex-1 items-center justify-end bg-gray-300 px-2 text-gray-800 dark:bg-slate-600 dark:text-gray-100">
            {100 - yes >= 12 && `No ${100 - yes}%`}
          </div>
        )}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {result.total.toLocaleString()} {result.total === 1 ? "vote" : "votes"}
        {mine !== undefined && ` · you said ${mine ? "yes" : "no"}`}
      </p>
    </div>
  );
}

function Results({
  questions,
  answers,
  byId,
  conferences,
  data,
  loading,
  failed,
  onResume,
}: {
  questions: CfpSurveyQuestion[];
  answers: SurveyAnswers;
  byId: ReadonlyMap<string, CfpSeedingEntry>;
  conferences: ReadonlyMap<string, string>;
  data: { voters: number; results: CfpSurveyResult[] } | undefined;
  loading: boolean;
  failed: boolean;
  onResume: (from: number) => void;
}) {
  const open = firstOpen(questions, answers);
  const remaining = questions.filter((q) => answers[q.id] === undefined).length;
  const resultById = new Map((data?.results ?? []).map((r) => [r.id, r]));
  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">
          How everyone voted{data ? ` (${data.voters.toLocaleString()} ${data.voters === 1 ? "person" : "people"})` : ""}
        </h2>
        <div className="flex flex-wrap gap-2">
          {remaining > 0 && (
            <button type="button" onClick={() => onResume(open)} className="rounded-md border-0 bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700">
              Answer {remaining} more
            </button>
          )}
          <button type="button" onClick={() => onResume(0)} className="rounded-md border border-solid border-gray-300 bg-white px-3 py-1 text-sm dark:border-gray-600 dark:bg-slate-800 dark:text-gray-100">
            Change my answers
          </button>
        </div>
      </div>
      {failed && <p className="text-sm text-red-600">The results couldn&apos;t load. Please refresh the page.</p>}
      {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Loading results…</p>}
      {data &&
        groupByCard(questions).map((group) => {
          const card = byId.get(group.card);
          if (!card) return null;
          return (
            <div key={group.card} className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                <EntryChip entry={card} />
                {questionLead(card, group.ask, conferences)}…
              </h3>
              <ul className="space-y-2">
                {group.questions.map((q) => {
                  const other = byId.get(q.other);
                  const result = resultById.get(q.id);
                  if (!other || !result) return null;
                  return (
                    <li key={q.id} className="grid gap-1 sm:grid-cols-[minmax(0,16rem)_1fr] sm:items-center sm:gap-3">
                      <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                        <EntryChip entry={other} />
                        {entryPhrase(other, conferences)}?
                      </span>
                      <ResultBar result={result} mine={answers[q.id]} />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
    </section>
  );
}
