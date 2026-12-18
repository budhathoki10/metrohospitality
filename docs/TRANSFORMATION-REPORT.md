# Metro Hospitality: hybrid 3D cinematic transformation report

December 2026. This supersedes `REDESIGN-AUDIT.md` and `REDESIGN-OUTCOME.md`, which describe the previous iteration. Open questions and limits are in [`KNOWN-GAPS.md`](KNOWN-GAPS.md).

Nothing has been deployed, merged, committed or pushed. No paid assets were bought. No AI or generative imagery was used anywhere.

## 1. Starting point (audit)

The previous homepage opened on an illustrated 3D diorama built from three.js primitives and canvas-drawn textures, with an SVG poster as its fallback. Below that were a pinned "venue walk", illustrated service cards, an occasions list, a team section and the visit block, all set in a single Geist family. An unlinked editorial prototype also lived under a catch-all route (`app/[...slug]`).

What the brief asked to change:

- **Photography was under-used.** The real venue appeared mostly as small frames, while the hero was an illustration. The brief asks for roughly 55% photography.
- **The 3D was stylised, not realistic.** A primitive-built, "not to scale" diorama can't carry a "realistic interactive 3D" chapter.
- **The type system was too generic** for a royal, celebratory venue: one sans family and no display voice.
- **Illustrations stood in for missing photographs.** The brief asks for real photographs, or honest text where none exist.

## 2. Creative direction

**"A warm welcome, then the walk to the stage."** The page reads like an invitation card. A charcoal and ivory ground carries one restrained gold. A high-contrast Cormorant Garamond display face does the ceremony, and Manrope handles the facts. Each chapter is built around a real photograph. The single 3D chapter walks the visitor up the paved forecourt to the porch of Metro Durbar, then hands over to the real photograph from the same spot on a celebration day.

- **Tokens:** charcoal `#171F1C`, ivory `#F5F0E7`, gold `#9D845A`. Darker gold ink `#6E5A38` is used for small text on ivory (WCAG AA), and light gold `#C9B48A` on charcoal.
- **Motion vocabulary** (all CSS, all off under reduced motion):
  - line-by-line headline rise;
  - clip-path "unveil" for photographs;
  - an arch reveal for the hero aisle photo;
  - a slow settle on the hero;
  - one scroll-linked parallax (`animation-timeline: scroll()`, applied only where supported).
- **Anti-direction:** no centred-heading-plus-three-cards grids, no gradients used as decoration, no glows, and no illustration standing in for a real place.

## 3. Homepage chapters

| # | Chapter | Component | Content |
|---|---|---|---|
| 01 | Welcome (hero) | `home/Hero.tsx` | Metro Durbar under a cloud-filled sky, full screen. "Where every moment becomes *a memory.*" On portrait screens the photo fills the top 70% and fades into charcoal. |
| 01 | A place to come together | `home/Story.tsx` | Signage portrait with an overlapping lounge-gate photo. "Under one roof" list, taken from the roadside sign. |
| 02 | Discover Metro (3D) | `home/Discover.tsx`, `discover/DurbarScene.tsx` | Pinned chapter, four captions. The camera walks from the overview to the porch, then an arched window opens on the real red-carpet photograph. |
| 03 | Celebrate beautifully | `home/Celebrate.tsx`, `home/StageSequence.tsx` | Sticky aisle photo, occasion groups, a four-step stage sequence (pinned crossfade on desktop, inline images on phones), and "Have a date in mind?" with Call and WhatsApp. |
| 04 | Stay, dine & unwind | `home/StayDine.tsx` | Rooms, Metro Lounge with a kitchen inset, coffee and juice. The children's park is text only, because no photograph exists. |
| 05 | The people | `home/People.tsx` | Team namaste and the baristas, without names (none were supplied). |
| 06 | A closer look | `home/Lookbook.tsx` | Filterable masonry gallery (18 photos in 4 categories) that opens the lightbox. |
| 07 | Your next beautiful memory | `home/Closing.tsx` | Full-bleed banquet lawn, Call and WhatsApp, every phone number, the address, directions and the map (loads on tap). |

