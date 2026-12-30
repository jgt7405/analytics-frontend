// Figures for State of the Big 12, December 31, 2026 (see capture.mjs).
// No CWV figure: league play starts January 2.
export default {
  conference: "Big 12",
  conferenceSlug: "big-12",
  conferenceLogo: "Big_12.png",
  date: "2026-12-31",
  dataDate: "2026-12-30",
  figures: ["wins", "finishTiers", "first", "progression", "schedule", "twv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Houston", "Kansas", "Arizona"],
  bidConferences: ["Big 12"],
  // The other conferences' end logos and bid counts stay on the chart, grayed out.
  grayOtherBidConferences: true,
  // Wins chart: each tier box sits the same distance above its highest whisker.
  stepTiers: true,
  // "Send Help" is wider than its one-team box.
  winsRightPad: 20,
  // Two-word team names wrap inside their tier box.
  wrapNames: true,
  // Rankings-history tier names all start at one x, bracketed or not.
  alignFinishLabels: true,
  // Neighboring tiers' end points can nearly touch: keep their brackets apart.
  trimFinishBrackets: true,
  // In projected-win order; the counts add up to the 16 teams.
  tiers: [
    { label: "The Big Three", count: 3, color: "#071D43" },
    { label: "Best of the Rest", count: 2, color: "#007F98" },
    { label: "Dancing, Probably", count: 6, color: "#007F98" },
    { label: "Long Shots", count: 3, color: "#6B7280" },
    { label: "Bad", count: 1, color: "#6B7280" },
    { label: "Send Help", count: 1, color: "#6B7280" },
  ],
  patches: [
    {
      // Houston, Arizona and three others all draw in red. Arizona uses its navy here.
      url: "**/api/proxy/standings/**",
      edit: (json) => {
        for (const row of [...(json.first_place_data ?? []), ...(json.timeline_data ?? [])]) {
          if (row.team_name === "Arizona") row.team_info.primary_color = row.team_info.secondary_color;
        }
      },
    },
    {
      url: "**/api/proxy/conf_tourney/**",
      edit: (json) => {
        for (const row of json.champion_data ?? []) {
          if (row.team_name === "Arizona") row.team_info.primary_color = row.team_info.secondary_color;
        }
      },
    },
  ],
};
