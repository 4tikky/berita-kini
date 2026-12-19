# Phase F/G — final UI polish and release QA

Verified on **20 December 2026, Asia/Jakarta**, against approved Phase E baseline `39e186861118fddcdd701d2fa6ffbfc7acf7b469`. The technical-test PDF, Phase A–E reports and design documentation informed this phase. No deployment or assessment submission was performed.

## 1. Executive summary

Integrated the user-approved original text brand and editorial banner, removed obsolete public placeholders, repaired comment-save validation and a route-focus scroll jump, reduced icon delivery cost and completed responsive, functional, accessibility and production performance checks. Existing React/TypeScript/Vite/Router/Query architecture and all 91 prior unit regressions are retained; five new storage regressions bring the total to **96**.

The app is ready for Phase H review, with explicit limitations: official assets remain unavailable but approved substitutes are integrated; publisher content/photo reuse permission is unresolved; mobile performance does not consistently meet the internal 90 target; hosted routing/CORS remain untested until deployment. These are not claims of pixel-perfect fidelity, accessibility certification or a production service guarantee.

## 2. Asset resolution status

The 23 reference originals, production assets and source assets contained no individually usable official Berita Kini blue/dark logo, white logo or Malang Mbois campaign export. The unrelated East Java portal logo was excluded. No graphics were extracted from page screenshots.

The user explicitly approved **“the text wordmark and original editorial banner shown”** in `.local/phase-fg/asset-proposal.png` before integration/commit. The header uses dark text/blue accent, the scrolled header dark text and footer white text. The banner is original CSS artwork labeled “Banner editorial independen Berita Kini.” Its Terbaru link works; it makes no Malang campaign claim. The original BK favicon follows that wordmark treatment.

| Asset                                                                  | Final status                                                                              |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Official blue/dark and white logo                                      | Missing; approved text substitute integrated                                              |
| Official Malang Mbois artwork                                          | Missing; approved independent editorial banner integrated                                 |
| Individual exports still needed if official branding is later required | Two authorized logo SVG variants and one authorized campaign image, including usage terms |
| Inter Latin variable font                                              | Self-hosted; OFL notice retained                                                          |
| Bootstrap Icons 1.13.2                                                 | Original package SVGs for 12 used icons; MIT notice retained                              |
| News photos                                                            | Remote publisher URLs only; no copied photo assets; public reuse rights unresolved        |

Approval settles the substitute-artwork presentation decision. It does not establish publisher-content or original-design redistribution rights.

## 3. Final visual audit

The Figma file was inaccessible in Phase A; no new access change was supplied, so it was not retried. The local Home, Home–Scroll, detail, Colors, Typography and component exports remain the visual evidence. Printed tokens are preserved; layer geometry cannot be verified from raster exports. Private side-by-side comparisons at native 1440 px are `.local/phase-fg/comparison-home.png`, `comparison-scrolled.png` and `comparison-detail.png`.

| Area                          | Verified result / intentional departure                                                                                                                                                                                                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Container/header              | At 1440: 1296 px container with 72 px side insets; header 106 px. Nine functional navigation destinations follow the approved category mapping rather than inconsistent export menus.                                                                                                        |
| Hero                          | Image at x=732, y=178, width=636, height≈417; preserved 637:418 ratio. Genuine titles/summary lengths and explicit publisher attribution change text height.                                                                                                                                 |
| Cards/popular/recommendations | Four desktop columns, 276×198 image slots, 64 px column gaps; three popular items with editorial disclosure. Link clamping prevents title hit boxes from entering metadata.                                                                                                                  |
| Search/pagination             | Existing search geometry and eight-item pages retained; actual totals replace sample totals. Visible previous/next labels are now Indonesian and match accessible names.                                                                                                                     |
| Promotion                     | Approved original art, 1296 px desktop width and about 450 px height. Reference campaign is 408 px tall; independent disclosure and content explain the intentional difference. No phantom multi-slide indicators.                                                                           |
| Detail/sidebar                | 855/419 px columns with 22 px gap; featured image 855×536. Title wraps according to actual API content. Existing 36/45 estimated title scale and comment form geometry retained.                                                                                                             |
| Article/comment content       | Real short summaries replace unavailable full-body prose; no author/caption is invented. Empty local comments replace screenshot conversations. Full page height therefore differs materially from the reference.                                                                            |
| Footer                        | 450 px desktop region retained. Original wordmark, working category/source links and newsletter disclosure replace absent official assets and unsupported social/help controls.                                                                                                              |
| Color/type/radius             | Printed design tokens, self-hosted Inter, existing image/control radii retained. The baseline lacked the blue scrolled background despite changing its text state; the primary-500 background is now restored and asserted in browser checks. Dark text remains an accessibility adaptation. |

