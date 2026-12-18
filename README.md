# Metro Hospitality — website

The official website of Metro Hospitality, Doghare, Tulsipur-9, Dang, Nepal: a banquet hall, restaurant and lounge, residency rooms, a coffee and juice counter, and a children's park.

The site introduces the venue and helps visitors get in touch. **There is no online booking**: every call to action is a phone call, a WhatsApp message (with a pre-filled question) or Google Maps directions.

Design and build notes are in [`docs/TRANSFORMATION-REPORT.md`](docs/TRANSFORMATION-REPORT.md). Open questions and limits are in [`docs/KNOWN-GAPS.md`](docs/KNOWN-GAPS.md).

## Stack

- **Framework:** Next.js 16 (App Router, every route static), React 19, TypeScript in strict mode.
- **Styling:** Tailwind CSS 4, with the design system in `src/app/globals.css`:
  - colours: charcoal `#171F1C`, ivory `#F5F0E7`, gold `#9D845A`;
  - a fluid type scale;
  - the motion primitives.
- **Fonts:** Cormorant Garamond (display, 500/600, roman and italic) and Manrope (text), through `next/font`.
- **Photography:** the client's own photographs, served by `next/image` as AVIF and WebP.
- **3D:** one chapter, "Discover Metro". A photo-referenced Blender model of Metro Durbar with baked lighting, rendered with three.js through @react-three/fiber and drei. It loads only when the chapter is near; see below.
- **Animation:** no animation library. Reveals and the hero entrance are CSS. The 3D chapter reads one scroll-progress value per animation frame. Lenis smooths wheel scrolling on mouse devices only, never loads on phones, and is off with reduced motion.

## Home page

| # | Chapter | Component |
|---|---|---|
| 01 | Welcome (hero photograph) | `src/components/home/Hero.tsx` |
| 01 | A place to come together | `home/Story.tsx` |
| 02 | Discover Metro (3D) | `home/Discover.tsx`, `src/components/discover/DurbarScene.tsx` |
| 03 | Celebrate beautifully | `home/Celebrate.tsx`, `home/StageSequence.tsx` |
| 04 | Stay, dine & unwind | `home/StayDine.tsx` |
| 05 | The people | `home/People.tsx` |
| 06 | A closer look (gallery and lightbox) | `home/Lookbook.tsx` |
| 07 | Your next beautiful memory (visit and contact) | `home/Closing.tsx` |

**The 3D chapter.** It is a tall section with a sticky stage. Scrolling walks the camera up the forecourt to the porch, then an arched window opens on the real photograph from the same spot. The camera path and captions are timed in `src/lib/discoverTimeline.ts`, which is unit-tested.

- **Before the scene is ready**, a still frame of the same scene is shown.
- **The scene is never downloaded** with reduced motion, data saver or no WebGL; the still frame stays and is labelled as a still. An error boundary falls back to it if WebGL fails at runtime.
- **Phones and tablets** get lighter lightmaps and a lower pixel ratio.
- **Model sources:** `blender/build_durbar.py`, which lists what is verified from the photographs and what is estimated. Web assets live in `public/models/durbar/`, and the Draco decoder in `public/draco/`.

## Commands

```bash
npm install
npm run dev               # http://localhost:3100
npm run build && npm start
npm run lint
npm run typecheck
npm test                  # unit tests (Vitest)
npm run test:e2e          # end-to-end, accessibility and SEO tests (Playwright; run a build first)
npm run photos:prepare    # rebuild the photographs in src/assets/photos/ from assets/source/ (originals untouched)
npm run photos            # rebuild src/assets/venue/ (the courtyard-at-dusk photo) with the earlier script
node scripts/make-brand-assets.mjs   # rebuild the Open Graph image and Apple icon
```

QA tools (run against `npm start`):

```bash
node qa/tools/widths.mjs http://localhost:3100/ <outDir>               # 8 widths: screenshots, overflow, console errors
node qa/tools/walk.mjs http://localhost:3100/ <outDir> 390 844 reduced  # whole page, screen by screen
node qa/tools/discover-seq.mjs http://localhost:3100/ <outDir> 1440x900 # 3D chapter forward and reverse
node qa/tools/contact-sheet.mjs <dir> <out.jpg> <cols> <thumbWidth>
```

Rebuilding the 3D model needs Blender 5.x:

```bash
blender -b --factory-startup -P blender/build_durbar.py -- build bake sprites export
```

## Updating content

| What | Where |
|---|---|
| Phone numbers, WhatsApp, address, map pin, social links, amenities | `src/content/site.ts` (each fact notes its source; unknowns stay `null` and are hidden) |
| Photos, alt text, captions, gallery categories | `src/content/photos.ts` (crops and corrections in `scripts/prepare-photos.mjs`) |
| Chapter copy: offerings, occasions, stage sequence | `src/content/home.ts` |
| 3D chapter captions | `src/components/home/Discover.tsx` (`BEATS`) |
| Labels on the call-to-action buttons | `src/content/actions.ts` |
| Navigation | `src/content/navigation.ts` |
| Production domain | Set the `NEXT_PUBLIC_SITE_URL` environment variable (see `.env.example`). On Vercel the production URL is detected automatically. |

**Adding online booking later.** Add a `"book"` action in `src/content/actions.ts`, handle it in `src/components/ui/ContactActions.tsx`, and create the `/book` route. Every call to action already renders through `ContactActions`, so no page layout needs to change.

## Still needed from the client

These are listed in full in [`docs/KNOWN-GAPS.md`](docs/KNOWN-GAPS.md):

- confirmation of the WhatsApp number;
- email, opening hours and hall capacity;
- permission for every photograph, plus sharper originals of the three screenshot-sourced ones;
- a children's park photograph;
- a vector logo;
- copy approval;
- the domain.
