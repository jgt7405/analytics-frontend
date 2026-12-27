// Figures for State of the Sun Belt, December 27, 2026 (see capture.mjs).
// No bid-trend or ceiling/floor figure: this is a one-bid league in nearly every simulation.
export default {
  conference: "Sun Belt",
  conferenceSlug: "sun-belt",
  conferenceLogo: "Sun_Belt.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "cwv", "twv", "tourney", "seed", "lanes", "nonconf", "games"],
  contenders: ["James Madison", "Arkansas State", "Old Dominion", "Appalachian State", "Marshall"],
  // Outside the conference-data page's default top 12.
  allConferences: true,
  // Win-probability lanes: the 12 conferences closest in order of median.
  laneWindow: 12,
  // Wins chart: each tier box sits the same distance above its highest whisker.
  stepTiers: true,
  // Two-word team names wrap inside their tier box.
  wrapNames: true,
  // Rankings-history tier names all start at one x, bracketed or not.
  alignFinishLabels: true,
  // Neighboring tiers' end points can nearly touch: keep their brackets apart.
  trimFinishBrackets: true,
  // In projected-win order; the counts add up to the 14 teams.
  tiers: [
    { label: "Black Belts", count: 4, color: "#071D43" },
    { label: "Brown Belts", count: 2, color: "#007F98" },
    { label: "Green Belts", count: 3, color: "#007F98" },
    { label: "Yellow Belts", count: 3, color: "#6B7280" },
    { label: "White Belts", count: 2, color: "#6B7280" },
  ],
};
