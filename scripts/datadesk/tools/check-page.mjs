#!/usr/bin/env node
// Opens a snapshot at desktop and phone width, scrolls through it, and fails on
// a missing page, a broken image, a failed asset or sideways overflow. Saves a
// full-page screenshot of each to .datadesk/pages/.
//
//   node scripts/datadesk/tools/check-page.mjs <conference-slug> <YYYY-MM-DD>
//
// Uses http://localhost:3100; set DATADESK_BASE to check another server.

import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const [slug, date] = process.argv.slice(2);
if (!slug || !date) throw new Error("Usage: check-page.mjs <conference-slug> <YYYY-MM-DD>");
const base = process.env.DATADESK_BASE ?? "http://localhost:3100";
const outDir = join(process.env.DATADESK_WORK ?? ".datadesk", "pages");
mkdirSync(outDir, { recursive: true });

const PREINSTALLED = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({ executablePath: existsSync(PREINSTALLED) ? PREINSTALLED : undefined });

async function check(name, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  // A check isn't a visit: keep it out of the site's statistics.
  // Replaces fetch because page.route misses the events sent as a page closes.
  await page.addInitScript(() => {
    const send = window.fetch;
    window.fetch = (input, init) =>
      String(input?.url ?? input).includes("/statistics/event")
        ? Promise.resolve(new Response(null, { status: 204 }))
        : send(input, init);
  });
  const problems = [];
  page.on("response", (response) => {
    if (response.status() >= 400 && /datadesk|team_logos|conf_logos|_next\/image/.test(response.url())) {
      problems.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.goto(`${base}/datadesk/basketball/conference-snapshot/${slug}/${date}/`, { waitUntil: "load" });
  // Scroll through, so lazy images load.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  const found = await page.evaluate(() => ({
    title: document.querySelector("h1")?.innerText,
    figures: document.querySelectorAll("figure").length,
    overflow: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images]
      .filter((image) => image.getAttribute("src") && image.complete && !image.naturalWidth && image.offsetParent)
      .map((image) => image.src),
  }));
  if (!found.figures) problems.push("no figures");
  if (found.overflow > 0) problems.push(`page is ${found.overflow}px too wide`);
  problems.push(...found.broken.map((src) => `broken image ${src}`));
  await page.screenshot({ path: join(outDir, `${slug}-${date}-${name}.png`), fullPage: true });
  console.log(`${problems.length ? "FAIL" : "ok"} ${name}: "${found.title}", ${found.figures} figures`);
  for (const problem of problems) console.log(`  ${problem}`);
  return problems.length;
}

const counts = await Promise.all([check("desktop", 1440, 900), check("phone", 390, 844)]);
await browser.close();
process.exitCode = counts.some(Boolean) ? 1 : 0;