The header is transparent over the hero. It hides while scrolling down and returns when scrolling up, and the active chapter gets a gold underline. On phones, the menu is a full-screen dialog and a fixed Call / WhatsApp / Directions bar sits at the bottom. `/contact` and the 404 page were rebuilt in the same system.

## 4. Realistic 3D: what it is and how it was made

The chapter is a photo-referenced architectural model of the Metro Durbar front, modelled and lit in Blender, then shown live in WebGL.

- **Source:** `blender/build_durbar.py`, run in stages (`build`, `refs`, `bake`, `sprites`, `export`). The header of that file lists which details are verified from the photographs and which are estimated.
- **References:** the client's `durbar-facade-clouds.jpg` and `durbar-red-carpet-screenshot.png`. Scale comes from a 1.7 m standing figure and standard door heights.
- **Lighting:** Cycles bakes the diffuse lighting into lightmaps (building 4K and 2K, ground 4K). In the browser the baked surfaces use an unlit material plus lightmap. Gold ornaments use a standard material with the lightmap. Glass and steel are live PBR, lit by a sun and a hemisphere light.
- **Tone:** AgX tone mapping at exposure 1.3, plus a light CSS contrast grade on the canvas to match Blender's look.
- **Trees and shrubs:** Blender-rendered billboards with alpha that turn to face the camera.
- **Geometry:** 6 meshes and 19 materials. The main building mesh is about 192,000 vertices, Draco-compressed 12.5:1.
- **Camera:** a Catmull-Rom path (overview → approach → mid → porch) driven by scroll progress through a sine ease. It is damped, with slight mouse parallax on desktop only.
- **Timeline:** `src/lib/discoverTimeline.ts`. It has no three.js dependency and is unit-tested.
- **Asset critique rounds:** 3 of 3 used. The evidence is in `qa/audit-2026-12-18/blender-r1.jpg` to `blender-r4.jpg`, `blender-views-r3.jpg`, `blender-match-r3.jpg` and the web captures `web3d-r1` to `web3d-r3`.

**Loading and fallbacks:**

- Nothing 3D loads with the page. The scene's code (a 259 KB gzipped chunk) and the model start loading only when the chapter is 1.5 viewports away. The Lighthouse network logs confirm that the home page requests nothing from `/models` or `/draco` at load. The e2e suite checks that reduced motion never downloads the model, and that with WebGL it does load as the chapter approaches.
- The still frame shown before and instead of the live scene (`src/assets/renders/durbar-3d-*.jpg`) is a capture of this same web scene, so the hand-over doesn't jump.
- The still is labelled honestly. While the live scene runs, the caption reads "3D model built from photographs. Proportions are approximate." When WebGL isn't available it reads "Still frame of the 3D model. Interactive 3D isn't available on this device."
- **Skipped entirely** with reduced motion, data saver or no WebGL. An error boundary falls back to the still frame if WebGL fails at runtime.
- **Lite mode** (screens under 1024px or coarse pointers): the 2K building lightmap, a lower pixel-ratio cap and no mouse parallax.
- Rendering is on demand and stops entirely when the chapter is off screen.

**Download when the chapter is reached** (first visit, not compressed further over HTTP):

| | Desktop | Lite (phones/tablets) |
|---|---|---|
| Scene code (gzip) | 259 KB | 259 KB |
| Model (`metro-durbar.glb`, Draco, textures embedded) | 2.86 MB | 2.86 MB |
| Lightmaps | 782 KB (4K building + ground) | 388 KB (2K building + 4K ground) |
| Tree and shrub sprites | 835 KB | 835 KB |
| Draco decoder (wasm + wrapper) | 245 KB | 245 KB |
| **Total** | **≈ 4.9 MB** | **≈ 4.5 MB** |

Model and decoder files are served with `Cache-Control: max-age=604800, stale-while-revalidate=86400` (`next.config.ts`).

## 5. Photography

All 19 photographs are the client's own and appear unaltered in content. The only edits are crops that remove phone-screenshot letterboxing, plus small exposure, white-balance and contrast corrections. Nothing was painted in, expanded, upscaled, retouched on people, or generated. Originals in `assets/source/` were not modified.

