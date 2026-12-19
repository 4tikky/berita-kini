# Phase E - article detail and local interactions

Approved baseline: `98b811ba75818bb4127384482958d91a20bd9bec`. Completed on 20 December 2026, Asia/Jakarta. Scope is detail resolution, responsive article UI, related/editorial news and browser-local comments. No deployment or Phase F work.

## 1. Executive summary

Replaced the article placeholder with a complete responsive detail experience: accessible breadcrumbs, genuine article heading/metadata, featured image, explicitly labeled API summary, original publisher link, editorial sidebar, related news and local comments/replies. Existing homepage/category behavior, normalized providers, design tokens and dependency versions are preserved. No full article body, author, caption, ranking statistic or fake production comment was introduced.

The ordinary app still uses live feeds. Deterministic article/comment scenarios are intercepted browser tests, separate from genuine API verification. Source identity remains recoverable from every valid article URL, including when RSS no longer contains the story. Official logo/banner artwork remains pending; reference images are never application assets.

## 2. Detail-page implementation

`NewsPage` validates identity before mounting a query. `ResolvedNewsPage` renders loading, found, unavailable and service-error states. `FoundArticle` composes existing `ArticleImage`, `ArticleMetadata`, `RankedNewsItem`, `NewsCard`, feedback and section-heading components with new `RelatedNews` and `LocalComments`. Shared header, footer, skip link and route-change focus remain intact.

Breadcrumb context uses a verified cached/fetched topic, otherwise Terbaru; a URL hint alone is not displayed as an article fact. The title is untruncated and wraps long words. Dates use Indonesian formatting in Asia/Jakarta and omit missing/invalid values. The featured image has a reserved responsive 855:536 slot, neutral failure region and title-based accessible alternative text. No caption or photographer credit is inferred. A source/rights note names only the verified news publisher.

The actual summary is rendered as React text, with an explicit summary-only explanation and prominent `Baca Artikel Lengkap` link to the canonical publisher URL. Missing summaries are disclosed. Valid loading/error/unavailable states also keep that source link. Invalid IDs render 404 without an API request. Document titles follow found article titles or resolution states and restore homepage/category/not-found titles on navigation.

## 3. Article resolution architecture

1. `decodeArticleId` validates publisher, HTTP source domain, canonical encoding and ID bounds.
2. `findCachedArticle` searches normalized feed caches, preferring a verified topic representation over a mixed/latest record. Feed data takes priority even if an earlier article query cached an unavailable result.
3. A cold miss uses `?category=` only if it is an approved CNN category. Invalid/unsupported hints and all CNBC topic hints use that publisher's verified latest feed. Topic-card links now carry the optional hint; identity and comment keys do not depend on it.
4. Resolution observes exactly one logical feed through existing `newsFeedOptions`. CNN retains its bounded primary/backup behavior; no category fan-out or scraping is performed. An empty/missing result returns `unavailable`; service failures now propagate to TanStack Query's separate error state instead of becoming false RSS expiry.
5. `articleOptions` uses the `newsKeys.article(id)` prefix plus the normalized lookup category. This separates hint-specific lookup outcomes without changing article identity. Five-minute freshness, 30-minute retention, no automatic retry/focus refetch, and an explicit article retry control remain bounded.

A short-lived `QueryObserver` shares existing/in-flight feed queries. Its lifetime follows the article-query abort signal. Removing the last observer cancels the request; canceling one article lookup does not abort another active feed consumer. Signal listeners/subscriptions are removed at settlement. A new article mounts independently, without previous-article placeholder data. Direct navigation, refresh and Back/Forward work without navigation state or localStorage identity.

A wrong but supported topic hint checks only that feed, not every possible feed. RSS retention is finite, and a recoverable source URL does not guarantee the article is still available in the chosen feed. Valid unavailable states explain that uncertainty and retain the source link.

## 4. Related-news algorithm

The found page observes its verified topic feed, or its publisher's latest feed when topic is unknown, using existing fresh/in-flight caches. It also reuses other normalized feeds already in memory, without initiating requests for all publishers/categories. Topic representations are preferred when duplicate identities exist; existing canonical deduplication and descending date ordering apply.

