import { useMutation, useQuery } from "@tanstack/react-query";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { queryKeys } from "@/lib/query-keys";
import type { CfpSeedingEntry } from "@/hooks/useFootballCfpSeeding";

// /football/cfpseedingsurvey (backend app/api/football/cfp_seeding_survey.py).

export interface CfpSurveyQuestion {
  /** "<card>|<other>", e.g. "georgia-l|texas-w". */
  id: string;
  /** The title-game entry the question is about. */
  card: string;
  /** The entry it's compared with. */
  other: string;
  /** "ahead" for a win card ("should they be ahead of ...?"), "behind" for
   *  a loss card. */
  ask: "ahead" | "behind";
}

export interface CfpSurvey {
  survey: string;
  questions: CfpSurveyQuestion[];
  entries: CfpSeedingEntry[];
  games: { team: string; opponent: string; conference: string }[];
}

export interface CfpSurveyResult {
  id: string;
  yes: number;
  no: number;
  total: number;
  /** null until someone answers. */
  yes_pct: number | null;
}

export interface CfpSurveyResults {
  voters: number;
  results: CfpSurveyResult[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw Object.assign(new Error(`Request failed: ${res.status}`), { status: res.status });
  return res.json();
}

export const useCfpSurvey = () =>
  useQuery({
    queryKey: queryKeys.football.cfpSeedingSurvey(),
    queryFn: () => getJson<CfpSurvey>(apiUrl("football.cfpSeedingSurvey")),
    ...queryCachePolicy("live"),
  });

export const useCfpSurveyResults = (enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.football.cfpSeedingSurveyResults(),
    queryFn: () => getJson<CfpSurveyResults>(apiUrl("football.cfpSeedingSurveyResults")),
    enabled,
    ...queryCachePolicy("uncached"),
  });

export const useCfpSurveyVote = () =>
  useMutation({
    // Names the action in failed-request statistics (QueryProvider).
    mutationKey: ["football", "cfp-seeding-survey-vote"],
    mutationFn: async (body: { client_id: string; answers: { question_id: string; answer: boolean }[] }) => {
      const res = await fetch(apiUrl("football.cfpSeedingSurveyVote"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw Object.assign(new Error(detail?.error || `Vote failed: ${res.status}`), { status: res.status });
      }
      return ((await res.json()) as { results: CfpSurveyResult[] }).results;
    },
  });
