# Design system — Phase B

Source of truth: the printed values in local `Colors.png` and `Typography.png`, supported by the desktop Home/detail and component exports cataloged in [Phase A](phase-a-audit.md). Original files remain unchanged and private. Figma access was denied in Phase A and has not been reattempted without an access change.

## Confirmed reference values

`src/styles/tokens.css` contains the full printed primary scale, white/black, ten dark levels and six levels for each success/warning/error scale. Token names preserve the reference labels. The primary scale is:

| Level | Hex       |
| ----- | --------- |
| 900   | `#1C4AA5` |
| 800   | `#2469C4` |
| 700   | `#2879D6` |
| 600   | `#2D8BE9` |
| 500   | `#0099FF` |
| 400   | `#4AA7F9` |
| 300   | `#5FB7FF` |
| 200   | `#93CBFC` |
| 100   | `#BBDFFF` |
| 50    | `#E3F2FF` |

White is `#FFFFFF`; black is `#000000`. Dark 600 is `#2C3C4D`; Dark 700 is `#1F2B39`. Semantic colors use the printed hex labels rather than sampled pixels. The source's primary-500 swatch and homepage contain raster `#0090FF`; this discrepancy does not override approved `#0099FF`.

Inter weights: regular 400, medium 500, semibold 600, bold 700. The variable font supports 100–900. Token rem values assume the default 16 px root; browser/user text scaling is retained.

| Token            | Size / line height, px | Reference weight                |
| ---------------- | ---------------------- | ------------------------------- |
| H1               | 60 / 72                | Bold                            |
| H2               | 48 / 58                | Bold                            |
| H3               | 40 / 48                | Bold                            |
| H4               | 30 / 38                | Bold                            |
| H5               | 28 / 40                | Semibold                        |
| H6               | 24 / 30                | Semibold                        |
| Body large       | 18 / 26                | Regular, medium, semibold, bold |
| Body medium      | 16 / 24                | Regular, medium, semibold, bold |
| Body small       | 14 / 22                | Regular, medium                 |
| Body extra small | 12 / 20                | Regular, medium                 |

Phase B reinspection corrected the original Phase A body-large transcription of 18/28 to **18/26**. Printed tokens are verified; assignments to specific page elements are not. Heading level semantics do not force a specific visual token. The foundation preview uses a responsive 30–40 px heading and 24/30 section headings as implementation choices.

## Estimated implementation values

These are reasonable starting values, not claimed Figma measurements. The 1440 px desktop exports remain the future full-page comparison target.

| Foundation      | Chosen implementation                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Spacing         | 4 px base; 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96 px named steps                                    |
| Radius          | 6, 8, 16 px and full/pill                                                                             |
| Borders         | 1 px; dark-100 control borders, dark-50 panel dividers                                                |
| Header shadow   | `0 2px 8px rgb(0 2 17 / 8%)` in scrolled state                                                        |
| Container       | Maximum 1296 px; horizontal gutters clamp from 16 to 72 px, with 5vw preferred                        |
| Breakpoints     | 640, 768, 1024, 1280 px; Tailwind theme variables in rem                                              |
| Controls        | Minimum 44 px height; textarea minimum 150 px                                                         |
| Header behavior | Sticky; scrolled appearance after 24 px, same nine links in both states                               |
| Navigation      | Wraps at smaller widths for the development shell; final mobile navigation awaits page implementation |
| Motion          | 150 ms color transitions and 1.6 s skeleton pulse; disabled by reduced-motion preference              |
| Focus           | Visible 3 px primary-900 outline, 4 px offset                                                         |

`--primary-*`, `--dark-*`, semantic colors and typography are independent of estimated spacing/geometry. Tailwind v4 consumes the CSS theme and scans only `src/` (`source(none)` plus explicit `@source`). It does not scan private reference images or documents. The layout container is named `site-container` to avoid collision with Tailwind's generated `container` utility.

## Accessible component foundation

