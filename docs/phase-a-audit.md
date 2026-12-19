# Phase A — requirements and design audit

Status: ready for review; implementation is not authorized until approval.
Audited: 19 December 2026 (Asia/Jakarta).

## Scope and evidence

This audit covers the single-page technical test PDF, all five top-level PNG exports, and all 17 component reference images. No application, dependency manifest, framework scaffold, or deployment configuration has been created. The checkout initially contained only `.git/` and `references/`, with no tracked files or commits and no applicable `AGENTS.md` found.

The PDF is authoritative for functional requirements. The original [Figma design](https://www.figma.com/design/8S0WY7A17MxAe08rCha7XN/Example-Project?node-id=642-3237) is authoritative for visuals. Figma MCP was available, but `create_session` returned “Figma could not access the requested file.” No Figma layer properties, prototype behavior, component bindings, or export URLs could be inspected. Local exports are therefore the visual evidence for this audit. Figma access has not been retried.

Evidence labels used below:

- **Required:** explicitly stated in the PDF.
- **Observed:** visible in an exported image; does not establish behavior.
- **Proposed:** an implementation choice requiring review.
- **Unverified:** unavailable from the supplied evidence or unsuccessful access checks.

## PDF requirements and acceptance criteria

Source: `references/Frontend Developer Technical Test.pdf`, page 1, read in full using text extraction, including embedded links.

| ID | Requirement | Acceptance after implementation |
| --- | --- | --- |
| R1 | Implement the high-fidelity design as a static website. | Reproduce the approved screen scope and desktop visual targets; static hosting must serve the result. |
| R2 | Any familiar frontend framework is allowed; minimum output is HTML/CSS/JavaScript. | A reproducible build produces browser assets; no particular framework is mandatory. |
| R3 | Consume the supplied API. The PDF says two or more available news sources **may** be used. | Render real API data. Multiple publishers are permitted, not explicitly mandatory. |
| R4 | Categories listed: terbaru, nasional, internasional, ekonomi, olahraga, teknologi, hiburan, gaya hidup. | Include or explicitly resolve these categories in the approved navigation/filter scope; map display labels to provider-specific routes. |
| R5 | Deploy to hosting of the developer's choice; GitHub Pages is an example. | Deliver a working public URL and verify direct navigation/refresh according to the chosen routing strategy. |
| R6 | Exploration and creativity are allowed. | Enhancements must preserve the approved design and required API integration. |
| R7 | Submit the result link to the registration Google Form for Magang Mandiri SEAL Batch 1 2027. | User receives the deployment link for submission; no form URL is supplied. Submission is not part of Phase A. |
| R8 | Maximum submission period is three days. | Confirm the assignment start time before deriving a deadline; the PDF gives no absolute due date. |

The PDF does not explicitly require authentication, a backend, persistent comments, newsletter delivery, personalized recommendations, analytics-based popularity, a particular test framework, or a particular mobile breakpoint. Their appearance or absence in the exports must be handled separately from PDF requirements.

## Reference inventory

Dimensions below are source raster dimensions, not verified Figma frame sizes or CSS dimensions.

| Export | Pixels | Inspection result |
| --- | --- | --- |
| `Home.png` | 1440 × 3403 | Full desktop homepage: header, headline, popular articles, recommendation grid/search, pagination, promotion, footer. |
| `Home - Scroll.png` | 1440 × 1372 | Blue header with white branding; cropped headline, popular row, search and start of grid; footer begins before the grid is fully visible. |
| `Beranda - Detail Berita.png` | 1440 × 3672 | Breadcrumb, article with popular sidebar, comments, related stories, footer. |
| `Colors.png` | 3608 × 1248 | Primary, neutral, alert, and dark palettes with printed values. |
| `Typography.png` | 1420 × 5569 | Inter family, heading scale, body scale and weights. |

All reference files remain under the ignored `/references/` directory. Local audit aids and a hash/dimension inventory are under `references/.audit/`; the PDF reader dependency is isolated under `references/.audit-tools/`. These are inspection aids, not application dependencies. The inventory records 23 original files: one PDF and 22 PNGs.

## Screen audit

### Homepage

Observed in `Home.png`:

- White header with blue symbol and dark “Berita Kini” wordmark. Navigation: Beranda, Terbaru, Hiburan, Gaya Hidup, Olahraga, Nasional, Internasional. Beranda is blue and emphasized.
- Headline region has text on the left and a rounded football photograph on the right. It includes a label, multiline title, summary, calendar/date, “Baca Selengkapnya” link with an outward arrow, and previous/next controls surrounding “1 dari 5”.
- “Berita Terpopuler” shows three horizontal ranked items with circular numbers overlapping image corners, category/date metadata, and vertical separators.
- “Rekomendasi Untuk Anda” has a search field aligned opposite the heading. Eight visible stories form four columns and two rows. Titles truncate; image crops and metadata are consistent across cards.
- Pagination shows a results summary, Previous/Next controls, numbered pages, and an ellipsis. The summary says 1–10 of 97 despite only eight visible cards.
- A green Malang Mbois City Tour promotion contains typography, a three-photo collage, labels, and decorative paths/shapes. Three carousel dots appear below; the middle dot is selected.
- Dark footer has white branding, copyright, social icons, navigation/help columns, and an email subscription field with a paper-plane button.

### Scroll export

Observed in `Home - Scroll.png`: the header is blue with white branding/navigation. Its labels are Beranda, Kesehatan, Otomotif, Politik, Olahraga, Nasional, Internasional. This differs from Home. A persistent header is a reasonable interpretation, but neither the scroll threshold nor positioning mechanics are verified. The footer's appearance over an incomplete content view is ambiguous; it does not establish that the footer must be fixed or overlay content.

### Article detail

Observed in `Beranda - Detail Berita.png`:

- White header with the scroll export's category labels and a Beranda → Nasional → Detail breadcrumb.
- A wider article column on the left and a narrower “Berita Terpopuler” column on the right, with three vertically stacked ranked stories and separators.
- Article title, category/date, large rounded image, muted caption, and multiple paragraphs.
- A comment composer includes avatar, textarea, `0/50` counter, and “Kirim”. An existing comment and one indented reply show avatars, names, timestamps, and “Balas”. Comment pagination includes an item-count selector.
- “Berita Terkait” has three cards and a “Lihat Semua” button within the article column. The same footer follows.

The supplied sample combines a hospital-event title/photo with football-related caption/body, a Politik label, and a Nasional breadcrumb. These are content inconsistencies to resolve, not a coherent article record to copy into production.

## Verified foundations and limits

### Typography

`Typography.png` explicitly labels Inter, with nine font weights available. No font files are supplied. The following are the printed type tokens; their assignment to individual page elements cannot be verified without Figma properties.

| Token | Size / line height | Weight |
| --- | --- | --- |
| Heading H1 | 60 / 72 px | Bold |
| Heading H2 | 48 / 58 px | Bold |
| Heading H3 | 40 / 48 px | Bold |
| Heading H4 | 30 / 38 px | Bold |
| Heading H5 | 28 / 40 px | SemiBold |
| Heading H6 | 24 / 30 px | SemiBold |
| Body large | 18 / 26 px | Regular, Medium, SemiBold, Bold |
| Body medium | 16 / 24 px | Regular, Medium, SemiBold, Bold |
| Body small | 14 / 22 px | Regular, Medium |
| Body extra small | 12 / 20 px | Regular, Medium |

### Color

Phase B correction: a full-resolution reinspection of `Typography.png` confirmed body-large line height is 26 px. The original Phase A entry of 28 px was a transcription error; the reference file is unchanged.

The primary scale is explicitly printed in `Colors.png`:

| Level | Printed hex |
| --- | --- |
| 900 | `#1C4AA5` |
| 800 | `#2469C4` |
| 700 | `#2879D6` |
| 600 | `#2D8BE9` |
| 500 | `#0099FF` |
| 400 | `#4AA7F9` |
| 300 | `#5FB7FF` |
| 200 | `#93CBFC` |
| 100 | `#BBDFFF` |
| 50 | `#E3F2FF` |

The sheet also labels white `#FFFFFF`, black `#000000`, success/warning/error scales, and a dark scale. Dark/600 is printed `#2C3C4D`, and Dark/700 is `#1F2B39`.

There is a measurable distinction between printed token values and raster swatches: Primary/500 is labeled `#0099FF`, while an interior swatch pixel is RGB(0,144,255), or `#0090FF`. That latter value also appears as a solid color in Home. The homepage footer's solid pixels include `#2C3C4D`, and its promotion background includes `#00CAA3`. These measurements describe PNG pixels only. The cause of the differences and the intended Figma fill values are unverified; do not silently treat sampled pixels as authoritative CSS tokens. Proposed: use printed token values as the initial token source, then reconcile against Figma if access becomes available and against the approved screenshot target.

### Geometry and behavior

The exports establish desktop composition, generous whitespace, rounded image corners, light borders, blue section accents, and horizontal/vertical relationships. They do not reliably establish exact CSS padding, radii, shadow parameters, max-width, grid gaps, breakpoint rules, or individual text styles. No mobile or tablet exports are supplied. No animation duration, carousel autoplay, wraparound behavior, fixed-footer rule, or header transition threshold is verified. Any such values must be documented as implementation choices rather than design facts.

## Complete component-sheet review

“Relevant” means visibly useful to the supplied pages; it does not authorize building an entire component library.

| File | Pixels | Observed variants/content | Relevance |
| --- | --- | --- | --- |
| `Alert.png` | 3756 × 862 | Success, warning, error, information; filled/outlined and compact/dismissible treatments. | Possible request/form feedback; no page-specific alert is shown. |
| `Badges.png` | 1301 × 582 | Rounded/pill, filled/outlined/tinted, multiple colors, dot and close affordances. | General library reference; category metadata on pages is plain text. |
| `Button.png` | 1577 × 1136 | Filled, tinted, outlined, text, icon and size variants; disabled and emphasized appearances. | Kirim, Lihat Semua, navigation/carousel controls. State labels are absent; hover versus focus assignments are unverified. |
| `Checkbox.png` | 666 × 1086 | Checked/unchecked/disabled selection tools with labels and descriptions. | No corresponding control visible on requested pages. |
| `Checkboxes.png` | 702 × 1490 | Additional checkbox layouts, helper copy, outlines and disabled treatments. | General library reference. |
| `Icon.png` | 1248 × 491 | Sheet labeled “Bootstrap Icon”; includes home, search, calendar, arrows, social and paper-plane symbols. | Relevant to page controls. Exact glyph IDs/library version are unverified. |
| `Input.png` | 2320 × 2126 | Bordered and underline fields, icons/helper/error treatments, rich editor example, textarea and counter. | Search, email, comment input. Rich editing is not shown on the article page. |
| `Logo.png` | 320 × 121 | “Portal Layanan Provinsi Jawa Timur” crest/wordmark. | Different brand; unsuitable as the Berita Kini logo. |
| `Modal.png` | 1721 × 1464 | Announcement/confirmation layouts, close buttons, optional checkbox and destructive actions. | No modal flow established by page exports. |
| `Pagination.png` | 1179 × 582 | Item selector, arrow navigation, selected page, Previous/Next, results count, ellipsis. | Homepage and comment pagination use different treatments. |
| `Quill Element.png` | 1248 × 460 | Rich-text editor toolbar symbols and type controls. | General library reference; does not require Quill integration. |
| `Radio Button.png` | 731 × 1230 | Selected/unselected/disabled radio layouts with optional helper content. | No corresponding control visible. |
| `Tab.png` | 316 × 422 | Underlined, filled, tinted active/inactive tab appearances. | General library reference; navigation semantics remain to be chosen. |
| `Table.png` | 237 × 528 | Row/header fragments with checkbox, label, bell and dividers. | No table visible in page designs. |
| `Thumbnail.png` | 1440 × 810 | “Example Website Berita” project cover with desk photograph and credits. | Presentation cover; not a news card asset. |
| `Toggle.png` | 653 × 796 | On/off/disabled switches with labels and descriptions. | No theme or autosave feature required by pages. |
| `Tooltip.png` | 567 × 327 | Blue tooltip bubbles with pointers on different sides; sheet heading says “Input - Text Area”. | General library reference; heading is inconsistent with its contents. |

Proposed reusable page units: site header/footer, section heading, article metadata, news card, ranked news item with horizontal/vertical layouts, search field, pagination, headline carousel, promotion carousel, article content, comment composer/thread, and related-story section. This is an inventory proposal only.

## API audit and data gaps

The PDF supplies a [primary API](https://berita-indo-api-next.vercel.app/), [backup API](https://api-berita-indonesia-iota.vercel.app/), and [documentation repository](https://github.com/renomureza/api-berita-indonesia). The primary landing page was readable. Its GitHub link points to a separate project, [satyawikananda/berita-indo-api](https://github.com/satyawikananda/berita-indo-api). The two providers therefore need separate adapters; shared response shapes cannot be assumed.

The primary's linked [route catalog](https://github.com/satyawikananda/berita-indo-api/blob/5af2ef203c11e9abeda675572e4affa3489439d4/src/app/api/route.ts) documents CNN routes `/api/cnn-news/` and `/api/cnn-news/:type`, including `gaya-hidup`. The PDF-linked backup documentation lists `/cnn/:kategori`, including `terbaru` and `gayahidup`. These are documented route candidates, not verified live contracts. The primary README describes title search via a `search` query parameter.

Web checks could not retrieve the backup root, backup `/cnn/terbaru`, or primary `/api/cnn-news` payload. This establishes an access/verification limit, not a confirmed outage. Browser CORS, actual payload fields, response status, current feed sizes, timestamp formats, and full-article availability remain unverified.

| Design need | Gap / proposed treatment for review |
| --- | --- |
| Article title, description, source URL, image and date | Verify actual payloads before mapping fields. Normalize missing values and publisher differences. |
| Full body and caption | Do not assume RSS/API summaries include these. Proposed detail view uses supplied content with a source link; if a full body is absent, disclose that rather than invent paragraphs. |
| Popular ranking | No verified popularity metric. Proposed editorial/demo ordering must be described honestly. |
| Personalized recommendations | No verified user/profile service. Proposed nonpersonalized feed under the visual heading. |
| Search and pagination | Proposed title filtering and pagination over fetched results, with accurate counts; server search only after contract verification. |
| Comments/replies | No verified write endpoint. Proposed clearly identified local demo with local persistence; shared production comments require separate scope. |
| Newsletter | No verified subscription service. Proposed explicit demo feedback; no claim of successful subscription without a service. |
| Failover | Verify provider contracts, normalize each independently, and avoid mapping categories solely by matching display text. |

## Graphical assets still needing individual export

No standalone Berita Kini brand assets, article photographs, promotion artwork, avatars, or font files are present. The component sheets and full-page screenshots are references, not production-ready sprite sheets. Do not use a whole-page screenshot as the application, crop it into final assets without approval, or substitute the unrelated `Logo.png`.

| Asset group | Evidence / export needed |
| --- | --- |
| Berita Kini logo | Export original vector symbol and wordmark in blue/dark and white variants for header, scroll state, and footer; transparent raster fallback if necessary. |
| Headline photograph | Football photo visible in Home. Export original image/fill if static matching is required. Four other headline slides are not supplied. |
| Popular thumbnails | Three distinct images: soldier, mining site, ministry sign. Reused on homepage and detail sidebar; export each original once. |
| Recommendation photos | Eight distinct photos visible in Home: hospital event, flypast, award presentation, QRIS event, industrial equipment, research equipment, staff testing, central-bank speaker. First three are reused in related stories; first is enlarged in detail. Export originals once with sufficient resolution for all uses. |
| Promotion | Export the visible City Tour composition as an approved complete artwork, or its original photos/decorations separately if rebuilding with live text. Two other dot-indicated promotions are not supplied. Confirm which approach matches the original layer structure. |
| Comment avatars | Three visible portraits: composer, commenter, reply. Export individually for a static demo, or approve another avatar source. |
| Icons | Obtain the exact Bootstrap glyphs used or individual SVG exports for home, calendar, search, chevrons/arrows, outward link, paper plane, YouTube, Instagram and Facebook. Avoid exporting the whole icon sheet. |
| Fonts | Obtain Inter font files or approve a hosted/self-hosted font source and required weights. |

API-supplied news photos should remain dynamic if approved; exact screenshot photographs then serve visual comparison only. Decide whether a separate deterministic visual fixture is needed before exporting all news images. Actual Figma node IDs, source image dimensions, export scales, and asset download links remain unavailable.

## Decisions requested before Phase B

| Decision | Proposed starting point, subject to approval |
| --- | --- |
| Screen scope | Build Home and article detail, including a blue scrolled header state; category/search results reuse the list layout. |
| Category discrepancy | Prioritize the PDF category set for functionality; choose a single approved navigation presentation rather than changing labels on scroll. Kesehatan, Otomotif and Politik need explicit provider mappings if retained. |
| Detail content and services | Use real available API content; approve local comment/reply demo and newsletter demo, or omit their functional behavior pending backend scope. |
| Counts and placeholder content | Use actual result counts and consistent article metadata. Do not hardcode 97 results, 200 comments, five headlines, or three promotions without matching data. |
| Design access and assets | Continue from exports if access remains unavailable; obtain the correct branding and promotion assets before claiming close visual fidelity. |
| Color discrepancy | Start from printed palette labels; record any approved raster-matching adjustments. |
| Responsive layout | Approve an adaptive layout: stacked hero, fewer card columns, stacked detail/sidebar, usable mobile navigation and footer. No exact breakpoint is claimed as a design requirement. |
| Stack and hosting | Suggested React + TypeScript + Vite for a static build. Choose hosting/routing after approval; no tooling has been initialized. |

## Planned verification after approval

1. Verify live API payloads and browser CORS first; confirm category mappings, optional fields and failure handling.
2. Obtain/approve production assets, then establish tokens and reusable page units from the approved evidence.
3. Compare Home, scroll state and detail at the 1440 px reference width using deterministic content; check layout, typography, image crops and footer flow. Keep live-data checks separate from visual comparisons.
4. Check search, categories, pagination, headline/promotion controls, article navigation, refresh/direct links, and any approved demo forms. Include loading, empty, request-error, missing-image and missing-article states.
5. Check keyboard operation, labels, focus visibility, semantic headings, image alternatives and responsive overflow. These are proposed quality checks, not supplied mobile design specifications.
6. Build and deploy only in a later approved phase; verify the hosted site and provide its URL. Never include `/references/` in published assets or deployment artifacts.

## Repository hygiene and review gate

`/.gitignore` excludes `/references/` while keeping it on disk. No reference was tracked before this change. The audit document contains findings and source paths, without embedding the PDF or PNGs. The ignored local inventory can be used to verify that the 23 originals have not changed. Git ignore rules prevent normal addition, not an explicit forced add; deployment configuration must also avoid copying this directory.

Phase A deliverables are this audit and the ignore rule. Review the decisions above and approve Phase B explicitly before scaffolding or implementation begins. No application tests were run because no application exists.
