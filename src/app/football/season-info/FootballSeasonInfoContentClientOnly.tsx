"use client";

// Browser-only render of FootballSeasonInfoContent. Next 16 no longer allows
// `dynamic(..., { ssr: false })` in a server component, so the page imports
// this client wrapper instead. The heading and intro are in the server HTML
// through the loading state, which the content repeats while it loads.
import dynamic from "next/dynamic";
import FootballSeasonInfoLoading from "./FootballSeasonInfoLoading";

const FootballSeasonInfoContentClientOnly = dynamic(() => import("./FootballSeasonInfoContent"), {
  ssr: false,
  loading: () => <FootballSeasonInfoLoading />,
});

export default FootballSeasonInfoContentClientOnly;
