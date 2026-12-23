// React Query keys for every backend resource (docs/ARCHITECTURE_PLAN.md
// step 3). Hooks take their key from here instead of writing an array, so:
//   - two hooks can't collide on a key by accident, or use different keys for
//     the same data;
//   - every key starts with its sport, so one sport's cache can be cleared
//     with queryClient.invalidateQueries({ queryKey: queryKeys.football.all });
//   - a key lists every parameter its fetch depends on (conference, season,
//     mode, ...). When a hook gains a fetch parameter, add it here too, or
//     different requests will share one cache entry.
//
// ESLint rejects inline `queryKey: [...]` arrays outside this file.

type Season = string | undefined;

export const queryKeys = {
  basketball: {
    all: ["basketball"] as const,
    compositeRatings: () => ["basketball", "composite-ratings"] as const,
    compositeRatingsTimeline: (teams: string[]) =>
      ["basketball", "composite-ratings-timeline", teams] as const,
    confChampAnalysis: (conference: string, season?: Season) =>
      ["basketball", "conf-champ-analysis", conference, season] as const,
    confData: (season: Season) => ["basketball", "conf-data", season] as const,
    confDataHistory: (season: Season) =>
      ["basketball", "conf-data-history", season] as const,
    nonconfAnalysis: (season: Season, includeSameConf: boolean) =>
      ["basketball", "nonconf-analysis", season, includeSameConf] as const,
    confTourney: (conference: string, season: Season) =>
      ["basketball", "conf-tourney", conference, season] as const,
    confTourneyHistory: (conference: string, season: Season) =>
      ["basketball", "conf-tourney-history", conference, season] as const,
    cwv: (conference: string, season: Season) =>
      ["basketball", "cwv", conference, season] as const,
    ncaaProjections: (season: Season, mode: string) =>
      ["basketball", "ncaa-projections", season, mode] as const,
    ncaaTourney: (conference: string, season: Season) =>
      ["basketball", "ncaa-tourney", conference, season] as const,
    nextGameImpact: (conference: string, teamId: number, gameDate?: string) =>
      ["basketball", "next-game-impact", conference, teamId, gameDate] as const,
    schedule: (conference: string, season: Season) =>
      ["basketball", "schedule", conference, season] as const,
    seed: (conference: string, season: Season) =>
      ["basketball", "seed", conference, season] as const,
    seedWins: (conference: string | null, season: Season) =>
      ["basketball", "seed-wins", conference, season] as const,
    standings: (conference: string, season: Season) =>
      ["basketball", "standings", conference, season] as const,
    standingsHistory: (conference: string, season: Season) =>
      ["basketball", "standings-history", conference, season] as const,
    team: (teamName: string, season: Season) =>
      ["basketball", "team", teamName, season] as const,
    allScheduleData: (season: Season) =>
      ["basketball", "all-schedule-data", season] as const,
    teamAllHistory: (teamName: string, season: Season) =>
      ["basketball", "team-all-history", teamName, season] as const,
    teams: (season: Season) => ["basketball", "teams", season] as const,
    twv: (conference: string, season: Season) =>
      ["basketball", "twv", conference, season] as const,
    upcomingGames: () => ["basketball", "upcoming-games"] as const,
    siteStatistics: (days: string, sport: string, scope: string, dimension?: string, value?: string, dimension2?: string, value2?: string) =>
      ["basketball", "site-statistics", days, sport, scope, dimension, value, dimension2, value2] as const,
    siteStatisticsInsights: (days: string, sport: string, scope: string, dimension?: string, value?: string, dimension2?: string, value2?: string) =>
      ["basketball", "site-statistics-insights", days, sport, scope, dimension, value, dimension2, value2] as const,
    whatIfAnalysis: (days: string) =>
      ["basketball", "what-if-analysis", days] as const,
    compareAnalysis: (days: string) =>
      ["basketball", "compare-analysis", days] as const,
    gamePreviewAnalysis: (days: string) =>
      ["basketball", "game-preview-analysis", days] as const,
  },
  football: {
    all: ["football"] as const,
    allFutureGames: () => ["football", "all-future-games"] as const,
    bowlPicks: () => ["football", "bowl-picks"] as const,
    bowlPicksResults: () => ["football", "bowl-picks-results"] as const,
    bowlPicksProbabilities: () => ["football", "bowl-picks-probabilities"] as const,
    bowlPicksTrashTalk: () => ["football", "bowl-picks-trash-talk"] as const,
    bowlPicksEntry: (person: string) => ["football", "bowl-picks-entry", person] as const,
    cfpSeeding: () => ["football", "cfp-seeding"] as const,
    cfpSeedingCrowd: () => ["football", "cfp-seeding-crowd"] as const,
    cfpSeedingStats: (days: string) => ["football", "cfp-seeding-stats", days] as const,
    cfpSeedingSurvey: () => ["football", "cfp-seeding-survey"] as const,
    cfpSeedingSurveyResults: () => ["football", "cfp-seeding-survey-results"] as const,
    cfp: (conference: string, season: Season) =>
      ["football", "cfp", conference, season] as const,
    compositeRatingDates: () => ["football", "composite-rating-dates"] as const,
    compositeRatings: (date: string | undefined) =>
      ["football", "composite-ratings", date] as const,
    compositeRatingsTimeline: (teams: string[]) =>
      ["football", "composite-ratings-timeline", teams] as const,
    confChamp: (conference: string, season: Season) =>
      ["football", "conf-champ", conference, season] as const,
    confData: (season: Season) => ["football", "conf-data", season] as const,
    confDataHistory: (season: Season) =>
      ["football", "conf-data-history", season] as const,
    cwv: (conference: string, season: Season) =>
      ["football", "cwv", conference, season] as const,
    playoffRankings: (season: Season, mode: string, metric: string, twvWeight: number) =>
      ["football", "playoff-rankings", season, mode, metric, twvWeight] as const,
    schedule: (conference: string, season: Season) =>
      ["football", "schedule", conference, season] as const,
    seed: (conference: string, season: Season) =>
      ["football", "seed", conference, season] as const,
    standings: (conference: string, season: Season) =>
      ["football", "standings", conference, season] as const,
    standingsHistory: (conference: string, season: Season) =>
      ["football", "standings-history", conference, season] as const,
    team: (teamName: string, season: Season) =>
      ["football", "team", teamName, season] as const,
    teamAllHistory: (teamName: string, season: Season) =>
      ["football", "team-all-history", teamName, season] as const,
    teamCfpHistory: (teamName: string) =>
      ["football", "team-cfp-history", teamName] as const,
    teams: (season: Season) => ["football", "teams", season] as const,
    twv: (conference: string, season: Season) =>
      ["football", "twv", conference, season] as const,
    whatIfAnalysis: (days: string) =>
      ["football", "what-if-analysis", days] as const,
    compareAnalysis: (days: string) =>
      ["football", "compare-analysis", days] as const,
  },
};
