# Berita Kini

A responsive Indonesian news portal built for a frontend technical assessment. It combines live CNN Indonesia and CNBC Indonesia feeds, eight category routes, searchable recommendations, article summaries and browser-local comments.

**Live demo:** [berita-kini-peach.vercel.app](https://berita-kini-peach.vercel.app/)

Deployed on Vercel as a non-commercial SEAL technical assessment. See [hosted verification](docs/phase-h-report.md), [the earlier release QA report](docs/phase-fg-report.md) and [submission materials](docs/submission-package.md). The registration form has not been submitted.

## Run locally

Requires Node **24.x** and npm. Verified on Windows with Node **24.11.0**, npm **11.6.1** and Edge **159.0.4402.55**. No API keys, environment variables, backend or database are required.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. To inspect the production build:

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4173`. Both modes use live API data by default. API failures never substitute fixture news. Optional Python 3 is needed only for the historical API audit.

## Features and stack

- Responsive homepage, sticky header, mobile navigation, keyboard-operated headline carousel and approved original editorial banner.
- Eight categories, case-insensitive search, eight-item pagination and URL-backed search/page history.
- Stable article links, cached or bounded cold lookup, genuine summaries, related/editorial selections and original publisher links.
- Validated browser-local comments and one-level replies, pagination, confirmed deletion and explicit storage-failure feedback.
- Accessible form labels, skip link, visible focus, reduced-motion support, reserved image slots and honest missing-data states.
- Newsletter form demonstration; it does not subscribe or transmit an email address.

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, Inter and Bootstrap Icons. Vitest and Playwright cover utilities, services and browser flows. Only the 12 used Bootstrap SVG icons are bundled; no icon font is downloaded.

## Architecture and data

| Directory                  | Responsibility                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| `src/app`, `src/pages`     | Router/query providers and homepage, category, detail and 404 orchestration                   |
| `src/components`           | Shared layout, UI controls, news presentation and local comments                              |
| `src/services`             | Independent API adapters, bounded HTTP requests, article lookup and validated comment storage |
| `src/hooks`, `src/utils`   | Query composition, carousel state, stable identity, aggregation, filtering and pagination     |
| `src/styles`, `src/assets` | Documented tokens, responsive styles, self-hosted font and icon selection                     |
| `src/dev`                  | Explicit development fixtures, stripped from production                                       |
| `scripts`, `docs`          | Reproducible checks, API/design decisions and phase reports                                   |

Routes are `/`, `/category/:category`, `/news/:id` and catch-all. Categories are Terbaru, Nasional, Internasional, Ekonomi, Olahraga, Teknologi, Hiburan and Gaya Hidup.

Primary API: [berita-indo-api-next](https://berita-indo-api-next.vercel.app/). Verified CNN backup: [API Berita Indonesia](https://api-berita-indonesia-iota.vercel.app/). Homepage/Terbaru share CNN/CNBC latest query keys; topic pages request only their CNN feed. See [API verification](docs/api-verification.md) for endpoints, adapters, CORS and the backup lifestyle route's case sensitivity.

Queries stay fresh for five minutes, remain in memory for 30 minutes and share in-flight requests. Unobserved requests cancel. There are no automatic retries or focus-triggered refetches. Eligible CNN network/server/schema failures try the verified backup; 4xx responses do not. Publishers fail independently, successful cached data survives failed updates, and retry feedback identifies the affected source.

Article IDs reversibly encode a validated publisher URL. Cold lookup checks one verified hinted/latest feed rather than scanning every category. Missing RSS entries and service errors have separate states. All article routes retain the validated publisher link. Source strings and comments render as text, never injected HTML.

Comments use a per-article versioned localStorage envelope, 50-character text limit, real submission timestamps and bounded thread/reply/serialized sizes. Validation runs before persistent or memory-only updates. Corrupt data requires a confirmed reset. Storage denial/quota failure is disclosed; memory-only comments last until the page closes. Tabs do not merge edits.

## Validation

| Command                                                     | Verified result on 20 December 2026                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm ci`                                                    | Clean install succeeds with the committed lockfile                                                                 |
| `npm run typecheck`, `npm run lint`, `npm run format:check` | Pass; lint has zero warnings                                                                                       |
| `npm test`                                                  | 96 tests pass in nine files, including the original 91 regressions                                                 |
| `npm run build`                                             | Pass; production fixture/reference privacy assertions pass                                                         |
| `npm run test:browser`                                      | 32 development browser groups; requires the dev server                                                             |
| `npm run test:preview`                                      | 21 production browser groups; requires dev and preview servers                                                     |
| `npm run test:release`                                      | 112 production page/state/width checks; requires preview and installed Edge                                        |
| `npm run test:hosted`                                       | Real production-host interactions, APIs/CORS, route refresh, static assets and privacy; requires internet and Edge |
| `npm run verify:api`                                        | Optional broader HTTP audit; requires internet and private local references for evidence                           |

Browser tests use intercepted data unless explicitly run in live mode. They cover errors, partial failures, backup, races, search/history, direct refresh, missing images/metadata, comments/replies and corrupt/denied/quota storage. Release checks cover **1920/1440/1280/1024/768/390/360 px**. Optional `AXE_PATH` points to an installed `axe-core/axe.min.js` for accessibility scans; the application has no axe/Lighthouse runtime dependency.

For the separate, limited genuine-network checks against preview (PowerShell):

```powershell
$env:LIVE_API='1'
$env:SMOKE_BASE_URL='http://127.0.0.1:4173'
node scripts/live-smoke.mjs
node scripts/detail-smoke.mjs
Remove-Item Env:LIVE_API, Env:SMOKE_BASE_URL
```

The first checks both latest publishers, seven CNN topics and one backup endpoint. The second checks cached article navigation and cold refresh. These require internet and may fail when upstream services change. Local evidence is ignored under `.local/`; screenshots and raw reports are not published.

Development-only `?fixture=1` opens a clearly labeled deterministic preview. Production strips its imports and ignores fixture controls. `q` and `page` are ordinary search/pagination parameters.

## Design, assets and limitations

The supplied technical-test PDF defines functionality; the [original Figma design](https://www.figma.com/design/8S0WY7A17MxAe08rCha7XN/Example-Project?node-id=642-3237) and private local exports define the visual reference. Figma access was unavailable, so geometry remains raster-informed rather than verified layer specifications. See [design documentation](docs/design-system.md). Mobile behavior is an implementation adaptation because no mobile frames were supplied.

Official Berita Kini logo variants and Malang Mbois artwork were unavailable. The user approved the original text wordmark and clearly independent editorial banner in Phase F/G. No screenshot graphics or unrelated East Java logo were used. Inter OFL and Bootstrap Icons MIT notices ship in `public/assets/licenses/`.

APIs supply summaries, not full articles, authors or permanent archives. Older articles can leave RSS feeds; remote images and services can fail. Editorial selections are heuristics, not measured reader rankings. Comments and the newsletter are local demonstrations. The user authorized public sharing specifically for the SEAL assessment, which requires hosting and supplies the APIs. Publisher-content and supplied-design permissions have not been independently verified; attribution and API availability are not presented as an unrestricted reuse grant. Mobile performance remains sensitive to client-side rendering, feed latency, remote images and device speed; exact audit results and missed internal targets are disclosed in the release report.

## Deployment and privacy

The verified production origin is `https://berita-kini-peach.vercel.app`. Vercel builds this repository root with the Vite preset, Node **24.x**, install command `npm ci`, build command `npm run build` and output `dist`. No application secrets or environment variables are required. The standard Vite SPA fallback in `vercel.json` supports direct category/article refresh; static assets retain their MIME types.

For an authorized update, authenticate to your own Vercel account, link the intended project, then deploy:

```sh
npx vercel@69.5.1 login
npx vercel@69.5.1 link
npx vercel@69.5.1 deploy --prod
```

Confirm the account/project before deploying and rerun `npm run test:hosted` against the actual production origin. `SMOKE_BASE_URL` may select another HTTPS deployment; the default is the live demo above. This test uses genuine APIs and creates/deletes comments only inside its isolated browser's local storage. Hosted screenshots and machine-readable results stay in ignored `.local/phase-h/`.

The assessment demo sends `X-Robots-Tag: noindex, nofollow` and equivalent HTML metadata. `robots.txt` permits crawling so crawlers can read noindex. This indexing preference does not provide access control or permission. Static canonical/Open Graph URLs use the actual production origin and an original 1200x630 sharing card. Route URLs/titles update in the browser; a client-rendered SPA does not provide independent server-rendered social previews for every article.

`references/` contains private local originals: Git-ignored, denied by the dev server, excluded from Vercel uploads and absent from the build. It is unnecessary for installation/build. Never force-add it. `.local/`, environment files, `.vercel/`, dependencies and build output are also ignored. Public sharing is limited to the user-authorized assessment context. Do not submit the registration form or repurpose the demo commercially without separate authorization.
