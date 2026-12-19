# Phase C — responsive homepage implementation

Completed against approved Phase B baseline `a3317b1a989055a3fc3f336270387988d5b644e4`. Scope is the homepage presentation, interactions and visual QA. Full API aggregation, category integration, article detail and deployment remain deferred until review and approval.

## 1. Executive summary

Replaced the foundation component preview with the complete responsive homepage: shared navigation, headline carousel, editorial selections, recommendations/search/pagination, promotion slot and footer/newsletter demo. Existing React/Vite/TypeScript/Tailwind/Router/Query architecture, normalized data model, API services and Phase B tests are preserved. No dependency or provider was added.

Development displays a conspicuously labeled deterministic preview. Its original test copy and generated vector scenes are **not live news**. Synthetic dates, publisher fields and source identifiers exercise the approved model without claiming real publication or attribution. Fixture article navigation explicitly identifies test data and does not offer a false original-news link. A Vite development guard removes the fixture import from the production graph; the build checker verifies that representative fixture content/identifiers are absent.

Production currently shows truthful empty-data states inside the completed layout. Connecting the verified service collection/query orchestration is intentionally Phase D work. It does not silently render fixtures, invent news, or claim a live homepage.

All 23 original reference files remain unchanged and private. The correct logo variants and Malang Mbois banner have not been supplied; identified placeholders remain. No pixel-perfect claim is made.

## 2. Homepage sections implemented

| Section           | Behavior                                                                                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header            | White initial header; blue sticky state after the existing 24 px threshold; same Beranda/eight categories throughout; active navigation; accessible disclosure menu below 1100 px; existing skip link and route-change focus preserved.                                      |
| Headline          | Up to five available `NewsArticle` records; label, title, summary, real available date, reserved image slot and detail links. Previous/next, ArrowLeft/Right and Home/End operate bounded slides without autoplay. Zero/one/multiple collections expose no phantom controls. |
| Berita Terpopuler | Three horizontal desktop ranked items with thumbnails, metadata and separators. Adjacent text explicitly says “Pilihan editorial · Bukan peringkat pembaca”; no readership numbers or popularity metrics are fabricated.                                                     |
| Recommendations   | Four desktop columns, eight records per page, reserved image ratios, three-line titles and aligned metadata. Actual category when known, otherwise publisher; unavailable dates are omitted.                                                                                 |
| Search/pagination | Case-insensitive title matching over the supplied collection, trimmed query, explicit clear control, page-one reset, accurate filtered totals, Previous/Next/page buttons and no-match state. Existing pagination utility/component is reused.                               |
| Promotion         | Reusable image-backed carousel with controls only for supplied multi-slide artwork. No official artwork is available, so the current neutral placeholder names the campaign and explains the pending asset. Zero actual slides produces zero clickable indicators.           |
| Footer            | Branding slot, current copyright year, approved internal category links, pending help/social destinations, and accessible email form. No invented external links. Validation states plainly say no remote subscription or data submission occurs.                            |

Unresolved symbol artwork is shown as a dashed generic image placeholder beside the Berita Kini wordmark, not a newly invented official logo. The unrelated East Java portal logo is unused.

## 3. Component structure and data boundaries

- `layout/`: `Brand`, `SiteHeader`, `SiteFooter`, `NewsletterForm`, retained `Container` and `RouteShell`.
- `news/`: `HeadlineCarousel`, `RankedNewsItem` (horizontal/sidebar layouts), `NewsCard`, `ArticleImage`, `Recommendations`, `PromotionCarousel` and retained `ArticleMetadata`.
- `pages/`: `HomepageView` accepts a supplied readonly article collection, status/error/retry and optional promotions; `HomePage` selects only the development preview versus production empty data. Existing category/article/not-found placeholders remain.
- `hooks/useCarousel.ts`: shared bounded slide state and keyboard navigation.
- `utils/homepage.ts`: filtering, recommendation bounds, index clamping and email validation. Existing eight-item pagination and article identity remain authoritative.
- `src/dev/`: original deterministic fixture copy and vector scenes, imported only in development. No raw API payload or private design export was copied into application assets.
- `styles/homepage.css`: raster-informed homepage layout and responsive rules. Printed palette/type tokens are unchanged. Obsolete foundation-preview styles were removed.

`ArticleImage` reserves geometry before loading, uses `object-fit: cover`, lazy loads card images and eagerly loads the headline. Missing URLs or failed image requests show a neutral labeled region; unrelated photographs are never substituted. Cards do not invent missing category/date data. Real production photos will remain API-provided in the next approved phase.

## 4. Visual comparison findings and correction pass

