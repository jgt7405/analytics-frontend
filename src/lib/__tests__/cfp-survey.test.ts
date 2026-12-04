/**
 * @jest-environment jsdom
 */
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";
import type { CfpSurveyQuestion } from "@/hooks/useFootballCfpSeedingSurvey";
import survey from "../../../fixtures/backend/football.cfpSeedingSurvey.json";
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
} from "../cfp-survey";

const entryList = survey.entries as CfpSeedingEntry[];
const entries = new Map(entryList.map((e) => [e.id, e]));
const questions = survey.questions as CfpSurveyQuestion[];
const conferences = conferenceByTeam(survey.games);
const screens = buildScreens(questions, entryList);
const q = (id: string) => questions.find((x) => x.id === id)!;

describe("wording", () => {
  it("reads like the user's example: if Georgia loses, Texas winning, Notre Dame, Miami", () => {
    expect(screenLead(entries.get("georgia-l")!, conferences)).toBe("If Georgia loses the SEC title game");
    expect(screenLead(entries.get("utah-w")!, conferences)).toBe("If Utah wins the Big 12 title game");
    expect(entryPhrase(entries.get("texas-w")!, conferences)).toBe("Texas winning the SEC title game");
    expect(entryPhrase(entries.get("notre-dame")!, conferences)).toBe("Notre Dame (not in a title game)");
    expect(entryPhrase(entries.get("miami-l")!, conferences)).toBe("Miami losing the ACC title game");
  });
});

describe("screens", () => {
  it("starts with Georgia losing and lists every team it's compared with", () => {
    expect(screens[0].entry).toBe("georgia-l");
    const others = screens[0].rows.map((r) => r.other);
    expect(others).toEqual(expect.arrayContaining(["texas-w", "notre-dame", "miami-w"]));
    expect(others).toHaveLength(questions.filter((x) => x.card === "georgia-l" || x.other === "georgia-l").length);
  });

  it("covers every question from both sides, one screen per result", () => {
    expect(new Set(screens.map((s) => s.entry)).size).toBe(screens.length);
    for (const x of questions) {
      for (const side of [x.card, x.other].filter((e) => entries.get(e)!.result !== null)) {
        expect(screens.find((s) => s.entry === side)!.rows.some((r) => r.question.id === x.id)).toBe(true);
      }
    }
  });

  it("puts the win before the loss for a team", () => {
    const ids = screens.map((s) => s.entry);
    expect(ids.indexOf("utah-w")).toBeLessThan(ids.indexOf("utah-l"));
  });
});

describe("sorting <-> yes / no answers", () => {
  it("Georgia L | Texas W: yes ('behind?') puts Texas ahead on Georgia's screen and Georgia behind on Texas's", () => {
    const x = q("georgia-l|texas-w");
    expect(sideOf(x, "georgia-l", true)).toBe("ahead");
    expect(sideOf(x, "texas-w", true)).toBe("behind");
    expect(answerFor(x, "georgia-l", "ahead")).toBe(true);
    expect(answerFor(x, "texas-w", "ahead")).toBe(false);
    expect(aheadPct(x, "georgia-l", 70)).toBe(70);
    expect(aheadPct(x, "texas-w", 70)).toBe(30);
  });

  it("a win card's yes ('ahead?') puts the other team behind", () => {
    const x = questions.find((y) => y.ask === "ahead")!;
    expect(sideOf(x, x.card, true)).toBe("behind");
    expect(sideOf(x, x.other, true)).toBe("ahead");
  });

  it("answerFor and sideOf round-trip from either screen", () => {
    for (const x of questions) {
      for (const entry of [x.card, x.other]) {
        for (const side of ["ahead", "behind"] as const) {
          expect(sideOf(x, entry, answerFor(x, entry, side))).toBe(side);
        }
      }
    }
  });
});

describe("progress", () => {
  it("resumes at the first screen with an unsorted team", () => {
    expect(firstOpenScreen(screens, {})).toBe(0);
    const first = Object.fromEntries(screens[0].rows.map((r) => [r.question.id, true]));
    expect(screenDone(screens[0], first)).toBe(true);
    expect(firstOpenScreen(screens, first)).toBeGreaterThan(0);
    expect(firstOpenScreen(screens, Object.fromEntries(questions.map((x) => [x.id, true])))).toBe(screens.length);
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
