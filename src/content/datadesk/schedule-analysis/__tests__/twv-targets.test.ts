import { existsSync } from "node:fs";
import { join } from "node:path";
import { LAST_SEASON_76_TEAM_CUTOFF, TWV_TARGETS } from "../twv-targets";

describe("TWV_TARGETS", () => {
  it("lists the committee's teams on each line, best TWV first", () => {
    expect(TWV_TARGETS.map((t) => [t.line, t.lastSeason.length])).toEqual([
      ["1", 4],
      ["4", 4],
      ["8", 4],
      ["11", 6],
      ["last_in", 1],
    ]);
    for (const { lastSeason } of TWV_TARGETS) {
      const values = lastSeason.map((t) => t.twv);
      expect(values).toEqual([...values].sort((a, b) => b - a));
    }
  });

  it("has a logo file for every team", () => {
    for (const { logo } of TWV_TARGETS.flatMap((t) => t.lastSeason)) {
      expect([logo, existsSync(join(process.cwd(), "public", logo))]).toEqual([logo, true]);
    }
  });

  it("puts the bigger field's cutoff below the real one", () => {
    expect(LAST_SEASON_76_TEAM_CUTOFF).toBeLessThan(TWV_TARGETS[4].lastSeason[0].twv);
  });
});
