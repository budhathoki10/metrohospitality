# Metro Hospitality: refinement QA report

Date: 2026-12-18. Scope: independent design and QA refinement of the existing Next.js site (charcoal `#171F1C`, ivory `#F5F0E7`, gold `#9D845A`, Cormorant Garamond + Manrope). Nothing was deployed, committed, pushed or opened as a PR.

How things were measured: production build (`next build` + `next start`) in Chromium (Playwright, GPU ANGLE/D3D11 and SwiftShader), Windows, local machine. Not tested: Safari, Firefox, real phones or tablets, the user's ngrok tunnel, screen readers, INP. These are marked **unverified** below.

## 1. Independent critique of the "before" state (from rendered pixels)

| Area | Finding |
|---|---|
| Hero | Heavy dark overlay and a cloudy sky; headline set over the building; logo on a boxy plaque; content faded in over ~1.2s |
| Typography | Gold italic on every H2, so no hierarchy |
| Photography | Roadside signage prominent in the intro; room photo dominated by floor; lounge storefront reused for coffee; huge empty beige frames (lazy images not yet loaded or revealed: 24 of 62 wheel-scroll frames) |
| Scroll | Pinned 60vh dark stage steps with large dead space; too many dark/light alternations; page 18,678px tall at 1440 |
| 3D | Toy-like overview: flat green lawn, plain sky. The scene does initialise (GPU WebGL reached "3d" in ~4.5s, SwiftShader ~5.5s) with no runtime errors or failed requests. The audit's "static fallback" is most likely a slow first ~4.9 MB download plus a poster that looks identical to the live scene. **Unproven for the user's tunnel.** |
| Celebrate | Slideshow caption/photo could desync on reverse, rapid and resize cases (IntersectionObserver-based) |

## 2. What changed

- **Hero (revised on client feedback)**: the client preferred the original full-bleed photograph behind the headline over my split layout (ivory panel + floral aisle; kept in `compare/` and `hero-celebration-1440.png`). Restored: building photo full-bleed, headline over it, gold italic phrase, "Explore Metro" + "Plan your event". Kept from the refinement: solid ivory header with the logo free of a plaque, no hidden content at load (transform-only entrance), the preloaded LCP image, and a lighter shade (left and foot only on desktop, foot only on phones) instead of the flat dark overlay. This deliberately departs from the brief's "no type over the building" rule, at the client's request. Captured at 1440/1920/768/390 in `r4/`.
- **Story / Celebrate / Stay & dine / People / Gallery / Visit** rewritten around the photo tiers below. Plain H2s; compact offerings; room framed on the bed; coffee and children's park are text-led (no storefront reuse, no invented photo); namaste photo is the lead image of People.
- **Celebrate sequence**: active step now computed from a reading line on every scroll/resize frame (`src/lib/readingLine.ts`, tested). Stress e2e covers rapid jumps, reverse and resize; a phone test checks every caption has its own photo.
- **Gallery**: curated order, justified equal-height rows (`src/lib/justified.ts`, tested), tiered target heights, filter chips and lightbox that browses within the filter.
- **Reveal**: `RevealObserver` waits for image load before unveiling and eager-loads images near the viewport. Blank frames while wheel-scrolling went from 24/62 to 1/47.
- **Navigation**: direction-aware header (hides on scroll down, returns on scroll up or focus); mobile menu is a native `<dialog>` with `aria-expanded`/`aria-controls`, Escape, scroll lock and focus restore (covered by e2e).
- **Scroll height**: page 18,678px → ~14,933px at 1440 (−20%); Discover pin 290vh desktop / 230vh mobile.
- **3D**: nothing 3D is requested until the first scroll/touch/key (or 10s, or a restored scroll position); procedural cumulus sky and lawn variation added to the scene. Root-cause fix found during final QA: a page already scrolled at hydration never armed the detector (fixed, e2e green).

## 3. Photography asset inventory

Tiers: **S** signature, **T** supporting, **D** documentary. No AI imagery, no stretching (all use `object-fit: cover` with a per-photo focal point, or true aspect ratio in the gallery rows). Resolution is the source file.

