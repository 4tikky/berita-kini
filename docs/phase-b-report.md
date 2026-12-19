# Phase B report — frontend foundation and API feasibility

Completed locally on **19 December 2026, Asia/Jakarta**. Phase A is approved with the user's conditions. Phase C has not started and requires approval of this report.

## 1. Executive summary

Initialized React, TypeScript and Vite directly in the existing repository, preserving the Phase A documentation and all 23 original reference files. The foundation includes the approved tooling, printed design tokens, accessible UI primitives, shared route shell, independent API adapters, stable article identities and bounded request/fallback handling.

Both supplied APIs work. All eight required CNN categories are verified on each API after correcting backup lifestyle to `/cnn/gayaHidup`. CNBC latest is verified as a second publisher; Antara latest is an additional candidate. No article body, popularity statistic or remote subscription result is fabricated.

The visible app is a labeled component preview with category/article placeholders. No complete homepage/detail layout, live news grid, comments persistence, newsletter service or deployment was implemented.

## 2. API endpoint verification and browser CORS

See [API verification](api-verification.md), [local HTTP results](api-results.json), [Edge results](browser-results.json) and [production-preview results](preview-results.json).

- Local audit: **22 endpoint records** — 18 successful news feeds, three diagnostic error responses and the backup root catalog. CNN/CNBC returned 100 stories per feed; Antara returned 50.
- All eight categories work on primary CNN and backup CNN. Lowercase backup `gayahidup` returns 404; its live catalog's camel-case `gayaHidup` returns 200. Invalid primary category returns 400; invalid backup category returns 404.
- Both APIs returned `Access-Control-Allow-Origin: *`. Edge at the actual Vite origin read JSON from **all 21 feed/error URLs**, including expected errors, with **zero CORS failures**. The 17 supported successful CNN/CNBC payloads also passed through the real adapters in the browser.
- Browser request timings in the final run ranged from 58 to 2938 ms. Two initial local backup requests took approximately 12 seconds. Timings are snapshots, not service guarantees.
- Both API schemas provide summaries, image URLs, dates and source links, not full article bodies or popularity metrics. Nullable normalized fields preserve omissions.
- Two sample remote images, one from CNN and one from CNBC, loaded successfully in Edge. This is not a guarantee for every future image.

Initial sandboxed Python networking failed with WinError 10013; approved network escalation enabled real local HTTP requests. That environment restriction was not treated as an API outage. Requests were sequential with timeouts and no load test. Exact URLs, schemas, field coverage, timestamps, counts and CORS headers are recorded per endpoint.

## 3. Recommended live providers

Use **primary CNN Indonesia** for all eight categories and **primary CNBC Indonesia latest** for the second publisher. Use **backup CNN** on transient primary failure, preserving the publisher. Antara latest is verified as an alternative, but no Antara adapter or automatic publisher substitution was added.

CNBC topics beyond latest remain unverified and are explicitly unsupported. Later recommendation totals must come from real normalized/filtered data, with eight items per page. “Terpopuler” needs a documented editorial selection if no popularity source becomes available. Recommendations are not personalized.

## 4. Installed dependencies and technical decisions

Actual installation succeeded, with the final npm audit reporting zero vulnerabilities. `package-lock.json` pins the installed tree. Node 24.11.0 and npm 11.6.1 were used; the project minimum is Node 22.13.0, with Node 24 LTS recommended.

| Purpose        | Installed versions                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI             | React / React DOM 19.3.1; React Router 7.18.8; TanStack Query 5.108.9                                                                                  |
| Build/types    | Vite 7.3.8; React plugin 5.2.0; TypeScript 5.9.3; React types 19.3.4; React DOM types 19.3.0; Node types 24.19.5                                       |
| Styling/assets | Tailwind CSS / Vite plugin 4.3.5; Bootstrap Icons 1.13.2; Fontsource Inter Variable 5.3.2                                                              |
| Lint/format    | ESLint 10.17.0; `@eslint/js` 10.0.1; typescript-eslint 8.76.0; React Hooks plugin 7.1.1; React Refresh plugin 0.4.26; globals 17.15.0; Prettier 3.10.3 |
| Verification   | Vitest 4.1.12; Playwright 1.66.1 with installed Edge 159.0.4402.55                                                                                     |

