// Figures for State of the Mountain West, December 27, 2026 (see capture.mjs).
// No CWV figure: league play starts January 2.
export default {
  conference: "Mountain West",
  conferenceSlug: "mountain-west",
  conferenceLogo: "Mountain_West.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Grand Canyon", "Nevada", "New Mexico", "Wyoming"],
  bidConferences: ["Mountain West"],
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
  // In projected-win order; the counts add up to the 10 teams.
  tiers: [
    { label: "High Rollers", count: 3, color: "#071D43" },
    { label: "In the Black", count: 2, color: "#007F98" },
    { label: "Breaking Even", count: 3, color: "#007F98" },
    { label: "In the Red", count: 2, color: "#6B7280" },
  ],
};
