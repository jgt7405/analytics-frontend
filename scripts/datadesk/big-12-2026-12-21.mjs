// Figures for State of the Big 12, December 21, 2026 (see capture.mjs).
export default {
  conference: "Big 12",
  conferenceSlug: "big-12",
  conferenceLogo: "Big_12",
  date: "2026-12-21",
  dataDate: "2026-12-21",
  figures: ["wins", "first", "progression", "finish", "schedule", "twv", "cwv", "tourney", "seed", "ceiling", "lanes", "bids", "nonconf", "games"],
  contenders: ["Houston", "Kansas", "Arizona"],
  bidConferences: ["Big 12", "SEC", "Big Ten"],
  // In projected-win order; the counts add up to the 16 teams.
  tiers: [
    { label: "The Big Three", count: 3, color: "#071D43" },
    { label: "Best of the Rest", count: 3, color: "#007F98" },
    { label: "Dancing, Probably", count: 5, color: "#007F98" },
    { label: "Bubble", count: 1, color: "#6B7280" },
    { label: "Long Winter", count: 4, color: "#6B7280" },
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
