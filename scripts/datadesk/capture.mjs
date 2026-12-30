#!/usr/bin/env node
// Captures every figure of a DataDesk conference snapshot from the live pages
// and prints the size of each, ready to paste into the snapshot file.
//
//   npm run build && npx next start -p 3100 &
//   node scripts/datadesk/capture.mjs scripts/datadesk/big-12-2026-12-21.mjs [figure ...]
//
// The config names the conference, the image folder and the editorial choices
// (tiers, teams to emphasize). It stops if the newest projections aren't from
// the config's dataDate, so one article can't mix two days of numbers.

import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const [configPath, ...only] = process.argv.slice(2);
if (!configPath) throw new Error("Usage: capture.mjs <config.mjs> [figure ...]");
const config = (await import(pathToFileURL(resolve(configPath)).href)).default;
const base = process.env.DATADESK_BASE ?? "http://localhost:3100";
const outDir = join("public/datadesk/basketball/conference-snapshot", config.conferenceSlug, config.date);
const confQuery = `?conf=${encodeURIComponent(config.conference)}`;

const history = await fetch(`${base}/api/proxy/standings/${encodeURIComponent(config.conference)}/history/`).then((r) => r.json());
const newest = history.first_place_data.reduce((max, row) => (row.date > max ? row.date : max), "");
if (newest !== config.dataDate) {
  throw new Error(`Newest projections are from ${newest}, but this snapshot is written from ${config.dataDate}.`);
}

const PREINSTALLED = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({
  executablePath: existsSync(PREINSTALLED) ? PREINSTALLED : undefined,
});

async function openPage(path, { mobile = false } = {}) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 430, height: 2000 } : { width: 1440, height: 2000 },
    deviceScaleFactor: mobile ? 3 : 2,
    reducedMotion: "reduce",
  });
  for (const { url, edit } of config.patches ?? []) {
    await page.route(url, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      edit(json);
      await route.fulfill({ response, json });
    });
  }
  await page.goto(`${base}${path}`, { waitUntil: "load" });
  await page.waitForLoadState("networkidle").catch(() => {});
  // Load every web font before anything is measured: a late one leaves a title in the fallback font.
  await page.evaluate(async () => {
    await Promise.all([...document.fonts].map((font) => font.load().catch(() => {})));
    await document.fonts.ready;
  });
  await page.addStyleTag({
    content: "header.main-header, nextjs-portal, .conference-selector-inline, select { visibility: hidden !important }",
  });
  return page;
}

/**
 * Saves the area from the top of `from` to the bottom of `to`, blank edges
 * trimmed. Not a full-page screenshot: that resizes the page, which restarts
 * the charts' line animation and cuts the lines short.
 */
async function save(page, name, from, to, pad = 12) {
  await from.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 60));
  // Logos load lazily; a capture taken early leaves gaps.
  await from.evaluate(async () => {
    const images = [...document.images].filter((img) => {
      const { top, bottom } = img.getBoundingClientRect();
      return bottom > 0 && top < innerHeight;
    });
    images.forEach((img) => (img.loading = "eager"));
    await Promise.all(images.map((img) => img.decode().catch(() => {})));
  });
  const [a, b] = [await from.boundingBox(), await to.boundingBox()];
  const left = Math.min(a.x, b.x);
  const right = b.x + b.width;
  const bottom = b.y + b.height;
  if (bottom > page.viewportSize().height) throw new Error(`${name} is taller than the viewport`);
  const png = await page.screenshot({ clip: { x: left, y: a.y, width: right - left, height: bottom - a.y } });
  const scale = page.viewportSize().width < 600 ? 3 : 2;
  const trimmed = await sharp(png).flatten({ background: "#fff" }).trim({ background: "#fff", threshold: 12 }).toBuffer();
  const edge = { top: pad * scale, bottom: pad * scale, left: pad * scale, right: pad * scale };
  const info = await sharp(trimmed).extend({ ...edge, background: "#fff" }).webp({ quality: 88 }).toFile(join(outDir, `${name}.webp`));
  console.log(`"${name}.webp", ${info.width}, ${info.height},`);
}

const heading = (page, text) => page.locator("h1, h2, h3").filter({ hasText: text }).first();

/** The smallest block around a heading that also holds `inner`. */
const blockWith = (page, text, inner) =>
  page.locator("div, section").filter({ has: heading(page, text) }).filter({ has: page.locator(inner) }).last();

