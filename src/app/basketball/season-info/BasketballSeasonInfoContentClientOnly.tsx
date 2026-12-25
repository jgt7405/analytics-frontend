"use client";

// Browser-only render of BasketballSeasonInfoContent. Next 16 no longer allows
// `dynamic(..., { ssr: false })` in a server component, so the page imports
// this client wrapper instead. The heading and intro are in the server HTML
// through the loading state, which the content repeats while it loads.
import dynamic from "next/dynamic";
import BasketballSeasonInfoLoading from "./BasketballSeasonInfoLoading";

const BasketballSeasonInfoContentClientOnly = dynamic(() => import("./BasketballSeasonInfoContent"), {
  ssr: false,
  loading: () => <BasketballSeasonInfoLoading />,
});

export default BasketballSeasonInfoContentClientOnly;
