// Real-visitor failure alarm. The proxy reports every backend failure a
// visitor hits (a 5xx, a timeout, a "last good copy" served because the
// backend failed, or a what-if that took too long); this counts them in the
// shared Upstash store and emails the owner as soon as a pattern appears:
//
//   - one feature fails 3+ times for 2+ visitors within ~10 minutes, or
//   - 6+ failures from 3+ visitors across the site (one "site-wide" email
//     instead of one per feature).
//
// Groups starting "busy:" (the game preview's calculator turning a burst away)
// never count toward the site-wide pattern, and email only once they have kept
// coming for 10 minutes: on 2026-12-26 a scraper's 30 busy answers in 7
// seconds sent six emails.
//
// One email when a problem starts, a reminder each hour it continues, and a
// "recovered" email once it has been clean for 10 minutes (checked by
// /api/health/deep, which the outside monitor calls every few minutes).
//
// Why here and not in the backend: on 2026-11-28 the football what-if failed
// for 2 h 25 min on rivalry night and nothing told the owner. The proxy runs
// on Vercel, so this still works when the Railway backend is down.
//
// Visitors are counted by a short hash of their address, kept 15 minutes.
import "server-only";
import { createHash } from "node:crypto";
import { sendAlertMail } from "@/lib/alert-mail";
import { logger } from "@/lib/logger";

const BUCKET_S = 300; // failures are counted per 5 minutes; the window is this bucket + the last
const KEEP_S = 900;
const GROUP_FAILURES = 3;
const GROUP_VISITORS = 2;
const SITE_FAILURES = 6;
const SITE_VISITORS = 3;
const REMIND_S = 3600;
const BUSY_LASTS_MS = 10 * 60 * 1000;
const BUSY_GAP_S = 300; // this long without one: the next starts a new spell
const RECOVERED_AFTER_MS = 10 * 60 * 1000;
const STORE_TIMEOUT_MS = 2_000;
const PREFIX = "alarm:v1";
const SITE_GROUP = "site";

export type Failure = {
  /** Stable id of what failed, e.g. "football.whatIf" or "slow:football.whatIf". */
  group: string;
  /** What the owner reads, e.g. "Football what-if (Calculate)". */
  label: string;
  /** Visitor address (hashed here, never stored). */
  visitor: string | null;
  /** Short description of this failure, e.g. "502 after 6.1 s". */
  detail: string;
};

// ---------------------------------------------------------------------------
// Store: Upstash Redis REST pipeline, or an in-memory stand-in (local runs,
// tests, or when the store doesn't answer). Only the commands used below.
// ---------------------------------------------------------------------------

type Command = (string | number)[];
type Result = unknown;

function storeConfig() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

type MemEntry = { value: unknown; expires: number | null };
const memory = new Map<string, MemEntry>();

function memGet(key: string): MemEntry | undefined {
  const entry = memory.get(key);
  if (entry && entry.expires !== null && entry.expires <= Date.now()) {
    memory.delete(key);
    return undefined;
  }
  return entry;
}

function memSet(key: string, value: unknown) {
  const old = memGet(key);
  memory.set(key, { value, expires: old?.expires ?? null });
}

function runInMemory(command: Command): Result {
  const [name, key, ...args] = command.map(String);
  switch (name) {
    case "INCR": {
      const next = Number(memGet(key)?.value ?? 0) + 1;
      memSet(key, String(next));
      return next;
    }
    case "EXPIRE": {
      const entry = memGet(key);
      if (!entry) return 0;
      entry.expires = Date.now() + Number(args[0]) * 1000;
      return 1;
    }
    case "GET":
      return (memGet(key)?.value as string | undefined) ?? null;
    case "SET": {
      const nx = args.includes("NX");
      if (nx && memGet(key)) return null;
      const ex = args.indexOf("EX");
      memory.set(key, {
        value: args[0],
        expires: ex >= 0 ? Date.now() + Number(args[ex + 1]) * 1000 : null,
      });
      return "OK";
    }
    case "DEL":
      return [key, ...args].filter((k) => memory.delete(k)).length;
    case "SADD": {
      const set = (memGet(key)?.value as Set<string> | undefined) ?? new Set<string>();
      args.forEach((member) => set.add(member));
      memSet(key, set);
      return set.size;
    }
    case "SREM": {
      const set = memGet(key)?.value as Set<string> | undefined;
      args.forEach((member) => set?.delete(member));
      return 1;
    }
    case "SMEMBERS":
      return [...((memGet(key)?.value as Set<string> | undefined) ?? [])];
    case "SUNION": {
      const union = new Set<string>();
      [key, ...args].forEach((k) =>
        ((memGet(k)?.value as Set<string> | undefined) ?? new Set()).forEach((m) => union.add(m)),
      );
      return [...union];
    }
    case "LPUSH": {
      const list = (memGet(key)?.value as string[] | undefined) ?? [];
      list.unshift(...args.reverse());
      memSet(key, list);
      return list.length;
    }
    case "LTRIM": {
      const list = memGet(key)?.value as string[] | undefined;
      if (list) memSet(key, list.slice(Number(args[0]), Number(args[1]) + 1));
      return "OK";
    }
    case "LRANGE": {
      const list = (memGet(key)?.value as string[] | undefined) ?? [];
      return list.slice(Number(args[0]), Number(args[1]) + 1);
    }
    default:
      throw new Error(`in-memory store: unsupported command ${name}`);
  }
}