Implemented: Button (primary/secondary/text), Input, Textarea, Container, SectionHeading, ArticleMetadata, Pagination, LoadingSkeleton, ErrorState and EmptyState. Native button/input/textarea semantics are retained. Fields connect labels and hint/error text with unique IDs and `aria-describedby`; invalid fields use `aria-invalid`. Pagination reports actual bounds, exposes the current page, and disables unavailable directions. Article dates use `Asia/Jakarta`; missing dates/topics are omitted instead of fabricated.

The primary token stays `#0099FF`. Small white text on this fill has insufficient normal-text contrast, so the development primary button and blue header use dark text; text links use primary-900. This is an explicit accessibility choice, not a claim that the exports show dark text on the scrolled header. A valid white brand logo will need a suitable accessible presentation when available. A keyboard skip link, route-change focus, reduced motion, and disabled states are included. Initial page load does not move focus away from the document's first keyboard link.

No unrelated checkbox, radio, table, modal or rich-text editor library was built. The component preview's 19 pagination items, input examples and status panels are labeled development demonstrations, not live article records or service status.

## Assets and origins

| Asset                                 | Origin and use                                                                                                                          | Licensing/status                                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Inter Latin variable WOFF2            | Copied unchanged from installed `@fontsource-variable/inter` 5.3.2 into `src/assets/fonts/`; self-hosted, normal style, 100–900 weights | SIL OFL 1.1; notice shipped in `public/assets/licenses/Inter-OFL.txt`                                 |
| Bootstrap Icons                       | Installed `bootstrap-icons` 1.13.2; package CSS and font used for interface glyphs                                                      | MIT; notice shipped in `public/assets/licenses/Bootstrap-Icons-MIT.txt`                               |
| Berita Kini blue/dark and white logos | No production file found; text clearly marked as development placeholder                                                                | Pending original export and permission to use                                                         |
| Malang Mbois City Tour banner         | No production artwork found; labeled pending text only                                                                                  | Pending original export and permission to use                                                         |
| News photographs                      | Future runtime URLs supplied by the news APIs                                                                                           | Publisher rights remain with their owners; retain source links and review terms before public release |

The font's Latin subset covers Indonesian text. Unsupported scripts use the system fallback; add further Inter subsets only if content requires them. Icons are from the referenced library, but exact original glyph IDs/version cannot be confirmed without Figma metadata. `references/component/Logo.png` is the unrelated East Java portal brand and is never imported. No page screenshot, project cover, or cropped article image is an application asset.

## Phase C homepage application

The Phase B component preview has been replaced by the homepage. `homepage.css` applies raster-informed desktop geometry: 106 px header, 72 px desktop top inset, 637:418 headline image ratio, four 276:198 card slots with 64 px desktop gaps, and a 1296:408 promotion slot at the 1440 px viewport. These are raster measurements or close layout estimates, not verified Figma properties. The headline's 36/47 px size/line-height is a component estimate from the export; the printed type scale remains unchanged. Cards use the printed 18/26 scale.

Mobile/tablet decisions are implementation assumptions: disclosure navigation below 1100 px; two recommendation columns from 480–1099 px and one below 480 px; headline stacks below 768 px; popular items stack below 1100 px; footer becomes two columns, then full-width branding/newsletter on phones. Header heights are 88 px below 1100 and 80 px below 480. Footer navigation gaps are tighter to accommodate the nine approved links within the reference's overall proportions.

The blue header retains dark text for contrast, adds an active underline and a dark focus ring. Pending social destinations are noninteractive labeled icons; help destinations are text marked unavailable. The newsletter explicitly describes its local-only demonstration. Brand symbol and campaign artwork remain replaceable, identified placeholders. The campaign placeholder uses existing success tokens and is not a recreation of official artwork.

Development fixtures contain only original non-news copy and generated vector test scenes, isolated in `src/dev/`. Their synthetic dates, publisher fields and URLs exercise the required model without claiming genuine attribution. No private Figma image is imported or copied. Fixture text/artwork is asserted absent from the production bundle; see the Phase C report for visual measurements and screenshot paths.

