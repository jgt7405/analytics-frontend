import { after, NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL, proxySharedSecret } from "@/config/env";
import {
  buildBackendPath,
  checkQuery,
  matchEndpoint,
  type Endpoint,
} from "@/api/endpoints";
import { CACHE_POLICIES, cacheClassFor, sportCacheTag } from "@/lib/cache-policy";
import {
  labelResponse,
  storedParams,
  storedQueryValue,
  storedRequestBody,
} from "@/lib/display-names";
import { lastGood, rememberLastGood } from "@/lib/last-good-cache";
import { logger } from "@/lib/logger";
import { recordFailure } from "@/lib/site-alarm";
import { MAX_UPLOAD_BYTES, requestSchemaFor, responseSchemaFor } from "@/api/schemas";

// Node.js runtime. The route reads the request, so it always runs per
// request, and no fetch here uses Next's data cache: the CDN in front of
// this route is the shared cache (Cache-Control below), and LAST_GOOD covers
// a slow or down backend.
export const runtime = "nodejs";
export const fetchCache = "default-no-store";

// The proxy forwards only what src/api/endpoints.ts registers: the path
// shape, method, each path parameter's rule and the query parameters.
// Anything else is rejected here and never reaches the backend.
//
// Display names (src/lib/display-names.ts): labels in path parameters,
// query values and POST bodies become the backend's stored names, and JSON
// responses carry labels for the seasons they apply to.

type RouteContext = { params: Promise<{ slug: string[] }> };

// Cache headers that don't depend on the endpoint are applied here, so no
// return path can miss them (src/lib/cache-policy.ts): error responses are
// never cached, and POSTs are scenarios, never kept in a shared cache.
export async function GET(request: NextRequest, context: RouteContext) {
  const started = Date.now();
  const response = await handle("GET", request, context);
  if (!response.ok) response.headers.set("Cache-Control", "no-store");
  logRequest(request, response, started);
  watchForFailure(request, response, started);
  return response;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const started = Date.now();
  const response = await handle("POST", request, context);
  response.headers.set(
    "Cache-Control",
    response.ok ? CACHE_POLICIES.scenario.cacheControl : "no-store",
  );
  logRequest(request, response, started);
  watchForFailure(request, response, started);
  return response;
}

// A what-if or other calculation slower than this counts toward the "slow" alarm.
const SLOW_POST_MS = 25_000;

const ALARM_LABELS: Record<string, string> = {
  "football.whatIf": "Football what-if (Calculate)",
  "football.gameImpacts": "Football what-if game impact board",
  "basketball.whatIf": "Basketball what-if (Calculate)",
  "basketball.nextGameImpact": "Basketball what-if next-game impact",
};

// The game preview's impact panel: a "busy" answer is the backend turning away
// a burst on purpose (scrapers opening dozens of previews at once), so it is
// counted apart and emails only when it lasts (src/lib/site-alarm.ts). A
// what-if Calculate turned away still counts as a failure.
const BUSY_WHEN_LASTING = "basketball.nextGameImpact";
const CALCULATOR_BUSY = "calculator busy";

/** Report a failure the visitor saw to the site alarm (src/lib/site-alarm.ts),
 *  after the response is sent. 4xx answers are about the request, not an
 *  outage; a "last good copy" served because the backend failed counts. */
function watchForFailure(request: NextRequest, response: Response, started: number) {
  const durationMs = Date.now() - started;
  const endpoint = response.headers.get("x-endpoint");
  const cause = response.headers.get("x-proxy-error");
  response.headers.delete("x-proxy-error");
  if (!endpoint) return;
  const fallback = response.headers.get("x-proxy-fallback") !== null;
  const slow = request.method === "POST" && response.ok && durationMs > SLOW_POST_MS;
  if (response.status < 500 && !fallback && !slow) return;

  const seconds = `${(durationMs / 1000).toFixed(1)} s`;
  const name = ALARM_LABELS[endpoint] ?? `${endpoint.replace(".", " ")} data`;
  const busy = endpoint === BUSY_WHEN_LASTING && cause === CALCULATOR_BUSY;
  const failure = {
    group: slow ? `slow:${endpoint}` : busy ? `busy:${endpoint}` : endpoint,
    label: slow
      ? `${name} is slow (over ${SLOW_POST_MS / 1000} s)`
      : busy
        ? `${name} (calculator busy)`
        : name,
    visitor: request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? null,
    detail: slow
      ? `answered in ${seconds}`
      : fallback
        ? `backend failed after ${seconds}; visitor shown the last saved copy (${request.nextUrl.pathname})`
        : `${response.status} after ${seconds}${cause ? `, ${cause}` : ""} (${request.nextUrl.pathname})`,
  };
  const record = () => recordFailure(failure);
  try {
    after(record);
  } catch {
    // Outside a request scope (tests): record without waiting.
    void record();
  }
}

