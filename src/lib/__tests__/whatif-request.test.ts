/**
 * @jest-environment node
 */
import { retryWhatIf, whatIfError, whatIfFetch, whatIfRetryDelay } from "../whatif-request";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe("what-if request errors", () => {
  it("tells the visitor the calculator is busy instead of showing a status code", async () => {
    const error = await whatIfError(json(502, { error: "Backend request failed: 502" }), Date.now(), "x");
    expect(error.message).toBe("The calculator is very busy right now. Please try again in a moment.");
    expect(error.status).toBe(502);
  });

  it("survives a gateway's HTML error page", async () => {
    const error = await whatIfError(new Response("<html>504</html>", { status: 504 }), Date.now(), "x");
    expect(error.message).toMatch(/very busy/);
  });

  it("keeps the backend's message for a request it rejected", async () => {
    const error = await whatIfError(json(400, { error: "Unknown conference: Nowhere" }), Date.now(), "x");
    expect(error.message).toBe("Unknown conference: Nowhere");
  });

  it("asks a visitor who is clicking too fast to wait", async () => {
    const error = await whatIfError(json(429, { error: "Too Many Requests" }), Date.now(), "x");
    expect(error.message).toMatch(/wait a few seconds/);
  });
});

describe("what-if retries", () => {
  const fast = (status: number) => Object.assign(new Error("e"), { status, elapsedMs: 800 });

  it("retries a fast server failure twice", () => {
    expect(retryWhatIf(0, fast(502))).toBe(true);
    expect(retryWhatIf(1, fast(503))).toBe(true);
    expect(retryWhatIf(2, fast(502))).toBe(false);
  });

  it("doesn't retry a slow failure, a bad request or an unknown error", () => {
    expect(retryWhatIf(0, Object.assign(new Error("e"), { status: 500, elapsedMs: 120_000 }))).toBe(false);
    expect(retryWhatIf(0, fast(400))).toBe(false);
    expect(retryWhatIf(0, fast(429))).toBe(false);
    expect(retryWhatIf(0, new TypeError("Failed to fetch"))).toBe(false);
  });

  it("tries once more when the request got no answer", async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockRejectedValue(new TypeError("Load failed"));
    try {
      const error = await whatIfFetch("/api/proxy/football/whatif/", { method: "POST" }, Date.now()).catch((e: unknown) => e);
      expect(error).toMatchObject({ network: true, message: expect.stringMatching(/Couldn't reach the calculator/) });
      expect((error as { originalError: Error }).originalError.message).toBe("Load failed");
      expect(retryWhatIf(0, error)).toBe(true);
      expect(retryWhatIf(1, error)).toBe(false);
    } finally {
      global.fetch = originalFetch;
    }
  });

  it("waits 3 s then 6 s", () => {
    expect([whatIfRetryDelay(0), whatIfRetryDelay(1)]).toEqual([3000, 6000]);
  });
});
