// Figures for State of the Pac-12, December 27, 2026 (see capture.mjs).
// No CWV figure: league play starts January 3.
export default {
  conference: "Pac-12",
  conferenceSlug: "pac-12",
  conferenceLogo: "Pac_12.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Gonzaga", "Utah State", "San Diego State"],
  bidConferences: ["Pac-12"],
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
  // In projected-win order; the counts add up to the 9 teams.
  tiers: [
    { label: "Full-Size Bars", count: 2, color: "#071D43" },
    { label: "Fun Size", count: 1, color: "#071D43" },
    { label: "Candy Corn", count: 4, color: "#007F98" },
    { label: "Toothbrushes", count: 2, color: "#6B7280" },
  ],
};
