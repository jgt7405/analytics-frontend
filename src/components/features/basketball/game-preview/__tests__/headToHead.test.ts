import { buildHeadToHeadNarrative } from "../narratives/headToHead";
import type { ComputedMetrics, TeamInfo } from "@/types/gamePreview";

const metrics = { kenpomRank: null, currentStreak: "" } as unknown as ComputedMetrics;
const info = {} as TeamInfo;

const firstSentence = (away: number, home: number, margin: number | null) =>
  buildHeadToHeadNarrative("UCF", "Indiana", metrics, metrics, info, info, away, home, false, false, margin)
    .split(".")[0];

describe("buildHeadToHeadNarrative", () => {
  it("leads with the projected margin", () => {
    expect(firstSentence(0.12, 0.88, 13)).toBe("Indiana is a heavy favorite by 13 points, with an 88% chance to win");
    expect(firstSentence(0.32, 0.68, 5)).toBe("Indiana is favored by 5 points, with a 68% chance to win");
    expect(firstSentence(0.47, 0.53, 1)).toBe(
      "This projects as close to a toss-up, with Indiana a slight favorite by 1 point at 53%",
    );
  });

  it("leaves the margin out when there is none", () => {
    expect(firstSentence(0.12, 0.88, null)).toBe("Indiana is a heavy favorite, with an 88% chance to win");
  });
});