// One line per proxied request (a CDN hit never reaches this function, so
// every line is a cache miss). requestId is Vercel's x-vercel-id, which
// Vercel also returns to the browser, so a user-reported request can be
// found in the logs.
function logRequest(request: NextRequest, response: Response, started: number) {
  logger.info("proxy", {
    method: request.method,
    path: `${request.nextUrl.pathname}${request.nextUrl.search}`,
    status: response.status,
    durationMs: Date.now() - started,
    endpoint: response.headers.get("x-endpoint"),
    cacheClass: response.headers.get("x-cache-class"),
    requestId: request.headers.get("x-vercel-id"),
  });
}

// A request the proxy turns away itself (400) never reaches the backend, so
// only this log says why: the Dec 5 error report had two failed what-if
// Calculates and nothing to tell whether the proxy or the backend refused
// them. The reason names the field and rule, not the visitor's values.
// `request` is the endpoint key, or the method and path when none matched.
function rejected(request: string, reason: string): NextResponse {
  logger.warn("Proxy rejected request", { request: request.slice(0, 120), status: 400, reason });
  return NextResponse.json({ error: reason }, { status: 400 });
}

async function handle(
  method: "GET" | "POST",
  request: NextRequest,
  { params }: RouteContext,
): Promise<NextResponse> {
  const { slug } = await params;
  const match = matchEndpoint(method, slug);

  switch (match.kind) {
    case "notFound":
      return NextResponse.json({ error: "Unknown endpoint" }, { status: 404 });
    case "methodNotAllowed":
      return NextResponse.json(
        { error: "Method not allowed" },
        { status: 405, headers: { Allow: match.allowed.join(", ") } },
      );
    case "invalidParam":
      return rejected(`${method} ${slug.join("/")}`, `Invalid path segment: ${match.param}`);
  }

  const { endpoint } = match;
  const query = checkQuery(endpoint, request.nextUrl.searchParams);
  if (!query.ok) {
    return rejected(endpoint.key, `Query parameter not allowed: ${query.param}`);
  }

  const backendPath = buildBackendPath(endpoint, storedParams(endpoint.sport, match.params));
  for (const [name, value] of [...query.query]) {
    query.query.set(name, storedQueryValue(endpoint.sport, name, value));
  }
  const qs = query.query.toString();
  const backendUrl = `${BACKEND_API_URL}${backendPath}${qs ? `?${qs}` : ""}`;

  try {
    const response =
      method === "GET"
        ? await forwardGet(endpoint, backendUrl, query.query.get("season"))
        : await forwardPost(endpoint, backendUrl, request);
    response.headers.set("x-endpoint", endpoint.key);
    return response;
  } catch (error) {
    logger.error(`Proxy ${method} failed`, { endpoint: endpoint.key, error });
    const failed = NextResponse.json(
      {
        error: "Internal proxy error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
    failed.headers.set("x-endpoint", endpoint.key);
    // Why, for the site alarm's email (removed before the response goes out).
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    failed.headers.set(
      "x-proxy-error",
      timedOut ? `no answer within ${endpoint.timeoutMs / 1000} s` : "backend unreachable",
    );
    return failed;
  }
}

// The backend's answer, or the last good copy when it fails (a thrown
// fetch, a timeout or a 5xx). 4xx answers are passed on: they're about the
// request, not an outage.
async function fetchGet(
  endpoint: Endpoint,
  backendUrl: string,
): Promise<
  | { ok: true; body: string; disposition: string | null; fallback: boolean }
  | { ok: false; status: number; statusText: string }
> {
  let failure: { status: number; statusText: string };
  try {
    const response = await fetch(backendUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(endpoint.timeoutMs),
    });
    if (response.ok) {
      const body = await response.text();
      const disposition = response.headers.get("Content-Disposition");
      rememberLastGood(backendUrl, { body, disposition });
      return { ok: true, body, disposition, fallback: false };
    }
    failure = { status: response.status, statusText: response.statusText };
    if (response.status < 500) return { ok: false, ...failure };
  } catch (error) {
    if (!lastGood(backendUrl)) throw error;
    failure = { status: 502, statusText: String(error) };
  }
  // A slow or down backend serves the last good data instead of errors
  // (2026-10-26 traffic spike)
  const saved = lastGood(backendUrl);
  if (!saved) return { ok: false, ...failure };
  logger.warn("Backend request failed; serving last good copy", {
    endpoint: endpoint.key,
    status: failure.status,
  });
  return { ok: true, body: saved.body, disposition: saved.disposition, fallback: true };
}

async function forwardGet(
  endpoint: Endpoint,
  backendUrl: string,
  season: string | null,
): Promise<NextResponse> {
  const cacheClass = cacheClassFor(endpoint, season);
  const result = await fetchGet(endpoint, backendUrl);

  if (!result.ok) {
    logger.warn("Backend request failed", {
      endpoint: endpoint.key,
      status: result.status,
    });
    return NextResponse.json(
      { error: `Backend request failed: ${result.status}`, details: result.statusText },
      { status: result.status },
    );
  }

  // CDN caching per freshness class (src/lib/cache-policy.ts), tagged by
  // sport so /api/revalidate can delete the CDN copies too. A fallback copy
  // is kept only briefly, so the CDN asks again soon after the backend is back.
  const cacheHeaders = {
    "Cache-Control": result.fallback
      ? CACHE_POLICIES.live.cacheControl
      : CACHE_POLICIES[cacheClass].cacheControl,
    "Vercel-Cache-Tag": sportCacheTag(endpoint.sport),
    "x-cache-class": cacheClass,
    ...(result.fallback ? { "x-proxy-fallback": "last-good" } : {}),
  };

  if (endpoint.response === "csv") {
    return new NextResponse(result.body, {
      headers: {
        ...cacheHeaders,
        "Content-Type": "text/csv",
        "Content-Disposition": result.disposition || 'attachment; filename="export.csv"',
      },
    });
  }

  const parsed = parseJson(endpoint, result.body);
  if (!parsed) return invalidJsonResponse();
  checkResponseShape(endpoint, parsed.data);
  return NextResponse.json(labelResponse(endpoint.sport, parsed.data, season), {
    headers: cacheHeaders,
  });
}

// The request body the backend receives: a JSON body parsed by the
// endpoint's schema (only the parsed fields are forwarded), or the upload's
// form data after checking the file.
async function readPostBody(
  endpoint: Endpoint,
  request: NextRequest,
): Promise<{ json?: unknown; formData?: FormData } | { error: string }> {
  try {
    if (endpoint.body === "formData") {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof Blob)) return { error: "No file provided" };
      if (file.size > MAX_UPLOAD_BYTES) return { error: "File too large" };
      return { formData };
    }
    const json: unknown = await request.json();
    const schema = requestSchemaFor(endpoint.key);
    if (!schema) return { error: "Unsupported request" };
    const result = schema.safeParse(json);
    if (!result.success) {
      const issue = result.error.issues[0];
      return { error: `Invalid request body: ${issue.path.join(".") || "body"} ${issue.message}` };
    }
    return { json: result.data };
  } catch {
    return { error: "Invalid request body" };
  }
}

