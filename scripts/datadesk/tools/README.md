# Conference snapshot tools

These build a basketball conference snapshot for DataDesk. `../capture.mjs` takes the charts; these scripts do the rest. Writing rules, tier names and the final review are in the umbrella repo's `INFOGRAPHIC_BRAND_STANDARDS.md`.

| Script | What it does |
|---|---|
| `cache-proxy.mjs` | Saves backend responses, so the charts and text of an article all use the same day's data |
| `facts.py` | Prints a conference's fact sheet: every number an article can use |
| `generate.py` | Writes the capture config and the article from a spec, and lists numbers that aren't in the fact sheet |
| `check-page.mjs` | Checks the finished page at desktop and phone width |

Working files go in `.datadesk/`, which git ignores. The Python scripts need Python 3.11 and no packages.

## Steps

Run these from the repo root:

```bash
export DATADESK_DATE=2026-12-27
T=scripts/datadesk/tools

# 1. Serve the site from one day's data
node $T/cache-proxy.mjs .datadesk/cache-$DATADESK_DATE &
rm -rf .next/cache/fetch-cache
npm run build && BACKEND_API_URL=http://localhost:5055/api npx next start -p 3100 &

# 2. Get the numbers, then write the spec from them
python3 $T/facts.py "Southwestern Athletic"

# 3. Capture the charts and write the article
python3 $T/generate.py .datadesk/swac.py config
node scripts/datadesk/capture.mjs scripts/datadesk/swac-$DATADESK_DATE.mjs
python3 $T/generate.py .datadesk/swac.py article

# 4. Rebuild and restart the site as in step 1, then check the page
node $T/check-page.mjs swac $DATADESK_DATE
```

A new article is a draft and is added to `conference-snapshots/index.ts`. Publish it by setting `draft: false`. Regenerating an article overwrites edits made by hand to its file, but keeps its draft setting.

To date an article later than its data, also set `DATADESK_DATA_DATE` to the projections' date. The article then says which day its numbers are from.

If you change tiers, rerun step 3 with `wins finishTiers` after the config path to recapture just those two charts.

## The spec

A Python file with these variables:

| Variable | Value |
|---|---|
| `conf`, `slug` | The database's conference name, and the URL segment |
| `starts`, `when` | `"league play starts January 2"` and `"before league play starts"` |
| `tiers` | `(label, team count, color)` in projected-win order. Colors: `n` navy, `t` teal, `g` gray |
| `contenders` | Teams highlighted in the history charts |
| `title`, `dek` | Headline and subtitle |
| `stats` | Four `(value, label, note)` tuples |
| `s` | `dict` of section text: `wins`, `hist`, `prog`, `sched`, `twv`, `tour`, `seeds`, `depth` and `nonconf`, each `(heading, text)`, and `games`, which is `(heading, best wins, upsets, worst losses)` |
| `watch` | `(date, away team, home team, text)` for each game to watch |

Optional variables:

| Variable | Value |
|---|---|
| `nick` | Nicknames to bold, as team names are |
| `league`, `poss`, `tourney` | Wording for "the SWAC", "the SWAC's" and "SWAC tournament" |
| `cwv` | `True` once league games have been played; add a `cwv` section |
| `multi` | `True` for a league with several bids; add `ceil` and `bids` sections |
| `allconf` | `True` if a `multi` league is outside the conference-data page's top 12 |
| `untiered` | Number of teams left out of the tiers |

In section text, blank lines separate paragraphs and lines starting with `- ` make a list. The conference's own teams are bolded; wrap a name in `~` to leave it plain.