/** Waits until a chart stops redrawing: lines animate in, and an early capture cuts them short. */
async function settled(canvas) {
  // Phone layouts redraw at a shorter height once the chart is on screen.
  await canvas.scrollIntoViewIfNeeded();
  await canvas.evaluate(async (el) => {
    for (let i = 0; i < 50 && Math.abs(el.clientHeight - el.parentElement.clientHeight) > 1; i++) {
      await new Promise((done) => setTimeout(done, 100));
    }
    if (Math.abs(el.clientHeight - el.parentElement.clientHeight) > 1) throw new Error("chart never shrank to its phone height");
  });
  let previous = "";
  let same = 0;
  for (let i = 0; i < 60 && same < 4; i++) {
    await canvas.page().waitForTimeout(400);
    const now = await canvas.evaluate((el) => el.toDataURL());
    same = now === previous ? same + 1 : 0;
    previous = now;
  }
  if (same < 4) throw new Error("chart never finished drawing");
}

/**
 * grayOthers: after emphasizing, put back the end-of-line logos and numbers of every other
 * conference that has one when nothing is selected, grayed out (the page itself drops them).
 */
async function historyChart(...args) {
  // A phone chart now and then stays at its desktop height for good; a fresh page fixes it.
  for (let attempt = 1; ; attempt++) {
    try {
      return await captureHistoryChart(...args);
    } catch (error) {
      if (attempt === 4) throw error;
    }
  }
}

async function captureHistoryChart(name, path, title, emphasize, mobile, { grayOthers = false } = {}) {
  const page = await (path === "/basketball/conf-data/" ? openConfData({ mobile }) : openPage(path, { mobile }));
  const card = blockWith(page, title, "canvas");
  const plot = card.locator("canvas").first().locator("xpath=..");
  if (grayOthers) {
    await page.mouse.move(0, 0);
    await settled(card.locator("canvas").first());
    // The end-label layer as laid out for all conferences; the y scale doesn't change with the selection.
    await plot.evaluate((el) => (window.__allEnds = el.querySelector(":scope > div.pointer-events-none").cloneNode(true)));
  }
  // Until a phone chart shrinks to its final height it covers the team buttons below it.
  if (emphasize.length) await settled(card.locator("canvas").first());
  for (const chip of emphasize) {
    // The comma keeps "Kansas" from matching Kansas State.
    await card.locator(`button[aria-label^="${chip},"]`).click();
  }
  await page.mouse.move(0, 0);
  await settled(card.locator("canvas").first());
  if (grayOthers) {
    await plot.evaluate((el, keep) => {
      const all = window.__allEnds;
      const markers = [...all.querySelectorAll(":scope > div:not(.inset-0)")];
      const logos = [...all.querySelectorAll(":scope > div.inset-0 > div")];
      logos.forEach((logo, i) => {
        if (keep.includes(logo.querySelector("img")?.alt)) return;
        logo.style.opacity = "0.6";
        logo.querySelector("img").style.filter = "grayscale(100%)";
        logo.querySelector("span").style.color = "#9ca3af";
        for (const shape of markers[i].querySelectorAll("line, circle")) {
          for (const attr of ["stroke", "fill"]) if (shape.getAttribute(attr) && shape.getAttribute(attr) !== "#ffffff") shape.setAttribute(attr, "#d1d5db");
          shape.style.filter = "none";
        }
      });
      el.querySelector(":scope > div.pointer-events-none").replaceWith(all);
    }, emphasize);
  }
  await save(page, mobile ? `${name}-mobile` : name, heading(page, title), card.locator("canvas").first().locator("xpath=.."));
  await page.close();
}

async function tableFigure(name, path, title, inner = "table") {
  const page = await openPage(path);
  const block = blockWith(page, title, inner);
  await save(page, name, heading(page, title), block.locator(inner).first());
  await page.close();
}

