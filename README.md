# Berita Kini

Responsive Indonesian news portal for the supplied technical test. **Phase D:** the homepage and all eight categories use live CNN/CNBC feeds with search, pagination and independent failure recovery. See [the Phase D report](docs/phase-d-report.md). Complete article detail and deployment await review.

## Local development

Requires Node **22.13+** (24 LTS recommended) and npm. Python 3 is optional for the reproducible API audit. No environment variables, API keys, backend or database are needed.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Both development and production use live API data by default. No fixture is substituted after a failure. Explicit development-only `?fixture=1` opens the labeled deterministic preview; combine it with `count=0|1|2` or `state=loading|error|empty`. Fixture imports are stripped from production, where those controls cannot activate test content. Search uses `q` and pagination uses `page` URL parameters. The app lives directly in this repository.

| Command                                   | Purpose                                                                                               |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run dev`                             | Vite development server on port 5173                                                                  |
| `npm run typecheck`                       | Strict TypeScript application and configuration checks                                                |
| `npm run lint`                            | ESLint, zero warnings                                                                                 |
| `npm run format` / `npm run format:check` | Write/check Prettier formatting                                                                       |
| `npm test` / `npm run test:watch`         | Vitest utilities, adapters, request errors and fallback tests                                         |
| `npm run build`                           | Type check, static production build and build privacy assertion                                       |
| `npm run preview`                         | Production bundle preview on port 4173                                                                |
| `npm run test:browser`                    | Homepage interactions, six responsive widths and screenshots in installed Edge; requires dev server   |
| `npm run test:preview`                    | Production routes/refresh, no fixture leakage and reference privacy; requires dev and preview servers |
| `npm run verify:api`                      | Sequential Python HTTP audit; requires internet and local `references/` for ignored payload evidence  |

Browser checks use Playwright with installed Edge. `test:browser` preserves the Phase C fixture/visual checks and adds intercepted Phase D failure scenarios. `test:preview` checks production with intercepted data; these are deterministic regression tests, **not live API checks**. Evidence stays under ignored `.local/phase-c/` and `.local/phase-d/`. To deliberately run the separate limited real-network check against a built preview, use PowerShell:

```powershell
$env:LIVE_API='1'
$env:SMOKE_BASE_URL='http://127.0.0.1:4173'
node scripts/live-smoke.mjs
Remove-Item Env:LIVE_API, Env:SMOKE_BASE_URL
```

It checks the two latest publishers, seven CNN topic feeds and one backup lifestyle URL. It stores only counts/statuses and screenshots locally, not raw API payloads. `npm run verify:api` remains the historical, broader Phase B HTTP audit.

## Architecture

- `src/app/`: React Router and TanStack Query providers.
- `src/components/ui/`: buttons, fields, pagination, section heading, loading/error/empty states.
- `src/components/layout/`: shared header/mobile navigation, footer/newsletter demo, brand placeholder and route shell.
- `src/components/news/`: headline/promotion carousels, ranked items, cards, reserved images, metadata and searchable/paginated recommendations.
- `src/pages/`: live homepage orchestration, separate presentation, reusable category page and deferred article route.
- `src/dev/`: original deterministic test content/artwork; excluded from the production import graph.
- `src/hooks/`: independent concurrent feed queries and bounded keyboard carousel state.
- `src/constants/`, `src/types/`: approved categories and normalized news types.
- `src/services/`: separate response adapters, bounded HTTP requests, verified feed endpoints/query options and bounded cached article lookup.
- `src/utils/`: reversible article identity, URL/date normalization, deterministic aggregation/editorial selection and eight-item pagination.
- `src/styles/`: printed reference tokens, estimated layout values and base/component styles.
- `src/assets/fonts/`: self-hosted Inter Latin variable font.
- `public/assets/licenses/`: Inter and Bootstrap Icons license notices.
- `scripts/`: API audit, browser smoke and build privacy checks.

Routes: `/`, `/category/:category`, `/news/:id`, and catch-all. Terbaru shares CNN/CNBC latest caches with the homepage; other categories fetch only their verified CNN topic feed. Unknown categories and malformed IDs show 404. Queries have five-minute freshness, 30-minute in-memory retention and no automatic retries/focus refetch. Navigation cancels unobserved pending requests; cached successful data remains during failed background updates.

Article IDs encode the publisher and canonical source URL. Cards navigate to the deferred-detail route with a validated source link and cached title when available. `lookupArticle` is prepared for Phase E: search all cached feeds, then at most one publisher-latest query. Finite RSS retention means older/cold topic articles may be unavailable even when their source URL is valid. No full text is fabricated or scraped.

## Data and design evidence

CNN is verified for all eight categories on both APIs. CNBC latest is verified on the primary API; Antara latest is an additional verified alternative. Only CNN and CNBC are implemented as normalized publishers. Backup CNN lifestyle requires **`/cnn/gayaHidup`**, despite the lowercase route in its README. The APIs supply summaries, not full bodies. See [API verification](docs/api-verification.md) for measured results, schema differences, CORS and limitations.

Tokens follow the printed local exports, including primary `#0099FF`. The observed raster `#0090FF` is documented, not substituted. Body-large is **18/26 px**, correcting the Phase A transcription. See [design system](docs/design-system.md) for confirmed values versus layout estimates, accessibility choices, and asset origins.

Berita Kini brand artwork and the Malang Mbois banner remain pending. Development placeholders are labeled. API photos remain remote; no news photographs or page screenshots have been extracted into application assets.

## Static deployment and privacy

`vercel.json` builds `dist/` and rewrites application paths to `index.html` for direct navigation/refresh. Static assets retain their file paths. No deployment has been performed through Phase D. Check the eventual hosted URL and refresh behavior before delivery.

`references/` is private local evidence: ignored by Git, denied by the Vite file server, excluded from Vercel uploads and absent from `dist/`. It is not needed to install/build the app. Never force-add this directory. Dependencies, environment files, `.local/`, `.vercel/`, coverage and build output are also ignored. Public builds retain required asset license notices.