Desktop/scrolled/mobile live captures and deterministic long-title/missing-field/failure captures are stored locally. The phone presentation was visually inspected at native-width crops. No mobile Figma frame was supplied; breakpoints and stacking remain documented implementation adaptations.

## 4. Responsive verification

`npm run test:release` checks **112 combinations**: 16 page/state cases at **1920, 1440, 1280, 1024, 768, 390 and 360 px**. Cases cover homepage, all eight categories, available detail, 404, detail with missing summary/image/date, unavailable detail, detail service error, homepage error and empty homepage. No horizontal page overflow or uncaught page errors occurred; each case has one main landmark and one main h1.

Recommendation columns are four at 1920/1440/1280, two at 1024/768 and one at 390/360. Detail columns are two at 1920/1440/1280 and one at narrower widths. Existing browser suites additionally exercise loading/partial feeds, missing and broken images, comment/reply controls and appropriate grid changes. Release evidence includes desktop/mobile homepage, category/detail, scrolled header and representative error/unavailable/404 states under `.local/phase-fg/`.

Mobile menu Enter/Escape/focus return, skip-link activation, banner destination/refresh and reduced-motion preference were verified. Browser history, search/page URLs, carousel boundaries, direct routes, comments/replies/deletion and newsletter validation are covered by the retained suites. These are Edge emulations, not a physical-device or cross-browser matrix.

## 5. UX and bug fixes

- **Comment validation:** previously serialization/schema/size exceptions were caught alongside localStorage exceptions, allowing invalid updates to enter memory state. `saveComments` now validates before the storage catch and in memory-only sessions. Only actual storage-write failure degrades to memory. Invalid updates retain existing comments and show a distinct message; browser checks also exercise near-limit persistent and quota-degraded memory sessions, preserving the draft, counts and stored data after rejection; storage denial/quota/corrupt-data disclosures remain.
- **Route focus:** focusing main after `scrollTo(0,0)` could scroll the document down by the header height. `focus({ preventScroll: true })` retains route focus and the intended top position. A browser regression checks both focus and scroll position.
- **Provider status:** successful-source diagnostics no longer occupy the normal layout. Pending/background announcements remain assistive, with visible skeletons; genuine failures, backup use and empty feeds stay visible. Targeted retry remains independent of healthy sources.
- **Header layout:** the slow mobile trace identified the initial `window.scrollY` sample as a forced-reflow source. A 24 px document marker and IntersectionObserver now toggle the same scrolled treatment without synchronous scroll geometry reads or per-scroll state sampling. Existing sticky-header/menu tests cover the behavior.
- **Scrolled visual state:** restored the missing primary-500 header background confirmed by the side-by-side export comparison. Browser assertions check the computed color after scrolling, rather than just the class name.
- **Public cleanup:** removed broken-brand symbols, pending campaign labels, fake social/help controls and “All Rights Reserved” copy. Source attribution, editorial/summary/local-comment/newsletter limitations remain explicit.
- **Accessibility:** Indonesian pagination labels now contain the visible text; card/ranked title links own their clamp/hit box; category targets have at least 24 px height.
- **Reproducibility:** `npm ci` exposed missing optional `@emnapi/wasi-threads@1.2.3` and `tslib@2.9.1` entries. The lockfile now includes registry integrity metadata for those transitive dependencies; no declared dependency or existing pin was upgraded. Clean install succeeds. Windows Vite processes were stopped to release the native CSS DLL before install.

Technical review found the existing request ownership/cancellation, shared query keys, five-minute freshness, stale-data handling, bounded cold lookup and distinct RSS-expiry/service-error paths consistent with the intended scope. No broad fetching rewrite was necessary. Tests retain 4xx/no-auto-retry behavior, shared cancellation, cached article recovery, schema errors and race coverage. Publisher URL validation, text rendering, per-article storage and production fixture isolation remain enforced. Cached feeds can outlive RSS membership during a session; this is not a permanent archive.

## 6. Performance audit results

Production audits use **Lighthouse 13.6.0**, installed locally under ignored `.local/phase-fg/tools/`, with installed Edge **159.0.4402.55**, Windows, Node 24.11.0 and the Vite production preview at `127.0.0.1:4173`. They load actual API feeds/images; the detail route was verified available before auditing. Mobile uses Lighthouse's simulated throttling/default mobile emulation; desktop uses 1350×940 emulation, 40 ms RTT, 10,240 Kbps and 1× CPU settings. These are single synthetic samples, not field percentiles or promises.

