import { outlookPct, teamOutlookSentences } from "../narratives/outlook";
import type { NextGameImpactData } from "@/types/gamePreview";

const impact = (win: Record<string, number>, loss: Record<string, number>, extra = {}) =>
  ({
    success: true,
    team_id: 7,
    game: { game_id: 1, date: "2026-12-17" },
    current: {},
    with_win: { 7: win },
    with_loss: { 7: loss },
    ...extra,
  }) as unknown as NextGameImpactData;

describe("outlookPct", () => {
  it("rounds, but never shows 0% or 100%", () => {
    expect(outlookPct(55.7)).toBe("56%");
    expect(outlookPct(0.2)).toBe("<1%");
    expect(outlookPct(99.6)).toBe(">99%");
  });
});

describe("teamOutlookSentences", () => {
  const info = {
    overall_record: "10-1",
    conference_record: "2-0",
    kenpom_rank: 55,
    tournament_bid_pct: 79.9,
    average_seed: 10.14,
  };

  it("writes the record, rank, NCAA chances and the win/loss swing", () => {
    expect(
      teamOutlookSentences(
        "Pittsburgh",
        info,
        impact({ tournament_bid_pct: 80.3, first_seed_pct: 12 }, { tournament_bid_pct: 63.9, first_seed_pct: 6.4 }),
        true,
      ),
    ).toEqual([
      "Pittsburgh is 10-1 (2-0 in conference play) and ranks #55 in the composite ratings.",
      "Their chance to make the NCAA Tournament is 80%, with an average projected seed of 10.1.",
      "A win would put their NCAA Tournament chances at 80%; a loss would leave them at 64%.",
      "Their chance at the top seed in the conference tournament would be 12% with a win and 6% with a loss.",
    ]);
  });

  it("names the earlier game, skips 0-0 and a tiny swing, and no seed for long shots", () => {
    expect(
      teamOutlookSentences(
        "Drexel",
        { overall_record: "4-5", conference_record: "0-0", kenpom_rank: 244, tournament_bid_pct: 0.8 },
        impact({ tournament_bid_pct: 0.8 }, { tournament_bid_pct: 0.7 }, {
          earlier_games: [{ date: "2026-12-13", opponent: "NJIT" }],
        }),
        false,
      ),
    ).toEqual([
      "Drexel is 4-5 and ranks #244 in the composite ratings.",
      "Their chance to make the NCAA Tournament is 1%.",
      "They play NJIT (Dec 13) first; these numbers are for this game alone, with that game still to be played.",
      "This game barely moves their NCAA Tournament chances either way.",
    ]);
  });

  it("says nothing without data, and leaves out the impact until it is saved", () => {
    expect(teamOutlookSentences("Duke", undefined, undefined, true)).toEqual([]);
    expect(teamOutlookSentences("Duke", { overall_record: "8-2" }, undefined, true)).toEqual([
      "Duke is 8-2.",
    ]);
  });
});
