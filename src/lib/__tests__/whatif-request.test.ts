/**
 * @jest-environment node
 */
import { postWhatIf, retryWhatIf, whatIfError, whatIfRetryDelay } from "../whatif-request";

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

  it("retries a dropped connection once, unless it was slow", () => {
    const dropped = (elapsedMs: number) => Object.assign(new Error("e"), { network: true, elapsedMs });
    expect(retryWhatIf(0, dropped(500))).toBe(true);
    expect(retryWhatIf(1, dropped(500))).toBe(false);
    expect(retryWhatIf(0, dropped(60_000))).toBe(false);
  });

  it("waits 3 s then 6 s", () => {
    expect([whatIfRetryDelay(0), whatIfRetryDelay(1)]).toEqual([3000, 6000]);
  });
});

describe("postWhatIf", () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it("returns the body of a successful answer", async () => {
    global.fetch = jest.fn().mockResolvedValue(json(200, { success: true }));
    await expect(postWhatIf("/api/proxy/x/", {}, "x")).resolves.toEqual({ success: true });
  });

  it("turns a request that got no answer into a connection error", async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError("Load failed"));
    await expect(postWhatIf("/api/proxy/x/", {}, "x")).rejects.toMatchObject({
      network: true,
      message: expect.stringMatching(/check your connection/i),
    });
  });

  it("keeps the status of a failed answer", async () => {
    global.fetch = jest.fn().mockResolvedValue(json(502, {}));
    await expect(postWhatIf("/api/proxy/x/", {}, "x")).rejects.toMatchObject({ status: 502 });
  });
});
