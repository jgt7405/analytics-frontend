/**
 * @jest-environment jsdom
 */
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import type { CfpSurveyQuestion } from "@/hooks/useFootballCfpSeedingSurvey";
import survey from "../../../fixtures/backend/football.cfpSeedingSurvey.json";
import { conferenceByTeam, entryPhrase, firstOpen, groupByCard, loadAnswers, questionLead, saveAnswers } from "../cfp-survey";

const entries = new Map((survey.entries as CfpSeedingEntry[]).map((e) => [e.id, e]));
const questions = survey.questions as CfpSurveyQuestion[];
const conferences = conferenceByTeam(survey.games);

describe("question wording", () => {
  it("reads like the user's example: if Georgia loses, behind Texas winning?", () => {
    const q = questions[0];
    expect(questionLead(entries.get(q.card)!, q.ask, conferences)).toBe("If Georgia loses the SEC title game, should they be ranked behind");
    expect(entryPhrase(entries.get("texas-w")!, conferences)).toBe("Texas winning the SEC title game");
    expect(entryPhrase(entries.get("notre-dame")!, conferences)).toBe("Notre Dame (not in a title game)");
    expect(entryPhrase(entries.get("miami-l")!, conferences)).toBe("Miami losing the ACC title game");
  });

  it("asks win cards 'ahead' and loss cards 'behind'", () => {
    const utahW = questions.find((q) => q.card === "utah-w")!;
    expect(questionLead(entries.get("utah-w")!, utahW.ask, conferences)).toBe("If Utah wins the Big 12 title game, should they be ranked ahead");
  });
});

describe("progress", () => {
  it("resumes at the first unanswered question", () => {
    expect(firstOpen(questions, {})).toBe(0);
    expect(firstOpen(questions, { [questions[0].id]: true, [questions[1].id]: false })).toBe(2);
    expect(firstOpen(questions, Object.fromEntries(questions.map((q) => [q.id, true])))).toBe(questions.length);
  });

  it("groups results by the card asked about, in order", () => {
    const groups = groupByCard(questions);
    expect(groups[0].card).toBe("georgia-l");
    expect(groups.flatMap((g) => g.questions)).toEqual(questions);
    expect(new Set(groups.map((g) => g.card)).size).toBe(groups.length);
  });

  it("keeps answers in browser storage and ignores anything malformed", () => {
    saveAnswers("s1", { "georgia-l|texas-w": true });
    expect(loadAnswers("s1")).toEqual({ "georgia-l|texas-w": true });
    localStorage.setItem("cfpSurvey:s2", JSON.stringify({ a: "yes", b: false }));
    expect(loadAnswers("s2")).toEqual({ b: false });
    localStorage.setItem("cfpSurvey:s3", "{not json");
    expect(loadAnswers("s3")).toEqual({});
  });
});