An initial ESLint 9 install emitted a deprecation notice. Plugin peer ranges were checked and the final installation uses compatible ESLint 10, without forced or legacy peer resolution. No backend, database, authentication, rich editor, component framework or unnecessary schema library was added. No separate browser download was needed.

Commands cover dev, preview, build, strict type checking, lint, formatting, unit tests, API verification, browser CORS/smoke and production-preview smoke. Vercel-compatible static output and history rewrites are configured; no deployment was performed.

## 5. Implemented design tokens

See [design-system documentation](design-system.md) and `src/styles/tokens.css`.

- Full printed primary scale, white/black, dark scale and success/warning/error scales.
- Primary **#0099FF**, Dark 600 **#2C3C4D** and Dark 700 **#1F2B39** remain unchanged. Observed raster **#0090FF** is documented separately.
- Inter heading/body sizes, line heights and regular/medium/semibold/bold weights. Reinspection corrected the Phase A transcription of body-large 18/28 to the printed **18/26 px**, with an explicit audit correction. Original files are unchanged.
- Estimated spacing, radii, borders, header shadow, container width, breakpoints, focus ring and motion values are documented separately from verified tokens.
- Dark text on primary-blue buttons/header and primary-900 text links are explicit contrast choices, documented as differences from some white-text reference treatments.

The 1440 px exports remain the future full-page visual target. Current desktop/mobile screenshots verify the foundation, not completed-page fidelity.

## 6. Project structure

```text
docs/                    audit, API/design reports and measured verification results
public/assets/licenses/  Inter and Bootstrap Icons notices
scripts/                 HTTP audit, browser/preview smoke, build privacy assertion
src/
  app/                   providers and route tree
  assets/fonts/          self-hosted Inter Latin variable font
  components/ui/         reusable interface primitives
  components/layout/     container and placeholder shell
  components/news/       article metadata
  constants/             approved categories and verified endpoint maps
  pages/                 labeled route/component placeholders
  services/              HTTP handling, adapters, feed/query options and tests
  styles/                printed tokens and estimated implementation styles
  types/                 NewsArticle and NewsFeed
  utils/                 identity, URL/date normalization, pagination and tests
references/              unchanged private evidence, ignored and denied by dev server
```

No nested application or unnecessary empty folders were created. Git ignores references, dependencies, builds, environment files, `.local/` and Vercel metadata. Vercel upload exclusions retain the build-required privacy script while excluding reference evidence and audit documents. License notices ship in the static build.

## 7. Reusable components created

Button (primary/secondary/text), Input, Textarea, Container, SectionHeading, ArticleMetadata, Pagination, LoadingSkeleton, ErrorState and EmptyState. Native semantics are retained. Labels/hints/errors connect through IDs and ARIA attributes. Pagination calculates real bounds/current page and disables unavailable directions. Metadata omits missing dates/topics; dates use Asia/Jakarta. Loading and feedback states are announced.

The shell exposes the same nine navigation items in both scroll states, skip navigation, route-change focus and a minimal footer. Branding and pending artwork are labeled development placeholders. The preview's fixture counts, input examples and state panels are clearly demonstrations, not live article records. No unrelated checkbox, radio, table, modal or editor library was built.

## 8. Routing and application/API architecture

Routes `/`, `/category/:category`, `/news/:id` and catch-all share a React Router shell inside TanStack Query. Unknown categories and malformed IDs render the not-found placeholder.

Article IDs reversibly encode publisher and canonical source URL, independent of title, date or API provider. Tracking parameters/fragments are removed; meaningful query parameters remain. Decode validation rejects unrelated domains and malformed IDs. The real-ID route was verified with direct navigation and refresh, without temporary navigation state. A later resolver must fetch genuine feed data and provide an honest unavailable/source-link state if an RSS story expires.

Separate adapters validate primary `data[]` and backup `data.posts[]`. Title/source URL are required; description/image/date are nullable; full-content availability is explicitly summary-only. Stable IDs deduplicate feeds. Mixed/latest feeds do not invent a topic.

Requests abort after 15 seconds and normalize HTTP, timeout, network, schema, cancellation and unsupported-category errors. CNN tries the verified backup once after transient/schema failure and reports fallback provenance; it does not hide 4xx errors, cancellation or genuine empty feeds. CNBC remains primary latest only. Prepared feed options use publisher/category query keys, five-minute freshness, 30-minute collection, no automatic retry and no window-focus refetch. Service/query code remains separate from the unfinished page layouts.

