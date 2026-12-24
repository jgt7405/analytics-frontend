import { safeDecodeURIComponent } from "../safe-decode";

describe("safeDecodeURIComponent", () => {
  it("decodes valid input", () => {
    expect(safeDecodeURIComponent("Big%2012")).toBe("Big 12");
    expect(safeDecodeURIComponent("St.%20John's")).toBe("St. John's");
    expect(safeDecodeURIComponent("Big 12")).toBe("Big 12");
  });

  it("returns malformed input unchanged instead of throwing", () => {
    expect(safeDecodeURIComponent("100%")).toBe("100%");
    expect(safeDecodeURIComponent("%E0%A4%A")).toBe("%E0%A4%A");
    expect(safeDecodeURIComponent("%zz")).toBe("%zz");
  });
});
