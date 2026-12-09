# JThom Analytics SEO audit

**Audit date** December 4, 2026

**Scope** The public website, frontend SEO implementation, public search results, and the repository’s September Search Console baseline.

JThom Analytics already serves useful projections in crawlable HTML. The strongest growth opportunity is to use those projections to answer specific questions fans search for, such as what a team needs to clinch a top seed, how its bid odds changed, and which upcoming games could move it across the bubble. Start with conference pages and team pages that already have search visibility.

## Current state

| Area | Finding |
| --- | --- |
| Crawl access | `robots.txt` and `sitemap.xml` both returned HTTP 200. The robots file allows crawling and advertises the `www` sitemap. |
| Sitemap | The live sitemap contained 896 distinct URLs, all on `www.jthomanalytics.com`. These included 503 team pages, 232 conference views, 129 game previews, and 32 other URLs. No entries had a `lastmod` field. |
| Rendered content | The sampled basketball bracketology, NCAA tournament odds, CFP odds, and Duke team pages returned populated tables in the HTML. The basketball team directory exposed 365 team links. West Florida, which returned a 404 in the September audit, now returns a populated page. An invalid team URL returned 404. |
| Conference canonical URLs | The sampled SEC basketball seed, conference tournament odds, and what-if pages and the SEC football what-if page declared their own `?conf=SEC` URLs canonical. The Big 12 filter on the national basketball bracketology page declared the unfiltered page canonical. Public search surfaced the filtered URL, so its current Google-selected canonical is worth checking in Search Console. |
| Domain consolidation | The apex domain redirected to `www`. The original check found an indexable Vercel copy in public search results. A follow-up check on December 4 confirmed that `analytics-frontend-new.vercel.app` now returns HTTP 308 to the matching `www` URL. The homepage, basketball standings, and an SEC tournament odds URL passed. The SEC URL preserved both its conference and tracking parameters. The custom-domain root redirected to football win projections during the original audit. Since December 9 it redirects (307) to the basketball home page. |
| Game previews | The sitemap listed 18 previews for December 4 and 111 for December 5. The sampled previews had matchup-specific headings and canonicals. The frontend marks game URLs `noindex` after they are no longer upcoming. This gives each preview a short opportunity to attract search traffic. |
| Existing SEO features | The frontend defines page-specific titles and descriptions, canonical URLs, social metadata, and structured data on selected pages. The current-season pages use stable, seasonless URLs. Archive pages follow the existing `noindex` policy. |

