// Figures for State of the Atlantic 10, December 27, 2026 (see capture.mjs).
// No CWV figure: league play starts December 30.
export default {
  conference: "Atlantic 10",
  conferenceSlug: "atlantic-10",
  conferenceLogo: "Atlantic_10.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["George Washington", "VCU", "Saint Louis", "Davidson"],
  bidConferences: ["Atlantic 10"],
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
  // In projected-win order; the counts add up to the 14 teams.
  tiers: [
    { label: "Front-Runners", count: 2, color: "#071D43" },
    { label: "Swing States", count: 2, color: "#071D43" },
    { label: "Outsider", count: 1, color: "#007F98" },
    { label: "Too Close to Call", count: 6, color: "#007F98" },
    { label: "Trailing", count: 2, color: "#6B7280" },
    { label: "Conceded", count: 1, color: "#6B7280" },
  ],
};