| Photo (`photos.ts` key) | Subject | Size | Orient. | Tier | Placement | Crop / focus | Notes |
|---|---|---|---|---|---|---|---|
| hallAisle | Hall aisle with flower borders | 1200×1600 | portrait | S | **Hero**, gallery | 50% 58% | Also in celebrate sequence |
| durbarClouds | Building, clouds | 2000×1500 | landscape | S | Discover poster/gallery | | Not used in hero (cloudy) |
| durbarRedCarpet | Red-carpet celebration, building | 923×1228 | portrait | S | Discover end reveal (arched), gallery | | **Low-res: weakest signature asset** |
| banquetLawn | Banquet lawn | 2000×1500 | landscape | S | Visit photo band (no overlay), gallery | 55% 62% | |
| teamNamaste | Staff, namaste | 923×928 | square | S | People (lead) | | **Low-res** |
| banquetThroughGate | Banquet through gate | 1053×1280 | portrait | T | Story intro (4:5), gallery | | |
| banquetEntrance | Banquet entrance | 2048×1365 | landscape | T | Celebrate (sticky arch), gallery | | |
| stageSofa | Stage with sofa | 2048×1365 | landscape | T | Celebrate sequence, gallery | | |
| stageThrones | Stage thrones | 2048×1365 | landscape | T | Celebrate sequence, gallery | | |
| hallChairs | Hall with chairs | 2048×1365 | landscape | T | Celebrate sequence, gallery | | |
| courtyardDusk (courtyard-arch) | Courtyard at dusk | 2048×1365 | landscape | T | Gallery | | |
| roomTwin | Twin guest room | 900×1600 | portrait | T | Stay (5:4) | 50% 32% (bed, not floor) | Single room type only |
| kitchenPlates | Plated food | 1200×1600 | portrait | T | Dine lead (4:3) | 50% 66% | Only food photo |
| loungeFacade | Lounge facade | 1280×960 | landscape | T | Dine (small), gallery | | |
| baristas | Reception/coffee staff | 923×614 | landscape | T | People caption | | Low-res |
| loungeStorefront | Lounge storefront | 1027×1280 | portrait | D | Gallery only | | No longer reused for coffee |
| loungeGate | Lounge gate | 1280×691 | landscape | D | Gallery only | | |
| signage | Roadside red sign | 1500×2000 | portrait | D | Visit/location thumbnail, gallery | | Moved out of the intro |
| afterDark | Night exterior | 2048×1365 | landscape | D | Gallery | | |

Duplicates: no photo is used twice within one section; the same photo may appear once in its chapter and once in the gallery (expected). Loading: hero image preloaded (`fetchPriority=high`); everything else lazy, flipped to eager within 250% of the viewport; dimensions reserved (CLS 0).

## 4. 3D verification (actually run)

- Model: `public/models/durbar/metro-durbar.glb` 2.86 MB (Draco), baked lightmaps, sprite trees, camera spline driven by scroll progress.
- Desktop 1440, forward then reverse in 6 stops each: mode "3d", caption beats in step, 0 mismatches, no errors (`r3/seq-desktop*`).
- Phone 390×844, same sequence: mode "3d", 0 mismatches, no errors (`r3/seq-phone*`). The arched real-photo reveal opens at the end in both.
- Fallbacks: reduced motion → 3D never downloaded (e2e); no WebGL → labelled still frame, and the photo still opens at the end (e2e, after the fix above); saveData → skipped.
- Hero requests no 3D assets (e2e + `resources.txt`: 0 KB at load).
- Payload when the chapter is approached: desktop ~4.7 MB model/lightmaps/sprites/decoder + ~1.2 MB scene JS; phone ~4.3 MB + 1.2 MB (`resources.txt`).
- Software-rendered WebGL runs at ~3 fps on desktop (SwiftShader); not representative of real GPUs. Real devices **unverified**.

## 5. Performance and accessibility (measured)

Lighthouse 13.9.0, production build on localhost (`lighthouse/`):

| | Perf | A11y | BP | SEO | LCP | CLS | TBT | Transfer |
|---|---|---|---|---|---|---|---|---|
| Mobile | 96 | 100 | 100 | 100 | 2.2 s | 0 | 180 ms | 553 KiB |
| Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 | 0 ms | 594 KiB |

