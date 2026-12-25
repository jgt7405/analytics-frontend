/**
 * @jest-environment node
 */
// How the proxy forwards requests, as declared in src/api/endpoints.ts.

jest.mock("server-only", () => ({}));

import { NextRequest } from "next/server";
import { GET, POST } from "../route";
import { clearLastGood } from "@/lib/last-good-cache";

const backendFetch = jest.fn();
global.fetch = backendFetch as unknown as typeof fetch;

const BACKEND = "https://jthomprodbackend-production.up.railway.app/api";

// Next hands the route URL-decoded slug segments.
function call(method: "GET" | "POST", path: string, body?: unknown) {
  const url = new URL(`http://localhost/api/proxy/${path}`);
  const slug = url.pathname
    .replace(/^\/api\/proxy\/|\/$/g, "")
    .split("/")
    .map(decodeURIComponent);
  const request = new NextRequest(url, {
    method,
    ...(body !== undefined && {
      body: JSON.stringify(body),
      headers: { "content-type": "application/json" },
    }),
  });
  return (method === "GET" ? GET : POST)(request, {
    params: Promise.resolve({ slug }),
  });
}

beforeEach(() => {
  backendFetch.mockReset();
  clearLastGood();
  backendFetch.mockImplementation(
    async () => new Response(JSON.stringify({ data: [] })),
  );
  for (const level of ["info", "warn", "error"] as const) {
    jest.spyOn(console, level).mockImplementation(() => {});
  }
});

const backendUrl = () => backendFetch.mock.calls[0][0] as string;

describe("proxy forwarding", () => {
  it("forwards team names with & ' and parentheses, encoded", async () => {
    const res = await call("GET", `team/${encodeURIComponent("Texas A&M")}/`);
    expect(res.status).toBe(200);
    expect(backendUrl()).toBe(`${BACKEND}/team/Texas%20A%26M`);

    await call("GET", `football_team/${encodeURIComponent("Miami (OH)")}/`);
    expect(backendFetch.mock.calls[1][0]).toBe(`${BACKEND}/football_team/Miami%20(OH)`);
  });

  it("turns conference spaces into underscores where the backend expects them", async () => {
    await call("GET", "standings/Big%2012/history/");
    expect(backendUrl()).toBe(`${BACKEND}/standings/Big_12/history`);
  });

  it("maps aliases and placeholders to the backend path", async () => {
    await call("GET", "football/playoff_rankings/All_Teams/?mode=current");
    expect(backendUrl()).toBe(`${BACKEND}/football/playoff_rankings?mode=current`);
  });

  it("forwards the season and marks the response with its endpoint", async () => {
    const res = await call("GET", "football/standings/SEC/?season=2025-26");
    // "SEC" is a display name: the backend gets the stored name.
    expect(backendUrl()).toBe(`${BACKEND}/football/standings/Southeastern?season=2025-26`);
    expect(res.headers.get("x-endpoint")).toBe("football.standings");
    expect(res.headers.get("x-cache-class")).toBe("historical");
  });

  it("applies the endpoint's timeout", async () => {
    const timeout = jest.spyOn(AbortSignal, "timeout");
    await call("POST", "football/whatif/game-impacts/", { conference: "SEC", team_id: 12 });
    expect(timeout).toHaveBeenCalledWith(240_000);
    timeout.mockRestore();
  });

  it("passes a CSV GET through with its filename and cache class", async () => {
    backendFetch.mockResolvedValue(
      new Response("team,opponent\nDuke,Virginia", {
        headers: { "Content-Disposition": 'attachment; filename="bball_team_schedule_2026-09-26.csv"' },
      }),
    );
    const res = await call("GET", "basketball/team_schedule/csv/");
    expect(backendUrl()).toBe(`${BACKEND}/basketball/team_schedule/csv`);
    expect(res.headers.get("Content-Type")).toBe("text/csv");
    expect(res.headers.get("Content-Disposition")).toContain("bball_team_schedule_2026-09-26.csv");
    expect(res.headers.get("Cache-Control")).toMatch(/s-maxage=300/);
    expect(await res.text()).toBe("team,opponent\nDuke,Virginia");
  });

  it("passes a response that drifted from its schema through, and logs it", async () => {
    const warn = jest.spyOn(console, "warn");
    warn.mockClear();
    backendFetch.mockResolvedValue(new Response(JSON.stringify({ rows: [] })));
    const res = await call("GET", "football/standings/SEC/");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ rows: [] });
    expect(JSON.stringify(warn.mock.calls)).toContain("doesn't match its schema");
  });

  it("doesn't log a response that matches its schema", async () => {
    const warn = jest.spyOn(console, "warn");
    warn.mockClear();
    backendFetch.mockResolvedValue(
      new Response(JSON.stringify({ data: [{ team_name: "Alabama", wins: 12 }], conferences: ["Southeastern"] })),
    );
    await call("GET", "football/standings/Southeastern/");
    expect(JSON.stringify(warn.mock.calls)).not.toContain("schema");
  });

  it("returns CSV for CSV endpoints", async () => {
    backendFetch.mockResolvedValue(new Response("a,b\n1,2"));
    const res = await call("POST", "basketball/whatif/validation-csv/", {
      conference: "Big 12",
      selections: [],
    });
    expect(res.headers.get("Content-Type")).toBe("text/csv");
    expect(await res.text()).toBe("a,b\n1,2");
  });
});

