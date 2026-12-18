> Historical: describes the previous iteration. The current transformation is in TRANSFORMATION-REPORT.md, and open items are in KNOWN-GAPS.md.

# Contemporary Royal Hospitality — outcome and acceptance

## What changed and why

The independent review scored the previous design between 3 and 6 out of 10 across twenty categories. It identified genuinely small type, a conventional split hero, too many section colours, repeated/cropped photographs, a permanently sticky header and a broken enhancement state on the supplied public development preview. These findings and the owner's mandatory feedback were consolidated before implementation in `REDESIGN-AUDIT.md`. Scores are internal qualitative judgments, not external expert endorsements or commercial valuations.

The redesign replaces the homepage compositions rather than adding a cosmetic colour override:

- A two-line editorial masthead introduces the occasion, location and clear visit actions above a broad sofa-stage photograph. Scroll expands the contained photograph towards the viewport edges.
- Welcome to Metro uses the newly supplied red-panel exterior prominently. The original JPEG is preserved, with a separately optimized WebP. SHA256 of both the attachment and preserved original: `0E53E70CF99AE38DBEA389A3C8A0418A02C06F26A431848057A0EAC419A4F284`. No recolouring, architecture edits or upscaling.
- Architecture now uses a large hall photograph instead of a dark emerald poster and decorative ceiling sketch.
- Five real chapters connect entrance, courtyard, hall, stage and evening. The desktop photograph stays in place; tablet/mobile pair photographs with their own text. Selection is calculated from a single reading line, fixing a bug where multiple observer entries could select the wrong chapter.
- Occasion and hospitality explorers use readable titles, purposeful landscape images, stable panel composition, tea/aqua selection feedback and direct exploration/inquiry links.
- Dining has concise verified copy and an intentional replacement slot, not unrelated food imagery.
- A horizontal photographic rail supports deliberate arrows, keyboard navigation, native touch scrolling and mouse dragging. It does not capture vertical wheel input, advance automatically or force horizontal page scrolling. The existing accessible lightbox remains.
- Practical information, direct contact invitation and a restrained publication-style footer finish the journey.
- The 17 existing public pages retain their purposes and URLs, using the new colour/type/image system. No database, authentication, payments or booking service was added.

## Brand and typography evaluation

| Evidence | Before | After |
| --- | --- | --- |
| Desktop navigation | 11.2px | 16px |
| Desktop homepage body | 14.4px | 18px at 1440; 20px at 1920 |
| Mobile body | approximately 13–14px in several sections | 17px minimum on principal narrative copy |
| Captions | approximately 10px | 14px |
| Section surfaces | emerald, teal, tea, aqua, ivory, darker green | continuous warm white, selective tea, aqua selected states; deep green ink |
| Main hero | headline beside faceted portrait-like stage crop | broad masthead, actions and independent panoramic stage photo |
| Gallery | irregular vertical grid | aligned horizontal editorial rail |
| Welcome exterior | unavailable | authentic client photograph integrated |
| Header | always sticky | meaningful downward motion hides; upward motion and top restore |
| Live preview | development HMR 503 errors and unenhanced controls | production preview; enhanced explorer and working mobile menu verified |
| 1440px local page height | 13,775px | 13,315px despite larger reading type and an extra venue chapter |

Palette: tea `#D0E6BF`, aqua `#A0D8D9`, warm white `#FAFAF7`, green ink `#203A30`. The original logo and authentic photographs retain their own colours. Cormorant Garamond 500-weight headings and Manrope body text establish hierarchy without fine gold ornament or invented prestige claims.

Creative review finds the outcome more coherent and property-specific; UX review confirms measurable reading-size and navigation improvements. This is not a claim that art direction can be objectively certified as “royal” or that a particular project fee is established. Photographic freshness and client review still materially affect final presentation quality.

## Before/after evidence

Actual local production captures exist at 1440×900, 1920×1080, 768×1024, 390×844 and 320×844:

- `qa/screenshots/review-before/home-{width}.png` and `hero-{width}.png`
- `qa/screenshots/review-after/home-{width}.png` and `hero-{width}.png`
- `qa/redesign-comparison.html`: desktop/mobile hero comparison
- `qa/review-before.json` and `qa/review-after.json`: sizes, overflow and image-loading evidence

Shared-browser baseline viewport screenshots of the actual public URL were also captured. Later that preview tool twice failed with “The browser is not producing screenshot frames.” Visual review then used real Playwright Chromium captures, not source-code inference. Full-page stills use reduced motion for stable entrance and scroll-timeline states; interactive motion is tested separately. A full-page still only shows a sticky photograph once, so it cannot demonstrate chapter synchronization by itself.

Inspected the full desktop page, 390px opening, 320px and tablet compositions, the exterior/hall photos and the public mobile menu. Iteration corrected hero responsive sizing and crop, chapter synchronization, generated-output lint exclusions and preview runtime behavior.

## Navigation and interaction acceptance

Automated desktop and mobile checks passed for:

