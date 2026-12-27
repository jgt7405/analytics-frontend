/**
 * @jest-environment node
 */
// The proxy reports failures visitors see to the site alarm (src/lib/site-alarm.ts).

jest.mock("server-only", () => ({}));
const recordFailure = jest.fn();
jest.mock("@/lib/site-alarm", () => ({ recordFailure: (...args: unknown[]) => recordFailure(...args) }));

import { NextRequest } from "next/server";
import { GET, POST } from "../route";
import { clearLastGood } from "@/lib/last-good-cache";

const backendFetch = jest.fn();
global.fetch = backendFetch as unknown as typeof fetch;

function call(method: "GET" | "POST", slug: string[], body?: unknown) {
  const request = new NextRequest(`http://localhost/api/proxy/${slug.join("/")}/`, {
    method,
    headers: { "content-type": "application/json", "x-forwarded-for": "5.6.7.8, 10.0.0.1" },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  return (method === "GET" ? GET : POST)(request, { params: Promise.resolve({ slug }) });
}

beforeEach(() => {
  backendFetch.mockReset();
  recordFailure.mockReset();
  clearLastGood();
  for (const level of ["info", "warn", "error"] as const) {
    jest.spyOn(console, level).mockImplementation(() => {});
  }
});

describe("proxy failure reporting", () => {
  it("reports a failed what-if Calculate", async () => {
    backendFetch.mockResolvedValue(new Response("Application failed to respond", { status: 502 }));
    const res = await call("POST", ["football", "whatif"], { conference: "Big Ten", selections: [] });
    expect(res.status).toBe(502);
    expect(recordFailure).toHaveBeenCalledWith(
      expect.objectContaining({
        group: "football.whatIf",
        label: "Football what-if (Calculate)",
        visitor: "5.6.7.8",
        detail: expect.stringMatching(/^502 after/),
      }),
    );
  });

  it("reports a backend that times out", async () => {
    const timeout = new Error("timeout");
    timeout.name = "TimeoutError";
    backendFetch.mockRejectedValue(timeout);
    const res = await call("POST", ["football", "whatif"], { conference: "Big Ten", selections: [] });
    expect(res.status).toBe(500);
    expect(res.headers.get("x-proxy-error")).toBeNull(); // internal only
    expect(recordFailure).toHaveBeenCalledWith(
      expect.objectContaining({
        group: "football.whatIf",
        detail: expect.stringMatching(/^500 after .*, no answer within 120 s/),
      }),
    );
  });

  it("says when the backend can't be reached at all", async () => {
    backendFetch.mockRejectedValue(new TypeError("fetch failed"));
    await call("POST", ["football", "whatif"], { conference: "Big Ten", selections: [] });
    expect(recordFailure).toHaveBeenCalledWith(
      expect.objectContaining({ detail: expect.stringContaining("backend unreachable") }),
    );
  });

  it("reports a page served its last saved copy because the backend failed", async () => {
    backendFetch.mockResolvedValueOnce(new Response(JSON.stringify({ data: [] })));
    await call("GET", ["football", "standings", "Big_12"]);
    expect(recordFailure).not.toHaveBeenCalled();

    backendFetch.mockResolvedValueOnce(new Response("down", { status: 503 }));
    const res = await call("GET", ["football", "standings", "Big_12"]);
    expect(res.status).toBe(200);
    expect(recordFailure).toHaveBeenCalledWith(
      expect.objectContaining({
        group: "football.standings",
        detail: expect.stringContaining("last saved copy"),
      }),
    );
  });

  it("counts a busy game-preview calculator apart, but not its other failures or a busy Calculate", async () => {
    const busy = () => new Response(JSON.stringify({ error: "The calculator is busy right now. Please try again in a minute." }), { status: 503 });
    const impact = () => call("POST", ["basketball", "whatif", "next-game-impact"], { conference: "Big 12", team_id: 7 });

    backendFetch.mockResolvedValueOnce(busy());
    const res = await impact();
    expect(res.status).toBe(503);
    expect(res.headers.get("x-proxy-error")).toBeNull(); // internal only
    backendFetch.mockResolvedValueOnce(new Response("down", { status: 503 }));
    await impact();
    backendFetch.mockResolvedValueOnce(busy());
    await call("POST", ["football", "whatif"], { conference: "Big Ten", selections: [] });

    expect(recordFailure.mock.calls.map(([failure]) => failure.group)).toEqual([
      "busy:basketball.nextGameImpact",
      "basketball.nextGameImpact",
      "football.whatIf",
    ]);
  });

  describe("a request dropped while the backend restarts (instant 502)", () => {
    const dropped = () => new Response("Application failed to respond", { status: 502 });
    const impact = () =>
      call("POST", ["basketball", "whatif", "next-game-impact"], { conference: "Big East", team_id: 58 });

    it("is sent once more, and a success isn't reported", async () => {
      backendFetch
        .mockResolvedValueOnce(dropped())
        .mockResolvedValueOnce(new Response(JSON.stringify({ success: true })));
      expect((await impact()).status).toBe(200);
      expect(backendFetch).toHaveBeenCalledTimes(2);
      expect(backendFetch.mock.calls[1][1].body).toBe(backendFetch.mock.calls[0][1].body);
      expect(recordFailure).not.toHaveBeenCalled();
    });

    it("is reported when it fails again, without a third try", async () => {
      backendFetch.mockImplementation(async () => dropped());
      expect((await impact()).status).toBe(502);
      expect(backendFetch).toHaveBeenCalledTimes(2);
      expect(recordFailure).toHaveBeenCalledTimes(1);
    });

    it("isn't resent after a slow 502, another error or for a Calculate", async () => {
      const now = jest.spyOn(Date, "now");
      let clock = 1_000_000;
      now.mockImplementation(() => clock);
      backendFetch.mockImplementation(async () => {
        clock += 25_000;
        return dropped();
      });
      await impact();
      expect(backendFetch).toHaveBeenCalledTimes(1);
      now.mockRestore();

      backendFetch.mockReset();
      backendFetch.mockImplementation(async () => new Response("{}", { status: 503 }));
      await impact();
      expect(backendFetch).toHaveBeenCalledTimes(1);

      backendFetch.mockReset();
      backendFetch.mockImplementation(async () => dropped());
      await call("POST", ["football", "whatif"], { conference: "Big Ten", selections: [] });
      expect(backendFetch).toHaveBeenCalledTimes(1);
    });
  });

  it("doesn't report a visitor's bad request", async () => {
    backendFetch.mockResolvedValue(new Response(JSON.stringify({ error: "Conference is required" }), { status: 400 }));
    await call("POST", ["football", "whatif"], { conference: "Big Ten", selections: [] });
    expect(recordFailure).not.toHaveBeenCalled();
  });
});