// A slow or down backend must not break pages that were already fetched:
// the proxy answers the last good copy it fetched. Next's data cache isn't
// used: on Vercel its entries kept serving pre-run data for hours.
describe("proxy resilience", () => {
  const init = () => backendFetch.mock.calls[0][1] as RequestInit & {
    next?: { revalidate?: number };
  };

  it("asks the backend on every GET, bypassing Next's data cache", async () => {
    await call("GET", "football/standings/SEC/");
    expect(init().cache).toBe("no-store");
    expect(init().next).toBeUndefined();
  });

  it("serves the latest good copy when the backend fails", async () => {
    backendFetch.mockResolvedValueOnce(new Response(JSON.stringify({ ncaa: { v: 1 } })));
    backendFetch.mockResolvedValueOnce(new Response(JSON.stringify({ ncaa: { v: 2 } })));
    backendFetch.mockResolvedValueOnce(new Response("down", { status: 503 }));
    await call("GET", "basketball/ncaa/Duke/history/");
    await call("GET", "basketball/ncaa/Duke/history/");
    const res = await call("GET", "basketball/ncaa/Duke/history/");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ncaa: { v: 2 } });
    expect(res.headers.get("x-proxy-fallback")).toBe("last-good");
    expect(res.headers.get("Cache-Control")).toBe(
      "public, s-maxage=30, stale-while-revalidate=30",
    );
  });

  it("serves the last good copy when the backend times out", async () => {
    backendFetch.mockResolvedValueOnce(new Response(JSON.stringify({ rows: [1] })));
    backendFetch.mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"));
    await call("GET", "football/standings/SEC/");
    const res = await call("GET", "football/standings/SEC/");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ rows: [1] });
  });

  it("passes a failure on when there is no good copy yet", async () => {
    backendFetch.mockResolvedValueOnce(new Response("down", { status: 503 }));
    const res = await call("GET", "football/standings/SEC/");
    expect(res.status).toBe(503);
  });

  it("passes 4xx answers on rather than masking them", async () => {
    backendFetch.mockResolvedValueOnce(new Response(JSON.stringify({ rows: [1] })));
    backendFetch.mockResolvedValueOnce(new Response("missing", { status: 404 }));
    await call("GET", "football/standings/SEC/");
    const res = await call("GET", "football/standings/SEC/");
    expect(res.status).toBe(404);
  });

  it("sends no per-visitor header on GETs (it would split the cache entry)", async () => {
    const request = new NextRequest("http://localhost/api/proxy/football/standings/SEC/", {
      headers: { "x-forwarded-for": "203.0.113.7" },
    });
    await GET(request, { params: Promise.resolve({ slug: ["football", "standings", "SEC"] }) });
    expect(new Headers(init().headers).get("X-Client-IP")).toBeNull();
  });

  it("passes the visitor's address on POSTs for the backend's rate limit", async () => {
    const request = new NextRequest("http://localhost/api/proxy/football/whatif/", {
      method: "POST",
      body: JSON.stringify({ conference: "SEC", selections: [] }),
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.7, 10.0.0.1" },
    });
    await POST(request, { params: Promise.resolve({ slug: ["football", "whatif"] }) });
    expect(new Headers(init().headers).get("X-Client-IP")).toBe("203.0.113.7");
    expect(new Headers(init().headers).get("X-Proxy-Secret")).toBeNull();
  });

  it("sends the shared secret with the visitor's address when one is set", async () => {
    process.env.PROXY_SHARED_SECRET = "s3cret";
    try {
      const request = new NextRequest("http://localhost/api/proxy/football/whatif/", {
        method: "POST",
        body: JSON.stringify({ conference: "SEC", selections: [] }),
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.7" },
      });
      await POST(request, { params: Promise.resolve({ slug: ["football", "whatif"] }) });
      expect(new Headers(init().headers).get("X-Proxy-Secret")).toBe("s3cret");
    } finally {
      delete process.env.PROXY_SHARED_SECRET;
    }
  });
});

