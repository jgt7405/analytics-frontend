import fs from "fs";
import path from "path";
import {
  BOWL_PICK_GAMES,
  BOWL_PICKS_INPUT_SEASON,
  BOWL_PICKS_PARTICIPANTS,
  ENTERED_POINTS_MAX,
  POINT_CHOICES,
  pointsUsedElsewhere,
  fixedPoints,
  findBowlPicksParticipant,
  isBowlPicksParticipant,
  parseSpread,
  prunePicks,
  resolveTeam,
  teamLogoUrl,
} from "../bowl-picks-input";
import { currentSeason } from "../seasons";
import { matchupProbability, teamKey } from "@/lib/bowl-picks-probability";

const game = (n: number) => BOWL_PICK_GAMES.find((g) => g.number === n)!;

describe("bowl picks entry sheet config", () => {
  it("is for the current football season", () => {
    expect(BOWL_PICKS_INPUT_SEASON).toBe(currentSeason("football"));
  });

  it("numbers games 1..N in date order", () => {
    expect(BOWL_PICK_GAMES.map((g) => g.number)).toEqual(BOWL_PICK_GAMES.map((_, i) => i + 1));
    const dates = BOWL_PICK_GAMES.map((g) => g.date);
    expect([...dates].sort()).toEqual(dates);
  });

  it("only refers to the winners of earlier games", () => {
    for (const g of BOWL_PICK_GAMES) {
      for (const ref of [g.team1, g.team2]) {
        if (typeof ref !== "string") expect(ref.winnerOf).toBeLessThan(g.number);
      }
    }
  });

  it("fixes CFP quarterfinal, semifinal and title points", () => {
    const byRound = (round: string) => BOWL_PICK_GAMES.filter((g) => g.round === round).map(fixedPoints);
    expect(byRound("cfpQuarterfinal")).toEqual([40, 40, 40, 40]);
    expect(byRound("cfpSemifinal")).toEqual([60, 60]);
    expect(byRound("cfpChampionship")).toEqual([80]);
    expect(fixedPoints(game(1))).toBeNull();
    expect(byRound("cfpFirstRound")).toEqual([null, null, null, null]);
  });

  it("has a logo file for every team, and every spread's favorite plays in the game", () => {
    for (const g of BOWL_PICK_GAMES) {
      const teams = [g.team1, g.team2].filter((t): t is string => typeof t === "string");
      for (const team of teams) {
        expect([team, fs.existsSync(path.join(process.cwd(), "public", teamLogoUrl(team)))]).toEqual([team, true]);
      }
      if (g.spread) {
        const { favorite, line } = parseSpread(g.spread);
        expect(teams).toContain(favorite);
        expect(line).toMatch(/^-\d+(\.5)?$/);
      }
    }
  });

  it("offers points 1-40, each number on one game only", () => {
    expect(ENTERED_POINTS_MAX).toBe(40);
    expect(POINT_CHOICES[0]).toBe(1);
    expect(POINT_CHOICES.at(-1)).toBe(40);

    const picks = prunePicks({
      1: { winner: "", points: 12 },
      2: { winner: "", points: 12 }, // repeat: dropped
      3: { winner: "", points: 41 }, // out of range: dropped
      33: { winner: "", points: 7 }, // fixed-points game: dropped
      4: { winner: "", points: 40, notes: "hunch" },
    });
    expect([picks[1].points, picks[2].points, picks[3].points, picks[33].points, picks[4].points]).toEqual([12, null, null, null, 40]);
    expect(picks[4].notes).toBe("hunch");
    expect([...pointsUsedElsewhere(picks, 1)]).toEqual([40]);
  });

  it("has a page for each person", () => {
    expect(BOWL_PICKS_PARTICIPANTS).toEqual(["Jacob", "Newland", "Abe", "Jeff", "Glen", "Ben", "Claire", "Logan", "Dallas"]);
    expect(isBowlPicksParticipant("Jacob")).toBe(true);
    expect(isBowlPicksParticipant("jacob")).toBe(false);
  });

  it("finds a person named in any letter case", () => {
    expect(findBowlPicksParticipant("jeff")).toBe("Jeff");
    expect(findBowlPicksParticipant("JACOB")).toBe("Jacob");
    expect(findBowlPicksParticipant("Jeff")).toBe("Jeff");
    expect(findBowlPicksParticipant("dallas")).toBe("Dallas");
    expect(findBowlPicksParticipant("bob")).toBeUndefined();
  });

  it("fills later CFP games with the person's own picks and clears them when an earlier pick changes", () => {
    const fiesta = game(33);
    let picks = prunePicks({ 9: { winner: "Texas Tech", points: 5 }, 33: { winner: "Texas Tech", points: null } });
    expect(resolveTeam(fiesta.team2, picks)).toBe("Texas Tech");
    expect(picks[33].winner).toBe("Texas Tech");

    picks = prunePicks({ ...picks, 9: { winner: "Miami", points: 5 } });
    expect(resolveTeam(fiesta.team2, picks)).toBe("Miami");
    expect(picks[33].winner).toBe("");
  });
});

describe("JThom probability matching", () => {
  const probs = [
    { team: "James Madison", opponent: "Pittsburgh", probability: 0.6 },
    { team: "Tulsa", opponent: "Kennesaw State", probability: 0.85 },
  ];

  it("matches either team's entry, names compared loosely", () => {
    expect(teamKey("Hawai'i")).toBe(teamKey("Hawaii"));
    expect(matchupProbability("Pittsburgh", "James Madison", probs)).toEqual({ team1: 0.4, team2: 0.6 });
    expect(matchupProbability("Kennesaw State", "Tulsa", probs)?.team2).toBe(0.85);
    expect(matchupProbability("Utah", "Texas", probs)).toBeNull();
  });
});
