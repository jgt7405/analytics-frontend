// Figures for State of the America East, December 26, 2026 (see capture.mjs).
// No CWV figure: league play starts January 2. No bid-trend or ceiling/floor
// figure: a one-bid league's bid line is flat at 1.0, and no team's floor is in the field.
export default {
  conference: "America East",
  conferenceSlug: "america-east",
  conferenceLogo: "America_East",
  date: "2026-12-26",
  dataDate: "2026-12-26",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "lanes", "nonconf", "games"],
  contenders: ["Vermont", "UMass Lowell"],
  // The America East is outside the conference-data page's default top 12.
  allConferences: true,
  // Win-probability lanes: the 12 conferences with the lowest medians, its peers.
  lowestLanes: 12,
  // Wins chart: each tier box sits the same distance above its highest whisker.
  stepTiers: true,
  // Rankings-history tier names all start at one x, bracketed or not.
  alignFinishLabels: true,
  // Neighboring tiers' end points can nearly touch: keep their brackets apart.
  trimFinishBrackets: true,
  // In projected-win order; the counts add up to the 9 teams.
  tiers: [
    { label: "Lighthouse", count: 1, color: "#071D43" },
    { label: "First Mate", count: 1, color: "#071D43", drop: 5 },
    { label: "Choppy Waters", count: 4, color: "#007F98" },
    { label: "Lost at Sea", count: 3, color: "#6B7280" },
  ],
};
