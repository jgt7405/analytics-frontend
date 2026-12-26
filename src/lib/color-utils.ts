// src/lib/color-utils.ts
export type ColorScheme = "blue" | "yellow" | "green" | "red";

export interface ColorStyle {
  backgroundColor: string;
  color: string;
}

const channel = (c: number) => {
  c = c / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const luminance = (r: number, g: number, b: number) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** WCAG contrast ratio between two luminances. */
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * Text color for a filled cell: `preferred` (a #rrggbb color) when it reaches
 * the WCAG AA 4.5:1 minimum against rgb(r, g, b), otherwise black or white,
 * whichever reads better. Mid-tone tiles are where neither white nor a dark
 * gray reaches 4.5:1 (plan step 10, finding 6).
 */
export function readableTextColor(r: number, g: number, b: number, preferred: string): string {
  const bg = luminance(r, g, b);
  if (ratio(bg, luminance(...hexToRgb(preferred))) >= 4.5) return preferred;
  return ratio(bg, 0) >= ratio(bg, 1) ? "#000000" : "#ffffff";
}

/** The lighter end of the dark-mode card gradient (gray-900). */
export const DARK_CARD_BG = "#111827";

const parseColor = (color: string): [number, number, number] | null => {
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, "$&$&") : hex[1];
    return hexToRgb(`#${h}`);
  }
  const rgb = color.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null;
};

/**
 * Lightens a team or conference color toward white just enough to reach
 * `minRatio` contrast against `background`, keeping its hue. Dark brand
 * colors (navy, black, maroon) are near-invisible on dark-mode cards
 * otherwise. Use 4.5 for text and 3 for lines and markers. Returns #rrggbb
 * (callers append hex alpha); colors that already pass, or that can't be
 * parsed, come back unchanged.
 */
export function ensureContrast(
  color: string,
  background: string = DARK_CARD_BG,
  minRatio = 4.5,
): string {
  const fg = parseColor(color);
  const bg = parseColor(background);
  if (!fg || !bg) return color;
  const bgLum = luminance(...bg);
  if (ratio(luminance(...fg), bgLum) >= minRatio) return color;
  for (let t = 0.05; t < 1; t += 0.05) {
    const mixed = fg.map((c) => Math.round(c + (255 - c) * t)) as [number, number, number];
    if (ratio(luminance(...mixed), bgLum) >= minRatio)
      return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
  }
  return "#ffffff";
}

/** The light card's background. */
export const LIGHT_CARD_BG = "#ffffff";

/** Below this contrast against the light card a color all but disappears
 *  (white, Indiana's cream #EEEDEB, Oregon's yellow #FEE123). */
const TOO_LIGHT_RATIO = 1.5;

/**
 * A team color drawn as a chart line or marker on the team pages, readable
 * on the card in either theme. Dark mode: lifted to 4.5:1 (ensureContrast;
 * white passes unchanged). Light mode: a color too light to see on white
 * (under 1.5:1) becomes black when it is a white or near-white with little
 * hue, as pure white always did, and otherwise a darker shade of itself at
 * 3:1, so a gold still reads as gold; other colors are unchanged. Colors that
 * can't be parsed come back unchanged.
 */
export function teamAccentColor(color: string, isDark: boolean): string {
  if (isDark) return ensureContrast(color);
  const named = color.trim().toLowerCase() === "white" ? "#ffffff" : color;
  const fg = parseColor(named);
  if (!fg) return color;
  const whiteLum = luminance(255, 255, 255);
  if (ratio(luminance(...fg), whiteLum) >= TOO_LIGHT_RATIO) return color;
  if (Math.max(...fg) - Math.min(...fg) < 48) return "#000000";
  for (let t = 0.05; t < 1; t += 0.05) {
    const mixed = fg.map((c) => Math.round(c * (1 - t))) as [number, number, number];
    if (ratio(luminance(...mixed), whiteLum) >= 3)
      return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
  }
  return "#000000";
}

export function getCellColor(
  value: number,
  scheme: ColorScheme = "blue"
): ColorStyle {
  if (value === 0) {
    return { backgroundColor: "var(--bg-primary)", color: "transparent" };
  }

  const intensity = Math.min(value / 100, 1);

  const colorSchemes = {
    blue: {
      light: [195, 224, 236],
      dark: [24, 98, 123],
    },
    yellow: {
      light: [255, 255, 255],
      dark: [255, 230, 113],
    },
    green: {
      light: [220, 252, 231],
      dark: [34, 197, 94],
    },
    red: {
      light: [254, 226, 226],
      dark: [239, 68, 68],
    },
  };

  const colors = colorSchemes[scheme];
  const r = Math.round(
    colors.light[0] + (colors.dark[0] - colors.light[0]) * intensity
  );
  const g = Math.round(
    colors.light[1] + (colors.dark[1] - colors.light[1]) * intensity
  );
  const b = Math.round(
    colors.light[2] + (colors.dark[2] - colors.light[2]) * intensity
  );

  const bgLuminance = luminance(r, g, b);
  const darkContrast = ratio(bgLuminance, luminance(31, 41, 55));
  const lightContrast = ratio(bgLuminance, 1);
  const textColor = readableTextColor(r, g, b, darkContrast >= lightContrast ? "#1f2937" : "#ffffff");

  return {
    backgroundColor: `rgb(${r}, ${g}, ${b})`,
    color: textColor,
  };
}

/**
 * Whether a color is too light to see on the light card (under 1.5:1, the
 * same line teamAccentColor draws): white, creams like Indiana's #EEEDEB,
 * pale yellows like Oregon's #FEE123. Box-and-whisker charts draw such a
 * secondary color as itself with LIGHT_COLOR_OUTLINE around it, rather than
 * swapping it for black. Colors that can't be parsed count as not light.
 */
export function isTooLightOnWhite(color: string | null | undefined): boolean {
  if (!color) return false;
  const named = color.trim().toLowerCase() === "white" ? "#ffffff" : color;
  const fg = parseColor(named);
  if (!fg) return false;
  return ratio(luminance(...fg), luminance(255, 255, 255)) < TOO_LIGHT_RATIO;
}

/** A thin black outline around whatever an element draws (CSS `filter`), so
 *  a too-light whisker, cap or box edge stays visible on white. */
export const LIGHT_COLOR_OUTLINE =
  "drop-shadow(0 0 0.6px #000) drop-shadow(0 0 0.6px #000) drop-shadow(0 0 0.6px #000)";
