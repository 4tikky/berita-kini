# Phase D — live feeds and category navigation

Approved baseline: `7620666135b89fd77aa504a51c919ef2e098cb80`. Verification completed on 20 December 2026, Asia/Jakarta. Scope ends at live feeds/category navigation; full detail and deployment remain deferred.

## 1. Executive summary

The ordinary development and production homepage now loads actual CNN Indonesia and CNBC Indonesia news. All eight category routes are functional. The existing design tokens, responsive shell, cards, carousels, search and eight-item pagination are retained. No dependency, publisher, proxy, backend or deployment was added. Successful articles remain usable when another publisher is pending or fails.

Deterministic fixtures require explicit development-only `?fixture=1`. Production strips their import and ignores fixture controls. An API failure never substitutes test content. Official Berita Kini logo variants and Malang Mbois artwork remain pending. Local reference originals stay private and unchanged.

## 2. Live API integration architecture

`useNewsCollection` uses concurrent TanStack `useQueries` with the existing `newsFeedOptions`, keys, adapters, HTTP normalization, cancellation and timeout handling. Homepage and Terbaru observe the same CNN/CNBC latest query keys. Topic pages request only their CNN topic key. Initial homepage requests never fan out across categories.

`LiveHomepage` connects collection state to presentation-only `HomepageView`, which now accepts distinct headline, editorial and recommendation collections. `FeedAvailability` explains individual publisher status, backup use, background updates and targeted retry. `CategoryPage` composes the same container, card grid, feedback and pagination components.

Five-minute freshness, 30-minute in-memory retention, no automatic retries and no window-focus refetch remain unchanged. The query signal reaches the existing HTTP abort controller. On navigation, unobserved pending queries cancel; no previous-category placeholder data is passed to a new category. React Strict Mode can start/cancel/restart development requests; the production check confirms one initial request per publisher, without a retry loop.

## 3. Provider aggregation strategy

`aggregateArticles` accepts independently available successful/cached feed arrays. It sorts valid publication timestamps descending, puts null/invalid dates last, then compares stable article IDs by code-unit order. An exact serialized-record tie-breaker makes duplicate selection independent of response arrival order. It deduplicates by canonical source URL, using the existing tracking/fragment removal and query normalization, and retains the first sorted record. Inputs remain unchanged. Different publisher URLs about the same event are separate stories; there is no speculative semantic deduplication.

A nonempty successful collection renders immediately even while another query is pending/erroring. With no articles, pending requests show loading; otherwise any successful feed establishes valid emptiness, and no successful feed establishes total failure. Publisher/source/date/topic values remain grounded in the requested feed and normalized response. Latest feeds do not infer category from titles.

## 4. Editorial selection algorithm

1. Recommendations use the entire canonical-deduplicated, date-sorted collection, with no personalization.
2. Headline candidates are the latest 20 available articles. Each earns one presentation point for an image URL and one for a trimmed summary of at least 40 characters. Sort by those points descending, preserving aggregate recency/order within each tier; take up to five.
3. If two publishers exist but the chosen headline set contains only one, replace its last slot with the best alternative publisher candidate in that window. If none exists there, use that publisher's newest article from the full collection. This diversity exception may include an older story.
4. Editorial selections take up to three newest stories outside the headline set. If too few alternatives exist, fill from the headline set without repeating an item inside the editorial section.

The 20-story window, 40-character threshold and presentation points are implementation heuristics, not significance, popularity or readership measurements. Image URL presence cannot guarantee a loadable photo. “Pilihan editorial · Bukan peringkat pembaca” remains visible. Selection is deterministic for an identical normalized collection; fresh upstream data can change it.

## 5. Category routing and behavior