async function pipeline(commands: Command[]): Promise<Result[]> {
  const config = storeConfig();
  if (config) {
    try {
      const response = await fetch(`${config.url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
        body: JSON.stringify(commands.map((c) => c.map(String))),
        cache: "no-store",
        signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`store answered ${response.status}`);
      const results = (await response.json()) as { result?: unknown; error?: string }[];
      return results.map((r) => r?.result ?? null);
    } catch (error) {
      logger.warn("Site alarm store unavailable; counting in this instance only", {
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return commands.map(runInMemory);
}

/** Test hook: forget everything counted in memory. */
export function resetSiteAlarmMemory() {
  memory.clear();
}

// ---------------------------------------------------------------------------

const key = (...parts: (string | number)[]) => [PREFIX, ...parts].join(":");

function hashVisitor(visitor: string | null): string {
  return createHash("sha256").update(visitor || "unknown").digest("hex").slice(0, 12);
}

function centralTime(ms: number): string {
  return new Date(ms).toLocaleString("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }) + " CT";
}

type Opened = { label: string; since: number };

const RUNBOOK = [
  "What to check:",
  "- Railway: backend service -> Deploy Logs (look for 'Worker ... was sent SIGKILL', 'out of memory' or a traceback).",
  "- If it is still failing and the logs don't say why, Redeploy the backend in Railway (safe during traffic).",
  "- Better Stack shows whether the full health check is failing too.",
].join("\n");

/** Count one failure and email the owner if it completes a pattern. Never throws. */
export async function recordFailure(failure: Failure, now = Date.now()): Promise<void> {
  try {
    const bucket = Math.floor(now / 1000 / BUCKET_S);
    const visitor = hashVisitor(failure.visitor);
    const line = `${centralTime(now)}  ${failure.detail}`;
    const counts = (group: string): Command[] => [
      ["INCR", key("f", group, bucket)],
      ["EXPIRE", key("f", group, bucket), KEEP_S],
      ["SADD", key("v", group, bucket), visitor],
      ["EXPIRE", key("v", group, bucket), KEEP_S],
      ["GET", key("f", group, bucket - 1)],
      ["SUNION", key("v", group, bucket), key("v", group, bucket - 1)],
      ["SET", key("last", group), now, "EX", 86400],
      ["LPUSH", key("recent", group), line],
      ["LTRIM", key("recent", group), 0, 9],
      ["EXPIRE", key("recent", group), 86400],
    ];
    // Slow and busy answers are their own alarms; they don't count as the site failing.
    const busy = failure.group.startsWith("busy:");
    const siteWide = !busy && !failure.group.startsWith("slow:");
    const per = counts(failure.group).length;
    const results = await pipeline([
      ...counts(failure.group),
      ...(siteWide ? counts(SITE_GROUP) : []),
      ["GET", key("open", SITE_GROUP)],
    ]);
    const tally = (offset: number) => ({
      failures: Number(results[offset]) + Number(results[offset + 4] ?? 0),
      visitors: (results[offset + 5] as unknown[] | null)?.length ?? 0,
    });
    const group = tally(0);
    const site = siteWide ? tally(per) : { failures: 0, visitors: 0 };
    const siteOpen = results[results.length - 1] !== null;

    if (site.failures >= SITE_FAILURES && site.visitors >= SITE_VISITORS) {
      await openOrRemind(SITE_GROUP, "Backend failing on many pages", site, now);
      return;
    }
    // While a site-wide problem is open, its emails cover every feature.
    if (siteOpen) return;
    if (busy && !(await busyHasLasted(failure.group, now))) return;
    if (group.failures >= GROUP_FAILURES && group.visitors >= GROUP_VISITORS) {
      await openOrRemind(failure.group, failure.label, group, now);
    }
  } catch (error) {
    logger.error("Site alarm failed to record a failure", {
      group: failure.group,
      reason: error instanceof Error ? error.message : String(error),
    });
  }
}

/** Notes a busy answer; true once they have kept coming for BUSY_LASTS_MS. */
async function busyHasLasted(group: string, now: number): Promise<boolean> {
  const [, , since] = await pipeline([
    ["SET", key("busy-since", group), now, "NX", "EX", BUSY_GAP_S],
    ["EXPIRE", key("busy-since", group), BUSY_GAP_S],
    ["GET", key("busy-since", group)],
  ]);
  return now - Number(since ?? now) >= BUSY_LASTS_MS;
}

async function openOrRemind(
  group: string,
  label: string,
  tally: { failures: number; visitors: number },
  now: number,
) {
  const opened: Opened = { label, since: now };
  const [setOpen, , existing, recent] = await pipeline([
    ["SET", key("open", group), JSON.stringify(opened), "NX", "EX", 86400],
    ["SADD", key("open-groups"), group],
    ["GET", key("open", group)],
    ["LRANGE", key("recent", group), 0, 9],
  ]);
  const lines = (recent as string[] | null) ?? [];
  if (setOpen === "OK") {
    await sendAlertMail(
      "JThom ALERT",
      `DOWN: ${label}`,
      [
        `Visitors are getting errors from: ${label}`,
        "",
        `${tally.failures} failures from ${tally.visitors} different visitors in the last 10 minutes.`,
        `Started noticing: ${centralTime(now)}`,
        "",
        "Most recent failures:",
        ...lines.map((l) => `  ${l}`),
        "",
        RUNBOOK,
        "",
        "You'll get a reminder every hour while it continues, and a RECOVERED email once it has been clean for 10 minutes.",
      ].join("\n"),
    );
    logger.error("Site alarm: problem opened", { group, label, ...tally });
    return;
  }
  const [remind] = await pipeline([["SET", key("remind", group), now, "NX", "EX", REMIND_S]]);
  // The first failure after opening sets the reminder clock without emailing.
  if (remind !== "OK") return;
  const since = parseOpened(existing)?.since ?? now;
  if (now - since < REMIND_S * 1000 - 60_000) return;
  await sendAlertMail(
    "JThom ALERT",
    `STILL DOWN: ${label}`,
    [
      `Still failing: ${label}`,
      `Since ${centralTime(since)} (${Math.round((now - since) / 60000)} minutes).`,
      `${tally.failures} failures from ${tally.visitors} visitors in the last 10 minutes.`,
      "",
      "Most recent failures:",
      ...lines.map((l) => `  ${l}`),
      "",
      RUNBOOK,
    ].join("\n"),
  );
}

function parseOpened(value: unknown): Opened | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value) as Opened;
    return typeof parsed.since === "number" ? parsed : null;
  } catch {
    return null;
  }
}

/** Close problems that have had no failure for 10 minutes and email that
 *  they recovered. Returns the labels still open. Never throws. */
export async function checkRecoveries(now = Date.now()): Promise<string[]> {
  try {
    const [members] = await pipeline([["SMEMBERS", key("open-groups")]]);
    const groups = (members as string[] | null) ?? [];
    const stillOpen: string[] = [];
    for (const group of groups) {
      const [openValue, last] = await pipeline([
        ["GET", key("open", group)],
        ["GET", key("last", group)],
      ]);
      const opened = parseOpened(openValue);
      if (!opened) {
        await pipeline([["SREM", key("open-groups"), group]]);
        continue;
      }
      const lastFailure = Number(last ?? opened.since);
      if (now - lastFailure < RECOVERED_AFTER_MS) {
        stillOpen.push(opened.label);
        continue;
      }
      // DEL first: only the instance that removes the key sends the email.
      const [deleted] = await pipeline([["DEL", key("open", group), key("remind", group)]]);
      await pipeline([["SREM", key("open-groups"), group]]);
      if (Number(deleted) < 1) continue;
      const minutes = Math.max(1, Math.round((lastFailure - opened.since) / 60000));
      await sendAlertMail(
        "JThom OK",
        `RECOVERED: ${opened.label}`,
        [
          `${opened.label} is working again.`,
          `Failures from ${centralTime(opened.since)} to ${centralTime(lastFailure)} (about ${minutes} minutes), none in the 10 minutes since.`,
        ].join("\n"),
      );
      logger.info("Site alarm: problem recovered", { group, label: opened.label });
    }
    return stillOpen;
  } catch (error) {
    logger.error("Site alarm failed to check recoveries", {
      reason: error instanceof Error ? error.message : String(error),
    });
    return [];
  }
}
