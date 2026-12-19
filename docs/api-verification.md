# Live API verification — Phase B

Verified from the local Windows machine on **19 December 2026, Asia/Jakarta**, before implementing the adapters. Internet requests required the command sandbox's approved network escalation; initial unprivileged Python access failed with WinError 10013. That environment restriction was not treated as an API outage. TLS verification remained enabled.

Evidence: [per-endpoint measurements](api-results.json), [browser measurements](browser-results.json), and reproducible `scripts/verify-api.py` / `scripts/browser-smoke.mjs`. Raw payloads are kept only in ignored `references/.audit/api/`. Results are snapshots, not uptime guarantees.

## Documentation versus verified routes

Inspected the current official [primary README](https://github.com/satyawikananda/berita-indo-api) and its linked route catalog, and the supplied [backup README](https://github.com/renomureza/api-berita-indonesia). The primary documents `/api/cnn-news` plus category routes; the backup documents `/cnn/:category`. The backup README's lowercase `gayahidup` returns 404. Its **live root catalog** lists camel-case `/cnn/gayaHidup`, which returned 200. These are distinct route spellings; the verified adapter uses the latter.

## Local HTTP measurements

One sequential GET per listed endpoint, with `Origin: http://localhost:5173`, `Accept: application/json`, a 12-second socket timeout, no automatic retries, and 300 ms pacing in the main batch. Wall timings include connection and response reading. A socket timeout is not a strict end-to-end time budget; browser/application requests use a 15-second abort timer. Additional targeted requests checked the corrected route and root catalog. Source timestamps are in the JSON evidence in UTC, with local audit time UTC+7.

| Exact URL                                                           | HTTP | Time, ms | Articles    |
| ------------------------------------------------------------------- | ---- | -------- | ----------- |
| https://berita-indo-api-next.vercel.app/api/cnn-news                | 200  | 692      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/nasional       | 200  | 438      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/internasional  | 200  | 949      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/ekonomi        | 200  | 492      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/olahraga       | 200  | 449      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/teknologi      | 200  | 506      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/hiburan        | 200  | 936      | 100         |
| https://berita-indo-api-next.vercel.app/api/cnn-news/gaya-hidup     | 200  | 716      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/terbaru            | 200  | 12000    | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/nasional           | 200  | 236      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/internasional      | 200  | 266      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/ekonomi            | 200  | 220      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/olahraga           | 200  | 479      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/teknologi          | 200  | 221      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/hiburan            | 200  | 274      | 100         |
| https://api-berita-indonesia-iota.vercel.app/cnn/gayahidup          | 404  | 177      | 0           |
| https://berita-indo-api-next.vercel.app/api/cnbc-news               | 200  | 816      | 100         |
| https://api-berita-indonesia-iota.vercel.app/antara/terbaru         | 200  | 237      | 50          |
| https://berita-indo-api-next.vercel.app/api/cnn-news/not-a-category | 400  | 686      | 0           |
| https://api-berita-indonesia-iota.vercel.app/cnn/not-a-category     | 404  | 154      | 0           |
| https://api-berita-indonesia-iota.vercel.app/cnn/gayaHidup          | 200  | 12136    | 100         |
| https://api-berita-indonesia-iota.vercel.app/                       | 200  | 459      | 0 (catalog) |

All eight required categories are verified on primary CNN and, with the corrected lifestyle spelling, backup CNN. Primary **CNN Indonesia + CNBC Indonesia** are recommended publishers for the first integration. Only CNBC latest was verified; no untested cross-publisher category mapping is enabled. Backup Antara latest is a verified third publisher candidate, not an implemented adapter. Automatic fallback preserves the publisher rather than silently substituting Antara for CNN.

## Response contracts and fields

Every successful endpoint's schema and nonempty field counts are recorded individually in `api-results.json`.

| Contract                                  | Envelope                                                                                        | Article shape                                                           | Observed coverage                                                          |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Primary CNN all/category and CNBC latest  | `{ messages?: string, message?: string, total: number, data: Article[] }`                       | `title`, `link`, `contentSnippet`, `isoDate`, `image: { small, large }` | Each article-level key present/nonempty in all 100 records per tested feed |
| Backup CNN all/category and Antara latest | `{ success: true, message: null, data: { link, description, title, image, posts: Article[] } }` | `link`, `title`, `pubDate`, `description`, `thumbnail`                  | Each key present/nonempty in all 100 CNN records or 50 Antara records      |

The adapter **requires title and a valid publisher source URL** to keep a record. Description, publication date and image are optional in the normalized model despite full presence in these snapshots. Envelope validation fails loudly on schema drift. Both date fields were ISO 8601 UTC strings such as `2026-12-19T12:45:08.000Z`; valid values are normalized to ISO and displayed in Asia/Jakarta. No current date or placeholder date is injected for missing/invalid values.

Primary uses `image.large` then `image.small`; backup uses `thumbnail`. Sample image URLs and coverage are recorded per endpoint. URL presence is not a guarantee that every remote image remains loadable. The missing-image strategy is a neutral, labeled image-unavailable region in a future news card, including runtime `onError`; no random or screenshot-derived replacement photo. No card/image component is required yet in Phase B.

Neither successful schema contains full article body, author, caption, popularity count or view ranking. `contentSnippet`/`description` are summaries, not full text. `NewsArticle.contentAvailability` is `summary-only`. Summary strings render as text; no remote HTML is trusted. Source attribution is CNN/CNBC from the explicitly requested publisher and validated source domain. Mixed/latest feeds have no inferred topic (`category: null`); a topic-specific request records its feed category rather than extracting facts from the title.

Counts are returned feed sizes, not total news archive counts. Eight-item client pagination must derive its totals after normalization, deduplication and filtering. There is no verified archive paging, full-text detail endpoint, ranking API, comment service or newsletter endpoint. The primary README documents title search, but server search was not separately verified; Phase B does not depend on it.

## CORS and failure behavior

Local HTTP responses from both origins contained `Access-Control-Allow-Origin: *`. Primary additionally returned `Access-Control-Allow-Headers: Content-Type, Authorization` and `Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS`. Backup GET responses did not expose those two headers. These are reported response headers, not an application permission to use write methods. Requests use GET without credentials or custom authorization; no preflight was needed. Browser-readable headers need not include ACAO because it is not exposed to page JavaScript; raw local headers are captured separately.

An invalid primary category returned HTTP 400 with `{ "message": "Something error" }`. Invalid backup/lowercase lifestyle returned HTTP 404 with `{ "data": null, "message": "Not found", "success": false }`. The app classifies HTTP, timeout, network, malformed-schema, unsupported-category and cancellation errors. Unit tests cover hanging fetch aborts, malformed JSON, network errors and fallback boundaries; those cases are simulated deliberately rather than claimed as observed upstream outages.

Browser verification is performed from the actual Vite origin `http://127.0.0.1:5173` using installed Edge through Playwright. It fetches the 21 tested feed/error URLs sequentially, reads JSON under CORS, and runs the real TypeScript adapters against successful CNN/CNBC payloads. The separate root catalog is omitted from browser feed checks. Browser outcomes and independent response times are retained in `browser-results.json`; final counts and any failures are summarized in the Phase B report.

## Prepared API architecture

- `NewsArticle` keeps real title/source, nullable summary/image/date, publisher, provider, feed topic and summary-only availability. It has no invented full-body or popularity field.
- Primary and backup adapters independently validate their different envelopes, skip unusable records and deduplicate canonical identities. An entirely invalid nonempty feed becomes a schema error; a legitimate empty array stays empty.
- Article identity is reversible `<publisher>.<base64url(canonical-source-url)>`, independent of API provider and title/date. Tracking parameters and fragments are removed; meaningful query parameters remain. No hash/collision scheme is used. The decoder rejects malformed IDs, unrelated domains and non-HTTP URLs.
- Direct article routes can recover a source URL without navigation state or local storage. A later resolver must re-fetch the appropriate feed, look up the identity, and provide an honest unavailable/source-link state for expired RSS entries. Recoverable identity is not a guarantee of permanent API article availability.
- A request has a 15-second abort timer, combines caller cancellation, omits credentials, and clears timer/listener resources. CNN tries primary once, then backup once for network, timeout, schema or HTTP 5xx failures. It does not fall back on cancellation, valid emptiness or HTTP 4xx. Fallback has a worst-case approximate 30-second request budget and reports `usedFallback`.
- CNBC latest has primary support only; unverified topic mappings are rejected. No silent publisher switch or mock-data fallback exists.
- Query keys are `['news','feed',publisher,category]` and reserved `['news','article',id]`. Feed query options use 5-minute freshness, 30-minute garbage collection, no automatic retry and no focus refetch. In-memory caching is not durable article storage. Service code is prepared but is not connected to a finished homepage.

No alternative service is needed: both supplied APIs work with the case correction. Remaining limits concern full text, ranking, image availability, RSS retention, source terms, and variable latency rather than a blocking feed outage.

## Phase D integration follow-up

The homepage now concurrently observes the existing CNN/CNBC latest query options. All eight category pages use approved mappings; Terbaru reuses latest caches and topics use only CNN. A limited production-browser live check returned HTTP 200 for the two latest feeds, seven CNN topics and case-sensitive backup lifestyle endpoint: 200 aggregate latest records, 100 for six topics, 10 for lifestyle in the final snapshot, and 100 backup posts. Failure scenarios are separately intercepted regression tests, not real outages. See [Phase D report](phase-d-report.md) for current architecture/results and `.local/phase-d/` for private timestamped evidence. Original Phase B measurements above remain historical, not current service guarantees.

## Phase E detail verification

A separate production-preview browser run made five genuine HTTP 200 requests while navigating homepage-to-detail, refreshing a latest article, and navigating/refreshing a hinted national article. Existing caches serve clicks; cold resolution checks only the validated hinted or publisher-latest feed, with the existing CNN fallback. Service errors now propagate separately from a valid feed missing an article. No full-body endpoint or scraping was added. See [Phase E report](phase-e-report.md) and local `.local/phase-e/live-results-final.json`; intercepted storage/failure tests remain separate from live verification.