| Route suffix    | Primary CNN path                           | Backup CNN path             |
| --------------- | ------------------------------------------ | --------------------------- |
| `terbaru`       | `/api/cnn-news` plus CNBC `/api/cnbc-news` | `/cnn/terbaru` for CNN only |
| `nasional`      | `/api/cnn-news/nasional`                   | `/cnn/nasional`             |
| `internasional` | `/api/cnn-news/internasional`              | `/cnn/internasional`        |
| `ekonomi`       | `/api/cnn-news/ekonomi`                    | `/cnn/ekonomi`              |
| `olahraga`      | `/api/cnn-news/olahraga`                   | `/cnn/olahraga`             |
| `teknologi`     | `/api/cnn-news/teknologi`                  | `/cnn/teknologi`            |
| `hiburan`       | `/api/cnn-news/hiburan`                    | `/cnn/hiburan`              |
| `gaya-hidup`    | `/api/cnn-news/gaya-hidup`                 | `/cnn/gayaHidup`            |

Each is under `/category/`. Unknown categories show 404 without requesting feeds. CNBC topic routes remain unsupported. Category heading, breadcrumb, publisher status, search, cards and result bounds form a reusable page. No category Figma frame was supplied: its 48 px desktop/32 px mobile top inset, breadcrumb and heading arrangement are implementation decisions derived from the approved homepage. Desktop uses four columns, tablet two, phones one, preserving the existing thresholds.

## 6. Search and pagination behavior

Search filters all available normalized titles case-insensitively with Indonesian locale casing and trimmed input. It does not request server search or claim archive-wide coverage. Eight results per page and all totals derive from filtered records. `q` and `page` URL parameters survive refresh and sharing. Typing/clearing replaces the current history entry and removes `page`; page changes push history entries, supporting Back/Forward. Internal category links omit the old query parameters, resetting both search and page.

Invalid/nonpositive pages use page one. Out-of-range pages clamp to actual bounds whenever data shrinks; the displayed page, cards and controls agree, although the originally requested URL value can remain until the next page action. A malformed/unsupported category cannot display the previous category's data. Active navigation, mobile Escape/focus return, skip links and route-change focus remain intact.

## 7. Partial-failure and recovery behavior

Both directions of partial failure are tested. CNN failure leaves CNBC usable and vice versa. Healthy publishers are not re-fetched by the failing publisher's retry button. Buttons disable during their request. Cached successful data stays visible on a failed background update, with an explicit stale-data message. Background fetching is announced without blanking the collection.

CNN preserves its existing one-primary/one-backup sequence for network, timeout, schema and HTTP 5xx errors; no fallback on cancellation, valid emptiness or HTTP 4xx/429. Lifestyle spelling stays case-sensitive. CNBC has no invented backup. A request times out after 15 seconds; a CNN primary-plus-backup sequence can take about 30 seconds. No aggressive automatic retry or polling is enabled. Total failure displays an error and individual retry controls; valid empty responses and no search matches have separate honest states. Visitor feedback does not expose stacks or raw diagnostics.

## 8. Actual API verification results

Separate real-network Edge verification ran against the built production preview. All ten limited requests returned HTTP 200: CNN latest, CNBC latest, seven CNN topics and backup `/cnn/gayaHidup`. Latest aggregation displayed **200** normalized/deduplicated articles; Terbaru reused that cache. Six topics displayed **100** each; lifestyle displayed **10** in the final snapshot (100 in the earlier run). The separate backup lifestyle request returned **100** posts. These are finite, changing feed sizes, not archive totals. The browser read the API responses directly under CORS; no proxy or intercepted responses were used in this run.

Real search, pagination, desktop/mobile homepage and category screenshots were captured. All six homepage widths (1440/1280/1024/768/390/360) passed overflow checks. The final live result stores timestamps, statuses, counts and sample image-load outcomes in ignored `.local/phase-d/live-results.json`. Results are snapshots, not availability guarantees. Initial sandboxed network execution could not finish; approved network access enabled the actual-browser check. An initial category assertion read the outgoing page before React committed the route; waiting for the new category heading corrected the test synchronization. No upstream outage was inferred from either test issue.

## 9. Regression test results

