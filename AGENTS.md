# AGENTS.md

Working rules for anyone changing this repository, human or AI agent. Tool-specific notes live in `CLAUDE.md` (which imports this file). Folder-level notes live in `AGENTS.md` files inside `src/app/`, `src/components/features/` and `src/services/`.

## What this is

**JThom Analytics** (www.jthomanalytics.com): college basketball and football projections, standings, schedules and tournament odds. Next.js 16 App Router frontend (React 18) on Vercel. All data comes from a separate Flask backend on Railway, reached through this app's `/api/proxy` route.

Refactoring is in progress. `docs/ARCHITECTURE_PLAN.md` says what is changing, in what order, and why; check its status line before large changes. Current measurements are in `docs/baselines/README.md`.

## Definition of done

Every change, however small:

1. `npm run verify` passes (lint, type-check, unit tests; about 30 s).
2. For anything that touches pages, components, dependencies or config: `npm run verify:full` passes (adds production build, bundle budgets and browser smoke tests; about 3 min).
3. One concern per pull request. Framework upgrades, URL changes and component merges never share a PR.
4. CI (`.github/workflows/ci.yml`) is green before merging.
5. Performance changes state before/after numbers against `docs/baselines/`.
6. Refactors meant to change nothing visible (splitting files, plan step 7): `npm run visual:compare` passes, with the affected pages listed in `e2e/visual.e2e.ts`. CI runs it on every PR (`Visual` job).

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Install exact dependencies (Node version in `.nvmrc`, currently 22; minimum 20.9) |
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run verify` | Lint + type-check + Jest |
| `npm run verify:full` | `verify` + build + `size:check` + `test:e2e` |
| `npm run lint:changed` | Stricter lint (no `any`) on files changed vs `origin/main` |
| `npm run build` / `npm start` | Production build (Turbopack) / serve it |
| `npm run size` / `size:check` | Per-route JS sizes / compare against `scripts/bundle-budgets.json` |
| `npm run test:e2e` | Playwright smoke and fixture tests against a production build (run `npm run build` first), served by the fixture backend in `fixtures/backend/` |
| `npm run visual:compare` | Screenshots of the pages in `e2e/visual.e2e.ts`, this build against a build of `origin/main` (`--base <ref>`), same machine and fixtures; more than 20 differing pixels per page fails (`docs/testing.md`) |
| `npm run baseline:lighthouse` / `baseline:proxy` | Measure production (needs network access to the site) |

The backend does not need to be reachable for `verify`, `build` or `test:e2e`: tests use the curated fixtures in `fixtures/backend/` (see `docs/testing.md`), and pages render their error states for anything without a fixture.

## How a page is built

```
src/app/<sport>/<page>/page.tsx                  server component: metadata, optional server-fetched initialData
  └─ src/app/<sport>/<page>/<Sport><Page>Content.tsx   "use client": sport-specific config (tables, charts, hooks, copy)
       └─ src/components/features/shared/<Page>Content.tsx   shared layout, conference selector, loading/error states
            └─ src/components/features/<sport>/*       sport-specific tables and charts
src/app/<sport>/[season]/<page>/page.tsx         archive season: renders the same Content with a `season` prop (noindex)
```

- Data: `src/hooks/use*.ts` (React Query) → `src/services/{basketball,football}-api.ts` → `/api/proxy/...` → Railway backend. See `docs/data-flow.md`.
- Server-rendered first paint: `src/lib/server-api.ts` fetches the default conference on the server and passes it as `initialData` (see `src/app/football/wins/page.tsx`). Pages that do this make no browser data requests on load.
- Seasons and pages come from `src/config/seasons.ts` (current and archived season per sport) and `src/config/sports.ts` (each sport's pages: nav tab, archive version, indexed, sitemap). URL rules: `docs/decisions/url-policy.md`: the current season at seasonless URLs (`/<sport>/<current-season>/...` 307-redirects there, from `next.config.ts`), archived seasons at `/<sport>/<season>/...` (noindex), any other season 404 (checked in `[season]/layout.tsx`).

## Rules

**Architecture** (enforced by ESLint where noted):
- Basketball code never imports football code, or the reverse (error). Shared logic goes in `components/features/shared`, `components/common`, `lib` or `services`.
- Presentation components (`src/components/`) don't call `fetch` (error). Reads go in a React Query hook in `src/hooks`; POSTs, uploads and downloads in a hook's exported function or a `src/services` method. Pages and route handlers may fetch.
- New backend endpoints are added in all of: the endpoint list (`src/api/endpoints.ts`, which the proxy reads), the client service, a hook, and (if server-rendered) `server-api.ts`. Use the `add-endpoint` skill or follow `src/services/AGENTS.md`.
- Keep files under about 600 lines (warning). Split by responsibility, not by line count.

**Code style:**
- TypeScript strict. No new `any` (`lint:changed` makes it an error on changed files).
- Tailwind for styling. Repeated or responsive inline styles should become classes; dynamic Chart.js geometry and computed colors may stay inline.
- Charts are Chart.js via `react-chartjs-2` (registered in `src/lib/chartjs-setup.ts`). Not Recharts.
- Modernized tables and charts follow `docs/PAGE_MODERNIZATION_GUIDE.md` (card shell, heat-tile cells, sticky columns, history-chart layout). Code comments cite it by section, e.g. `§8g`.
- Match the surrounding code: comment density, naming, idiom.

**Things that will bite you:**
- `trailingSlash: true`: internal links should end in `/`. Build every backend URL from the endpoint list: `apiUrl("basketball.twv", { conference }, { season })` or `apiPath(...)` from `src/api/urls.ts` in the browser, `fetchEndpoint(...)` in `src/lib/server-api.ts` on the server. Never by hand (ESLint enforces it): the helpers check the key and parameters and add the trailing slash, without which every visitor pays a 308 redirect round trip (the smoke tests fail on it).
- React Query keys come from `queryKeys` in `src/lib/query-keys.ts` (ESLint rejects inline `queryKey: [...]` arrays). A key must include every parameter its fetch uses, or different requests share one cache entry.
- Cache lifetimes come from the freshness classes in `src/lib/cache-policy.ts` (`docs/decisions/cache-classes.md`). Don't write `staleTime`, `revalidate` or `s-maxage` numbers by hand: hooks spread `...queryCachePolicy("<class>")`, and the proxy and server fetches take it from the endpoint's entry in `src/api/endpoints.ts`. Error responses are never cached.
- Log with `logger` from `src/lib/logger.ts`, never `console.*` (ESLint `no-console` is an error in `src/`). `logger.debug` is silent in production; the server writes one JSON line per entry to the Vercel logs. Values under secret-looking keys and email addresses are redacted, so pass objects rather than building strings from secrets.
- React hooks must run before any early `return` (a crash on the bowl picks page came from this).
- `[season]` archive layouts set `robots: noindex`. Don't route current-season pages through `[season]`, or they drop out of search.
- Never hard-code a season. Read it from `src/config/seasons.ts`; season rollover is a change to that file (`season-rollover` skill).
- Conference and team names on current-season pages are display names (`src/config/display-names.ts`, e.g. "Metro", "LSU New Orleans"); archived seasons carry the stored names. Code that compares against a conference or team name must accept both (see the `PRIORITY_CONFERENCES` lists), and conference logo paths come from `conferenceLogoPath()`. The proxy maps labels back to stored names for the backend.
- The service worker is `src/sw.ts` (Serwist). It is bundled by the route `src/app/serwist/[path]/route.ts` and exposed at `/sw.js` by a rewrite in `next.config.ts`; keep that URL, returning visitors' browsers have it registered. It precaches only `.next/static` JS/CSS plus icons and caches images on first view. Never cache API data in it.
- Dev and production builds both use Turbopack (the Next 16 default). Don't add a custom `webpack` config; only `npm run analyze` uses webpack (bundle analyzer).
- Next 16: `params` and `searchParams` in pages, layouts and `generateMetadata` are Promises (`const { season } = await params`); client components use `useParams()`. `headers()`/`cookies()` are async. `useSearchParams()` on a statically rendered page needs a `<Suspense>` boundary or the build fails. `dynamic(..., { ssr: false })` only works inside a client component.

## Environment variables

| Variable | Used by | Notes |
|---|---|---|
| `BACKEND_API_URL` | `src/config/env.ts` (proxy, server-side fetches, sitemap) | Defaults to the production Railway API. Set to e.g. `http://localhost:5000/api` for a local backend. Server-only: import `BACKEND_API_URL` from `@/config/env`, never read `process.env` for it directly |
| `NEXT_PUBLIC_BACKEND_URL` | `src/config/env.ts` | Deprecated fallback for `BACKEND_API_URL`; remove it from any environment that sets it |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | `/api/contact` | Contact form SMTP. The form returns 500 without them |
| `PROXY_SHARED_SECRET` | proxy POSTs (`src/config/env.ts`) | Optional; unset on both sides, nothing changes. If used, must match the backend's variable of the same name. Sent as `X-Proxy-Secret` so the backend believes the visitor address in `X-Client-IP` only from this app. Set it on Vercel before setting it on Railway, or all visitors share one rate limit |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics | Optional |
| `NEXT_PUBLIC_SITE_URL` | Metadata | Optional; defaults to the production URL |

Never commit `.env*` files.

## Where things are

| Path | Contents |
|---|---|
| `src/api/` | `endpoints.ts`: every backend endpoint the proxy forwards, with its validation rules and cache class |
| `src/app/` | Routes. `api/proxy/[...slug]/route.ts` is the backend proxy; `api/contact` sends the contact form |
| `src/components/features/{basketball,football,shared}/` | Page content, tables, charts |
| `src/components/{common,layout,ui,providers}/` | Shared UI, header/nav, primitives, React Query provider |
| `src/hooks/` | React Query hooks, one per backend resource, plus UI state hooks |
| `src/services/` | API clients (`basketball-api.ts`, `football-api.ts`, `shared-request.ts`) |
| `src/lib/` | Utilities: server fetching, chart helpers, image export, validation (Zod) |
| `src/types/` | Response and domain types |
| `e2e/` | Playwright smoke and fixture tests; `fixture-server.ts` is the backend they run against |
| `fixtures/backend/` | Curated backend responses (normal, empty, missing fields, preseason, archived) and their MSW handlers |
| `scripts/` | Measurement and CI helper scripts |
| `docs/` | Plan, baselines, architecture, data flow, design guide, decision records |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