Inspected Home, scroll, colors, typography and relevant button/input/pagination exports using original-resolution files and inspection crops. `comparison-initial.png` and `comparison-final.png` place the local reference and captured app side by side; these images contain private reference evidence and remain only in ignored `.local/phase-c/`.

The numbers below are **raster geometry and browser measurements**, not verified Figma properties. Coordinates are document pixels at a 1440 px viewport with the deterministic 19-record preview. Different real headlines can change text wrapping.

| Feature                     | Reference raster            | Initial browser          | Corrected browser            |
| --------------------------- | --------------------------- | ------------------------ | ---------------------------- |
| Content boundaries          | x=72 to 1368, width 1296    | x=72, width 1296         | x=72, width 1296             |
| Header height               | about 106                   | 106                      | 106                          |
| Hero image                  | about x=731, y=178, 637×418 | x=732, y=178, 636×417.34 | same reserved image geometry |
| Popular heading/section top | accent starts y=811         | y=831                    | y=811.34                     |
| First recommendation image  | about y=1282, 276×198       | y=1299, 276×198          | y=1283.34, 276×198           |
| Promotion frame             | about y=2366, 1296×408      | y=2399, 1296×408         | y=2367.34, 1296×408          |
| Footer top/height           | y=2954, height 449          | y=2987, height 482       | y=2955.34, height 450        |

The correction pass reduced headline label/summary/link gaps, popular-row spacing and card metadata margins; adjusted recommendation separation; and tightened nine-link footer navigation. This removed the accumulated vertical drift. The fixture notice was moved into unused desktop whitespace and into normal flow on phones so it does not cover cards, controls or the footer.

The 64 px desktop grid gap, 276:198 card ratio, 637:418 hero ratio and 1296:408 promotion frame follow measured raster proportions. Chosen 20 px hero/12 px card/24 px promotion radii and headline 36/47 px typography are implementation estimates from the export, not verified Figma styles. Cards use the printed 18/26 px body-large scale; section headings use 24/30 px. All Inter/palette tokens remain intact, including primary `#0099FF`; observed raster `#0090FF` was not substituted.

Justified departures: nine approved categories replace the inconsistent seven-link exports; small text on blue retains dark accessible text, with a visible active underline/focus ring; metadata and link text use readable dark/primary-900 colors; the search boundary uses dark-300 for control contrast. Help/social and newsletter limitations are disclosed. Pending campaign artwork is a neutral success-token placeholder, not an attempted official recreation. Original vector test scenes replace photographs only in the explicitly labeled development fixture path.

## 5. Responsive behavior

| Tested width | Navigation | Recommendation grid | Adaptive behavior                                                 |
| ------------ | ---------- | ------------------- | ----------------------------------------------------------------- |
| 1440         | Inline     | 4 columns           | Reference-oriented desktop proportions                            |
| 1280         | Inline     | 4 columns           | Fluid container and images                                        |
| 1024         | Disclosure | 2 columns           | Vertical popular list, two-column footer                          |
| 768          | Disclosure | 2 columns           | Flexible split headline and tablet spacing                        |
| 390          | Disclosure | 1 column            | Stacked headline/promotion; full-width footer branding/newsletter |
| 360          | Disclosure | 1 column            | Wrapped metadata and compact pagination without page overflow     |

All six widths passed page-overflow and grid-column checks. No mobile Figma frame exists: the 1100/768/480 px layout thresholds, 88/80 px compact headers, mobile menu overlay and footer reorganization are implementation assumptions, not design specifications. Menu links remain keyboard reachable, with Escape returning focus to the toggle; selecting a route closes the disclosure. Existing route focus and skip behavior remain functional.

## 6. Interaction and accessibility results

Browser checks cover carousel arrows/Home/End and first/last states; zero/one/two-slide counts; eight-item pages and the 17–19 final page; uppercase search, no matches, clear and page reset; durable article links/refresh; broken image, missing image and missing date/category; loading/error/empty states; mobile disclosure/Escape/navigation; skip link; reduced motion; and invalid/valid newsletter feedback.

Semantic h1/h2/h3 hierarchy, explicit field/control labels, current-page announcements, visible focus, time elements, optional metadata handling and labeled image-unavailable regions are included. Linked image regions have accessible article names, with decorative image alternatives where the same link already supplies the name. Pending social icons have image roles and honest labels; they are not dead links. Image aspect ratios prevent shifts caused by image loading. No autoplay or unnecessary animation is introduced, and reduced-motion disables transitions/animation.

