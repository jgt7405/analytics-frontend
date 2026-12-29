// Figures for State of the SEC, December 29, 2026 (see capture.mjs).
// No CWV figure: league play starts January 2.
export default {
  conference: "SEC",
  conferenceSlug: "sec",
  conferenceLogo: "Southeastern.png",
  date: "2026-12-29",
  dataDate: "2026-12-29",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Vanderbilt", "Florida", "Texas", "LSU", "Ole Miss"],
  bidConferences: ["SEC"],
  // The other conferences' end logos and bid counts stay on the chart, grayed out.
  grayOtherBidConferences: true,
  // Wins chart: each tier box sits the same distance above its highest whisker.
  stepTiers: true,
  // Two-word team names wrap inside their tier box.
  wrapNames: true,
  // Rankings-history tier names all start at one x, bracketed or not.
  alignFinishLabels: true,
  // Neighboring tiers' end points can nearly touch: keep their brackets apart.
  trimFinishBrackets: true,
  // In projected-win order; the counts add up to the 16 teams.
  tiers: [
    { label: "Grand Finale", count: 2, color: "#071D43" },
    { label: "Crowd Pleasers", count: 3, color: "#071D43" },
    { label: "Bottle Rockets", count: 6, color: "#007F98" },
    { label: "Sparklers", count: 3, color: "#007F98" },
    { label: "Duds", count: 2, color: "#6B7280" },
  ],
};
