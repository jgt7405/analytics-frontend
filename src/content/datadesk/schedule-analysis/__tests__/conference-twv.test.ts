import { existsSync } from "node:fs";
import { join } from "node:path";
import { conferenceTwvScale } from "@/components/features/datadesk/ConferenceTwvChart";
import rows from "../conference-twv-2025-26.json";

describe("2025-26 conference TWV ranges", () => {
  it("covers all 31 conferences, best .500 median first, each with a logo", () => {
    expect(rows).toHaveLength(31);
    const medians = rows.map((row) => row.even_median);
    expect(medians).toEqual([...medians].sort((a, b) => b - a));
    for (const { logo } of rows) {
      expect([logo, existsSync(join(process.cwd(), "public", logo))]).toEqual([logo, true]);
    }
  });

  it("orders each row's values and spans at most its games", () => {
    for (const row of rows) {
      const values = [row.lose_all, row.even_low, row.even_median, row.even_high, row.win_all];
      expect(values).toEqual([...values].sort((a, b) => a - b));
      expect(row.games_low).toBe(row.games_high);
      expect(row.win_all - row.lose_all).toBeGreaterThanOrEqual(row.games_low);
    }
  });

  it("fits every row on the shared scale", () => {
    const { low, high } = conferenceTwvScale(rows);
    expect([low % 5, high % 5].map(Math.abs)).toEqual([0, 0]);
    expect(low).toBeLessThanOrEqual(Math.min(...rows.map((row) => row.lose_all)));
    expect(high).toBeGreaterThanOrEqual(Math.max(...rows.map((row) => row.win_all)));
  });
});