| Page     | Device  | Performance | Accessibility | Best practices | SEO | LCP (s) |   CLS | TBT (ms) |
| -------- | ------- | ----------: | ------------: | -------------: | --: | ------: | ----: | -------: |
| home     | desktop |          97 |           100 |            100 | 100 |    1.28 | 0.003 |        0 |
| category | desktop |          97 |           100 |            100 | 100 |    1.16 | 0.059 |        0 |
| detail   | desktop |          98 |           100 |            100 | 100 |    1.07 | 0.000 |        0 |
| home     | mobile  |          90 |           100 |            100 | 100 |    3.56 | 0.047 |       71 |
| category | mobile  |          89 |           100 |            100 | 100 |    3.69 | 0.000 |       32 |
| detail   | mobile  |          92 |           100 |            100 | 100 |    3.23 | 0.000 |      102 |

These six samples were collected after the observer fix, immediately before the final scroll-only header-background CSS correction. That correction does not change the initial unscrolled state; the final build, scrolled color and contrast are separately regression-tested. Mobile category performance **89** misses the internal target by one point.

Internal targets are performance≥90, accessibility≥95, best practices≥95 and SEO≥90; they are not official assessment requirements. Every below-target final performance sample is disclosed. Remote API/image timings, client-side rendering and simulated CPU/network affect LCP/TBT; local concurrent work also affected the intermediate runs, so the final set was taken without competing browser/test runs. No score is presented as an upstream availability guarantee.

Confirmed low-risk improvements:

- Bootstrap SVG selection replaces the entire icon catalogue/font: production CSS **41.09 kB / 9.32 kB gzip**, versus Phase E **113.89 / 21.39**. The former **134.01 kB WOFF2** download and unused WOFF asset are gone. JavaScript remains **339.37 / 106.34 kB gzip**; no framework replacement or speculative route split was introduced.
- Inter's 48.37 kB self-hosted variable font preloads. Images already reserve aspect ratios, lazy-load below the fold and give the hero/detail image priority. Unknown publisher image variants were not guessed into srcsets.
- Removing transient status-panel layout space reduces homepage shifts. A non-layout marker/IntersectionObserver replaces the header scroll read. A viewport-height article resolution region keeps the footer below the initial loading viewport, reducing detail shifts. Real errors retain feedback.
- Favicon and valid robots text replace missing static metadata resources. Indonesian description/language, route title and matching Open Graph title/type/locale/site name are present. Final-origin canonical/OG URL and a suitable share image remain Phase H work; no URL, author or publication date was invented.

Initial, intermediate, pre-observer and final HTML/JSON reports are kept locally, including LCP, CLS, TBT and failed-audit details. The first mobile run recorded home performance 60/CLS .293 and detail 59/CLS .197. Subsequent improvements reduced those observed shifts, but runs are not controlled benchmarks: upstream content and host load varied. The pre-observer final homepage mobile sample scored 48 (LCP 6.66 s, TBT 621 ms); its trace attributed about 3.76 s to style/layout and a forced reflow to the header read. This is an application contribution, not solely an upstream latency issue. Feed responses also lay on the critical chain. That sample and the intermediate home score of 88 are retained rather than discarded. Remaining LCP discovery depends on the feed response followed by the publisher image, and the existing JavaScript bundle retains unused-code suggestions. Further rendering architecture work was deferred as disproportionate to this polish phase.

## 7. Accessibility audit

The release matrix ran **17 axe scans** at desktop/mobile on home (including the blue scrolled header), category, detail, unavailable/error/404 and missing-field states, with WCAG 2 A/AA, 2.1 AA and 2.2 AA tags. **Zero violations** were reported after fixes. Six additional real-content scans (home/category/detail at 1440/390) also reported zero violations, including target-size checks. Detailed passes, violations and incomplete/manual checks remain in `release-results.json` and `live-results.json`. Lighthouse category scores are recorded above separately.

Keyboard verification covers skip navigation, named navigation landmarks, mobile disclosure/Escape/focus return, carousel Home/End/arrows/boundaries, search clearing, page buttons, form labels/validation, comment reply/cancel/deletion focus and route focus. Reduced-motion disables pulse/transition behavior; no carousel auto-advance was introduced. Image links have names, informative detail photos have alt text, and decorative icons/art are hidden from accessibility APIs. API summaries and local text are rendered safely. Missing-field, corrupt-storage and real-failure feedback remain meaningful.

Confirmed label and hit-target defects were fixed rather than waived. Focus styles, source/new-tab disclosures, dark scrolled-header text and newsletter/local-only statements were inspected. No screen-reader session, assistive-technology certification, physical touch-device test or comprehensive cognitive/usability study was performed. Axe incomplete checks remain manual-review prompts; zero automated violations does not establish full accessibility conformance.

## 8. Regression test results

