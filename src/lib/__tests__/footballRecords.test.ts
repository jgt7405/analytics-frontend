import { fullSeasonRecord } from "../footballRecords";

describe("fullSeasonRecord", () => {
  it("adds played bowl and CFP games to the overall record", () => {
    expect(fullSeasonRecord("11-2", [{ status: "W" }, { status: "L" }])).toBe("12-3");
  });

  it("leaves games not yet played out", () => {
    expect(fullSeasonRecord("9-3", [{ status: "" }])).toBe("9-3");
    expect(fullSeasonRecord("9-3", [])).toBe("9-3");
  });

  it("gives null for a record it can't read", () => {
    expect(fullSeasonRecord("-", [{ status: "W" }])).toBeNull();
  });
});