- Top visibility; meaningful downward hide; upward return; 4px reverse jitter does not toggle the header; hidden header uses `pointer-events:none`.
- Keyboard focus reveals the header and keeps it visible while scrolling. Menu focus remains in the native dialog; Escape restores focus. History back restores the page and top state.
- All five chapter links select the matching real image. Tablet/mobile use natural chapters instead of pinning.
- Gallery arrow controls, rail keyboard navigation and pointer dragging change the visible photographs without unintentionally opening the lightbox. Lightbox keys, synthetic swipe, Escape and focus restoration pass.
- Hero width increases after scrolling. Reduced motion disables animation/Lenis.
- Occasion and facility selectors work by focus and click; all facility content remains available without JavaScript.
- Telephone, contextual WhatsApp and directions URLs remain consistent with registered business data. Map iframe is loaded only on request. Conversion hooks emit locally; no analytics IDs or destination are configured.

## Actual engineering and accessibility results

| Check | Result |
| --- | --- |
| Production build | Passed, all 17 public pages generated; Next reports 25 total outputs |
| Lint | Passed after adding `.next-dev/` to generated-output exclusions |
| Typecheck | Passed |
| Unit tests | 13 passed |
| Browser regression | **56 passed, 4 intentional platform skips, 0 failed, 0 flaky**, 66.6 seconds |
| Automated axe WCAG 2.2 AA tagged scans | Zero reported violations on 17 pages at desktop and mobile sizes; open menu and lightbox checks also pass |
| Responsive audit | No page overflow or broken images on home, venue, restaurant, gallery and contact at 320,375,390,768,1024,1440,1920px |
| Whitespace/diff check | Passed |

Raw results: `qa/revision-browser-results.json`. Four skips cover the inapplicable desktop mobile-menu run, mobile desktop-walk runs in each of the two test files, and a duplicate mobile-project responsive audit. Every applicable scenario is tested. An early multi-width case exceeded its original 30-second total budget while other checks were running; it passed after giving this 35-navigation audit a suitable total budget. The new chapter test found an actual image-selection bug, which was fixed before the final passing run.

Vitest retains a non-blocking warning about its ESM TypeScript config and a future Vite config-loader default. This is not a failed test. Automated accessibility is not full WCAG certification; physical-device and screen-reader checks remain outstanding.

## Performance measurement

Lighthouse 13.8.0, headless Chromium 159, local production server, simulated Moto G Power mobile profile (412×823), 4× CPU slowdown and simulated mobile network. Runs were sequential after build, regression and capture workloads finished. No warnings in the final reports.

| Mobile lab metric | Home | Contact |
| --- | --- | --- |
| Performance | **93** | **100** |
| Accessibility | **100** | **100** |
| Best practices | **100** | **100** |
| SEO | **100** | **100** |
| LCP | **2.8s** | **0.8s** |
| CLS | **0** | **0** |
| Total blocking time | **200ms** | **80ms** |

The first redesign home run was 94 / 2.7s LCP / 180ms TBT (`qa/revision-lighthouse-home.json`). Lighthouse identified an absent priority hint, so explicit high fetch priority was added to the hero and the build was repeated. The final result is 93 / 2.8s / 200ms (`qa/revision-lighthouse-home-priority.json`); small score variation is disclosed rather than cherry-picking the higher run. Contact evidence is `qa/revision-lighthouse-contact.json`.

The 90+ score target is met. Home LCP remains above the 2.5-second good threshold; it is not called a complete Core Web Vitals pass. INP cannot be inferred from TBT and needs field data. These are local lab results, not guarantees for the temporary tunnel or final hosting. The image/quality tradeoff preserves a meaningful venue photograph rather than removing content to inflate a score.

## Public preview diagnosis and verification

The supplied public URL was serving a development runtime. Its HMR WebSocket repeatedly returned HTTP 503, while explorer state stayed unenhanced and menu activation did nothing. Switching the existing local tunnel port 3100 to `npm run start` eliminated development HMR scripts. A fresh public browser check (with ngrok's warning bypass header) verified the new heading, `data-enhanced=true`, an open mobile dialog after activation and zero recorded JavaScript page errors. Port 3101 serves the same production build for local QA.

The configured development output `.next-dev/` is separate from production `.next/`; a future development session no longer shares generated output with production builds. No hosting account or external deployment was created. The ngrok preview remains temporary and is not treated as an approved production domain.

## Missing assets and remaining limits

Still needed: restaurant interior, actual dishes/catering, residency rooms/bathrooms, coffee shop and children's park photographs; current ceremony-specific photos with publication permission; higher-resolution exterior/venue originals for large-screen detail. The supplied exterior is integrated; it is **not** a remaining missing image. Detailed source/crop/focal-point inventory is in `ASSET-INVENTORY.md`.

Client verification remains necessary for WhatsApp ownership, current phone contacts, menus/hours, room types, hall layout capacities, access/parking details and publication rights to the older listing photographs. No values were fabricated. Confirm the final HTTPS origin and set `NEXT_PUBLIC_SITE_URL` before a public production launch; Search Console and live analytics require client access.

CSS view-timeline reveals degrade to static images where unsupported. Screen-reader and physical iOS/Android/Safari testing, production-CDN performance, field INP, campaign results and search rankings have not been established. No perfect design score or NPR valuation is claimed.