async function winsTiers() {
  const page = await openPage(`/basketball/wins/${confQuery}`);
  const plot = page.locator("section.box-whisker-container [data-screenshot-fit-content]");
  await plot.waitFor();
  await plot.evaluate((el, { tiers, stepTiers, outlineTeams = [], wrapNames }) => {
    // wrapNames: long team names wrap between words, never mid-word, so tier borders don't cross them.
    if (wrapNames) {
      for (const name of el.querySelectorAll("[class*=teamName]:not([class*=teamNameWrap])")) {
        name.style.cssText += ";width:min-content;min-width:44px;hyphens:none";
      }
    }
    const origin = el.getBoundingClientRect();
    const logos = [...el.querySelectorAll("img")];
    // outlineTeams: a thin black outline around a team's box and whiskers, for near-white team colors.
    const columns = el.querySelectorAll("[class*=teamColumn]");
    for (const team of outlineTeams) {
      const i = logos.findIndex((img) => img.alt.startsWith(team));
      if (i < 0) throw new Error(`No logo for ${team}`);
      // Only the box and whiskers: the column also holds the value, logo and name.
      const wrap = document.createElement("div");
      wrap.style.cssText = "position:absolute;inset:0;filter:drop-shadow(0 0 0.6px #000) drop-shadow(0 0 0.6px #000) drop-shadow(0 0 0.6px #000)";
      wrap.append(...columns[i].querySelectorAll(":scope > [class*=whiskerLine], :scope > [class*=whiskerCap], :scope > [class*=box]"));
      columns[i].prepend(wrap);
    }
    // Top of each team's whisker (its 95th percentile), in team order.
    const whiskerTops = [...el.querySelectorAll("[class*=whiskerLine]")].map((w) => w.getBoundingClientRect().top - origin.top);
    // stepTiers: each box starts as far above its tier's highest whisker as the first tier's does.
    const gap = whiskerTops[0] + 34;
    let start = 0;
    // drop: px to lower a tier's top (with or without stepTiers), so neighboring tiers' labels don't collide.
    // labelAlign "left": the tier label starts at the box's left edge instead of centering on it.
    for (const { label, count, color, dashed, drop = 0, labelAlign } of tiers) {
      const first = logos[start].getBoundingClientRect();
      const last = logos[start + count - 1].getBoundingClientRect();
      const top = (stepTiers ? Math.min(...whiskerTops.slice(start, start + count)) - gap : -34) + drop;
      start += count;
      const box = document.createElement("div");
      const x = Math.max(first.left + first.width / 2 - origin.left - 30, 1);
      const width = last.left + last.width / 2 - origin.left + 30 - x;
      box.style.cssText = `position:absolute;left:${x}px;width:${width}px;top:${top}px;bottom:-8px;border:2px ${dashed ? "dashed" : "solid"} ${color};border-radius:14px;background:${color}0d;z-index:0`;
      const tag = document.createElement("div");
      tag.textContent = label;
      const place = labelAlign === "left" ? "left:-2px" : "left:50%;transform:translateX(-50%)";
      tag.style.cssText = `position:absolute;top:-13px;${place};background:${color};color:#fff;font:700 12px/1 "Roboto Condensed",sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;padding:6px 10px;border-radius:99px`;
      box.append(tag);
      el.prepend(box);
    }
  }, { tiers: config.tiers, stepTiers: config.stepTiers, outlineTeams: config.outlineTeams, wrapNames: config.wrapNames });
  // The card is page-wide; end it at the last team.
  const card = page.locator("section.box-whisker-container");
  // winsRightPad: more room at the right, for a last tier whose label is wider than its box.
  await card.evaluate((el, plotRight) => {
    el.style.width = `${plotRight - el.getBoundingClientRect().left}px`;
    el.style.border = "0";
    el.style.boxShadow = "none";
  }, await plot.evaluate((el) => el.getBoundingClientRect().right - 16) + (config.winsRightPad ?? 8));
  await page.addStyleTag({ content: ".box-whisker-container, .box-whisker-container * { overflow: visible !important } .box-whisker-container [data-screenshot-hide] { visibility: hidden }" });
  await save(page, "01-wins-tiers", card, card);
  await page.close();
}

/**
 * The rankings history with the wins chart's tiers labeled at the right edge:
 * a bracket spanning each tier's end-of-line dots (in finish order) and its name.
 * alignFinishLabels: every tier name starts at the same x, bracket or not; by default a
 * one-team tier's name sits where the brackets are.
 * trimFinishBrackets: where two neighboring tiers' end dots nearly touch, both brackets stop
 * short of the midpoint between them instead of overlapping.
 */
