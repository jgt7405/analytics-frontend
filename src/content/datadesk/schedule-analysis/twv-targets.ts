// What each NCAA tournament target took in 2025-26, for the DataDesk schedule
// analysis. TWV: each team's final figure through its conference tournament
// (bball_scenario_results_pre_ncaa_archive). Seeds: the selection committee's
// actual ones (its 1-68 list, March 15, 2026), not this site's projections.

export interface TargetTeam {
  team: string;
  /** File in /images/team_logos/. */
  logo: string;
  twv: number;
}

export interface TwvTarget {
  /** `line` in the backend's /basketball/twv_needed response. */
  line: "1" | "4" | "8" | "11" | "last_in";
  label: string;
  /** Best TWV first: the last one is the lowest, the team the chart shows. */
  lastSeason: readonly TargetTeam[];
  note?: string;
}

const team = (name: string, twv: number, logo = name.toLowerCase().replace(/ /g, "_")): TargetTeam => ({
  team: name,
  logo: `/images/team_logos/${logo}.png`,
  twv,
});

export const TWV_TARGETS: readonly TwvTarget[] = [
  {
    line: "1",
    label: "1 seed",
    lastSeason: [team("Michigan", 14.21), team("Arizona", 13.85), team("Duke", 13.66), team("Florida", 9.21)],
  },
  {
    line: "4",
    label: "4 seed",
    lastSeason: [team("Arkansas", 7.97), team("Nebraska", 7.48), team("Alabama", 7.1), team("Kansas", 6.53)],
  },
  {
    line: "8",
    label: "8 seed",
    lastSeason: [team("Villanova", 3.77), team("Clemson", 3.16), team("Georgia", 2.86), team("Ohio State", 2.76)],
  },
  {
    line: "11",
    label: "11 seed",
    lastSeason: [
      team("VCU", 1.54),
      team("Miami (OH)", 1.53),
      team("NC State", 0.55, "north_carolina_state"),
      team("Texas", 0.2),
      team("SMU", -0.16),
      team("South Florida", -0.78),
    ],
    note: "South Florida got in by winning its conference, so it could be below the last at-large team.",
  },
  // The lowest TWV that got an at-large bid.
  { line: "last_in", label: "Last team in", lastSeason: [team("SMU", -0.16)] },
];

/**
 * Where last season's cutoff would have been with 76 teams, an estimate: the
 * real 37 at-large teams plus the next seven by TWV (44 at-large bids, as this
 * season). New Mexico and Virginia Tech were level for the last spot.
 */
export const LAST_SEASON_76_TEAM_CUTOFF = -0.83;
