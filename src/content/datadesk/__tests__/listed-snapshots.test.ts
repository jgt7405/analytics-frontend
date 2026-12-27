import { listedSnapshots, publishedSnapshots } from "../conference-snapshots";

const POWER = ["ACC", "Big 12", "Big East", "Big Ten", "SEC"];

describe("listedSnapshots", () => {
  const listed = listedSnapshots();
  const power = listed.filter((s) => POWER.includes(s.conference));
  const others = listed.filter((s) => !POWER.includes(s.conference));

  it("lists every published article once", () => {
    expect(listed).toHaveLength(publishedSnapshots().length);
    expect(new Set(listed)).toEqual(new Set(publishedSnapshots()));
  });

  it("puts the non-power conferences in alphabetical order", () => {
    const names = others.map((s) => s.conference.toLowerCase());
    expect(names).toEqual([...names].sort());
    expect(names.slice(0, 4)).toEqual(["america east", "american", "asun", "atlantic 10"]);
  });

  it("keeps the power conferences together, newest first", () => {
    const dates = power.map((s) => s.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect([[...others, ...power], [...power, ...others]]).toContainEqual(listed);
  });
});
