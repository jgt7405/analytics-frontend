// Figures for State of the Missouri Valley, December 27, 2026 (see capture.mjs).
export default {
  conference: "Missouri Valley",
  conferenceSlug: "missouri-valley",
  conferenceLogo: "Missouri_Valley.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "cwv", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Murray State", "Illinois State", "UIC"],
  bidConferences: ["Missouri Valley"],
  // The other conferences' end logos and bid counts stay on the chart, grayed out.
  grayOtherBidConferences: true,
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
  // In projected-win order; the counts add up to the 11 teams.
  tiers: [
    { label: "Swole", count: 1, color: "#071D43" },
    { label: "Spotters", count: 2, color: "#071D43" },
    { label: "Skipped Leg Day", count: 4, color: "#007F98" },
    { label: "Hogging the Bench", count: 4, color: "#6B7280" },
  ],
};