## 9. Pending assets and origins

Still needed: **Berita Kini blue/dark and white logos** and **Malang Mbois City Tour banner**, with permission to use them. Figma access remains unavailable from Phase A. The unrelated East Java portal logo is not used. No screenshot or extracted article photograph is an application asset; live images come from API URLs.

Inter's unchanged Latin WOFF2 comes from Fontsource under SIL OFL 1.1. Bootstrap Icons is under MIT. Full notices are retained in `public/assets/licenses/`. Publisher content/photos retain their owners' rights; source attribution remains available and terms need review before public release.

## 10. Validation and actual results

| Check                   | Result                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dependency installation | Passed; final npm audit reported zero vulnerabilities                                                                                                                 |
| Development server      | Started at `http://127.0.0.1:5173`                                                                                                                                    |
| Type checking           | Passed for strict application/tests and Vite configuration                                                                                                            |
| ESLint                  | Passed with zero warnings                                                                                                                                             |
| Unit tests              | **28 passed in four files**: identity/URLs/dates/pagination, adapters, HTTP timeout/errors, fallback/query behavior                                                   |
| Formatting              | Prettier check passed; final docs/scripts formatted before commit                                                                                                     |
| Production build        | Passed, 96 modules; JS 296.77 kB / 93.70 kB gzip; CSS 93.65 kB / 17.49 kB gzip                                                                                        |
| Build privacy           | Passed; private references/documents/environment files absent from `dist/`                                                                                            |
| Edge dev smoke          | **10 check groups passed**, including mobile overflow/gutters, reduced motion, direct route refresh, skip link and real article-ID refresh; zero uncaught page errors |
| Browser CORS            | **21 readable responses; zero CORS failures**, including expected invalid-route responses                                                                             |
| Production preview      | Root, category and not-found direct navigation/refresh and mobile overflow passed                                                                                     |
| Image samples           | CNN and CNBC image URLs both loaded successfully in Edge                                                                                                              |
| Reference protection    | All **23 originals unchanged** against Phase A hash inventory; none tracked; dev access to private reference image returns HTTP 403                                   |

An initial build found an unavailable Fontsource subset CSS path; the actual installed Latin WOFF2 is now loaded through explicit `@font-face`. An initial keyboard test exposed mount-time focus bypassing the skip link; focus now moves only on client route changes. Visual inspection found a Tailwind `container` collision removing mobile gutters; the renamed `site-container` and a gutter assertion resolve it. All were corrected and retested.

Local desktop, scrolled and mobile screenshots remain in ignored `.local/`. Browser evidence records versions and timestamps. Hosted Vercel/CDN behavior is unverified until an approved deployment.

## 11. Risks, assumptions and blockers

- No live-feed blocker remains, but latency varies. Primary plus backup timeouts may take approximately 30 seconds.
- No verified full body, popularity, personalization, comment write API or newsletter service exists. Later UI must reflect those limits.
- RSS feed retention is finite. Recoverable source identity does not guarantee a permanently retrievable API article. Query cache is in memory only.
- Exact Figma layer measurements and logo/banner artwork remain unavailable. Geometry, breakpoints and scroll threshold are documented assumptions; finished visual fidelity needs the pending assets.
- Remote images can expire/fail; the later news card needs a neutral image-unavailable state. Successful API access does not establish content/photo licensing.
- Static history rewrites are configured and locally tested, but need a final hosted check later. The icon-font package can be reduced to confirmed individual SVG glyphs in a future phase if needed.

## 12. Phase C readiness and handoff

The foundation is ready for **review and approval**. Verified CNN/CNBC data can support subsequent integration. Detail content must remain summary-based unless an approved full-text source becomes available. Obtain or approve handling of the pending logo/banner before claiming finished visual fidelity.

Phase A audit/ignore configuration was committed separately as `544912c`. Phase B is delivered under `feat: initialize frontend foundation and design system` after staged-file review. The final commit SHA and GitHub push outcome are provided in the delivery response; no private references, secrets, dependency directories or build outputs are included.

**Stopped at Phase B.** Phase C and complete homepage/detail implementation require approval of this report.
