// Figures for State of the ACC, December 26, 2026 (see capture.mjs).
// No CWV figure: league play starts December 29, so nobody has a league game yet.
export default {
  conference: "ACC",
  conferenceSlug: "acc",
  conferenceLogo: "Atlantic_Coast",
  date: "2026-12-26",
  dataDate: "2026-12-26",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Duke", "Miami", "Virginia"],
  bidConferences: ["ACC"],
  // The other conferences' end logos and bid counts stay on the chart, grayed out.
  grayOtherBidConferences: true,
  // Wins chart: each tier box sits the same distance above its highest whisker.
  stepTiers: true,
  // Rankings-history tier names all start at one x, bracketed or not.
  alignFinishLabels: true,
  // Neighboring tiers' end points can nearly touch: keep their brackets apart.
  trimFinishBrackets: true,
  // Duke's and North Carolina's secondary color is white; outline their boxes and whiskers.
  outlineTeams: ["Duke", "North Carolina"],
  // In projected-win order; the counts add up to the 18 teams.
  tiers: [
    { label: "Pole Position", count: 1, color: "#071D43" },
    { label: "In the Draft", count: 2, color: "#071D43", drop: 34 },
    { label: "Cruising", count: 1, color: "#007F98" },
    { label: "Mediocre Middle", count: 7, color: "#007F98", dashed: true },
    { label: "Losing Ground", count: 2, color: "#007F98" },
    { label: "Running on Fumes", count: 4, color: "#6B7280" },
    { label: "Wreck", count: 1, color: "#6B7280" },
  ],
};
