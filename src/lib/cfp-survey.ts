// The CFP seeding survey (/football/cfpseedingsurvey): one screen per
// title-game result ("If Georgia loses the SEC title game..."), listing
// every team it's compared with; the visitor sorts each into "ranked ahead"
// or "ranked behind". Questions come from the backend
// (app/api/football/cfp_seeding_survey.py) as yes / no pairs: each sort is
// stored as the answer to its pair's question, so a pair shown on two
// screens (Georgia L / Texas W on both Georgia's and Texas's) is one answer.

import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import type { CfpSurveyQuestion } from "@/hooks/useFootballCfpSeedingSurvey";

/** The visitor's answers: question id -> yes (true) / no (false). */
export type SurveyAnswers = Readonly<Record<string, boolean>>;

/** A team's place relative to the screen's result. */
export type Side = "ahead" | "behind";

export const answersKey = (survey: string) => `cfpSurvey:${survey}`;

type Conferences = ReadonlyMap<string, string>;

/** Team -> its title game's conference, e.g. Georgia -> "SEC". */
export function conferenceByTeam(games: readonly { team: string; opponent: string; conference: string }[]): Conferences {
  return new Map(games.flatMap((g) => [[g.team, g.conference], [g.opponent, g.conference]] as const));
}

const titleGame = (team: string, conferences: Conferences) => `the ${conferences.get(team) ?? "conference"} title game`;

/** "If Georgia loses the SEC title game". */
export function screenLead(entry: CfpSeedingEntry, conferences: Conferences): string {
  return `If ${entry.team_name} ${entry.result === "L" ? "loses" : "wins"} ${titleGame(entry.team_name, conferences)}`;
}

/** "Texas winning the SEC title game", "Notre Dame (not in a title game)". */
export function entryPhrase(entry: CfpSeedingEntry, conferences: Conferences): string {
  if (entry.result === null) return `${entry.team_name} (not in a title game)`;
  return `${entry.team_name} ${entry.result === "W" ? "winning" : "losing"} ${titleGame(entry.team_name, conferences)}`;
}

export interface SurveyRow {
  question: CfpSurveyQuestion;
  /** The entry being sorted on this screen. */
  other: string;
}

export interface SurveyScreen {
  /** The title-game result the screen is about. */
  entry: string;
  rows: SurveyRow[];
}

/** One screen per title-game result that any question is about: teams in
 *  the order the backend asks about them (Georgia first), the win before the
 *  loss; rows in ballot order. */
export function buildScreens(questions: readonly CfpSurveyQuestion[], entries: readonly CfpSeedingEntry[]): SurveyScreen[] {
  const order = entries.map((e) => e.id);
  const spot = new Map(order.map((id, i) => [id, i]));
  const teamOf = new Map(entries.map((e) => [e.id, e.team_name]));
  const teams = [
    ...new Set([
      ...questions.map((q) => teamOf.get(q.card)),
      ...entries.filter((e) => e.result !== null).map((e) => e.team_name),
    ]),
  ].filter((t): t is string => t !== undefined);
  const screens: SurveyScreen[] = [];
  for (const team of teams) {
    for (const result of ["W", "L"] as const) {
      const entry = entries.find((e) => e.team_name === team && e.result === result);
      if (!entry) continue;
      const rows = questions
        .filter((q) => q.card === entry.id || q.other === entry.id)
        .map((q) => ({ question: q, other: q.card === entry.id ? q.other : q.card }))
        .sort((a, b) => (spot.get(a.other) ?? 0) - (spot.get(b.other) ?? 0));
      if (rows.length) screens.push({ entry: entry.id, rows });
    }
  }
  return screens;
}

/** Is the question's card ranked ahead of its other entry, by this answer? */
const cardAhead = (q: CfpSurveyQuestion, yes: boolean) => (q.ask === "ahead" ? yes : !yes);

/** Where a yes / no answer puts the row's team on the screen of `entry`. */
export function sideOf(q: CfpSurveyQuestion, entry: string, yes: boolean): Side {
  const otherAhead = q.card === entry ? !cardAhead(q, yes) : cardAhead(q, yes);
  return otherAhead ? "ahead" : "behind";
}

/** The yes / no answer that puts the row's team on `side` of `entry`. */
export function answerFor(q: CfpSurveyQuestion, entry: string, side: Side): boolean {
  return sideOf(q, entry, true) === side;
}

/** % of voters who put the row's team ahead of the screen's result. */
export function aheadPct(q: CfpSurveyQuestion, entry: string, yesPct: number): number {
  return sideOf(q, entry, true) === "ahead" ? yesPct : 100 - yesPct;
}

/** Has every row on the screen an answer? */
export const screenDone = (screen: SurveyScreen, answers: SurveyAnswers) =>
  screen.rows.every((r) => answers[r.question.id] !== undefined);

/** The first screen with a row not answered yet (screens.length when none). */
export function firstOpenScreen(screens: readonly SurveyScreen[], answers: SurveyAnswers): number {
  const i = screens.findIndex((s) => !screenDone(s, answers));
  return i === -1 ? screens.length : i;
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
