import { DARK_CARD_BG, ensureContrast, getCellColor, isTooLightOnWhite, readableTextColor, teamAccentColor } from "../color-utils";

describe("readableTextColor", () => {
  it("keeps the preferred color when it reaches 4.5:1", () => {
    expect(readableTextColor(255, 255, 255, "#1f2937")).toBe("#1f2937");
    expect(readableTextColor(24, 98, 123, "#ffffff")).toBe("#ffffff");
  });

  it("falls back to black or white on mid-tone tiles", () => {
    // Tiles axe flagged: white 4.06:1 and dark gray 4.49:1.
    expect(readableTextColor(0x49, 0x86, 0x9b, "#ffffff")).toBe("#000000");
    expect(readableTextColor(0x5f, 0x96, 0xaa, "#1f2937")).toBe("#000000");
  });
});

describe("getCellColor", () => {
  it("gives every blue intensity text with at least 4.5:1 contrast", () => {
    const lum = (rgb: number[]) =>
      rgb
        .map((c) => c / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
        .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    const parse = (css: string) =>
      css.startsWith("#")
        ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16))
        : css.match(/\d+/g)!.map(Number);
    for (let value = 1; value <= 100; value++) {
      const { backgroundColor, color } = getCellColor(value, "blue");
      const [a, b] = [lum(parse(backgroundColor)), lum(parse(color))];
      expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("ensureContrast", () => {
  const lum = (hex: string) =>
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a: string, b: string) =>
    (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

  it("keeps colors that already read on the dark card", () => {
    expect(ensureContrast("#f59e0b")).toBe("#f59e0b");
    expect(ensureContrast("#ffffff")).toBe("#ffffff");
  });

  it("lifts dark brand colors to the requested contrast", () => {
    // Duke navy, black, and a deep maroon.
    for (const color of ["#001A57", "#000000", "#500000"]) {
      expect(contrast(ensureContrast(color), DARK_CARD_BG)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(ensureContrast(color, DARK_CARD_BG, 3), DARK_CARD_BG)).toBeGreaterThanOrEqual(3);
    }
  });

  it("accepts short hex and rgb() and leaves unparseable colors alone", () => {
    expect(ensureContrast("#000")).toMatch(/^#[0-9a-f]{6}$/);
    expect(ensureContrast("rgb(0, 26, 87)")).toMatch(/^#[0-9a-f]{6}$/);
    expect(ensureContrast("var(--x)")).toBe("var(--x)");
  });
});

// Contrast ratio against white, for the light-mode checks.
const onWhite = (hex: string) => {
  const lum = (h: string) =>
    [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  return 1.05 / (lum(hex) + 0.05);
};

describe("teamAccentColor", () => {
  it("turns white and near-white secondaries black on the light card", () => {
    // Pure white did this already; Indiana's cream (#EEEDEB, 1.17:1) and
    // Oklahoma's (#FDF9D8) slipped through as invisible lines (2026-12-15).
    for (const color of ["#ffffff", "#FFFFFF", "white", "#EEEDEB", "#FDF9D8", "#D9D9D9"]) {
      expect(teamAccentColor(color, false)).toBe("#000000");
    }
  });

  it("darkens a too-light gold to a visible shade of itself", () => {
    for (const color of ["#FEE123", "#FDD023", "#FFE395"]) {
      const shade = teamAccentColor(color, false);
      expect(shade).not.toBe("#000000");
      expect(onWhite(shade)).toBeGreaterThanOrEqual(3);
      // Still a gold: red and green channels well above blue.
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(shade.slice(i, i + 2), 16));
      expect(Math.min(r, g)).toBeGreaterThan(b + 40);
    }
  });

  it("leaves colors that already show on white alone", () => {
    for (const color of ["#990000", "#7BAFD4", "#000000", "#041E42"]) {
      expect(teamAccentColor(color, false)).toBe(color);
    }
  });

  it("uses the dark-mode lift in dark mode, where white already reads", () => {
    expect(teamAccentColor("#EEEDEB", true)).toBe("#EEEDEB");
    expect(teamAccentColor("#ffffff", true)).toBe("#ffffff");
    expect(teamAccentColor("#041E42", true)).toBe(ensureContrast("#041E42"));
  });

  it("returns colors it can't parse unchanged", () => {
    expect(teamAccentColor("not-a-color", false)).toBe("not-a-color");
  });
});

describe("isTooLightOnWhite", () => {
  it.each(["#ffffff", "#FFF", "white", "#FDF9D8", "#EEEDEB", "#FEE123", "#D9D9D9", "rgb(255, 255, 255)"])(
    "counts %s as too light",
    (color) => expect(isTooLightOnWhite(color)).toBe(true),
  );
  it.each(["#FFCC33", "#d1d1d1", "#000000", "#013CA6", "#64748b", "", null, undefined, "not-a-color"])(
    "counts %s as visible",
    (color) => expect(isTooLightOnWhite(color)).toBe(false),
  );
});
