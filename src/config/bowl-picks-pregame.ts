// JThom win probabilities for the 2026-27 bowl picks as they stood before
// the first game (Dec 15, 2026), kept so the results page's projection chart
// can show where everyone stood before any game was played ("Game -1"); the
// live numbers move with every result. Taken from
// football/bowl-picks/probabilities (each set matchup) and cfp/All_Teams
// (each playoff team's chance of winning its game in each round) on
// 2026-12-15 10:11 UTC. Don't edit: a new snapshot would change the past.
import type { BowlWinChances } from "@/lib/bowl-picks-projection";

export const BOWL_PICKS_PREGAME_CHANCES: BowlWinChances = {
  team1: {
    1: 0.1475, // Kennesaw State vs Tulsa
    2: 0.8461, // North Texas vs Buffalo
    3: 0.7311, // Fresno State vs South Alabama
    4: 0.3090, // UConn vs Florida Atlantic
    5: 0.9696, // Alabama vs Cincinnati
    6: 0.5248, // Indiana vs BYU
    7: 0.2907, // Iowa vs Tennessee
    8: 0.0404, // Boise State vs Texas
    9: 0.2373, // Texas Tech vs Miami
    10: 0.6194, // Appalachian State vs Middle Tennessee
    11: 0.2210, // Western Michigan vs Texas State
    12: 0.6469, // Miami (OH) vs Delaware
    13: 0.2520, // Toledo vs Georgia Southern
    14: 0.1953, // Arizona State vs Washington
    15: 0.4366, // Jacksonville State vs Louisiana
    16: 0.6460, // UTSA vs Air Force
    17: 0.2836, // Stanford vs Oregon State
    18: 0.3593, // Liberty vs New Mexico
    19: 0.4257, // Wyoming vs Tulane
    20: 0.6117, // UNLV vs San Diego State
    21: 0.3032, // Virginia vs Northwestern
    22: 0.3809, // Pittsburgh vs James Madison
    23: 0.5231, // North Carolina vs Illinois
    24: 0.4949, // Marshall vs Central Michigan
    25: 0.4931, // Minnesota vs UCF
    26: 0.6477, // Virginia Tech vs Army
    27: 0.2707, // Duke vs Arizona
    28: 0.0452, // East Carolina vs South Carolina
    29: 0.3054, // Clemson vs Oklahoma State
    30: 0.2431, // Houston vs Oregon
    31: 0.5211, // Louisville vs Auburn
    32: 0.4200, // Penn State vs Kentucky
    34: 0.6308, // Florida vs Nebraska
    35: 0.2454, // SMU vs UCLA
    36: 0.4444, // USC vs Ole Miss
    37: 0.3332, // Baylor vs Missouri
    41: 0.6409, // Oklahoma vs Wisconsin
    42: 0.5408, // Memphis vs Louisiana Tech
    43: 0.1667, // Ohio vs North Dakota State
    44: 0.0685, // Iowa State vs LSU
  },
  cfp: {
    "Georgia": { cfpFirstRound: 1.000, cfpQuarterfinal: 0.902, cfpSemifinal: 0.733, cfpChampionship: 0.579 },
    "Notre Dame": { cfpFirstRound: 1.000, cfpQuarterfinal: 0.722, cfpSemifinal: 0.482, cfpChampionship: 0.175 },
    "Utah": { cfpFirstRound: 1.000, cfpQuarterfinal: 0.570, cfpSemifinal: 0.247, cfpChampionship: 0.067 },
    "Texas": { cfpFirstRound: 0.960, cfpQuarterfinal: 0.539, cfpSemifinal: 0.122, cfpChampionship: 0.060 },
    "Wake Forest": { cfpFirstRound: 1.000, cfpQuarterfinal: 0.459, cfpSemifinal: 0.109, cfpChampionship: 0.046 },
    "Miami": { cfpFirstRound: 0.760, cfpQuarterfinal: 0.356, cfpSemifinal: 0.142, cfpChampionship: 0.032 },
    "Tennessee": { cfpFirstRound: 0.728, cfpQuarterfinal: 0.229, cfpSemifinal: 0.097, cfpChampionship: 0.023 },
    "Indiana": { cfpFirstRound: 0.525, cfpQuarterfinal: 0.058, cfpSemifinal: 0.026, cfpChampionship: 0.010 },
    "Iowa": { cfpFirstRound: 0.272, cfpQuarterfinal: 0.049, cfpSemifinal: 0.017, cfpChampionship: 0.006 },
    "BYU": { cfpFirstRound: 0.475, cfpQuarterfinal: 0.040, cfpSemifinal: 0.010, cfpChampionship: 0.001 },
    "Texas Tech": { cfpFirstRound: 0.240, cfpQuarterfinal: 0.074, cfpSemifinal: 0.015, cfpChampionship: 0.001 },
    "Boise State": { cfpFirstRound: 0.040, cfpQuarterfinal: 0.002, cfpSemifinal: 0.000, cfpChampionship: 0.000 },
  },
};