## Phase D live-content and category decisions

The live homepage retains the approved tokens, ratios, grids and navigation. A source/status panel precedes the headline, and the headline adds publisher attribution. Metadata always names the publisher, including known-category records; wrapping and a 44 px card metadata minimum accommodate actual topic/source/date values. These additions change vertical positions relative to Phase C without changing the underlying token system. Remote titles/summaries remain plain text; missing fields are omitted rather than inferred.

Category pages have no supplied Figma frame. Their breadcrumb, 40/48 heading, 48 px desktop top inset (32 px mobile), shared availability panel and homepage-derived search/card/pagination grid are implementation decisions. Mobile uses the existing 30/38 heading token. Existing responsive grid/navigation thresholds and image placeholders remain authoritative. See the Phase D report for exact selection, query, URL-state and failure behavior. Fixtures now require explicit development-only `?fixture=1`; the ordinary preview uses actual API content.

## Phase E article-detail decisions

The desktop detail export is the visual target. Raster-informed layout uses a 1296 px container, 855/419 px article/sidebar split with 22 px gap, 36/45 title estimate, 855:536 featured image and 16 px radius. Breadcrumb uses the existing 18/26 body token. The refined composer is inset 24 px within the article column, with a 56 px neutral avatar, 16 px gap and 735x166 px desktop textarea. Related cards reuse NewsCard in three columns with 36 px gaps. These are measurements/implementation estimates, not verified Figma layer properties.

Responsive decisions: stack below 1100 px; put sidebar after the main content; tablet sidebar cards form three columns, phone cards become horizontal rows; related grid becomes two columns below 768 and one below 480. Mobile title is 28/36, avatars 36/28 px and replies indent only one level. No mobile detail frame exists. Real article titles and short summaries control height; there is no fake full-body spacing to match the reference's 3672 px page. Summary, publisher-rights, editorial and local-comment disclosures are explicit. Existing tokens, source licenses, pending logo/banner and privacy rules remain intact.

## Phase F/G final presentation

This section supersedes earlier placeholder-status descriptions; those sections record the historical phases. The user approved the original text wordmark and independent editorial banner shown in the local proposal on 20 December 2026. Header/footer now use that wordmark, including a dark scrolled treatment and white footer treatment. The matching BK SVG favicon is original. No official logo/campaign export was found; the unrelated East Java logo remains unused. If official assets are required later, export blue/dark and white logos as individual SVGs and the Malang Mbois campaign as an individually authorized image, rather than cropping a page screenshot.

The original banner uses existing success tokens, CSS paper shapes and an actual Terbaru link. It is explicitly labeled independent editorial artwork. Its desktop content requires about 450 px height instead of the reference's 408 px campaign slot; mobile stacks the paper illustration. The approved fallback does not claim to reproduce the Malang campaign. Unsupported social/help controls have been removed; footer source links point to CNN/CNBC, with the newsletter limitation and publisher-rights notice retained.

Routine healthy-provider status is hidden. Pending/background progress is available as a non-layout-shifting assistive status; skeletons remain visible. Failure, fallback and empty-feed notices remain visible with targeted retry where appropriate. Pagination now uses Indonesian visible labels matching its accessible names. Clamping applies to card/ranked title links themselves to keep their hit boxes out of metadata, and category links have a 24 px minimum height.

Bootstrap Icons 1.13.2 remain the icon source, using the 12 original package SVGs through CSS masks instead of loading the entire CSS/icon-font catalogue. The MIT notice remains in public assets. Inter remains self-hosted with its OFL notice and now preloads from the entry HTML. No printed color/type tokens changed. A 24 px document marker and IntersectionObserver toggle the scrolled header without synchronous scroll reads. Route focus uses preventScroll to preserve the intended top position; reduced-motion behavior remains supported. See [the final report](phase-fg-report.md) for reference geometry, comparisons and intentional dynamic-content departures.
