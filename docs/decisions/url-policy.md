# Decision: public URL policy (current season, archives, canonical URLs)

Date: 2026-09-27. Plan step 6 (`docs/ARCHITECTURE_PLAN.md`). Status: **accepted** (owner, 2026-09-27, with the seasons below). Implemented in `src/config/seasons.ts`, `src/config/sports.ts`, `next.config.ts` (redirects), `src/app/<sport>/[season]/layout.tsx` (404 for unlisted seasons) and page metadata.

## Context

- Every page exists at a **seasonless URL** (`/basketball/wins/`), which renders whatever season the backend treats as current. Most sports pages also exist at a **season-qualified URL** (`/basketball/[season]/wins/`), which passes `?season=` to the backend. The `[season]` layouts set `robots: noindex, follow`.
- `next.config.js` has a block marked TEMPORARY that rewrites twelve seasonless basketball URLs to `/basketball/2025-26/...`. **It never fires.** Array-form rewrites run after static pages, and every one of those twelve URLs is a static page, so the page itself is served. Checked on a production build (2026-09-27): `/basketball/wins/` returns `index, follow` and canonical `https://www.jthomanalytics.com/basketball/wins/`; `/basketball/2025-26/wins/` returns `noindex, follow`. Removing the block changes no response.
- The current season is implicit (whatever the backend returns without `?season=`) and `2025-26` is hard-coded in several files. Per the owner (2026-09-27), **2026-27 is current for both sports and each has one archived season, 2025-26**. `src/lib/cache-policy.ts` still treats basketball 2025-26 as current. Nothing lists which archive seasons exist, so `[season]` accepts any segment: `/football/banana/wins/` renders an archive page whose data requests the proxy rejects.
- `/` is a **permanent** (308) redirect to `/football/wins/`. Browsers cache it, so pointing it at basketball in winter doesn't reach returning visitors.
- Canonical metadata is on most seasonless pages (`generatePageMetadata`, self-referential, no query string). Missing: `/basketball/game-preview/` (a `"use client"` page with no metadata, yet listed in the sitemap), the archive pages (no title, description or canonical of their own), `/basketball/chart/` and `/football/bowlpicks/` (noindex tools).
- The sitemap is a hand-written list of 29 URLs plus team pages from the backend.

## Decision

### 1. One URL per page per season

