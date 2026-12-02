import { assembleOrder, completeSection, guidedState, nextOptions, questionKey, withForced } from "../cfp-guided";
import { isValidOrder, type BallotRules } from "../cfp-seeding";

// The 2026 title-week ballot (seeds 1-11) as the backend sent it.
const RULES: BallotRules = {
  defaults: ["georgia-w", "utah-w", "texas-w", "georgia-l", "utah-l", "notre-dame", "miami-w", "texas-l", "wake-forest-w", "texas-tech-w", "tennessee", "byu", "miami-l", "wake-forest-l", "indiana-w", "texas-tech-l", "ucla-w", "iowa"],
  maxMove: null,
  pairs: [["georgia-w", "georgia-l"], ["utah-w", "utah-l"], ["texas-w", "texas-l"], ["miami-w", "miami-l"], ["wake-forest-w", "wake-forest-l"], ["texas-tech-w", "texas-tech-l"], ["georgia-w", "utah-w"], ["georgia-w", "texas-w"], ["georgia-w", "utah-l"], ["georgia-w", "notre-dame"], ["georgia-w", "miami-w"], ["georgia-w", "texas-l"], ["georgia-w", "wake-forest-w"], ["georgia-w", "texas-tech-w"], ["georgia-w", "tennessee"], ["georgia-w", "byu"], ["georgia-w", "miami-l"], ["georgia-w", "wake-forest-l"], ["georgia-w", "indiana-w"], ["georgia-w", "texas-tech-l"], ["georgia-w", "ucla-w"], ["georgia-w", "iowa"], ["texas-w", "notre-dame"], ["georgia-l", "texas-l"], ["utah-l", "texas-l"], ["miami-w", "tennessee"], ["texas-l", "miami-l"], ["wake-forest-w", "byu"], ["texas-tech-w", "indiana-w"], ["miami-l", "wake-forest-l"], ["indiana-w", "iowa"], ["utah-w", "notre-dame"], ["notre-dame", "tennessee"], ["texas-w", "miami-w"], ["texas-w", "wake-forest-w"], ["texas-w", "texas-tech-w"], ["texas-l", "tennessee"], ["tennessee", "byu"], ["byu", "texas-tech-l"], ["byu", "iowa"], ["wake-forest-l", "texas-tech-l"], ["texas-tech-w", "ucla-w"]] as [string, string][],
};
const ANCHORS = new Set(["notre-dame", "tennessee", "byu", "iowa"]);
const isAnchor = (id: string) => ANCHORS.has(id);
const ids = (qs: { card: string }[]) => qs.map((q) => q.card);

describe("guidedState", () => {
  it("asks about Notre Dame first: the cards next to it the rules don't settle", () => {
    const s = guidedState(RULES, isAnchor, {});
    expect(s.anchors).toEqual(["notre-dame", "tennessee", "byu", "iowa"]);
    expect(ids(s.sets[0]).sort()).toEqual(
      ["georgia-l", "utah-l", "texas-l", "miami-w", "wake-forest-w", "texas-tech-w"].sort(),
    );
    expect(s.firstOpenSet).toBe(0);
    expect(s.sets[1]).toEqual([]); // not worked out until Notre Dame's set is answered
    expect(s.sections).toBeNull();
  });

  it("skips a question an earlier answer settles", () => {
    // Texas L must follow Georgia L: once Georgia L is below Notre Dame,
    // so is Texas L, and that question goes away.
    const below = guidedState(RULES, isAnchor, { [questionKey("georgia-l", "notre-dame")]: false });
    expect(ids(below.sets[0])).not.toContain("texas-l");
    const above = guidedState(RULES, isAnchor, { [questionKey("georgia-l", "notre-dame")]: true });
    expect(ids(above.sets[0])).toContain("texas-l");
  });

  it("asks only about the teams inside each card's range", () => {
    const answerAll = (value: (card: string, anchor: string) => boolean) => {
      const answers: Record<string, boolean> = {};
      for (let i = 0; i < 10; i++) {
        const s = guidedState(RULES, isAnchor, answers);
        if (s.sections) return s;
        for (const q of s.sets[s.firstOpenSet]) answers[questionKey(q.card, q.anchor)] ??= value(q.card, q.anchor);
      }
      throw new Error("never finished");
    };
    // Texas Tech W can drop to just above Indiana W: past Notre Dame,
    // Tennessee and BYU, not Iowa.
    const low = answerAll((card) => card !== "texas-tech-w");
    expect(low.sets.map((qs) => ids(qs).includes("texas-tech-w"))).toEqual([true, true, true, false]);
    // Above Notre Dame it is above the teams after it too: no more questions.
    const high = answerAll(() => true);
    expect(high.sets.slice(1).some((qs) => ids(qs).includes("texas-tech-w"))).toBe(false);
    // Miami L can't get ahead of Texas L (8th), so never past Notre Dame.
    expect(ids(low.sets[0])).not.toContain("miami-l");
  });

  it("builds a valid order from any answers and picks", () => {
    for (const pick of [true, false]) {
      const answers: Record<string, boolean> = {};
      let s = guidedState(RULES, isAnchor, answers);
      while (!s.sections) {
        for (const q of s.sets[s.firstOpenSet]) answers[questionKey(q.card, q.anchor)] ??= pick;
        s = guidedState(RULES, isAnchor, answers);
      }
      const orders = s.sections.map((section) => {
        const picked: string[] = [];
        while (!completeSection(section, picked, s.ahead)) {
          const options = nextOptions(section, picked, s.ahead);
          picked.push(pick ? options[0] : options[options.length - 1]);
        }
        return completeSection(section, picked, s.ahead)!;
      });
      const order = assembleOrder(s.anchors, orders);
      expect([...order].sort()).toEqual([...RULES.defaults].sort());
      expect(isValidOrder(order, RULES)).toBe(true);
    }
  });
});

describe("nextOptions", () => {
  it("offers a loss only after its win", () => {
    const ahead = (a: string, b: string) => a === "x-w" && b === "x-l";
    expect(nextOptions(["x-w", "x-l", "y-w"], [], ahead)).toEqual(["x-w", "y-w"]);
    expect(nextOptions(["x-w", "x-l", "y-w"], ["x-w"], ahead)).toEqual(["x-l", "y-w"]);
  });
});

describe("withForced", () => {
  it("fills spots with only one possible card", () => {
    const ahead = (a: string, b: string) => a === "g-w" && b !== "g-w";
    expect(withForced(["g-w", "u-w", "t-w"], [], ahead)).toEqual(["g-w"]);
    expect(withForced(["g-w", "u-w", "t-w"], ["g-w", "t-w"], ahead)).toEqual(["g-w", "t-w", "u-w"]);
  });
});