Newsletter validation is local-only and never reports a successful subscription. Help destinations are marked unavailable. Editorial ordering is stated next to its section, and no numeric view/readership claim appears. The development notice identifies fixture copy, artwork, dates, attribution and URLs as test-only; fixture article navigation also states that no actual news source is represented.

## 7. Regression and validation results

| Check                         | Actual result                                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript strict checks      | Passed                                                                                                                                                                                     |
| ESLint                        | Passed with zero warnings                                                                                                                                                                  |
| Prettier                      | Formatting check passed                                                                                                                                                                    |
| Vitest                        | **40 passed in five files**, including all original 28 Phase B tests and 12 new homepage/component cases                                                                                   |
| Development Edge smoke        | **13 check groups passed** across all six requested widths; zero uncaught browser errors                                                                                                   |
| Existing API browser services | CNN and CNBC latest each returned **100 normalized articles** from primary, without fallback; checks ran outside homepage production orchestration                                         |
| Production build              | Passed; fixture/private-reference checks passed; no dependency changes                                                                                                                     |
| Production Edge preview       | **Five check groups passed**: direct/refresh/overflow for root/category/not-found, production ignores development query controls and contains no fixtures, private reference access denied |
| Original references           | All **23 originals** match the Phase A hash inventory; remain untracked/ignored and excluded from the static build                                                                         |

The production build assertion rejects private-document markers and representative fixture title/identifier/artwork strings. Production preview explicitly confirms no preview notice, fixture cards or data seeded by development query parameters. API adapters, query options, providers and their tests were not replaced or expanded into Phase D aggregation. Existing dev/preview servers on ports 5173/4173 were reused; attempted duplicate starts correctly reported occupied ports rather than terminating existing processes.

Initial and corrected screenshots/results remain as evidence. Final browser checks use installed Edge 159.0.4402.55 via the existing Playwright setup. No external deployment was performed.

## 8. Asset and API limitations

Still pending: original Berita Kini symbol/wordmark variants and official Malang Mbois campaign artwork. No new production visual assets were supplied or extracted. The full-page screenshots are used only for local comparison. Inter and Bootstrap Icons retain their existing licenses/notices; fixture vectors/copy are newly authored test content.

The verified APIs still provide summaries rather than full text, with finite RSS retention and no genuine popularity metric. Real news, image URLs, dates and source attribution will come from those services when Phase D is approved. There are no official contact/social destinations or remote newsletter service to connect; no addresses or endpoints were invented.

This phase is visually and behaviorally complete for a supplied collection, but it is not an end-to-end live news product. Production remains empty until the separately approved query/data work. Missing official assets and deterministic vector images prevent a pixel-perfect comparison against the photographic Figma export.

## 9. Screenshots and local evidence paths

All files below are under ignored `F:/myProject/berita-kini/.local/phase-c/`:

| Evidence                       | File                                                                 |
| ------------------------------ | -------------------------------------------------------------------- |
| Full 1440 px homepage          | `desktop-final.png` and `width-1440-final.png`                       |
| Scrolled desktop header        | `scrolled-final.png`                                                 |
| Other desktop widths           | `width-1280-final.png`, `width-1024-final.png`                       |
| Tablet 768 px                  | `width-768-final.png`, inspection crop `tablet-top-final.png`        |
| Mobile 390/360 px              | `width-390-final.png`, `width-360-final.png`                         |
| Mobile navigation open         | `mobile-menu-final.png`                                              |
| Search and no matches          | `search-final.png`, `empty-search-final.png`                         |
| Missing/broken content         | `missing-content-final.png`                                          |
| Side-by-side visual comparison | `comparison-initial.png`, `comparison-final.png`                     |
| Initial-pass captures          | corresponding `*-initial.png` files                                  |
| Measured browser evidence      | `results-initial.json`, `results-final.json`, `preview-results.json` |

Inspection crops and comparisons containing references stay local; they are not staged or published. Browser scripts now target the homepage rather than the removed foundation preview. `VERIFY_API=1` optionally adds two genuine service checks without introducing a live fixture fallback.

## 10. Phase D readiness

The presentation components accept the existing normalized collection and are ready for review. Once approved, Phase D can connect the existing verified query/service layer, specify editorial selection/deduplication across publishers and integrate category data without rewriting the homepage components. Article detail, full-text alternatives, official assets/destinations and deployment still require their own approved scope.

Commit requested: `feat: implement high-fidelity responsive homepage`. Staged-file/reference/privacy review precedes commit/push; the delivery response records the final commit SHA and verified GitHub result.

**Stopped after Phase C. No Phase D aggregation, category implementation, complete article detail or deployment has been started.**