async function finishTiers() {
  const title = "Conference Rankings History";
  const page = await openPage(`/basketball/standings/${confQuery}`);
  const card = blockWith(page, title, "canvas");
  await page.mouse.move(0, 0);
  const canvas = card.locator("canvas").first();
  const plot = canvas.locator("xpath=..");
  // Narrow the chart to leave room in the card for the tier labels.
  await plot.evaluate((el) => (el.parentElement.style.paddingRight = "230px"));
  await settled(canvas);
  const groups = await plot.evaluate((el, { tiers, alignLabels, trim }) => {
    const origin = el.getBoundingClientRect();
    const labels = [...el.querySelectorAll("div.absolute.flex.items-center")]
      .filter((label) => label.querySelector("img"))
      .map((label) => ({ box: label.getBoundingClientRect(), team: label.querySelector("img").alt }))
      .sort((a, b) => a.box.top - b.box.top);
    // End-of-line dots (the r=4.25 ring of each marker), top to bottom: same order as the labels,
    // but at each team's true value, where the labels are pushed apart to avoid overlap.
    const dots = [...el.querySelectorAll('circle[r="4.25"]')]
      .map((dot) => dot.getBoundingClientRect())
      .sort((a, b) => a.top - b.top);
    if (dots.length !== labels.length) throw new Error(`${dots.length} end dots for ${labels.length} labels`);
    const x = Math.max(...labels.map((l) => l.box.right)) - origin.left + 28;
    const layer = document.createElement("div");
    layer.dataset.tierLayer = "";
    layer.style.cssText = `position:absolute;left:0;top:0;bottom:0;width:${x + 210}px;pointer-events:none;z-index:20`;
    const out = [];
    let start = 0;
    const spans = tiers.map(({ count }) => {
      const ends = dots.slice(start, start + count);
      start += count;
      return { top: ends[0].top - origin.top - 6, bottom: ends.at(-1).bottom - origin.top + 6 };
    });
    if (trim) {
      for (let i = 0; i + 1 < spans.length; i++) {
        const [a, b] = [spans[i], spans[i + 1]];
        if (a.bottom + 4 <= b.top) continue;
        // Midpoint between the last dot of one tier and the first of the next, 2px clear each side.
        const mid = (a.bottom - 6 - 4.25 + b.top + 6 + 4.25) / 2;
        a.bottom = Math.min(a.bottom, mid - 2);
        b.top = Math.max(b.top, mid + 2);
      }
    }
    start = 0;
    tiers.forEach(({ label, count, color, dashed }, i) => {
      const group = labels.slice(start, start + count);
      start += count;
      out.push(`${label}: ${group.map((l) => l.team).join(", ")}`);
      const { top, bottom } = spans[i];
      let pillX = alignLabels ? x + 22 : x;
      if (count > 1) {
        const bracket = document.createElement("div");
        bracket.style.cssText = `position:absolute;left:${x}px;top:${top}px;height:${bottom - top}px;width:9px;border:2px ${dashed ? "dashed" : "solid"} ${color};border-left:0;border-radius:0 6px 6px 0`;
        layer.append(bracket);
        pillX = x + 22;
      }
      const tag = document.createElement("div");
      tag.textContent = label;
      tag.style.cssText = `position:absolute;left:${pillX}px;top:${(top + bottom) / 2}px;transform:translateY(-50%);background:${color};color:#fff;font:700 12px/1 "Roboto Condensed",sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;padding:6px 10px;border-radius:99px`;
      layer.append(tag);
    });
    el.append(layer);
    for (let node = el; node && node !== document.body; node = node.parentElement) node.style.overflow = "visible";
    return out;
  }, { tiers: config.tiers, alignLabels: !!config.alignFinishLabels, trim: !!config.trimFinishBrackets });
  console.log(groups.join("\n"));
  await save(page, "02-rankings-tiers", heading(page, title), plot.locator("[data-tier-layer]"));
  await page.close();
}

/** allConferences: switch the conference-data page from its top 12 conferences to all of them. */
async function openConfData(options) {
  const page = await openPage("/basketball/conf-data/", options);
  if (config.allConferences) {
    await page.getByRole("button", { name: "Show All Conferences" }).first().click();
    await page.waitForTimeout(800);
  }
  return page;
}

/**
 * lowestLanes: show only this many lanes, the lowest medians (lanes run high to low).
 * laneWindow: show only this many lanes, the featured conference and those closest to it in order.
 */