| Check                                     | Result                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Clean `npm ci --no-audit --no-fund`       | Pass; 289 packages installed from repaired lockfile                                                                       |
| Type check / zero-warning lint / Prettier | Pass                                                                                                                      |
| Vitest                                    | **96/96**, nine files; original 91 retained plus persistence/schema/size regressions                                      |
| Development browser suites                | **32 groups**: 12 homepage, 10 feed/category, 10 detail/comment                                                           |
| Production browser suites                 | **21 groups**: 11 feed/category/privacy, 10 detail/comment                                                                |
| Production release matrix                 | **112/112** page/state/width combinations; no page errors                                                                 |
| Static production build/privacy           | Pass; 126 modules; no private references or development fixtures                                                          |
| Genuine article check                     | Five real API requests, all HTTP 200; cached click, publisher-latest refresh and hinted-topic refresh succeed             |
| Final genuine visual check                | Three HTTP 200 feed requests for both latest publishers and CNN national; cached detail click makes no extra feed request |
| Dependency advisory audit                 | `npm audit --json`: zero known advisories at check time; not a security guarantee                                         |

Mocked tests are explicitly separate from genuine network verification. Synthetic long titles, images, comments and failures are test inputs only. Real-network checks do not establish all future feed/image availability. The broader historical Phase B API probe was not repeated in full; the implemented endpoint contract remains covered by retained tests and the limited live checks.

Browser evidence from retained suites is copied into `.local/phase-fg/` alongside the new release results. All 23 reference originals still match their original SHA-256 inventory and remain untracked/ignored. No raw reference or screenshot is embedded in public documentation.

## 9. Deployment-readiness checklist

| Item                                                     | Status                                                                           |
| -------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Reproducible install/build, no required secrets          | Verified locally                                                                 |
| Vercel Vite preset, build `npm run build`, output `dist` | Configuration reviewed; not deployed                                             |
| SPA direct routes / refresh                              | Pass on local production preview; actual Vercel host check pending               |
| Static favicon / robots resources                        | Verified locally; explicit rewrite exclusions and filesystem precedence reviewed |
| Private references / `.local` / environment files        | Ignored, excluded from upload/build; reference dev access HTTP 403               |
| Font/icon notices                                        | Present in production `assets/licenses`                                          |
| Indonesian metadata/title/viewport/OG                    | Present; final-origin/share-image work deferred                                  |
| Production fixture controls                              | Ignored; fixture import absent from production                                   |
| Host CORS/TLS/caching / real-device browser checks       | Pending Phase H                                                                  |
| Publisher content/photo and supplied-design use          | Permission decision unresolved before public release                             |
| Deployment / submission / unrelated features             | Not performed                                                                    |

Configuration review used Vercel's [vercel.json documentation](https://vercel.com/docs/project-configuration/vercel-json) and [rewrite documentation](https://vercel.com/docs/routing/rewrites). Filesystem routing precedes SPA fallback; no hosted behavior is claimed from configuration alone. Public package/license notices cover the font/icons, not third-party journalism or photos. [CNN's disclaimer](https://www.cnnindonesia.com/disclaimer) and [CNBC's disclaimer](https://www.cnbcindonesia.com/disclaimer) identify publisher/third-party content rights; CNBC also limits service use. CNN's full page was inaccessible to the audit browser, so its primary-source indexed notice is limited evidence. No permission was inferred from API availability or a code license. This is a practical release checklist, not legal advice or a legal clearance.

## 10. Remaining blockers

1. **Public content use:** no supplied written permission establishes redistribution/display rights for publisher text/photos. Resolve intended public-assessment use before release. No official contact/social destination was invented to fill that gap.
2. **Performance acceptance:** mobile does not consistently meet the internal performance target. Review the final measurements and accept the disclosed limits or authorize narrowly scoped follow-up work; do not treat a single score as a guarantee.
3. **Hosted verification:** final URL, hosted refresh/static MIME/CORS/TLS and actual mobile-browser behavior await an approved deployment. Final URL-dependent metadata and sharing preview remain pending.
4. **Official artwork/access:** official logo/campaign exports and Figma layer access remain absent. The user-approved independent substitutes resolve the current presentation choice; official fidelity cannot be claimed.

Summary-only feeds, finite RSS retention, no backend subscriptions/comments and no cross-tab merge are documented technical-test limitations rather than newly hidden release defects. No unresolved critical functional failure was observed in the tested scope.

## 11. Phase H recommendation

Review this report, the approved asset choice and local evidence before authorizing Phase H. Resolve publisher/design usage permission and decide whether the disclosed performance limits are acceptable. If approved, deploy the existing build, verify real hosted routes/privacy/CORS/static assets, add actual-origin metadata and a suitable authorized share image, then perform final live smoke checks before submission.

Requested commit: `chore: finalize UI polish and release quality assurance`; staged/privacy review and push to `main` form this phase's final gate. **Stop after Phase F/G. No deployment or submission is authorized by this report.**
