// src/app/api/pipeline-alert/route.ts
// Emails the site owner a notice from the data pipeline (its alerts.py) or
// the backend (app/alerts.py): a run finished or failed, a data source failed
// to load, a source's data has not changed in too long, or the backend is in
// trouble. It reuses the contact form's SMTP settings on Vercel
// (src/lib/alert-mail.ts), so neither needs mail credentials of its own.
//
// POST /api/pipeline-alert/ with JSON:
//   {"sport": "football" | "basketball" | "site",
//    "kind": "run_completed" | "run_failed" | "source_failed" | "source_stale"
//            | "site_errors" | "site_down" | "site_recovered" | "run_missing"
//            | "weekly_check",
//    "subject": "...", "text": "..."}
// ("site" / "site_errors" is the daily report of errors visitors hit on the
// website, from the pipeline repo's site_error_report.py. "site_down" is
// urgent: the backend's worker was killed, it is crash-looping, it is
// returning errors, or memory is running out. Its subject starts
// "[JThom ALERT]", which the owner's phone mail rule matches;
// "site_recovered" starts "[JThom OK]". The backend's app/jobs/site_checks.py
// sends "run_missing" (a sport's nightly data update never completed;
// "[JThom ALERT]") and "weekly_check" (the Monday check-in that shows
// alerts still arrive; "[JThom weekly]").)
//
// No secret, like /api/revalidate: the recipient is fixed, the mail is plain
// text, and a shared limit caps how many go out per hour, so the worst a
// stranger can do is send the owner a few odd emails.
import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { sendAlertMail } from "@/lib/alert-mail";
import { sharedRateLimit } from "@/lib/shared-ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// A bad night can fail several sources in both sports; well above that.
const ALERTS_PER_HOUR = 40;

const SPORTS = ["football", "basketball", "site"] as const;
const KINDS = [
  "run_completed",
  "run_failed",
  "source_failed",
  "source_stale",
  "site_errors",
  "site_down",
  "site_recovered",
  "run_missing",
  "weekly_check",
] as const;
const NO_STORE = { "Cache-Control": "no-store" };

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function subjectPrefix(sport: string, kind: string) {
  if (kind === "site_down" || kind === "run_missing") return "JThom ALERT";
  if (kind === "weekly_check") return "JThom weekly";
  if (kind === "site_recovered") return "JThom OK";
  return `JThom ${sport}`;
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return reply({ error: "Invalid request body" }, 400);
  }
  const { sport, kind, subject, text } = body ?? {};
  if (!SPORTS.includes(sport as (typeof SPORTS)[number])) {
    return reply({ error: `sport must be one of: ${SPORTS.join(", ")}` }, 400);
  }
  if (!KINDS.includes(kind as (typeof KINDS)[number])) {
    return reply({ error: `kind must be one of: ${KINDS.join(", ")}` }, 400);
  }
  if (typeof subject !== "string" || !subject.trim() || typeof text !== "string") {
    return reply({ error: "subject and text are required" }, 400);
  }

  if (!(await sharedRateLimit("pipeline-alert", "all", ALERTS_PER_HOUR, 3600))) {
    return reply({ error: "Too many alerts this hour" }, 429);
  }

  const result = await sendAlertMail(subjectPrefix(sport as string, kind as string), subject, text);
  if (!result.sent) {
    return result.reason === "not_configured"
      ? reply({ error: "Email service not configured" }, 500)
      : reply({ error: "Failed to send" }, 502);
  }
  logger.info("pipeline alert sent", { sport, kind });
  return reply({ sent: true });
}
