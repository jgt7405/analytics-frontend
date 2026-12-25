"use client";

import PageIntro from "@/components/layout/PageIntro";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

export const CARD_CLASS =
  "relative border border-slate-200/90 dark:border-slate-700/90 rounded-[1.25rem] bg-gradient-to-br from-white to-[#fbfdff] dark:from-[#111827] dark:to-[#0f172a] shadow-[0_22px_55px_-36px_rgb(15_23_42_/_0.36),0_8px_22px_-18px_rgb(15_23_42_/_0.24)] dark:shadow-[0_24px_58px_-34px_rgb(0_0_0_/_0.82)]";

export const MAX_SELECTED_TEAMS = 12;

export const compareIntro = (
  <PageIntro title="Compare College Football Schedules">
    Pick up to {MAX_SELECTED_TEAMS} teams to see their schedules side by side. Each game is placed by how hard it would be
    for the #12-rated team to win, so the tougher schedules stand out.
  </PageIntro>
);

/** The page until its data is in: the heading, and room for the content so
 *  the footer stays below the screen. */
export default function FootballCompareLoading() {
  return (
    <PageLayoutWrapper title="Compare Schedules" hideTitle isLoading={true}>
      <div className={cn(CARD_CLASS, "p-4 md:p-6")}>
        {compareIntro}
        <div className="flex min-h-screen justify-center py-12">
          <LoadingSpinner />
        </div>
      </div>
    </PageLayoutWrapper>
  );
}
