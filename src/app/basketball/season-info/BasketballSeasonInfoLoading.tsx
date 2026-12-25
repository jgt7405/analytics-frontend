"use client";

import PageIntro from "@/components/layout/PageIntro";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export const seasonInfoIntro = (
  <PageIntro title="College Basketball Season Info">
    The best wins, biggest upsets and worst losses of the college basketball season, ranked by win
    probability. Best wins and worst losses are judged by how the #50-rated team would be expected to do in
    the same game. Filter by division, conference or date.
  </PageIntro>
);

/** The page until its data is in: the heading, and room for the content so
 *  the footer stays below the screen. */
export default function BasketballSeasonInfoLoading() {
  return (
    <PageLayoutWrapper title="Season Info" hideTitle isLoading={true}>
      {seasonInfoIntro}
      <div className="flex min-h-screen justify-center py-12">
        <LoadingSpinner />
      </div>
    </PageLayoutWrapper>
  );
}
