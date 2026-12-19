# Berita Kini

Responsive Berita Kini homepage for the supplied Indonesian news technical test. **Phase C:** the homepage layout and interactions are complete; category and article routes retain their earlier placeholders. Full production feed aggregation, category integration, article detail and deployment await review of [the Phase C report](docs/phase-c-report.md).

## Local development

Requires Node **22.13+** (24 LTS recommended) and npm. Python 3 is optional for the reproducible API audit. No environment variables, API keys, backend or database are needed.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Development shows an explicitly labeled homepage fixture preview with original test copy and vector illustrations. These are not live news records. `?count=0`, `?count=1`, `?count=2` and `?state=loading|error|empty` expose boundary/state previews. The lazy development import is removed from the production bundle. Production honestly shows the empty-data homepage until Phase D connects verified services; it never falls back to fixtures. The app is initialized directly in this repository.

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

The browser command uses Playwright with installed Edge rather than downloading a browser. Phase C results and screenshots are under ignored `.local/phase-c/`; the earlier JSON files in `docs/` remain historical Phase B evidence. Set `VERIFY_API=1` for two real CNN/CNBC browser service checks, or run `npm run verify:api` for the full sequential HTTP audit. Neither command connects fixture data to production. API checks make live requests, so run them deliberately rather than in a watch loop.

## Architecture

- `src/app/`: React Router and TanStack Query providers.
- `src/components/ui/`: buttons, fields, pagination, section heading, loading/error/empty states.
- `src/components/layout/`: shared header/mobile navigation, footer/newsletter demo, brand placeholder and route shell.
- `src/components/news/`: headline/promotion carousels, ranked items, cards, reserved images, metadata and searchable/paginated recommendations.
- `src/pages/`: production-neutral homepage presentation, development switch and deferred route placeholders.
- `src/dev/`: original deterministic test content/artwork; excluded from the production import graph.
- `src/hooks/`: bounded keyboard carousel state.
- `src/constants/`, `src/types/`: approved categories and normalized news types.
- `src/services/`: separate response adapters, bounded HTTP requests, verified feed endpoints and query options.
- `src/utils/`: reversible article identity, URL/date normalization, deduplication and eight-item pagination.
- `src/styles/`: printed reference tokens, estimated layout values and base/component styles.
- `src/assets/fonts/`: self-hosted Inter Latin variable font.
- `public/assets/licenses/`: Inter and Bootstrap Icons license notices.
- `scripts/`: API audit, browser smoke and build privacy checks.

Routes: `/`, `/category/:category`, `/news/:id`, and catch-all. Unknown categories and malformed IDs render the not-found placeholder. Article IDs encode the publisher and canonical source URL, so direct navigation does not need location state. A later phase must resolve the ID against real feed data and show a source link/unavailable state if the story is no longer in an RSS feed; no permanent full-text API has been verified.

## Data and design evidence

CNN is verified for all eight categories on both APIs. CNBC latest is verified on the primary API; Antara latest is an additional verified alternative. Only CNN and CNBC are implemented as normalized publishers. Backup CNN lifestyle requires **`/cnn/gayaHidup`**, despite the lowercase route in its README. The APIs supply summaries, not full bodies. See [API verification](docs/api-verification.md) for measured results, schema differences, CORS and limitations.

Tokens follow the printed local exports, including primary `#0099FF`. The observed raster `#0090FF` is documented, not substituted. Body-large is **18/26 px**, correcting the Phase A transcription. See [design system](docs/design-system.md) for confirmed values versus layout estimates, accessibility choices, and asset origins.

Berita Kini brand artwork and the Malang Mbois banner remain pending. Development placeholders are labeled. API photos remain remote; no news photographs or page screenshots have been extracted into application assets.

## Static deployment and privacy

`vercel.json` builds `dist/` and rewrites application paths to `index.html` for direct navigation/refresh. Static assets retain their file paths. No deployment was performed in Phase B or C. Check the eventual hosted URL and refresh behavior before delivery.

`references/` is private local evidence: ignored by Git, denied by the Vite file server, excluded from Vercel uploads and absent from `dist/`. It is not needed to install/build the app. Never force-add this directory. Dependencies, environment files, `.local/`, `.vercel/`, coverage and build output are also ignored. Public builds retain required asset license notices.
