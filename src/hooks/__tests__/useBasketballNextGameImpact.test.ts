/**
 * @jest-environment node
 */
import { nextGameImpactRetryDelay, retryNextGameImpact } from "../useBasketballNextGameImpact";

describe("retryNextGameImpact", () => {
  const network = Object.assign(new Error("Couldn't reach the calculator."), { network: true });

  it("tries once more when the request got no answer", () => {
    expect(retryNextGameImpact(0, network)).toBe(true);
    expect(retryNextGameImpact(1, network)).toBe(false);
  });

  const failed = (status: number, elapsedMs: number) =>
    Object.assign(new Error(`Impact fetch failed: ${status}`), { status, elapsedMs });

  it("tries twice more when the calculator was busy", () => {
    expect(retryNextGameImpact(0, failed(503, 300))).toBe(true);
    expect(retryNextGameImpact(1, failed(503, 300))).toBe(true);
    expect(retryNextGameImpact(2, failed(503, 300))).toBe(false);
  });

  it("doesn't retry a busy answer that came after a long wait", () => {
    expect(retryNextGameImpact(0, failed(503, 90_000))).toBe(false);
  });

  it("doesn't retry another server error or the rate limit", () => {
    for (const status of [500, 502, 429]) expect(retryNextGameImpact(0, failed(status, 300))).toBe(false);
  });

  it("doesn't retry anything else", () => {
    expect(retryNextGameImpact(0, new Error("bad JSON"))).toBe(false);
    expect(retryNextGameImpact(0, null)).toBe(false);
  });
});

describe("nextGameImpactRetryDelay", () => {
  it("waits 5 s, then 15 s, up to a third longer", () => {
    for (const [attempt, base] of [[0, 5_000], [1, 15_000]]) {
      const delay = nextGameImpactRetryDelay(attempt);
      expect(delay).toBeGreaterThanOrEqual(base);
      expect(delay).toBeLessThan((base * 4) / 3);
    }
  });
});
