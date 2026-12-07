"use client";

import OptionalTeamLink from "@/components/ui/OptionalTeamLink";
import TeamLogo from "@/components/ui/TeamLogo";
import { useResponsive } from "@/hooks/useResponsive";
import { useMemo } from "react";

interface FootballTeamGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  location: string;
  status: string;
  twv?: number;
  cwv?: number;
  sagarin_rank?: number;
}

// A bowl or CFP game (the API's postseason_schedule), shown in its
// location's column like any other game.
interface FootballPostseasonGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  location: string;
  status: string;
  game_name?: string;
  opp_rnk?: number | null;
}

const NO_GAMES: FootballPostseasonGame[] = [];

interface FootballTeamScheduleProps {
  schedule: FootballTeamGame[];
  postseason?: FootballPostseasonGame[];
  navigateToTeam: (teamName: string) => void;
  className?: string;
}

interface ScheduleBox {
  opponent: string;
  opponent_logo?: string;
  status: string;
  rank?: number;
  label?: string;
}

type LocationType = "Away" | "Neutral" | "Home";

export default function FootballTeamSchedule({
  schedule,
  postseason = NO_GAMES,
  className = "",
}: FootballTeamScheduleProps) {
  const { isMobile } = useResponsive();

  const groupedGames = useMemo(() => {
    const groups: Record<LocationType, ScheduleBox[]> = {
      Away: [],
      Neutral: [],
      Home: [],
    };
    const records: Record<LocationType, { wins: number; losses: number }> = {
      Away: { wins: 0, losses: 0 },
      Neutral: { wins: 0, losses: 0 },
      Home: { wins: 0, losses: 0 },
    };

    const games: (ScheduleBox & { location: string })[] = [
      ...schedule.map((game) => ({
        opponent: game.opponent,
        opponent_logo: game.opponent_logo,
        location: game.location,
        status: game.status,
        rank: game.sagarin_rank,
      })),
      ...postseason.map((game) => ({
        opponent: game.opponent,
        opponent_logo: game.opponent_logo,
        location: game.location,
        status: game.status,
        rank: game.opp_rnk ?? undefined,
        label: game.game_name || "Postseason",
      })),
    ];

    games.forEach(({ location: where, ...game }) => {
      const location = where as LocationType;
      if (location && groups[location]) {
        groups[location].push(game);

        if (game.status === "W") {
          records[location].wins++;
        } else if (game.status === "L") {
          records[location].losses++;
        }
      }
    });

    // Sort by Sagarin rank (ascending - lower numbers = better teams)
    Object.keys(groups).forEach((location) => {
      const loc = location as LocationType;
      groups[loc].sort((a, b) => {
        if (a.rank && b.rank) {
          return a.rank - b.rank;
        }
        return a.opponent.localeCompare(b.opponent);
      });
    });

    return { groups, records };
  }, [schedule, postseason]);

  const getBorderColor = (status: string) => {
    switch (status) {
      case "W":
        return "#22c55e"; // Green
      case "L":
        return "#ef4444"; // Red
      default:
        return "var(--border-color)"; // Gray
    }
  };

  const formatRanking = (sagarin_rank?: number) => {
    if (!sagarin_rank) return "";
    if (sagarin_rank === 999) return "FCS";
    return `#${sagarin_rank}`;
  };

  const formatRankingForTitle = (sagarin_rank?: number) => {
    if (!sagarin_rank) return "Unranked";
    if (sagarin_rank === 999) return "FCS";
    return `#${sagarin_rank}`;
  };

  const isFCSTeam = (sagarin_rank?: number) => {
    return sagarin_rank === 999;
  };

  const boxWidth = isMobile ? 70 : 80;
  const boxHeight = isMobile ? 36 : 40;
  const logoSize = isMobile ? 24 : 28;

  const statusText = (status: string) =>
    status === "W" ? "Win" : status === "L" ? "Loss" : "Scheduled";

  const renderGame = (game: ScheduleBox, key: number) => {
    const isClickable = !isFCSTeam(game.rank);
    return (
      <OptionalTeamLink
        key={key}
        teamName={game.opponent}
        enabled={isClickable}
        className={`flex items-center justify-between p-2 rounded bg-white dark:bg-slate-900 transition-opacity ${
          isClickable ? "cursor-pointer hover:opacity-80" : "cursor-default"
        }`}
        style={{
          width: boxWidth,
          height: boxHeight,
          border: `2px solid ${getBorderColor(game.status)}`,
        }}
        title={`${game.label ? `${game.label}: ` : ""}${game.opponent} (${formatRankingForTitle(game.rank)}) - ${statusText(game.status)}`}
      >
        <TeamLogo
          logoUrl={game.opponent_logo || "/images/team_logos/default.png"}
          teamName={game.opponent}
          size={logoSize}
          noLink
          className={isClickable ? "cursor-pointer" : ""}
        />
        <span className="text-xs text-gray-600 dark:text-gray-300 font-bold">
          {formatRanking(game.rank)}
        </span>
      </OptionalTeamLink>
    );
  };

  const renderColumn = (
    heading: string,
    games: ScheduleBox[],
    record: { wins: number; losses: number },
  ) => (
    <div key={heading} className="flex-shrink-0">
      <div className="text-center mb-3">
        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 -mb-1">
          {heading}
        </h3>
        <div className="text-xs font-semibold text-gray-500 dark:text-gray-300">
          {record.wins}-{record.losses}
        </div>
      </div>

      <div className="space-y-2">
        {games.length > 0 ? (
          games.map(renderGame)
        ) : (
          <div
            className="flex items-center justify-center text-xs text-gray-400"
            style={{
              width: boxWidth,
              height: boxHeight,
              border: "1px dashed var(--border-color)",
              borderRadius: "4px",
            }}
          >
            None
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className={`flex gap-4 overflow-x-auto ${className}`}>
      {(["Away", "Neutral", "Home"] as const).map((location) =>
        renderColumn(
          location,
          groupedGames.groups[location],
          groupedGames.records[location],
        ),
      )}
    </div>
  );
}
