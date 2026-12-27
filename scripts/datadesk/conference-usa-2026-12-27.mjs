// Figures for State of Conference USA, December 27, 2026 (see capture.mjs).
// No CWV figure: league play starts December 31.
// No bid-trend or ceiling/floor figure: this is a one-bid league in nearly every simulation.
export default {
  conference: "Conference USA",
  conferenceSlug: "conference-usa",
  conferenceLogo: "Conference_USA.png",
  date: "2026-12-27",
  dataDate: "2026-12-27",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "lanes", "nonconf", "games"],
  contenders: ["Western Kentucky", "Sam Houston", "Liberty", "Kennesaw State"],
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
  // In projected-win order; the counts add up to the 10 teams.
  tiers: [
    { label: "In Orbit", count: 1, color: "#071D43" },
    { label: "Cleared to Launch", count: 3, color: "#071D43" },
    { label: "Countdown", count: 4, color: "#007F98" },
    { label: "On Hold", count: 1, color: "#6B7280" },
    { label: "Scrubbed", count: 1, color: "#6B7280" },
  ],
};