| Content | Canonical URL | Indexed | In sitemap |
|---|---|---|---|
| Current season of a sport | `/<sport>/<page>/` (seasonless) | yes | yes |
| Archived season | `/<sport>/<season>/<page>/`, e.g. `/football/2025-26/wins/` | no (`noindex, follow`) | no |
| Current-season team page | `/<sport>/team/<name>/` | yes | yes (from the backend's team list) |
| Archived team page | `/<sport>/<season>/team/<name>/` | no | no |

Seasons are written `YYYY-YY` in URLs, as in `?season=`. The current season never appears in a URL; the seasonless URL is the only way to reach it, so public URLs don't change at rollover.

**Conference views** (`?conf=SEC`) canonicalize to the page without the query string, as today. Whether conferences get their own indexable URLs is a performance and SEO question for step 9 (static generation), not this step.

### 2. Pages by kind

| Kind | Pages | Archive URL |
|---|---|---|
| Season pages, both sports | `wins`, `standings`, `schedule`, `cwv`, `twv`, `teams`, `compare`, `conf-data`, `seed`, `team/<name>` | yes |
| Season pages, basketball only | `home`, `conf-tourney`, `ncaa-tourney` | yes |
| Season pages, football only | `cfp`, `conf-champ` | yes |
| Current season only (no archive equivalent) | basketball `whatif`, `game-preview`; football `home`, `whatif`; both `composite-ratings`, `season-info` | no: `/<sport>/<season>/<page>/` is a 404 |
| Tools, not indexed | `/basketball/chart/`, `/football/bowlpicks/` | no |

`src/config/sports.ts` lists these per sport (label, path, whether it has an archive version, whether it's indexed, sitemap priority). Navigation, the sitemap and metadata read that list, so a page added to it appears everywhere at once. In archive mode, navigation links pages without an archive version to their seasonless URL instead of a 404.

### 3. Seasons come from one config

`src/config/seasons.ts` holds, per sport, `currentSeason` and `archivedSeasons` (seasons the backend has data for, newest first). Initially, for both sports: current `2026-27`, archived `2025-26`. `ARCHIVED_SEASONS` in `cache-policy.ts` reads from it. Season rollover becomes: move the old season into `archivedSeasons`, set `currentSeason`, deploy.

### 4. Redirects

| From | To | Status | Why this status |
|---|---|---|---|
| `/<sport>/<currentSeason>/<page>/`, e.g. `/basketball/2026-27/wins/` today | `/<sport>/<page>/` | **307** | Duplicate of the canonical page while the season is current, but at rollover the same URL becomes a real archive page, so browsers must not cache the redirect. Generated from the config |
| `/<sport>/<season>/<page>/` for a season not in the config, or a page with no archive version | none: **404** | — | Not a page. Validated in the `[season]` layout from the config |
| `/` | `/<homeSport>/wins/` (`homeSport` in `seasons.ts`, football today; switched by hand when the owner wants the other sport on the front page) | **307** (was 308) | So it can change sport without browsers keeping the old target |
| Existing legacy redirects: `/basketball/standings/<Conf_Name>/`, underscore team slugs, missing trailing slash | unchanged | 308 | Already in place; kept |

Every redirect keeps the query string (`?conf=`, `?team=`, `?teamConf=`). Redirects stay for **at least a full season** after the last URL change (plan step 6, item 4).

`src/app/page.tsx` repeats the `/` redirect as a fallback; it reads the same config.

### 5. Metadata

- Every indexable page sets title, description and a self-referential canonical (absolute via `metadataBase`, trailing slash, no query string). `/basketball/game-preview/` gets its metadata from a new `layout.tsx`, since the page is a client component.
- Archive pages get their own title and description with the season (`2025-26 College Football Win Projections`), `noindex, follow`, and a canonical to themselves. They are not duplicates of the current page: the data differs.
- Tool pages keep `noindex, follow`.
- Server-rendered first paint for archive pages (the plan's "real server rendering") is left to step 9, which already lists archive pages as the slowest in the lab; this step gives them metadata only.

### 6. Sitemap

Generated from `src/config/sports.ts`: every indexed seasonless page of each sport, then team pages from the backend's team lists (as today). No archive pages, no tools, no `/`.

## Consequences

- No indexed URL changes. The only responses that change are: `/<sport>/2026-27/*` (nothing links there; it would duplicate the current page) now 307s to the seasonless page; unknown seasons and archive URLs for current-only pages 404 instead of rendering a broken page; `/` becomes 307. `/basketball/2025-26/*` and `/football/2025-26/*` keep serving the archive.
- At the next rollover, `/<sport>/2026-27/*` stops redirecting and serves the archive, and `/<sport>/2027-28/*` starts redirecting. Neither is cached by browsers.
- A wrong `archivedSeasons` entry shows an archive page with errors; a missing one 404s archive links for that season. The `season-rollover` skill checks both against the backend.
- Search Console is checked before the route PR and again after (see the plan's step 6 outcome).

## Not changed

- Conference in the path instead of `?conf=` (step 9).
- `/basketball/` and `/football/` without a page stay 404 (nothing links to them).
- Team URL form (`/<sport>/team/<encoded name>/`).

## Addendum 2026-10-26: display names and alias URLs

Some stored conference and team names aren't the ones fans use, or are out of date ("Metro Atlantic Athletic" for the Metro Conference, "New Orleans" for LSU New Orleans). `src/config/display-names.ts` lists a display name for each, keyed by the pipeline's id and starting from a season (2026-27).

- The stored name stays the key everywhere: the backend, history, archived seasons. The proxy and server fetches (`src/lib/display-names.ts`) send the stored name to the backend for any label in a path, query or POST body, and relabel JSON responses for the seasons a label applies to. Archived seasons are untouched.
- The display name is the canonical URL on current-season pages: `/<sport>/team/<display name>/` and `?conf=<display name>`. The stored name's URL still works: a team page 301s to the alias (one hop, together with the legacy `_` slug redirect), and a stored `?conf=` is replaced in place. The sitemap lists the aliases.
- A conference or team renamed again keeps its earlier display names as `aliases` ("MAAC" for the Metro): links that used them still lead to the current name.
- Archive URLs keep the stored names (`/basketball/2025-26/team/New%20Orleans/`).
- "Independent" (football) keeps its name: thirteen places in the code compare against it.

## Addendum 2026-12-04: conference views as pages

Search Console (Nov 2026) showed the what-if conference views (`/football/whatif/?conf=SEC`, their own title and canonical since October) earning about 90% of the site's search clicks, ranking for "<conference> championship scenarios" searches. Every other conference view canonicalized to its plain page, so "SEC basketball standings" or "Big East tournament odds" had no page of their own.

- The same pattern now covers basketball `standings`, `wins`, `conf-tourney`, `seed` and `ncaa-tourney`, and football `standings`, `wins` and `conf-champ` (`src/lib/conference-pages.ts`). For the conferences in the what-if lists (Division I basketball; FBS football without Independents), `?conf=<display name>` gets its own title and description, a canonical with the query string, and a sitemap entry. Any other `?conf=` value still canonicalizes to the plain page.
- The server fetches the requested conference instead of always Big 12, so each view's HTML carries its own table (`initialConference` on the shared content components).
- A short server-rendered section above the footer (`src/components/seo/ConferencePageLinks.tsx`, placed through `BeforeFooterProvider`) gives each view a description and links: the conference's other pages and what-if, and the same page for every other conference. The tables, charts and header are unchanged.
- The URL form stays `?conf=` (no route change, no redirects). Conference in the path remains a step 9 option; the what-if results suggest the query form indexes well enough.
- Archive pages are unchanged (`noindex`, Big 12 server-rendered).

## Addendum 2026-12-04: stored conference names in ?conf= redirect

The 2026-10-26 addendum replaced a stored `?conf=` in the browser only. Search engines kept the old URLs as separate pages: in Search Console (Nov 2026) `/football/whatif/?conf=Mid-American` had 3,336 impressions and `?conf=MAC` 40, and `?conf=Southeastern` and `?conf=SEC` split about 5,300 between them. `src/proxy.ts` now answers a current-season page (`/<sport>/<page>/`) whose `?conf=` is a stored name, an alias or has underscores with one **308** to the display name (`?conf=SEC`, `?conf=Big%2012`), keeping the other parameters. Display names and unknown values aren't redirected; archive seasons keep their stored names.
