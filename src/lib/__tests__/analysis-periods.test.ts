import { activityHeading, activityLabel } from "../analysis-periods";

describe("activityLabel", () => {
  it("shows month-day for day rows", () => {
    expect(activityLabel("2026-12-16", "day")).toBe("12-16");
    expect(activityLabel("2026-12-16", undefined)).toBe("12-16");
  });

  it("shows a 12-hour clock for hour rows", () => {
    expect(activityLabel("2026-12-16 00:00", "hour")).toBe("12 AM");
    expect(activityLabel("2026-12-16 09:00", "hour")).toBe("9 AM");
    expect(activityLabel("2026-12-16 12:00", "hour")).toBe("12 PM");
    expect(activityLabel("2026-12-16 23:00", "hour")).toBe("11 PM");
  });
});

describe("activityHeading", () => {
  it("names the bucket", () => {
    expect(activityHeading("Games opened", "hour")).toBe("Games opened by hour");
    expect(activityHeading("Games opened", undefined)).toBe("Games opened by day");
  });
});
