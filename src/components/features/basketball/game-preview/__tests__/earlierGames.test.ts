import { earlierGamesSentence } from "../narratives/nextGameImpact";

describe("earlierGamesSentence", () => {
  it("is empty for the team's next game", () => {
    expect(earlierGamesSentence(undefined)).toBe("");
    expect(earlierGamesSentence([])).toBe("");
  });

  it("names the game played first", () => {
    expect(earlierGamesSentence([{ date: "2026-12-13", opponent: "Western Illinois" }])).toBe(
      "They play Western Illinois (Dec 13) first; these numbers are for this game alone, with that game still to be played.",
    );
  });

  it("lists several, and words a non-D1 opponent", () => {
    expect(
      earlierGamesSentence([
        { date: "2026-12-13", opponent: "Unknown" },
        { date: "2026-12-15", opponent: "Drake" },
      ]),
    ).toBe(
      "They play a non-Division I opponent (Dec 13) and Drake (Dec 15) first; these numbers are for this game alone, with those games still to be played.",
    );
  });
});
