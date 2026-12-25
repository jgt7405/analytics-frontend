import { layoutEndLabels } from "../end-label-layout";

const at = (...ys: number[]) => ys.map((idealY) => ({ idealY }));
const bounds = { top: 0, bottom: 400 };

describe("layoutEndLabels", () => {
  it("leaves labels that don't collide on their end points", () => {
    expect(layoutEndLabels(at(10, 50, 200), 20, bounds)).toEqual([10, 50, 200]);
  });

  it("spreads a clump both up and down around its middle", () => {
    expect(layoutEndLabels(at(100, 100, 100), 20, bounds)).toEqual([80, 100, 120]);
    expect(layoutEndLabels(at(100, 105), 20, bounds)).toEqual([92.5, 112.5]);
  });

  it("keeps the items' own order in the result", () => {
    expect(layoutEndLabels(at(105, 100), 20, bounds)).toEqual([112.5, 92.5]);
  });

  it("pushes a clump at the top edge downward only", () => {
    expect(layoutEndLabels(at(0, 0, 0), 20, bounds)).toEqual([0, 20, 40]);
  });

  it("pushes a clump at the bottom edge upward only", () => {
    expect(layoutEndLabels(at(400, 400), 20, bounds)).toEqual([380, 400]);
  });

  it("merges neighbouring clumps that would otherwise collide", () => {
    const ys = layoutEndLabels(at(100, 100, 130, 130), 20, bounds);
    for (let i = 1; i < ys.length; i++) {
      expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(20 - 1e-9);
    }
    // Symmetric clump: centered on its mean (115).
    expect(ys).toEqual([85, 105, 125, 145]);
  });

  it("never lets labels overlap or leave the bounds", () => {
    const ideal = [3, 4, 4, 5, 40, 41, 90, 91, 92, 93, 94, 390, 399];
    const ys = layoutEndLabels(at(...ideal), 21, bounds);
    for (let i = 1; i < ys.length; i++) {
      expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(21 - 1e-9);
    }
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(400);
  });

  it("shrinks the gap when the labels can't all fit", () => {
    expect(layoutEndLabels(at(50, 50, 50), 300, { top: 0, bottom: 100 })).toEqual([0, 50, 100]);
  });

  it("clamps a lone label into the bounds", () => {
    expect(layoutEndLabels(at(-5), 20, bounds)).toEqual([0]);
  });
});
