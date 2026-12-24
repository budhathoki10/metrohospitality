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
- **3D:** the opening. A photo-referenced Blender model of Metro Durbar with baked lighting, rendered with three.js through @react-three/fiber and drei. It downloads after the page has loaded; see below.
- **Animation:** no animation library. Reveals and the hero entrance are CSS. The 3D chapter reads one scroll-progress value per animation frame. Lenis smooths wheel scrolling on mouse devices only, never loads on phones, and is off with reduced motion.

## Home page

| Chapter | Component |
|---|---|
| Opening: Metro Durbar in 3D, with the headline | `src/components/home/Opening.tsx`, `src/components/discover/DurbarScene.tsx` |
| A place to come together | `home/Story.tsx` |
| Celebrate beautifully | `home/Celebrate.tsx`, `home/StageSequence.tsx` |
| Stay, dine & unwind | `home/StayDine.tsx` |
| The people | `home/People.tsx` |
| A closer look (gallery and lightbox) | `home/Lookbook.tsx` |
| Your next beautiful memory (visit and contact) | `home/Closing.tsx` |

**The 3D opening.** The site opens inside a live 3D Metro Durbar: a tall section with a sticky stage. Scrolling flies the camera from above the grounds, past the trees and the children's play area on the left lawn, down the forecourt to the porch, where a flower gateway frames the doors, and on the last beat a red carpet rolls out from the doors. It stays one continuous 3D scene to the end, with no cut to a photograph. The play area, the extra trees, the gateway and the carpet are modelled live in `src/components/discover/Grounds.tsx` and `DurbarScene.tsx`, on top of the Blender bake. Camera path, captions and carpet are timed in `src/lib/discoverTimeline.ts` (unit-tested), which also sets how the view shifts so the building clears the copy (right of centre on wide screens, upper half on portrait ones).

- **First paint** is a still rendered by the live scene from its first camera frame (`src/assets/renders/`), so it is the LCP image and the canvas fades in over an identical frame. Re-render it whenever the model, lighting or framing changes: `npm run build && npm start`, then `node qa/tools/capture-posters.mjs`.
- **The scene downloads after the page's load event**, at an idle moment. It is never downloaded with reduced motion, data saver, no WebGL or on a low-power phone; then the opening is one screen (still plus headline, no scroll travel). An error boundary falls back to the still if WebGL fails at runtime.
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
node qa/tools/opening-seq.mjs http://localhost:3100 <outDir> 1440x900    # 3D opening, forwards and back
node qa/tools/interactions.mjs http://localhost:3100/ [w] [h]          # gallery, lightbox, call, map, sequence, anchors
node qa/tools/baseline.mjs http://localhost:3100 <outDir>              # six viewports, every section + contact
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
| 3D opening captions and headline | `src/components/home/Opening.tsx` (`BEATS`) |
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