describe("proxy rejections (never reach the backend)", () => {
  it.each([
    ["GET", "nope/", 404],
    ["GET", "football/whatif/", 405],
    ["POST", "football/standings/SEC/", 405],
    ["GET", `team/${encodeURIComponent("a/b")}/`, 400],
    ["GET", "football/standings/SEC/?foo=1", 400],
    ["GET", "football/standings/SEC/?mode=current", 400],
    ["GET", "football/standings/SEC/?season=bad", 400],
  ] as const)("%s %s → %i", async (method, path, status) => {
    const res = await call(method, path, method === "POST" ? { conference: "SEC", selections: [] } : undefined);
    expect(res.status).toBe(status);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(backendFetch).not.toHaveBeenCalled();
  });

  it("rejects a dot-only segment", async () => {
    // Browsers and Next normalize a literal ".." away; this is the slug a
    // hand-built request could still produce.
    const res = await GET(new NextRequest("http://localhost/api/proxy/team/x/"), {
      params: Promise.resolve({ slug: ["team", ".."] }),
    });
    expect(res.status).toBe(400);
    expect(backendFetch).not.toHaveBeenCalled();
  });

  it("rejects a POST whose body isn't JSON", async () => {
    const request = new NextRequest("http://localhost/api/proxy/football/whatif/", {
      method: "POST",
      body: "not json",
    });
    const res = await POST(request, { params: Promise.resolve({ slug: ["football", "whatif"] }) });
    expect(res.status).toBe(400);
    expect(backendFetch).not.toHaveBeenCalled();
  });

  it("logs why it rejected a request (Dec 5 what-if 400s)", async () => {
    const res = await call("POST", "basketball/whatif/", {
      conference: "Big 12",
      selections: [{ game_id: 4, winner_team_id: null }],
    });
    expect(res.status).toBe(400);
    const logged = (console.warn as jest.Mock).mock.calls.map((args) => args.join(" ")).join("\n");
    expect(logged).toContain("Proxy rejected request");
    expect(logged).toContain("basketball.whatIf");
    expect(logged).toContain("selections.0.winner_team_id");
  });

  // Dec 23: a visit with more than 500 picks had every Calculate refused.
  it("accepts basketball picks for every game left in the season, up to a limit", async () => {
    const picks = (n: number) => Array.from({ length: n }, (_, i) => ({ game_id: i + 1, winner_team_id: 7 }));
    const calculate = (n: number) =>
      call("POST", "basketball/whatif/", { conference: "Big 12", selections: picks(n), lite: true });
    expect((await calculate(3500)).status).toBe(200);
    expect(JSON.parse(backendFetch.mock.calls[0][1].body).selections).toHaveLength(3500);
    backendFetch.mockClear();
    expect((await calculate(3501)).status).toBe(400);
    expect(backendFetch).not.toHaveBeenCalled();
  });
});

// Display names (src/lib/display-names.ts): labels in, stored names to the
// backend; stored names back, labels out, except for archived seasons.
describe("proxy display names", () => {
  it("sends the stored name for a label in the path", async () => {
    await call("GET", `team/${encodeURIComponent("LSU New Orleans")}/`);
    expect(backendUrl()).toBe(`${BACKEND}/team/New%20Orleans`);
    backendFetch.mockClear();
    await call("GET", "standings/Metro/");
    expect(backendUrl()).toBe(`${BACKEND}/standings/Metro_Atlantic_Athletic`);
    backendFetch.mockClear();
    // An earlier label (the site showed "MAAC" before the Metro rename).
    await call("GET", "standings/MAAC/");
    expect(backendUrl()).toBe(`${BACKEND}/standings/Metro_Atlantic_Athletic`);
  });

  it("labels the current season's response", async () => {
    backendFetch.mockResolvedValue(
      new Response(JSON.stringify({ data: [{ team_name: "New Orleans", conference: "Southland" }] })),
    );
    const res = await call("GET", "standings/Southland/");
    expect((await res.json()).data[0].team_name).toBe("LSU New Orleans");
  });

  it("leaves an archived season's response as it was", async () => {
    backendFetch.mockResolvedValue(
      new Response(JSON.stringify({ data: [{ team_name: "New Orleans", conference: "Southland" }] })),
    );
    const res = await call("GET", "standings/Southland/?season=2025-26");
    expect((await res.json()).data[0].team_name).toBe("New Orleans");
  });
});
