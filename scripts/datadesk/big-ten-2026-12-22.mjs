// Figures for State of the Big Ten, December 22, 2026 (see capture.mjs).
export default {
  conference: "Big Ten",
  conferenceSlug: "big-ten",
  conferenceLogo: "Big_Ten",
  date: "2026-12-22",
  dataDate: "2026-12-22",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "cwv", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Illinois", "Indiana", "Michigan State"],
  bidConferences: ["Big Ten", "SEC", "Big 12"],
  // Wins chart: each tier box sits the same distance above its highest whisker.
  stepTiers: true,
  // Indiana's secondary color is near-white; outline its box and whiskers.
  outlineTeams: ["Indiana"],
  // In projected-win order; the counts add up to the 18 teams.
  tiers: [
    { label: "Runaway", count: 1, color: "#071D43" },
    { label: "Unbeaten", count: 1, color: "#071D43", labelAlign: "left" },
    { label: "Chase Pack", count: 4, color: "#007F98" },
    { label: "Bubble Battle", count: 5, color: "#007F98", dashed: true },
    { label: "Long Shots", count: 4, color: "#007F98" },
    { label: "Playing for Pride", count: 2, color: "#6B7280" },
    { label: "Lonely", count: 1, color: "#6B7280" },
  ],
};