Both sidebar and related selections exclude the current ID and canonical source URL. Related stories prioritize the same known category, then the same publisher, then other cached recent stories, keeping recency within each tier and taking at most three. Sidebar selections take up to three recent alternatives and retain the explicit editorial/non-readership disclosure. Small collections remain small. Loading, empty and request-error UI is available; cached choices remain visible on failed updates. `Lihat Semua` links to the actual known category or Terbaru. No popularity or personalization claim is made.

## 5. Local comment architecture

The visible disclosure is: `Komentar disimpan di perangkat ini untuk keperluan demonstrasi.` No identities or personal details are collected: entries use a neutral A avatar and `Anda / Lokal`. Production starts with zero comments unless that browser has previously saved its own entries.

Storage key: `berita-kini:comments:v1:<stable-article-id>`. Envelope: `{ version: 1, articleId, comments }`; each root has `id`, trimmed `text`, actual ISO submission time and a one-level `replies` array. The reader validates version/article scope, entry types, nonempty trimmed 1-50 character text, valid timestamps, unique bounded IDs and reply structure before displaying anything. Native textarea maxlength/counters and validation use JavaScript UTF-16 code units, consistent with HTML maxlength. No remote HTML is rendered.

Comments and replies support submission, cancellation, persistence across refresh and deliberate native confirmation before deletion. Deleting a root also removes its replies; deleting one reply preserves siblings. Reply cancellation/submission returns focus to its opener; deletion returns focus to the composer. Counts derive from local entries/replies. Root pagination defaults to five, with 5/10/20 selectors and actual result bounds; replies remain attached to their parent. Page bounds clamp after deletion.

Malformed JSON/unsupported schemas are not overwritten silently: the composer is blocked until a confirmed reset of only that article's corrupt key. Denied storage and write/quota errors switch to explicitly disclosed memory-only operation for the current page; the UI never claims persistence in that mode. There is no silent eviction. Defensive limits are 500 root comments, 100 replies per root and 500,000 serialized characters; bounds are validated and communicated if reached.

Storage is origin/browser local, not shared between visitors, authenticated or synced. Multiple tabs do not merge simultaneous edits; the last write can win. Clearing site storage removes comments. A storage failure can lose session-only changes on reload, as the visible feedback explains. No comment request, backend, seeded thread or external avatar service was added.

## 6. Responsive and visual comparison

Inspected the original 1440x3672 detail export, Home, color/type sheets and relevant input/button/pagination references. Existing Figma access was denied in Phase A and has not been retried without an access change; local exports remain the approved visual evidence. Measurements below describe raster/browser pixels, not verified Figma layer properties.

| Feature                 | Reference/raster target         | Initial implementation     | Refined implementation         |
| ----------------------- | ------------------------------- | -------------------------- | ------------------------------ |
| Container               | x=72, width 1296                | same                       | same                           |
| Article / sidebar / gap | about 855 / 419 / 22            | 853.66 / 418.34 / 24       | 855 / 419 / 22                 |
| Article title           | about 36 px, three sample lines | 36/45 estimate             | retained; untruncated          |
| Featured image          | x=72, y=545, 855x536            | y=561, 853.66x535.16       | y=545, 855x536                 |
| Breadcrumb              | roughly y=176 visible text      | line box y=170, 14 px text | line box y=170, 18/26 text     |
| Comment textarea        | x=168, 735x166                  | x=144, 781.66x150          | x=168, 735x166                 |
| Related cards           | three within article column     | three, 36 px gaps          | retained; 261 px image slots   |
| Footer                  | follows actual page content     | dynamic                    | retained; 450 px shared footer |

The visual refinement corrected column ratios/gap, breadcrumb sizing, featured-image offset, composer alignment, label presentation and textarea specificity. The composer retains accessible hidden labels and one announced validation message. Title 36/45, 16 px image radius, spacing and mobile behavior are implementation estimates informed by the exports, not new verified tokens. Printed Inter/palette tokens remain unchanged.

At 1440/1280 the page has article/sidebar columns. Below 1100 it stacks the sidebar after the main article/comments/related content. Three sidebar cards form a row at tablet widths and horizontal rows on phones. Related cards use three columns on desktop/tablet, two below 768, one below 480. Mobile title uses 28/36, smaller avatars and bounded single-level indentation. These are documented assumptions because no mobile detail frame was supplied. All six requested widths pass overflow checks.

