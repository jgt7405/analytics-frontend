// The site's basketball win-probability model, for one fixed team against
// every opponent. Same constants as the pipeline (bball_team_schedule.py) and
// the backend (app/api/basketball/analysis.py): change them together.

const HOME_INTERCEPT = 0.489575;
const HOME_SLOPE = 0.122576;
const NEUTRAL_SLOPE = 0.12741;

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

/** [team, composite rating], best rating first: index 0 is ranked No. 1. */
export type RatedTeam = readonly [team: string, rating: number];

export interface VenueProbabilities {
  home: number;
  neutral: number;
  away: number;
}

/** Chance that a team rated `rating` beats `opponent` at each kind of site. */
export function venueProbabilities(rating: number, opponent: number): VenueProbabilities {
  const diff = rating - opponent;
  return {
    home: logistic(HOME_INTERCEPT + HOME_SLOPE * diff),
    neutral: logistic(NEUTRAL_SLOPE * diff),
    away: 1 - logistic(HOME_INTERCEPT - HOME_SLOPE * diff),
  };
}
