// Inline label that matches a tier box drawn on a DataDesk figure, so the
// text and the chart use the same name and color. Colors follow the brand
// standards: white text only on navy, dark teal and gray; navy text on
// wordmark teal.
import type { ReactNode } from "react";
import { BRAND } from "./brand";

const TONES = {
  navy: { background: BRAND.navy, color: "#FFFFFF" },
  darkTeal: { background: BRAND.darkTeal, color: "#FFFFFF" },
  teal: { background: BRAND.teal, color: BRAND.navy },
  gray: { background: BRAND.gray, color: "#FFFFFF" },
} as const;

export default function TierLabel({
  tone,
  children,
}: {
  tone: keyof typeof TONES;
  children: ReactNode;
}) {
  return (
    <span
      className="mr-1.5 inline-block rounded-full px-2.5 py-0.5 align-[0.12em] text-[0.72rem] font-bold uppercase leading-[1.5] tracking-[0.04em]"
      style={TONES[tone]}
    >
      {children}
    </span>
  );
}
