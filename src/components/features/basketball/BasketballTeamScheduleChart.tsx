// src/components/features/basketball/BasketballTeamScheduleChart.tsx
"use client";

import OptionalTeamLink from "@/components/ui/OptionalTeamLink";
import TeamLogo from "@/components/ui/TeamLogo";
import Link from "next/link";
import { useMemo } from "react";
import { useBasketballUpcomingGames } from "@/hooks/useBasketballUpcomingGames";

interface BasketballTeamGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  location: string;
  status: string;
  twv_50?: number;
  cwv?: number;
  kenpom_rank?: number;
  opp_kp_rank?: number;
  team_win_prob?: number;
  rk50_win_prob?: number;
  team_points?: number;
  opp_points?: number;
}

interface UpcomingGameInfo {
  game_id: string;
  home_team: string;
  away_team: string;
  date_sort: string;
}

interface BasketballTeamScheduleChartProps {
  schedule: BasketballTeamGame[];
  navigateToTeam: (teamName: string) => void;
  teamName?: string;
}

const isTbdOpponent = (opponent: string) => opponent.endsWith(" - TBD");

export default function BasketballTeamScheduleChart({
  schedule,
  teamName,
}: BasketballTeamScheduleChartProps) {
  // Upcoming games, for preview links. On failure the links just don't show.
  const { data: upcomingData } = useBasketballUpcomingGames();
  const upcomingGames: UpcomingGameInfo[] = useMemo(
    () => upcomingData?.games ?? [],
    [upcomingData],
  );

  // Preview page per unplayed game, keyed by schedule row: every game the
  // upcoming list holds has one (each team's next game, and every game in the
  // next PREVIEW_DAYS days, not just this team's next). Matched on opponent
  // and month/day: the row's "12/19" against the game_id's "2026-12-19".
  const previewIdByRow = useMemo(() => {
    const ids = new Map<number, string>();
    if (!teamName || upcomingGames.length === 0) return ids;
    const byGame = new Map<string, string>();
    for (const ug of upcomingGames) {
      const opponent =
        ug.home_team === teamName
          ? ug.away_team
          : ug.away_team === teamName
            ? ug.home_team
            : null;
      if (opponent === null) continue;
      const [, month, day] = ug.game_id.slice(0, 10).split("-").map(Number);
      byGame.set(`${opponent}|${month}/${day}`, ug.game_id);
    }
    schedule.forEach((game, index) => {
      if (game.status === "W" || game.status === "L" || !game.date) return;
      const [month, day] = game.date.split("/").map(Number);
      const id = byGame.get(`${game.opponent}|${month}/${day}`);
      if (id) ids.set(index, id);
    });
    return ids;
  }, [schedule, teamName, upcomingGames]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "TBD";
    if (dateStr.includes("/")) {
      const parts = dateStr.split("/");
      if (parts.length !== 2) return "TBD";
      const [month, day] = parts;
      const m = parseInt(month, 10);
      const d = parseInt(day, 10);
      if (isNaN(m) || isNaN(d) || m < 1 || m > 12 || d < 1 || d > 31)
        return "TBD";
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      return `${months[m - 1]} ${d}`;
    }
    return "TBD";
  };

  const formatProbability = (prob?: number) => {
    if (!prob) return "-";
    return `${Math.round(prob * 100)}%`;
  };

  const formatRank = (rank?: number) => {
    if (!rank) return "-";
    if (rank === 999) return "N/A";
    return `#${rank}`;
  };

  const formatScore = (
    teamPts?: number,
    oppPts?: number,
    status?: string,
  ) => {
    if (status === "Scheduled") return "";
    if (
      teamPts === null ||
      teamPts === undefined ||
      oppPts === null ||
      oppPts === undefined
    )
      // A result without a score (non-D1 games the feeds didn't score)
      return status === "W" ? "W" : status === "L" ? "L" : "";
    return `${teamPts}-${oppPts}`;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2 font-bold">Date</th>
            <th className="text-left p-2 font-bold">Loc</th>
            <th className="text-left p-2 font-bold">Opp</th>
            <th className="text-center p-2 font-bold">Rtg</th>
            <th className="text-center p-2 font-bold">Win %</th>
            <th className="text-center p-2 font-bold">#50 Win%</th>
            <th className="text-center p-2 font-bold">Score</th>
          </tr>
        </thead>
        <tbody>
          {schedule.map((game, index) => {
            const previewId = previewIdByRow.get(index);
            const opponentIsTbd = isTbdOpponent(game.opponent);
            const opponentRank = game.opp_kp_rank || game.kenpom_rank;
            const hasTeamPage = !opponentIsTbd
              && Boolean(opponentRank)
              && opponentRank !== 999;
            const scoreContent = formatScore(
              game.team_points,
              game.opp_points,
              game.status,
            );

            return (
              <tr
                key={index}
                className={`${
                  game.status === "W"
                    ? "border-2 border-green-500 bg-green-50"
                    : game.status === "L"
                      ? "border-2 border-red-500 bg-red-50"
                      : "border-b"
                }`}
              >
                <td className="p-2">{formatDate(game.date)}</td>
                <td className="p-2">
                  <span
                    className={`px-1 py-0.5 rounded text-xs ${
                      game.location === "Home"
                        ? "bg-green-100 text-green-800"
                        : game.location === "Away"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {game.location}
                  </span>
                </td>
                <td className="p-2">
                  <OptionalTeamLink
                    teamName={game.opponent}
                    enabled={hasTeamPage}
                    className={`flex items-center ${
                      hasTeamPage
                        ? "cursor-pointer hover:text-blue-600"
                        : "cursor-default"
                    }`}
                  >
                    <TeamLogo
                      logoUrl={
                        game.opponent_logo || "/images/team_logos/default.png"
                      }
                      teamName={game.opponent}
                      size={20}
                      noLink
                      className={hasTeamPage ? "cursor-pointer" : ""}
                    />
                  </OptionalTeamLink>
                </td>
                <td className="text-center p-2">
                  {opponentIsTbd
                    ? "TBD"
                    : !opponentRank
                    ? "Non D1"
                    : formatRank(opponentRank)}
                </td>
                <td className="text-center p-2">
                  {formatProbability(game.team_win_prob)}
                </td>
                <td className="text-center p-2">
                  {formatProbability(game.rk50_win_prob)}
                </td>
                <td className="text-center p-2">
                  {previewId && !scoreContent ? (
                    <Link
                      href={`/basketball/game-preview?game=${encodeURIComponent(previewId)}`}
                      className="text-[#0097b2] hover:text-[#007a91] font-medium underline"
                      style={{ fontSize: 11 }}
                    >
                      Preview
                    </Link>
                  ) : (
                    <span
                      className={`font-medium ${
                        game.status === "W"
                          ? "text-green-700"
                          : game.status === "L"
                            ? "text-red-600"
                            : "text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      {scoreContent}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