// Responses with a schema (the shared conference-table envelope) are checked
// and a mismatch logged as backend drift; the response still goes out.
function checkResponseShape(endpoint: Endpoint, data: unknown) {
  const schema = responseSchemaFor(endpoint.key);
  if (!schema) return;
  const result = schema.safeParse(data);
  if (!result.success) {
    logger.warn("Backend response doesn't match its schema", {
      endpoint: endpoint.key,
      issues: result.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`),
    });
  }
}

// The backend's web process restarts every ~1000 requests, and a request that
// arrives at that moment is dropped: Railway answers 502 within milliseconds.
// Railway resends GETs itself but not POSTs, so these two are sent once more.
// Safe to repeat: the impact only reads, and at worst a visit is logged twice.
// The what-if Calculates have their own retry in the browser
// (src/lib/whatif-request.ts).
const RESEND_WHEN_DROPPED: ReadonlySet<string> = new Set([
  "basketball.statisticsEvent",
  "basketball.nextGameImpact",
]);
const DROPPED_WITHIN_MS = 500;
const RESEND_AFTER_MS = 250;

async function sendPost(endpoint: Endpoint, backendUrl: string, init: RequestInit): Promise<Response> {
  const send = () =>
    fetch(backendUrl, { ...init, signal: AbortSignal.timeout(endpoint.timeoutMs) });
  const started = Date.now();
  const response = await send();
  const dropped = response.status === 502 && Date.now() - started < DROPPED_WITHIN_MS;
  if (!dropped || !RESEND_WHEN_DROPPED.has(endpoint.key)) return response;
  logger.info("Backend dropped the request; sending it once more", { endpoint: endpoint.key });
  await response.body?.cancel();
  await new Promise((resolve) => setTimeout(resolve, RESEND_AFTER_MS));
  return send();
}

async function forwardPost(
  endpoint: Endpoint,
  backendUrl: string,
  request: NextRequest,
): Promise<NextResponse> {
  const body = await readPostBody(endpoint, request);
  if ("error" in body) {
    return rejected(endpoint.key, body.error);
  }
  // The backend rate-limits POSTs per visitor; every request reaches it from
  // Vercel's addresses, so pass the visitor's (Vercel sets x-forwarded-for).
  // GETs don't send it: it would split their data-cache entry per visitor.
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  const clientHeaders: Record<string, string> = clientIp ? { "X-Client-IP": clientIp } : {};
  // The backend believes X-Client-IP only alongside this secret (when set).
  const secret = proxySharedSecret();
  if (clientIp && secret) clientHeaders["X-Proxy-Secret"] = secret;
  // For the site statistics: the visitor's approximate location from Vercel's
  // geolocation headers (country and region codes, never the address) and
  // the user agent, which the backend reduces to a yes/no bot flag.
  for (const [from, to] of [
    ["x-vercel-ip-country", "X-Client-Country"],
    ["x-vercel-ip-country-region", "X-Client-Region"],
    ["user-agent", "X-Client-User-Agent"],
  ] as const) {
    const value = request.headers.get(from);
    if (value) clientHeaders[to] = value.slice(0, 300);
  }
  const init: RequestInit =
    body.formData !== undefined
      ? { method: "POST", headers: clientHeaders, body: body.formData }
      : {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...clientHeaders,
          },
          body: JSON.stringify(storedRequestBody(endpoint.sport, body.json)),
        };
  const response = await sendPost(endpoint, backendUrl, init);
  const text = await response.text();

  if (!response.ok) {
    logger.warn("Backend request failed", {
      endpoint: endpoint.key,
      status: response.status,
      preview: text.slice(0, 200),
    });
    const failed = NextResponse.json(
      { error: `Backend request failed: ${response.status}`, details: text.slice(0, 200) },
      { status: response.status },
    );
    // For the site alarm (removed before the response goes out).
    if (response.status === 503 && text.includes("calculator is busy")) {
      failed.headers.set("x-proxy-error", CALCULATOR_BUSY);
    }
    return failed;
  }

  if (endpoint.response === "csv") {
    return new NextResponse(text, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition":
          response.headers.get("Content-Disposition") ||
          'attachment; filename="validation.csv"',
      },
    });
  }

  const parsed = parseJson(endpoint, text);
  if (!parsed) return invalidJsonResponse();
  const bodySeason = (body.json as { season?: unknown } | undefined)?.season;
  return NextResponse.json(
    labelResponse(endpoint.sport, parsed.data, typeof bodySeason === "string" ? bodySeason : null),
  );
}

function parseJson(endpoint: Endpoint, text: string): { data: unknown } | null {
  try {
    return { data: JSON.parse(text) };
  } catch {
    logger.error("Backend returned invalid JSON", {
      endpoint: endpoint.key,
      preview: text.slice(0, 200),
    });
    return null;
  }
}

function invalidJsonResponse() {
  return NextResponse.json(
    { error: "Failed to parse backend response" },
    { status: 500 },
  );
}
