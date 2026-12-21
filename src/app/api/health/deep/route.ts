// src/app/api/health/deep/route.ts
// Full health check for the outside monitor (Better Stack, every 3 minutes):
// answers 200 only when the features visitors use actually work, and 503
// (with which check failed) otherwise. Free monitors can only see the status
// code, so every failure must turn into a 503 here.
//
// /api/health only says this app is serving, and the backend's /health only
// pings the database: both stayed "healthy" through the 2026-11-28 outage,
// when every football what-if failed for 2 h 25 min. So this runs real
// requests, straight to the backend (not through the proxy, whose "last good
// copy" fallback would hide an outage): a football and a basketball what-if
// with no picks (served from the backend's cache or saved answers, and not
// logged as visitor submissions; the basketball one asks for lite, the only
// kind the backend caches) plus standings, CFP and seeding.
//
// Each call also closes site-alarm problems that have been clean for 10
// minutes and emails that they recovered (src/lib/site-alarm.ts).
import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/config/env";
import type { EndpointKey } from "@/api/endpoints";
import { backendRequest, endpointFor, type EndpointParams } from "@/api/urls";
import { storedParams, storedRequestBody } from "@/lib/display-names";
import { logger } from "@/lib/logger";
import { sharedRateLimit } from "@/lib/shared-ratelimit";
import { checkRecoveries } from "@/lib/site-alarm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// The monitor gives up at 30 s; answer before that with what we know.
const CHECK_TIMEOUT_MS = 20_000;
// The monitor checks from a few regions; one result serves them all.
const REUSE_MS = 60_000;
const CONFERENCE = "Big 12";

type CheckResult = { name: string; ok: boolean; ms: number; detail?: string };
type Check = { name: string; run: () => Promise<string | null> };

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function backendRoot() {
  return BACKEND_API_URL.replace(/\/api$/, "");
}

/** Calls one endpoint from the list; returns the parsed JSON or throws. */
async function call(key: EndpointKey, params: EndpointParams = {}, body?: unknown): Promise<unknown> {
  const sport = endpointFor(key).sport;
  const { path } = backendRequest(key, storedParams(sport, params));
  const response = await fetch(`${BACKEND_API_URL}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Accept: "application/json", ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(storedRequestBody(sport, body)),
    cache: "no-store",
    signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`answered ${response.status}`);
  return response.json();
}

function nonEmptyList(data: unknown, field: string): string | null {
  const list = (data as Record<string, unknown> | null)?.[field];
  return Array.isArray(list) && list.length > 0 ? null : `answer has no ${field}`;
}

const conference = { conference: CONFERENCE.replace(/ /g, "_") };

const CHECKS: Check[] = [
  {
    name: "Backend and database",
    run: async () => {
      const response = await fetch(`${backendRoot()}/health`, {
        cache: "no-store",
        signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
      });
      return response.ok ? null : `answered ${response.status}`;
    },
  },
  {
    name: "Football what-if",
    run: async () =>
      nonEmptyList(await call("football.whatIf", {}, { conference: CONFERENCE, selections: [] }), "all_teams_cfp"),
  },
  {
    name: "Basketball what-if",
    run: async () =>
      nonEmptyList(
        // lite, as the site's what-if page sends it: only lite answers are
        // cached and saved by the backend. Without it every check ran a full
        // calculation through the 2-slot calculator, and during the nightly
        // precompute (~3 AM CT) it was turned away as busy or timed out.
        await call("basketball.whatIf", {}, { conference: CONFERENCE, selections: [], lite: true }),
        "current_projections_no_ties",
      ),
  },
  { name: "Football standings", run: async () => (await call("football.standings", conference), null) },
  { name: "Football CFP", run: async () => (await call("football.cfp", conference), null) },
  { name: "Basketball standings", run: async () => (await call("basketball.standings", conference), null) },
  { name: "Basketball seeding", run: async () => (await call("basketball.seed", conference), null) },
];

async function runCheck(check: Check): Promise<CheckResult> {
  const started = Date.now();
  try {
    const problem = await check.run();
    return { name: check.name, ok: problem === null, ms: Date.now() - started, ...(problem ? { detail: problem } : {}) };
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return {
      name: check.name,
      ok: false,
      ms: Date.now() - started,
      detail: timedOut ? `no answer within ${CHECK_TIMEOUT_MS / 1000} s` : error instanceof Error ? error.message : String(error),
    };
  }
}

let last: { at: number; checks: CheckResult[] } | null = null;
let running: Promise<CheckResult[]> | null = null;

async function currentResults(): Promise<CheckResult[]> {
  if (last && Date.now() - last.at < REUSE_MS) return last.checks;
  running ??= Promise.all(CHECKS.map(runCheck)).finally(() => {
    running = null;
  });
  const checks = await running;
  last = { at: Date.now(), checks };
  return checks;
}

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!(await sharedRateLimit("health-deep", ip, 60, 3600))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: NO_STORE });
  }

  const [checks, openProblems] = await Promise.all([currentResults(), checkRecoveries()]);
  const failing = checks.filter((c) => !c.ok);
  if (failing.length) {
    logger.error("Deep health check failing", { failing: failing.map((c) => `${c.name}: ${c.detail}`) });
  }
  return NextResponse.json(
    {
      status: failing.length ? "failing" : "ok",
      failing: failing.map((c) => `${c.name}: ${c.detail}`),
      checks,
      // Problems visitors are hitting right now (emailed by the site alarm).
      openProblems,
      time: new Date().toISOString(),
    },
    { status: failing.length ? 503 : 200, headers: NO_STORE },
  );
}