- Type checking, ESLint with zero warnings, Prettier, unit tests and static production build passed.
- **66 unit tests across seven files** preserve the original 40 and add aggregation/order/date edge cases, diversity/small collections, partial/empty/total states, all eight primary/backup mappings, retained background cache, explicit retry and bounded article lookup.
- The original Phase C fixture/browser suite passed **12 check groups** across six widths; fixtures now opt in with `fixture=1`.
- Phase D intercepted development checks passed **10 groups**; production checks passed **11 groups**. They cover two-query concurrency, canonical deduplication, both partial failures/retries, fallback, 429/no loops, loading/empty/total failure, eight category mappings/refresh, cancellation, URL history/search/clamping, validated article navigation, broken images and safe text.
- Production fixture parameters cannot activate fixture content. Build assertions reject original fixture and intercepted-test markers. Private reference HTTP access remains 403.
- Build: 119 modules; JS **324.61 kB / 102.28 kB gzip**, CSS **106.88 kB / 20.24 kB gzip**. No dependencies changed.

Intercepted regression scenarios are simulated and are not represented as live outages. Evidence is split into `mocked-results.json`, `preview-results.json` and `live-results.json`. Initial test-only ES2023 array usage was corrected to match the existing TypeScript target. All reported results refer to final runs.

## 10. Visual verification findings

Live titles and photographs fit the retained headline/card aspect ratios and responsive grid. Summaries remain four-line clamped; card titles remain three-line clamped. Dates are omitted when missing/invalid, and mixed/latest topics remain unknown. Publisher attribution now appears on every headline/card/editorial item, including known-topic cards; wrapping and a reserved metadata height accommodate the extra field. Publisher rights are stated above the feed. Article links retain canonical source identity and expose the original publisher URL through the deferred-detail route. Remote strings render as React text, never trusted HTML; image failure uses the existing neutral reserved slot.

The source/status panel above the homepage and the added headline publisher line introduce deliberate vertical space compared with Phase C. No printed color/type token, image ratio, nav category, grid breakpoint or brand artwork was changed. Different live titles naturally change headline wrapping. Category layout is derived, not claimed as an exact Figma match. Screenshot capture scrolls to load lazy images and returns to the top before capturing, avoiding misleading blank offscreen image slots or a mid-page sticky header.

Evidence under ignored `.local/phase-d/`: `production-homepage-live-1440.png`, `production-homepage-live-390.png`, `production-category-live-1440.png`, `production-category-live-390.png`, `production-search-live.png`, `production-pagination-live.png`; intercepted `loading-mocked.png`, `partial-failure-mocked.png`, `complete-failure-mocked.png`, `missing-image-mocked.png` and production-prefixed counterparts. No reference image/raw API payload is committed. Original reference hashes remain matched against the 23-file audit inventory.

## 11. Remaining limitations

Feeds provide summaries rather than full bodies, authors, captions, popularity or archive pagination. Search covers only fetched records. No inferred facts, fabricated full text, scraping, comments backend or remote newsletter service was introduced. Publisher photos remain remote and can expire or fail; ownership is not transferred to Berita Kini. Official logo/banner assets and final content-use review remain unresolved before public release.

The cache is in memory and finite. `findCachedArticle` checks normalized cached feeds by stable identity. Prepared `lookupArticle` validates the ID, checks those caches, then makes at most one latest query for that publisher on a miss. It returns found/unavailable/invalid without category fan-out. The current article placeholder reads cache only and always retains a validated source link on a cold valid route; it does not claim the source URL guarantees current RSS availability. An old topic-only story may not occur in latest feeds. The helper does not create permanent article storage.

## 12. Phase E readiness

Live homepage, category queries, reusable UI states and article identity/lookup foundation are ready for review. Phase E can implement a truthful summary-based detail view using cached/available data and the validated original-source fallback. No full detail layout, persistent comments, additional creative feature or deployment has been implemented here.

Requested commit: `feat: integrate live news feeds and category navigation`. Staged-file/privacy review precedes commit and push to `main`; delivery records the resulting SHA. **Stopped after Phase D pending review and approval.**
