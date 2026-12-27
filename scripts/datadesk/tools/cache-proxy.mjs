#!/usr/bin/env node
// Saves every backend response the first time it's asked for and replays it
// after that, so a whole snapshot (fact sheet, charts, text) uses one day's
// data even if the pipeline reruns halfway through. GET only, three requests
// to the backend at a time. Delete the folder to start over.
//
//   node scripts/datadesk/tools/cache-proxy.mjs .datadesk/cache-2026-12-27
//   BACKEND_API_URL=http://localhost:5055/api npx next start -p 3100

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import http from "node:http";
import { join } from "node:path";

const UPSTREAM = process.env.DATADESK_UPSTREAM ?? "https://jthomprodbackend-production.up.railway.app";
const PORT = Number(process.env.PORT ?? 5055);
const dir = process.argv[2];
if (!dir) throw new Error("Usage: cache-proxy.mjs <cache folder>");
mkdirSync(dir, { recursive: true });

let active = 0;
const waiting = [];
const inflight = new Map();
const acquire = () =>
  new Promise((resolve) => {
    if (active < 3) {
      active++;
      resolve();
    } else waiting.push(resolve);
  });
const release = () => {
  const next = waiting.shift();
  if (next) next();
  else active--;
};

async function download(url, file) {
  await acquire();
  try {
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const response = await fetch(UPSTREAM + url, { signal: AbortSignal.timeout(90_000) });
        if (response.ok) {
          const body = Buffer.from(await response.arrayBuffer());
          // Rename into place, so stopping midway never leaves half a response.
          writeFileSync(`${file}.part`, body);
          renameSync(`${file}.part`, file);
          return body;
        }
        console.error(`${response.status} ${url} (try ${attempt})`);
      } catch (error) {
        console.error(`${error.message} ${url} (try ${attempt})`);
      }
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
    return null;
  } finally {
    release();
    inflight.delete(url);
  }
}

function get(url) {
  const file = join(dir, createHash("sha1").update(url).digest("hex"));
  if (existsSync(file)) return readFileSync(file);
  if (!inflight.has(url)) inflight.set(url, download(url, file));
  return inflight.get(url);
}

http
  .createServer(async (request, response) => {
    if (request.method !== "GET") return response.writeHead(405).end();
    const body = await get(request.url);
    if (!body) return response.writeHead(502, { "content-type": "application/json" }).end("{}");
    response.writeHead(200, { "content-type": "application/json" }).end(body);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Caching ${UPSTREAM} in ${dir} on port ${PORT}`));
