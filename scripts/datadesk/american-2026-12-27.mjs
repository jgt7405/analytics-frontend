// Figures for State of the American, December 27, 2026 (see capture.mjs).
// No CWV figure: league play starts December 30.
export default {
  conference: "American",
  conferenceSlug: "american",
  conferenceLogo: "American_Athletic.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Memphis", "Wichita State", "Tulsa"],
  bidConferences: ["American"],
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
  // In projected-win order; the counts add up to the 13 teams.
  tiers: [
    { label: "Private Jet", count: 2, color: "#071D43" },
    { label: "Upgraded", count: 1, color: "#071D43" },
    { label: "Extra Legroom", count: 2, color: "#007F98" },
    { label: "Middle Seat", count: 3, color: "#007F98" },
    { label: "Overbooked", count: 4, color: "#6B7280" },
    { label: "Lost Bag", count: 1, color: "#6B7280" },
  ],
};