The empty-comment structural test page ends around 3176 px, versus the reference's 3672 px. Genuine live content and local threads naturally change height. The API's short summary replaces the reference's full body; no fictional paragraphs or artificial full-body height were inserted. Added publisher/summary/local-storage/editorial disclosures are deliberate functional differences. Pending brand assets remain labeled, and all dynamic photos stay API-supplied.

Local evidence in `.local/phase-e/` includes `detail-structural-initial.png`, `detail-structural-final.png`, six `detail-<width>-final.png` captures, `comparison-initial.png` / `comparison-final.png`, comment submission/reply/persistence, loading/unavailable/error/retry/missing-image captures and production-prefixed equivalents. Comparisons contain private reference pixels and remain ignored/local.

## 7. Real API verification

A separate production-preview Edge run made **five real requests**, all HTTP 200: CNN latest and CNBC latest for the homepage, CNN latest on a cold detail refresh, CNN national for category navigation, and CNN national on a hinted cold detail refresh. Cached article clicks did not trigger duplicate feed requests. Genuine titles, summaries, remote photos and original publisher links rendered. The cold source URL stayed correct, the category hint survived refresh, and production comments started empty.

Live desktop/mobile detail captures are `production-detail-live-1440.png` and `production-detail-live-390.png`. The local `live-results-final.json` records timestamp, statuses and verification groups without saving raw API bodies. These limited results are snapshots, not service guarantees. Intercepted failures and synthetic comment strings are separate automated evidence and are never described as live news or real upstream outages.

## 8. Test results

- Type checking, zero-warning lint, formatting, unit tests, static build and build-privacy assertions pass.
- **91 unit tests in nine files**: all Phase D regression areas retained, with lookup failure expectations updated to the required error/unavailable distinction. New coverage includes hint validation, topic cache preference, bounded cold lookup, independent/shared cancellation, related exclusion/deduplication, versioned comment validation, trimming/timestamps, replies and deletion.
- Original homepage visual/interaction suite: **12 groups**, including six widths. Phase D feed/category suites: **10 development groups / 11 production groups**. Placeholder-specific article assertions now target the actual detail page; fixture article navigation remains explicitly labeled and development-only.
- Phase E detail suites: **10 groups in development and 10 in production**, including cold/direct navigation, source accuracy, safe summary/comment text, zero seeds, reply/cancel/focus, persistence/isolation, Back/Forward, pagination/deletion, corrupt/denied/quota storage, all six widths, expired versus service-error states, explicit retry, cached availability recovery, missing fields and route races.
- Production build: **126 modules**, JS **338.40 kB / 106.16 kB gzip**, CSS **113.89 kB / 21.39 kB gzip**. No dependency or lockfile change.
- Build assertions reject private-reference markers and representative homepage/detail/comment-test fixture strings. All 23 reference originals still match the original hash inventory and remain untracked. Production fixture controls do not activate test content; development reference access remains HTTP 403.

Browser suites use installed Edge 159.0.4402.55 via Playwright. Initial tests exposed outgoing-route selector races; the final detail wait checks that the rendered article identity matches the URL before inspecting per-article state. An added cache-recovery scenario found a real unavailable-cache priority issue, which was fixed by checking feed caches first in presentation. The scenario uses a newly loaded feed rather than assuming a fresh empty feed will re-fetch inside its five-minute freshness period. Final results, including errors/widths/geometry, remain in ignored `mocked-results-final.json` and `preview-results-final.json`.

## 9. Remaining limitations

Only summaries are available; full text, authors/captions and permanent article storage are not supplied by either API. Cold links may miss finite RSS retention, and wrong-but-supported hints are not exhaustively searched. The validated publisher link remains available in those cases. Editorial selections are heuristic and related choices depend on available cached/context feeds.

Comments are a device-local demonstration with the storage limitations above, not a public discussion system. Correct official Berita Kini artwork and campaign assets remain unresolved. Photo URLs may expire/fail and publisher content rights remain with their owners. Static hosted direct-route behavior is still unverified because deployment is explicitly deferred.

## 10. Phase F readiness

Detail resolution, responsive presentation and local interactivity are ready for review. No deployment, submission, final UX refinement or unrelated feature has been started. Requested commit: `feat: implement article detail and local comment interactions`; staged/privacy review precedes commit and push to main, with the resulting SHA reported separately.

**Stopped after Phase E pending review and approval.**