These are local, no network throttling beyond Lighthouse's own mobile profile, and do not include the 3D payload (loaded only on approach). Console on production: no errors; one known third-party warning, "THREE.Clock: This module has been deprecated" (from react-three-fiber; not fixable here).

Responsive check at 320, 375, 390, 430, 768, 1024, 1440, 1920: no horizontal overflow, no errors (`r3/widths*`).

axe (WCAG 2.2 AA tags) on `/`, `/contact`, `/no-such-page`: no serious/critical violations. **Unverified:** screen reader pass, INP, forced-colours, zoom to 400%.

## 6. Checks (final run, after the last code change)

| Check | Result | Log |
|---|---|---|
| `tsc --noEmit` | pass | `logs/tsc.txt` |
| ESLint | pass, no issues | `logs/eslint.txt` |
| Vitest | 4 files, 29 tests pass | `logs/vitest.txt` |
| `next build` | pass, 10 static routes | `logs/build.txt` |
| Playwright e2e | **68 passed, 8 skipped (platform-inapplicable), 0 failed** | `logs/e2e.txt` |

History, for honesty: e2e run 1 had 2 failures caused by my changes (3D loaded at page load; lightbox order), fixed. A first final run died with 8 failures from "insufficient memory" on the machine (log kept as `logs/e2e-attempt1-out-of-memory.txt`); the rerun at 2 workers found one genuine regression (no-WebGL notice not shown when already scrolled at load), which I fixed and re-verified.

## 7. Weighted score (honest)

| Category | Max | Score | Basis |
|---|---|---|---|
| Creative direction | 10 | 7 | Coherent ivory/charcoal/gold editorial system; some sections still conventional |
| Hero | 15 | 11 | Full-bleed building photo restored per client; lighter shade, clear actions, nothing hidden at load; type still crosses the building (client choice), not tested on real devices |
| Photography | 20 | 14 | Best use of what exists; limited by supplied assets (low-res signature images, one food photo, no coffee/park/restaurant) |
| 3D | 15 | 8 | Real scroll-driven WebGL model with fallbacks, verified; still stylised and approximate, not photoreal, real-GPU performance unverified |
| Motion/narrative | 10 | 7 | Sync fixed and stress-tested; shorter page; first 3D load is heavy |
| Typography/layout | 10 | 8 | Deliberate hierarchy, one italic; 1920 hero text column slightly small |
| Mobile | 10 | 8 | Checked 320–1024 in emulation only |
| Performance/a11y | 10 | 8 | Lighthouse 96–100/100, axe clean; INP and assistive-tech unverified |
| **Total** | **100** | **71** | Below the 90 target. The gap is mostly assets and 3D realism, not code. |

## 8. Missing client assets

- Restaurant interior and more dishes (only `kitchenPlates` exists).
- More than one room type; bathroom and amenities.
- Coffee counter / juice photography.
- Children's park photograph (none supplied; none invented).
- Higher-resolution originals of red carpet, namaste and baristas photos.
- Logo as a vector; confirmation of permission to publish the staff photos.
- Verified details needed for further copy: opening hours, capacities, menus (none invented).

## 9. Remaining limitations

- 3D proportions are approximate; no photoreal claim.
- ~4.9 MB (desktop ~5.9 MB with scene JS) downloaded when the chapter approaches; slow on weak connections even though it is lazy.
- Chromium only; no Safari/Firefox/real devices; user's ngrok tunnel untested.
- `next/image` is slow on the first request after a cold cache.
- Dev server (`next dev`) on OneDrive served stale code; visual QA used production builds.
- `docs/` (ASSET-INVENTORY, KNOWN-GAPS) still describe the earlier iteration; this report supersedes them for the current design.

## 10. Evidence index

`compare/` before/after hero (desktop + mobile) · `before/` baseline captures · `r1`/`r2`/`r3` after captures per round (`r3` is final: sections, widths, 3D sequences) · `hero-*.png` A/B · `lighthouse/` · `logs/` · `resources.txt` · tools in `qa/tools/`.
