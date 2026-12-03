// The CFP seeding survey (/football/cfpseedingsurvey): wording of each yes /
// no question, where a returning visitor picks up, and the results grouped
// by the team asked about. Questions come from the backend
// (app/api/football/cfp_seeding_survey.py).

import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import type { CfpSurveyQuestion } from "@/hooks/useFootballCfpSeedingSurvey";

/** The visitor's answers: question id -> yes (true) / no (false). */
export type SurveyAnswers = Readonly<Record<string, boolean>>;

export const answersKey = (survey: string) => `cfpSurvey:${survey}`;

type Conferences = ReadonlyMap<string, string>;

/** Team -> its title game's conference, e.g. Georgia -> "SEC". */
export function conferenceByTeam(games: readonly { team: string; opponent: string; conference: string }[]): Conferences {
  return new Map(games.flatMap((g) => [[g.team, g.conference], [g.opponent, g.conference]] as const));
}

/** "If Georgia loses the SEC title game, should they be ranked behind". */
export function questionLead(card: CfpSeedingEntry, ask: CfpSurveyQuestion["ask"], conferences: Conferences): string {
  const game = `the ${conferences.get(card.team_name) ?? "conference"} title game`;
  const verb = card.result === "L" ? "loses" : "wins";
  return `If ${card.team_name} ${verb} ${game}, should they be ranked ${ask}`;
}

/** "Texas winning the SEC title game", "Notre Dame (not in a title game)". */
export function entryPhrase(entry: CfpSeedingEntry, conferences: Conferences): string {
  if (entry.result === null) return `${entry.team_name} (not in a title game)`;
  const game = `the ${conferences.get(entry.team_name) ?? "conference"} title game`;
  return `${entry.team_name} ${entry.result === "W" ? "winning" : "losing"} ${game}`;
}

/** The first question not answered yet (questions.length when all are). */
export function firstOpen(questions: readonly CfpSurveyQuestion[], answers: SurveyAnswers): number {
  const i = questions.findIndex((q) => answers[q.id] === undefined);
  return i === -1 ? questions.length : i;
}

/** Questions grouped by the card asked about, in question order. */
export function groupByCard(questions: readonly CfpSurveyQuestion[]): { card: string; ask: CfpSurveyQuestion["ask"]; questions: CfpSurveyQuestion[] }[] {
  const groups: { card: string; ask: CfpSurveyQuestion["ask"]; questions: CfpSurveyQuestion[] }[] = [];
  for (const q of questions) {
    const last = groups[groups.length - 1];
    if (last && last.card === q.card) last.questions.push(q);
    else groups.push({ card: q.card, ask: q.ask, questions: [q] });
  }
  return groups;
}

/** Reads the visitor's saved answers; empty when there are none or storage
 *  is blocked. */
export function loadAnswers(survey: string): SurveyAnswers {
  try {
    const raw = localStorage.getItem(answersKey(survey));
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === "boolean")) as SurveyAnswers;
  } catch {
    return {};
  }
}

export function saveAnswers(survey: string, answers: SurveyAnswers) {
  try {
    localStorage.setItem(answersKey(survey), JSON.stringify(answers));
  } catch {
    // Not remembered on this browser; the votes are stored anyway.
  }
}
