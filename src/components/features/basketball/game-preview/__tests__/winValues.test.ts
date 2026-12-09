import type { TeamGameData } from "@/types/gamePreview";
import { buildWinValuesNarrative } from "../narratives/winValues";

const played = (twv: number, status = "W"): TeamGameData =>
  ({ date: "12/05", opponent: "X", location: "Home", status, twv_50: twv }) as TeamGameData;

describe("buildWinValuesNarrative", () => {
  it("says what TWV means in games and where the team ranks", () => {
    const byu = [0.6, 0.62, 0.68, 0.79, 0.81, 1.12, 0.83, 1.3, 1.46].map((v) => played(v));
    const [away] = buildWinValuesNarrative("BYU", "Utah State", byu, [], { rank: 23, total: 365 }).split("\n\n");
    expect(away).toBe(
      "BYU has a TWV of +1.5, which means they've won 1.5 more games than the 50th-rated team would be expected to against their schedule. That's 23rd best of 365 teams. It's near its season high. CWV starts with conference play.",
    );
  });

  it("says fewer games for a negative TWV, and leaves the rank out until the table loads", () => {
    const [away] = buildWinValuesNarrative("A", "B", [played(-0.8, "L")], []).split("\n\n");
    expect(away).toContain("they've won 0.8 fewer games than the 50th-rated team");
    expect(away).not.toContain("best of");
  });
});
