// src/components/features/football/BowlPicksTable.tsx
"use client";

import { useBowlPicksSheet } from "@/hooks/useFootballBowlPicks";
import { useTeamList } from "@/hooks/useTeamList";
import TeamLogo from "@/components/ui/TeamLogo";
import { memo, useMemo } from "react";
import { isPredictionCorrectWithCascade, lastSeasonFeeders, thisSeasonFeeders } from "@/lib/bowl-picks-elimination";

interface BowlGame {
  "#": string;
  "Bowl Name": string;
  "Team 1": string;
  "Team 2": string;
  Winner: string;
  Date: string;
  Time: string;
  "TV Station": string;
  [key: string]: string;
}

/** `entries`: this season's entry sheets (/football/26-27bowlpickresults/)
 *  instead of last season's spreadsheet (/football/bowlpicks/). */
function BowlPicksTable({ entries = false }: { entries?: boolean }) {
  const {
    data: bowlData,
    isLoading,
    error,
  } = useBowlPicksSheet(entries);

  const { data: logoData } = useTeamList("football");

  // Extract people names dynamically
  const people = useMemo(() => {
    if (
      !bowlData?.games ||
      !Array.isArray(bowlData.games) ||
      bowlData.games.length === 0
    )
      return [];

    const firstGame = bowlData.games[0];
    const peopleList: string[] = [];

    // Find all "Winner" columns and extract the person name
    Object.keys(firstGame).forEach((key) => {
      if (key.endsWith(" Winner")) {
        const personName = key.replace(" Winner", "");
        peopleList.push(personName);
      }
    });

    return peopleList;
  }, [bowlData]);

  const sortedGames = useMemo(() => {
    if (!bowlData?.games || !Array.isArray(bowlData.games)) return [];
    return bowlData.games;
  }, [bowlData]);

  // Calculate min/max points for coloring - cap max at 40
  const pointsRange = useMemo((): { min: number; max: number } => {
    if (!sortedGames || sortedGames.length === 0) {
      return { min: 0, max: 40 };
    }

    let minPoints = Infinity;
    let maxPoints = 0;

    sortedGames.forEach((game: BowlGame) => {
      people.forEach((person) => {
        const points = parseInt(game[`${person} Points`] || "0", 10);
        minPoints = Math.min(minPoints, points);
        // Cap max at 40
        maxPoints = Math.max(maxPoints, Math.min(points, 40));
      });
    });

    return {
      min: minPoints === Infinity ? 0 : minPoints,
      max: Math.max(maxPoints, 40),
    };
  }, [sortedGames, people]);

  // Color function for points - same as TWV
  const getPointsColor = (points: number) => {
    // Cap points at 40 for coloring
    const cappedPoints = Math.min(points, 40);

    const blue = [24, 98, 123]; // Dark blue for high values
    const white = [255, 255, 255]; // White baseline
    const yellow = [255, 230, 113]; // Yellow for low values

    let r: number, g: number, b: number;
    const range = pointsRange.max - pointsRange.min;

    if (range === 0) {
      // All values are the same
      [r, g, b] = white;
    } else if (cappedPoints > (pointsRange.min + pointsRange.max) / 2) {
      // Higher values: interpolate to blue
      const ratio =
        (cappedPoints - (pointsRange.min + pointsRange.max) / 2) /
        (pointsRange.max - (pointsRange.min + pointsRange.max) / 2);
      r = Math.round(white[0] + (blue[0] - white[0]) * ratio);
      g = Math.round(white[1] + (blue[1] - white[1]) * ratio);
      b = Math.round(white[2] + (blue[2] - white[2]) * ratio);
    } else {
      // Lower values: interpolate to yellow
      const ratio =
        ((pointsRange.min + pointsRange.max) / 2 - cappedPoints) /
        ((pointsRange.min + pointsRange.max) / 2 - pointsRange.min);
      r = Math.round(white[0] + (yellow[0] - white[0]) * ratio);
      g = Math.round(white[1] + (yellow[1] - white[1]) * ratio);
      b = Math.round(white[2] + (yellow[2] - white[2]) * ratio);
    }

    // Calculate brightness for text color contrast
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    const textColor = brightness > 140 ? "#000000" : "#ffffff";

    return {
      backgroundColor: `rgb(${r}, ${g}, ${b})`,
      color: textColor,
    };
  };

  const getLogoUrl = (team: string) => {
    if (!logoData?.data || !Array.isArray(logoData.data))
      return "/images/team_logos/default.png";
    const teamData = logoData.data.find((t) => t.team_name === team);
    return teamData?.logo_url || "/images/team_logos/default.png";
  };

  const formatDate = (dateStr: string) => {
    // Remove day of week (e.g., "Saturday Dec 13" -> "Dec 13")
    return dateStr.replace(/^[A-Za-z]+\s+/, "");
  };

  // Get color for prediction result
  const getPredictionColor = (isCorrect: boolean | null) => {
    if (isCorrect === null) {
      // Game not complete - use points coloring
      return null;
    }
    if (isCorrect) {
      // Correct - green
      return {
        backgroundColor: "#dcfce7",
        color: "#166534",
      };
    }
    // Incorrect - red
    return {
      backgroundColor: "#fee2e2",
      color: "#991b1b",
    };
  };

  if (isLoading)
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>Loading...</div>
    );
  if (error)
    return (
      <div style={{ padding: "20px", textAlign: "center", color: "red" }}>
        Error
      </div>
    );

  return (
    <div style={{ padding: "0 0 16px 0", marginBottom: "24px" }}>
      {/* Table Container with scroll */}
      <div style={{ overflowX: "auto", overflowY: "auto", maxHeight: "80vh" }}>
        <table
          style={{
            width: "max-content",
            borderCollapse: "collapse",
            border: "1px solid var(--border-color)",
          }}
        >
          <thead>
            {/* Every header cell sticks to the top of the scroll box: sticky
                on the <tr> itself isn't reliable in Safari. The Teams header's
                own higher z-index keeps it above both directions. */}
            <tr className="bg-gray-100 [&>th]:sticky [&>th]:top-0 [&>th]:z-40 [&>th]:bg-gray-100">
              {/* Teams - First column */}
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "12px",
                  position: "sticky",
                  // -1: covers the collapsed border, or WebKit shows a
                  // sliver of the cells scrolling under it (§6).
                  left: -1,
                  top: 0,
                  backgroundColor: "#f3f4f6",
                  zIndex: 41,
                  minWidth: "70px",
                  boxShadow: "8px 0 8px -4px rgba(0, 0, 0, 0.1)",
                }}
              >
                Teams
              </th>

              {/* # - Not frozen */}
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "12px",
                }}
              >
                #
              </th>

              {/* Bowl Name - Not frozen */}
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "left",
                  fontWeight: "600",
                  fontSize: "12px",
                }}
              >
                Bowl Name
              </th>

              {/* Winner */}
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "12px",
                }}
              >
                Winner
              </th>
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "12px",
                }}
              >
                Date
              </th>
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "12px",
                }}
              >
                Time
              </th>
              <th
                style={{
                  border: "1px solid var(--border-color)",
                  padding: "4px 6px",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "12px",
                }}
              >
                TV
              </th>

              {/* Winners Section */}
              {people.map((person) => (
                <th
                  key={`${person}-winner`}
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 4px",
                    textAlign: "center",
                    fontWeight: "600",
                    fontSize: "12px",
                  }}
                >
                  {person}
                </th>
              ))}

              {/* Points Section */}
              {people.map((person) => (
                <th
                  key={`${person}-points`}
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 3px",
                    textAlign: "center",
                    fontWeight: "600",
                    fontSize: "11px",
                    whiteSpace: "normal",
                    lineHeight: "1.2",
                    width: "38px",
                  }}
                >
                  <div>{person}</div>
                  <div>Pts</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedGames.map((game: BowlGame) => (
              <tr key={game["#"]} style={{ height: "20px" }}>
                {/* Teams - First column */}
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "center",
                    fontSize: "12px",
                    position: "sticky",
                    left: -1,
                    backgroundColor: "white",
                    zIndex: 30,
                    minWidth: "70px",
                    boxShadow: "8px 0 8px -4px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  {/* The cell stays a table cell and the logos sit in a flex
                      row inside it: a display:flex td isn't kept sticky on
                      iPhone Safari (§6). */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                    }}
                  >
                    <TeamLogo
                      logoUrl={getLogoUrl(game["Team 1"])}
                      teamName={game["Team 1"]}
                      size={24}
                      showTooltip={true}
                    />
                    <TeamLogo
                      logoUrl={getLogoUrl(game["Team 2"])}
                      teamName={game["Team 2"]}
                      size={24}
                      showTooltip={true}
                    />
                  </div>
                </td>

                {/* # - Not frozen */}
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "center",
                    fontSize: "12px",
                  }}
                >
                  {game["#"]}
                </td>

                {/* Bowl Name - Not frozen */}
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "left",
                    fontSize: "12px",
                    maxWidth: "90px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={game["Bowl Name"]}
                >
                  {game["Bowl Name"]}
                </td>

                {/* Winner */}
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "center",
                    fontSize: "12px",
                  }}
                >
                  {game["Winner"] && game["Winner"].trim() ? (
                    <div style={{ background: "transparent" }}>
                      <TeamLogo
                        logoUrl={getLogoUrl(game["Winner"])}
                        teamName={game["Winner"]}
                        size={24}
                        showTooltip={true}
                      />
                    </div>
                  ) : (
                    <span style={{ color: "#9ca3af", fontSize: "12px" }}>
                      —
                    </span>
                  )}
                </td>

                {/* Date */}
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "center",
                    fontSize: "12px",
                  }}
                >
                  {formatDate(game.Date)}
                </td>
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "center",
                    fontSize: "12px",
                  }}
                >
                  {game.Time}
                </td>
                <td
                  style={{
                    border: "1px solid var(--border-color)",
                    padding: "4px 6px",
                    textAlign: "center",
                    fontSize: "12px",
                  }}
                >
                  {game["TV Station"]}
                </td>

                {/* Winners */}
                {people.map((person) => (
                  <td
                    key={`${game["#"]}-${person}-winner`}
                    style={{
                      border: "1px solid var(--border-color)",
                      padding: "4px 6px",
                      textAlign: "center",
                      fontSize: "12px",
                    }}
                  >
                    <div style={{ background: "transparent" }}>
                      <TeamLogo
                        logoUrl={getLogoUrl(game[`${person} Winner`])}
                        teamName={game[`${person} Winner`]}
                        size={20}
                        showTooltip={true}
                      />
                    </div>
                  </td>
                ))}

                {/* Points with coloring */}
                {people.map((person) => {
                  const points = parseInt(game[`${person} Points`] || "0", 10);
                  const predictedWinner = game[`${person} Winner`];
                  const actualWinner = game["Winner"];
                  const gameNumber = parseInt(game["#"], 10);

                  // Check if game is complete and if prediction is correct (with cascade validation)
                  const isCorrect = isPredictionCorrectWithCascade(
                    gameNumber,
                    predictedWinner,
                    actualWinner,
                    sortedGames,
                    entries ? thisSeasonFeeders : lastSeasonFeeders
                  );
                  const predictionColorStyle = getPredictionColor(isCorrect);

                  // If game is complete, use prediction coloring, otherwise use points coloring
                  let cellStyle: React.CSSProperties;
                  if (predictionColorStyle) {
                    cellStyle = predictionColorStyle;
                  } else {
                    const colorStyle = getPointsColor(points);
                    cellStyle = colorStyle;
                  }

                  return (
                    <td
                      key={`${game["#"]}-${person}-points`}
                      style={{
                        border: "1px solid var(--border-color)",
                        padding: "4px 6px",
                        textAlign: "center",
                        fontSize: "12px",
                        fontWeight: "500",
                        ...cellStyle,
                      }}
                    >
                      {game[`${person} Points`]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default memo(BowlPicksTable);