- **Pipeline:** 18 are prepared by `npm run photos:prepare` (`scripts/prepare-photos.mjs`) into `src/assets/photos/`. The courtyard at dusk comes from the earlier pipeline (`npm run photos`, `scripts/process-photos.mjs`, source `p6-courtyard-arch.jpg`) into `src/assets/venue/`. `next/image` then serves AVIF and WebP at the required widths.
- **Full inventory:** `qa/photo-manifest.json` records, for each of the 18, the source file, source and output size, aspect and the exact edits. The crop for the courtyard photo is in `scripts/process-photos.mjs`.
- **Registry:** `src/content/photos.ts` holds alt text, captions, crop focus and gallery category. The e2e suite checks that every image has alt text, and that empty alt appears only where something else names the image.

## 6. Files

**New**

- `src/components/home/`: Hero, Story, Discover, Celebrate, StageSequence, StayDine, People, Lookbook, Closing
- `src/components/discover/DurbarScene.tsx`
- `src/components/ui/Lines.tsx`
- `src/content/home.ts`
- `src/lib/discoverTimeline.ts` and `src/lib/discoverTimeline.test.ts`
- `public/models/durbar/*`, `public/draco/*`, `src/assets/photos/*`, `src/assets/renders/*`
- `blender/` (pipeline source and outputs)
- `scripts/prepare-photos.mjs`
- `qa/tools/` (widths, walk, discover-seq, scroll-frames, contact-sheet, glb-info, dims, detect-bounds)

**Rewritten**

- `src/app/globals.css` (design system), `layout.tsx`, `page.tsx`, `contact/page.tsx`, `not-found.tsx`, `manifest.ts`
- Header, Footer and MobileActionBar
- GalleryProvider, CallSheetProvider and RevealObserver
- Button, Logo, Photo, PhotoButton and MapEmbed
- `src/content/photos.ts`, `src/content/navigation.ts`
- `e2e/site.spec.ts`

**Configuration**

- `next.config.ts`: image qualities and device sizes, plus cache headers for the model and decoder
- `tsconfig.json`, `eslint.config.mjs`: exclude `blender/`, `docs/archive/` and the vendored Draco files
- `package.json`: adds the `photos:prepare` script. No dependencies were added or removed.

**Removed**

These parts were replaced by the new design and are recoverable from git:

- the illustrated three.js diorama (`components/three/*`, `lib/scene.ts`)
- the SVG illustrations (`components/illustrations/*`)
- the old sections (`components/sections/*`)
- `lib/heroTimeline.ts` and its test
- `content/venue.ts`, `services.ts` and `occasions.ts`
- `ui/ScrollProgress.tsx` and `ui/Badge.tsx`

**Archived, not deleted**

The unlinked editorial prototype (its `[...slug]` route, components, CSS and its own `e2e/redesign.spec.ts`) moved to `docs/archive/editorial-prototype/`.

**Preserved unchanged**

- Contact data and its sources (`src/content/site.ts`), `contact.ts` and its tests
- SEO metadata and JSON-LD (`lib/seo.ts`), the sitemap and robots
- The logo and brand-asset scripts
- `ContactActions` and `Icon`

**Tests: changed, not weakened.** Tests for removed features were replaced with tests for what replaced them:

- The venue-walk, progress-ring and hero-beat e2e tests became tests for:
  - chapter order;
  - no invented figures;
  - Discover captions forwards and backwards;
  - the no-WebGL still frame;
  - reduced motion never downloading the model;
  - the model loading with WebGL;
  - the stage sequence;
  - gallery filtering;
  - the header over the hero;
  - no horizontal overflow.
- The `heroTimeline` unit tests became `discoverTimeline` tests.
- SEO, contact-only, tel/WhatsApp, internal-link, call-sheet, lightbox, map, skip-link, navigation, mobile-menu, scrolling and axe tests were all kept.

**Why there is no GSAP.** The brief allowed it, but every effect here is either a CSS animation or a single scroll-progress number read in one `requestAnimationFrame`. Adding GSAP and ScrollTrigger would ship tens of kilobytes more JavaScript for nothing the page needs. Lenis (already present) still smooths wheel scrolling on mouse devices only, never loads on phones, and is off with reduced motion.