async function lanes() {
  const page = await openConfData();
  const plot = page.locator(".team-winprob-lanes-container [data-screenshot-fit-content]");
  await plot.waitFor();
  await plot.evaluate((el, { logo, keepLast, keepAround }) => {
    const all = [...el.lastElementChild.children].filter((lane) => lane.querySelector("img"));
    if (keepLast) {
      all.slice(0, -keepLast).forEach((lane) => (lane.style.display = "none"));
    }
    if (keepAround) {
      const own = all.findIndex((lane) => [...lane.querySelectorAll("img")].some((img) => decodeURIComponent(img.src).includes(logo)));
      if (own < 0) throw new Error(`No lane for ${logo}`);
      const start = Math.max(0, Math.min(own - Math.floor(keepAround / 2), all.length - keepAround));
      all.forEach((lane, i) => (i < start || i >= start + keepAround) && (lane.style.display = "none"));
    }
    for (const lane of el.lastElementChild.children) {
      const images = [...lane.querySelectorAll("img")].map((img) => decodeURIComponent(img.src));
      if (images.length && !images.some((src) => src.includes(logo))) lane.style.opacity = "0.3";
    }
  }, { logo: config.conferenceLogo, keepLast: config.lowestLanes, keepAround: config.laneWindow });
  await save(page, "08-winprob-lanes", heading(page, "Team Win Probability vs #100"), plot.locator("xpath=../.."));
  await page.close();
}

async function nonConference() {
  const page = await openConfData();
  const table = page.locator(".nonconf-analysis-table table").first();
  await table.waitFor();
  await table.locator("tr").filter({ hasText: config.conference }).first().locator("td").first().click();
  await page.waitForTimeout(800);
  // The table scrolls inside its card; let the whole of it show.
  await table.evaluate((el) => Object.assign(el.parentElement.style, { maxHeight: "none", overflow: "visible" }));
  await save(page, "10-nonconf", table, table);
  await page.close();
}

async function seasonInfo() {
  const page = await openPage("/basketball/season-info/");
  await page.locator("#bball-season-info-conference").selectOption(config.conference, { force: true });
  await page.waitForTimeout(1000);
  const tables = { "11a-best-wins": "Best Wins", "11b-upsets": "Biggest Upsets", "11c-worst-losses": "Worst Losses" };
  for (const [name, title] of Object.entries(tables)) {
    if (config.skip?.includes(name)) continue;
    const block = blockWith(page, title, "table");
    await block.getByRole("button", { name: "10", exact: true }).click();
    await page.waitForTimeout(300);
    await save(page, name, heading(page, title), block.locator("table"));
  }
  await page.close();
}

const standings = `/basketball/standings/${confQuery}`;
const FIGURES = {
  wins: winsTiers,
  finishTiers,
  first: () => Promise.all([false, true].map((m) => historyChart("02-first-place-history", standings, "First Place Probability", config.contenders, m))),
  progression: () => tableFigure("03-standings-progression", standings, "Projected Conference Standings Progression", ".standings-progression-table [class*=_grid]"),
  finish: () => Promise.all([false, true].map((m) => historyChart("03b-finish-history", standings, "Conference Rankings History", [], m))),
  schedule: () => tableFigure("04-schedule-difficulty", `/basketball/schedule/${confQuery}`, "Schedule Difficulty Summary"),
  twv: () => tableFigure("05-twv", `/basketball/twv/${confQuery}`, "True Win Value"),
  cwv: () => tableFigure("05b-cwv", `/basketball/cwv/${confQuery}`, "Conference Win Value", ".cwv-table table"),
  tourney: () => Promise.all([false, true].map((m) => historyChart("06-conf-tourney-history", `/basketball/conf-tourney/${confQuery}`, "Conference Champion Probability", config.contenders, m))),
  seed: () => tableFigure("07-seed", `/basketball/seed/${confQuery}`, "NCAA Tournament Seed Projections"),
  ceiling: () => tableFigure("07b-ceiling-floor", `/basketball/seed/${confQuery}`, "Tournament Seeding Ceiling/Floor", ".bball-ceiling-chart"),
  lanes,
  bids: () => Promise.all([false, true].map((m) => historyChart("09-bid-trends", "/basketball/conf-data/", "Conference Tournament Bid Trends", config.bidConferences, m, { grayOthers: !!config.grayOtherBidConferences }))),
  nonconf: nonConference,
  games: seasonInfo,
};

mkdirSync(outDir, { recursive: true });
const wanted = only.length ? only : (config.figures ?? Object.keys(FIGURES));
const results = await Promise.allSettled(wanted.map((key) => FIGURES[key]()));
await browser.close();
results.forEach((result, i) => {
  if (result.status === "rejected") {
    console.error(`${wanted[i]}: ${result.reason.message}`);
    process.exitCode = 1;
  }
});
