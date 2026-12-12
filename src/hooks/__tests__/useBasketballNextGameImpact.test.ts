/**
 * @jest-environment node
 */
import { retryNextGameImpact } from "../useBasketballNextGameImpact";

describe("retryNextGameImpact", () => {
  const network = Object.assign(new Error("Couldn't reach the calculator."), { network: true });

  it("tries once more when the request got no answer", () => {
    expect(retryNextGameImpact(0, network)).toBe(true);
    expect(retryNextGameImpact(1, network)).toBe(false);
  });

  it("doesn't retry a server error", () => {
    const serverError = Object.assign(new Error("Impact fetch failed: 500"), { status: 500 });
    expect(retryNextGameImpact(0, serverError)).toBe(false);
  });

  it("doesn't retry anything else", () => {
    expect(retryNextGameImpact(0, new Error("bad JSON"))).toBe(false);
    expect(retryNextGameImpact(0, null)).toBe(false);
  });
});
