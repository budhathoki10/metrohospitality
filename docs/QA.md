> Historical first iteration. The current redesign audit and acceptance results are in REDESIGN-AUDIT.md and REDESIGN-OUTCOME.md.

# Acceptance evidence — 16 December 2026

Tested the local production build at `http://localhost:3101`. These measurements describe this checkout and test machine, not a deployed public domain.

## Required engineering checks

| Check | Actual result |
| --- | --- |
| `npm run build` | Passed; 25 generated Next.js outputs, including 17 public HTML pages |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | 13 passed, 1 test file |
| Playwright, Chromium desktop/mobile | 49 passed, 3 intentional platform-specific skips; 0 failures, 0 flaky tests; 50.7 seconds |
| Automated WCAG 2.2 AA tagged axe scans | No violations on all 17 pages at both desktop and mobile sizes |
| Open lightbox and mobile menu axe checks | Passed |
| `git diff --check` | Passed |

Raw browser results: `qa/playwright-results.json`. The three skips are the desktop run of the mobile menu test, the mobile run of the desktop walkthrough test, and the duplicate mobile-project run of the seven-width audit. Each applicable scenario runs in its intended project.

Vitest prints a non-blocking warning about ESM syntax in its TypeScript config and a possible future Vite config-loader default. Tests pass. Windows Git prints line-ending normalization warnings; these are not failed whitespace checks.

## Verified customer journeys and fallbacks

- All 17 public routes return 200, have one h1, distinct titles, descriptions and route-specific canonicals. Unknown route returns 404.
- Internal page links resolve to the declared route map. Sitemap, robots, manifest, icons and social image respond successfully.
- No account, payment, booking or inquiry form is present.
- Occasion and facility indexes respond to keyboard focus and click/touch selection. Their dedicated links point to relevant pages.
- Lightbox opens the selected image, supports arrow keys and synthetic swipe events, closes with Escape and restores focus.
- Mobile menu opens, exposes navigation, closes with Escape, restores focus and navigates to Our Story. Native dialog supplies modal focus containment.
- Desktop chapter navigation selects the genuine evening photograph and changes the section colour.
- Telephone and WhatsApp URLs contain the existing venue numbers; Maps directions use the registered coordinates.
- Google map iframe is absent before opt-in and inserted after selecting Show map. The test verifies the requested URL, not Google's external service availability.
- A directions click emits the local conversion hook. No live analytics destination is configured.
- With JavaScript disabled, all five experience panels and the natural venue chapter photos remain available.
- Reduced motion disables hero animation and Lenis.

## Responsive and visual review

Automated audit at **320, 375, 390, 768, 1024, 1440 and 1920px**. At every width, checked home, venue, restaurant, gallery and contact for horizontal document overflow and for loaded, non-broken images. All passed. The horizontal explorer index is intentionally scrollable inside its own container on mobile; normal page scrolling remains vertical.

Full-page homepage screenshots are saved in `qa/screenshots/premium-home-{width}.png`. These stills use the actual reduced-motion alternative to avoid capturing half-complete entrance masks or offscreen scroll-timeline states. Live motion was inspected separately in the shared browser. Screenshot artifacts are ignored by Git.

Direct visual review included the 1440px hero, architecture and experience explorer; 1280px evening walkthrough and adaptive dark header; 390px hero and residency placeholder; 375px contact and full-screen menu; full-page desktop and 320px mobile compositions. Review found a screenshot timing artifact (partly revealed text in an early still); the screenshot harness was corrected rather than changing working page content.

Product corrections made during review: increased inactive chapter-label contrast, added a full desktop no-JavaScript photo fallback, preserved natural mobile chapter flow, and deferred Lenis initialization while native anchor scrolling is in progress.

## Lighthouse mobile results

Lighthouse **13.8.0**, local production server, headless Chromium 159, simulated Moto G Power mobile profile, 412 × 823 CSS viewport, 4× CPU slowdown, 150ms simulated RTT and approximately 1.6Mbps throughput. Final runs were sequential, with browser tests/builds stopped. No warnings on either final run.

| Metric | Home | Contact |
| --- | --- | --- |
| Performance | **92** | **100** |
| Accessibility | **100** | **100** |
| Best practices | **100** | **100** |
| SEO | **100** | **100** |
| Largest contentful paint | **0.9s** | **0.9s** |
| Cumulative layout shift | **0** | **0** |
| Total blocking time | **360ms** | **70ms** |

Raw reports: `qa/lighthouse-home-final.json` and `qa/lighthouse-contact-final.json`.

An earlier homepage run during concurrent builds/tests scored 69 with 4590ms TBT and a CPU calibration warning; retained as `qa/lighthouse-home.json`. A subsequent isolated run scored 90 with 390ms TBT (`qa/lighthouse-home-isolated.json`). Final homepage run scored 92 with 360ms TBT. This variance is why local measurements should not be represented as guaranteed production results.

The supplied performance, accessibility, best-practices, SEO, LCP and CLS targets were met in the final local Lighthouse runs. **INP is not established**: Lighthouse TBT is a lab metric and is not a substitute for field INP. Homepage TBT remains an optimization opportunity. No claim is made about actual mobile-network LCP, production CDN caching or real-user Core Web Vitals.

## Unverified boundaries

Automated axe results are not a complete WCAG conformance certification. Manual screen-reader review, physical iOS/Android and Safari testing, guest-photo consent, operational business details, Search Console verification, public domain/hosting setup and production analytics remain outside the completed local checks. Phone numbers and external social pages were not contacted or messaged. See `docs/DELIVERY.md` for client launch dependencies.
