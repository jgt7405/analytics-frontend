/**
 * @jest-environment node
 */
// /api/health/deep: the outside monitor's check that real features work.

jest.mock("server-only", () => ({}));
jest.mock("@/lib/shared-ratelimit", () => ({ sharedRateLimit: jest.fn().mockResolvedValue(true) }));
const checkRecoveries = jest.fn();
jest.mock("@/lib/site-alarm", () => ({ checkRecoveries: (...args: unknown[]) => checkRecoveries(...args) }));

import { NextRequest } from "next/server";

type Answer = { status?: number; body?: unknown; hang?: boolean };

function mockBackend(answers: (url: string, init?: RequestInit) => Answer) {
  return jest.spyOn(global, "fetch").mockImplementation(async (input, init) => {
    const url = String(input);
    const answer = answers(url, init);
    if (answer.hang) {
      const error = new Error("The operation was aborted due to timeout");
      error.name = "TimeoutError";
      throw error;
    }
    return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status ?? 200 });
  });
}

const healthy = (url: string): Answer => {
  if (url.includes("/football/whatif")) return { body: { all_teams_cfp: [{ team_name: "Utah" }] } };
  if (url.includes("/basketball/whatif")) return { body: { current_projections_no_ties: [{ team_name: "Kansas" }] } };
  return { body: { ok: true } };
};

async function load() {
  let route: typeof import("../route") | undefined;
  jest.isolateModules(() => {
    route = require("../route");
  });
  return route!;
}

const request = () => new NextRequest("http://localhost/api/health/deep/", { headers: { "x-forwarded-for": "9.9.9.9" } });

beforeEach(() => {
  jest.restoreAllMocks();
  checkRecoveries.mockResolvedValue([]);
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(console, "info").mockImplementation(() => {});
});

describe("/api/health/deep", () => {
  it("answers 200 when every check passes, and isn't cached", async () => {
    const fetchSpy = mockBackend(healthy);
    const { GET } = await load();
    const res = await GET(request());
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store, max-age=0");
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.checks).toHaveLength(7);
    const urls = fetchSpy.mock.calls.map((c) => String(c[0]));
    // Straight to the backend, never through the proxy and its saved copies.
    expect(urls.some((u) => u.endsWith("/health"))).toBe(true);
    expect(urls.every((u) => !u.includes("/api/proxy"))).toBe(true);
    const whatIfCall = fetchSpy.mock.calls.find((c) => String(c[0]).includes("/football/whatif"));
    expect(JSON.parse(String(whatIfCall?.[1]?.body))).toEqual({ conference: "Big 12", selections: [] });
    // Lite, so the backend serves its cached or saved answer instead of
    // running a full calculation on every check.
    const bballCall = fetchSpy.mock.calls.find((c) => String(c[0]).includes("/basketball/whatif"));
    expect(JSON.parse(String(bballCall?.[1]?.body))).toEqual({ conference: "Big 12", selections: [], lite: true });
  });

  it("answers 503 naming the check when the football what-if fails (2026-11-28)", async () => {
    mockBackend((url) => (url.includes("/football/whatif") ? { status: 502 } : healthy(url)));
    const { GET } = await load();
    const res = await GET(request());
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.failing).toEqual(["Football what-if: answered 502"]);
  });

  it("fails a what-if that answers without results", async () => {
    mockBackend((url) => (url.includes("/basketball/whatif") ? { body: { current_projections_no_ties: [] } } : healthy(url)));
    const { GET } = await load();
    const body = await (await GET(request())).json();
    expect(body.failing).toEqual(["Basketball what-if: answer has no current_projections_no_ties"]);
  });

  it("reports a backend that doesn't answer in time", async () => {
    mockBackend((url) => (url.endsWith("/health") ? { hang: true } : healthy(url)));
    const { GET } = await load();
    const res = await GET(request());
    expect(res.status).toBe(503);
    expect((await res.json()).failing).toEqual(["Backend and database: no answer within 20 s"]);
  });

  it("reuses a result for a minute so several monitor regions cost one run", async () => {
    const fetchSpy = mockBackend(healthy);
    const { GET } = await load();
    await GET(request());
    const calls = fetchSpy.mock.calls.length;
    await GET(request());
    expect(fetchSpy.mock.calls.length).toBe(calls);
  });

  it("lists problems visitors are hitting and checks for recoveries", async () => {
    mockBackend(healthy);
    checkRecoveries.mockResolvedValue(["Football what-if (Calculate)"]);
    const { GET } = await load();
    const body = await (await GET(request())).json();
    expect(checkRecoveries).toHaveBeenCalled();
    expect(body.openProblems).toEqual(["Football what-if (Calculate)"]);
  });
});