## 7. Verification

All results are from the production build (`next build`, then `next start` on port 3100) on Windows 11, Chromium 159 (Playwright), GPU through ANGLE/D3D11, on 2026-12-18.

| Check | Result |
|---|---|
| `npm run lint` | clean |
| `npm run typecheck` | clean |
| `npm test` (Vitest) | 20 / 20 passed |
| `npm run test:e2e` (Playwright, desktop and mobile projects) | 66 passed, 6 skipped (single-project tests), 0 failed (`qa/e2e-final.txt`) |
| axe (in e2e, `/`, `/contact`, 404) | no serious or critical violations |
| Horizontal overflow at 375 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920 | 0 px on `/` and `/contact`, no console errors |
| Discover forward vs reverse scroll (11 stops each way) | identical captions both ways, live 3D at every stop, no errors (desktop 1440×900, phone 390×844) |

**Lighthouse 13.8.0** (three runs each, warm image cache). The mobile preset is a simulated Moto G Power on slow 4G with 4× CPU throttling.

| | Perf | A11y / BP / SEO | LCP (simulated) | LCP (observed trace) | CLS | TBT |
|---|---|---|---|---|---|---|
| Home, mobile | 81–84 | 100 / 100 / 100 | **2.6 s** | 0.76–1.1 s | 0 | 490–640 ms |
| Home, desktop | 95–99 | 100 / 100 / 100 | 0.3 s | ~1.0 s | 0 | 90–190 ms |
| Contact, mobile | 90–98 | 100 / 100 / 100 | 1.6 s | 0.5–0.7 s | 0–0.036 | 130–400 ms |
| Contact, desktop | 99–100 | 100 / 100 / 100 | 0.4 s | 0.55–0.78 s | 0.021 | 30–100 ms |

**Against the targets:**

- **CLS ≤ 0.1:** met everywhere.
- **LCP ≤ 2.5 s:** met on contact and on desktop. Home on simulated mobile is **2.6 s, 0.1 s over**. The hero image itself is discovered early (preloaded, `fetchpriority=high`) and is now 73 KB (it was 132 KB); the remaining time is bandwidth shared with the three preloaded font files in the simulation. See `KNOWN-GAPS.md`.
- **INP ≤ 200 ms:** cannot be measured in a lab run. INP needs field data from real visitors. TBT is the lab proxy, and home mobile's 490–640 ms comes from React hydration plus the first style and layout of a long page under 4× throttling. Deferring the lower chapters' rendering (`content-visibility`) was tried, measured with no reliable gain, and reverted.

**Where the evidence is.** Everything is under `qa/audit-2026-12-18/`:

- `widths-home/`, `widths-contact/`: first-viewport screenshots at all 8 widths
- `walk-430/`, `walk-768/`, `walk-1280/` (and `*-sheet.jpg`): the whole home page, screen by screen, with reduced motion
- `seq-desktop/`, `seq-phone/` (and `*.json`): forward and reverse frame sequences through Discover with live 3D
- `r1-*`, `r2-*`: the two website critique rounds
- `web3d-*`, `blender-*`: 3D asset critique rounds
- `lighthouse/*.json`: the Lighthouse runs above

**Fixed during final functional QA** (found in the width, walk and sequence captures):

- **Horizontal overflow at 768px (17px).** The children's-park column was too narrow for its button.
- **Portrait tablets used the full-bleed desktop hero,** which put the headline over the building's signs. The poster layout now follows screen orientation rather than width.
- **Overlapping photo insets in Story and Stay & dine never overlapped.** `PhotoButton` always added `relative` and `w-full`, which overrode the callers' `absolute` and width classes.
- **Hero, closing, contact and Celebrate button pairs** wrapped their labels or sat unevenly at 430px.
- **The Discover camera barely moved in the first fifth of the scroll.** The easing changed from cubic to sine.
- **The hero photo was oversized on phones** (the 1920 file for a roughly 1350px need). Added a 1440 image step, and the `sizes` hint now matches the portrait crop.
- **Removed the unused Devanagari font and an unused 2K ground lightmap.**