[Robots file](https://www.jthomanalytics.com/robots.txt) · [Live sitemap](https://www.jthomanalytics.com/sitemap.xml) · [Bracketology](https://www.jthomanalytics.com/basketball/home/) · [NCAA tournament odds](https://www.jthomanalytics.com/basketball/ncaa-tourney/) · [CFP odds](https://www.jthomanalytics.com/football/cfp/) · [Basketball team directory](https://www.jthomanalytics.com/basketball/teams/) · [Vercel copy](https://analytics-frontend-new.vercel.app/basketball/standings/) · [Repository URL policy](decisions/url-policy.md)

### What Search Console showed in September

The recorded export covers June 26 through September 25, 2026. The figures describe that period. Current Google-selected canonicals, index coverage, and click trends require a fresh export.

| Measure | Historical result |
| --- | --- |
| Total web search performance | 182 clicks and 5,954 impressions |
| Football wins, home, what-if, and CFP page families | 127 clicks, including conference variants, or about 70% of all clicks |
| Team pages across both sports | 41 clicks and 3,789 impressions |
| Queries with evidence of demand | `cfp projections` had 16 clicks and 376 impressions. `cfp simulator` had 9 clicks and 55 impressions. `rutgers football standings` had 1 click and 259 impressions. |
| Sitemap coverage in the September snapshot | 109 sitemap URLs were absent from the indexed export, including 93 team pages. Some conference-filtered URLs appeared in search in place of their declared canonicals. |

The concentration in football supports protecting the existing projection and simulator URLs. The team-page impressions justify a targeted test on pages that already have visibility. The export period also favors football season, so use an equivalent point in the basketball season when making year-over-year comparisons. [September Search Console baseline](baselines/README.md#2026-09-27--search-console-before-step-6d-route-migration) · [Search Console Performance report](https://support.google.com/webmasters/answer/7576553)

## Prioritized recommendations

### 1. Monitor hostname consolidation after the redirect

The permanent redirect is live and verified on representative URLs. Confirm that the `www` sitemap is submitted and use URL Inspection to check Google’s selected canonical for a sample of priority pages. Monitor whether the old Vercel hostname drops out of search as crawlers revisit it. [Google’s canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

### 2. Improve the conference pages that already exist

Start with SEC, Big Ten, Big 12, and ACC men’s basketball. Use the existing conference tournament odds, seeding, and what-if URLs. Add a short server-rendered summary above the table with the current favorite, the closest seed race, and the next game that could change it. Show the projection timestamp and link directly to the relevant simulator and team pages. Cite the conference’s official schedule and tiebreaker rules where the summary uses them.

For football, use the same approach on championship scenarios and CFP paths when the race is active. For instance, show which remaining results clinch a berth and which teams need help. The existing SEC pages already give fans a place to go from the forecast to the simulator. [SEC basketball tournament odds](https://www.jthomanalytics.com/basketball/conf-tourney/?conf=SEC) · [SEC basketball what-if](https://www.jthomanalytics.com/basketball/whatif/?conf=SEC) · [SEC football what-if](https://www.jthomanalytics.com/football/whatif/?conf=SEC)

### 3. Turn team-page impressions into clicks

Use fresh Search Console query and landing-page data to select 10–20 teams with meaningful impressions and average positions around 5–20. Match each page’s title and opening summary to the queries where it already shows up. For basketball, show projected seed, bid odds, and the upcoming matchup with the largest effect on that outlook when the model supports the comparison. For football, feature projected wins, conference standing, or CFP odds according to what fans are searching for. Link these summaries back to the appropriate conference page or what-if tool. [Duke projections](https://www.jthomanalytics.com/basketball/team/Duke/) · [Search Console Performance report](https://support.google.com/webmasters/answer/7576553)

### 4. Publish a weekly update worth citing

Build a recurring **Bracketology Movers** page from saved projection snapshots. Each edition can show the biggest moves in bid odds and projected seeds, the results behind those changes, and the upcoming games most likely to matter. Apply the same format to the CFP race. Pair each update with a shareable chart and a direct source link that a beat writer, team newsletter, or fan community can point readers to.

Publish a standalone methodology page covering model inputs, simulation assumptions, update cadence, and available backtest results. Link it from projections and weekly updates. The seed ceiling and floor tool is a good example of an original analysis that has already drawn discussion in a fan community. [JThom seed projections](https://www.jthomanalytics.com/basketball/seed/) · [Fan discussion](https://www.reddit.com/r/CollegeBasketball/comments/1xcgzxk/202627_ncaa_seeding_ceilingfloor_now_available_at/)

### 5. Track previews and improve sitemap freshness

Measure game previews as their own group. Check how often they earn impressions or clicks before tip-off and how frequently Search Console reports expired URLs as soft 404s. Use those results to decide how much effort previews deserve relative to team and conference pages. Add sitemap `lastmod` values to durable projection pages when the data pipeline can provide a reliable timestamp for a meaningful update. [Google’s sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

## First sprint and measurement

1. Confirm the submitted `www` sitemap and Google-selected canonicals after the verified Vercel redirect.
2. Export the most recent 28 days of Search Console page and query data, with the preceding period and the same point last season where available. Record index coverage and inspect the canonical for priority URLs.
3. Ship the four basketball conference summaries and their links to team pages and simulators.
4. Over the following 28 days, track non-branded clicks, impressions, and CTR for the updated URLs. Review query-level position alongside CTR and account for the rise in search demand near tournament time. Use the results to pick the first batch of team pages.

The audit checked public responses and sampled pages. It did not have access to current Search Console, analytics, or real-user Core Web Vitals data. The historical figures are a reference point for the next measurement. [Search Console Performance report](https://support.google.com/webmasters/answer/7576553) · [Google’s Core Web Vitals guidance](https://developers.google.com/search/docs/appearance/core-web-vitals)
