# Metro Hospitality — website

The official website of Metro Hospitality, Doghare, Tulsipur-9, Dang, Nepal: a banquet hall, restaurant, residency, coffee shop and children's park.

The site introduces the venue and helps visitors contact it. **There is no online booking**: every call to action is a phone call, a WhatsApp message (with a pre-filled question) or Google Maps directions.

## Stack

- Next.js 16 (App Router), React 19, TypeScript in strict mode
- Tailwind CSS 4, with design tokens in `src/app/globals.css`: a neutral grey canvas, plus the navy (accent) and green (brand surface) taken from the official logo
- Font: Geist (400 / 500 / 600), loaded through `next/font`
- Official logo extracted from the Facebook profile picture by `node scripts/make-logo.mjs` (also builds the favicon and Apple icon)
- 3D hero: three.js through @react-three/fiber, in `src/components/three/`. The model is built from primitives and canvas-drawn textures, with no model files to download. It loads only after the page is idle, as a separate chunk (about 243 KB gzipped).
- Hand-drawn SVG illustrations in `src/components/illustrations/`: the Metro Durbar poster, five service spot illustrations and a marigold toran divider. They share the 3D model's palette (`src/components/three/palette.ts`).
- Apart from the 3D hero, there are no animation libraries. Reveals use plain CSS and one IntersectionObserver, and they respect `prefers-reduced-motion`.
- Every route is static.

## Home page structure

1. **Hero: "Over the grounds"** (`src/components/sections/Hero.tsx`, `HeroStage.tsx`, `src/components/three/`). An illustrated 3D diorama of the grounds: the Metro Durbar building, Metro Banquet, the lawn and mandap, the coffee kiosk, the children's park, the gate, string lights and falling marigold petals.
   - The hero is a tall section with a sticky stage. Scrolling through it flies the camera from a midday overview, to a map view with each place labelled, then over the gate and down the red carpet to the door at golden hour. The windows and string lights come on as it does.
   - Three copy beats cross-fade with scroll. The timeline lives in `src/lib/heroTimeline.ts`, which is unit-tested and free of three.js.
   - The H1 and the Call/WhatsApp buttons are server-rendered, so the 3D never delays them. Until the scene has drawn, the SVG poster (`MetroDurbarArt`) stands in for it.
   - With reduced motion, data saver or no WebGL, the poster stays and the 3D code is never downloaded. If WebGL fails at runtime, an error boundary falls back to the poster.
   - Rendering pauses while the hero is off screen. Phones get fewer petals, a smaller shadow map and a lower pixel ratio.
   - The layout of the grounds is illustrative ("not to scale"): the buildings follow the photographs, but their positions are approximate.
   - Check it with `node qa/hero-frames.mjs`, which takes desktop and phone screenshots at three points in the scroll.
2. **The venue walk: "From the gate to the stage"** (`src/components/sections/VenueWalk.tsx`, content in `src/content/venue.ts`).
   - A photo frame stays pinned while four chapters scroll past: Arrive, Gather, Celebrate, After dark.
   - Each chapter's photo rises into the frame like a stage curtain going up.
   - The whole section fades from day to night for "After dark".
   - The facts appear in the chapter they belong to.
   - On desktop, chapters scroll on the left with the frame pinned on the right, plus a named chapter index. On phones and tablets, the frame pins at the top and moves up into the header's space when the header hides; chapters scroll beneath it, with progress bars underneath.
   - About 2 KB of client JavaScript (`SceneDriver.tsx`). It only sets attributes; the transitions are CSS.
3. **Under one roof** (`src/components/sections/UnderOneRoof.tsx`, content in `src/content/services.ts`): the five parts of Metro named in its Instagram bio, each with a photo, a spot illustration and an "Ask about…" WhatsApp link. The children's park has no photo yet, so its card is an illustration.
4. **Occasions:** each occasion is a link that opens WhatsApp with a question about it.
5. **Namaste** (`Team.tsx`): the reception team photo, explaining why every call to action is a conversation rather than a booking form.
6. **Visit & contact:** the single place on the page with the address and every phone number, plus a photo of the Metro Durbar building to look out for.

## Scrolling

The scroll feel is modelled on siddharthahospitality.com, which uses GSAP ScrollSmoother with `smooth: 1.5` (about 1.3 MB of JavaScript):

- **Smooth wheel and trackpad scrolling:** Lenis (~5 KB gzipped), in `src/components/providers/SmoothScroll.tsx`, set to `lerp 0.075`.
  - It follows the same ease-out curve. On a 600 px scroll it covers about 50% in 175 ms, 87% in 450 ms and 99% in 1.1 s (the reference: 46% / 85% / 99%).
  - It loads after the page is idle, only on mouse or trackpad devices. **Phones never download it** and keep native touch scrolling.
  - It is off with `prefers-reduced-motion`.
  - Check it with `node qa/scroll-feel.mjs`.
- **Section links** (`/#venue`, `/#occasions`, `/#visit`) glide to their section and stop 88 px below the top edge.
- **A scroll-progress ring** (`src/components/ui/ScrollProgress.tsx`) also works as a back-to-top button.
- **The header** hides while scrolling down and comes back on any upward scroll.
- **Content and photos** fade up into view, and photos settle from a slight zoom. This uses only CSS transform and opacity.

## Performance

Lighthouse mobile results (Moto G class phone, 4× CPU slowdown), measured **before the 3D hero was added**. Re-measure them: the hero's LCP is now its server-rendered headline text, and the three.js chunk loads after the page is idle.

| | Home | Contact | Reference site, home |
|---|---|---|---|
| Performance (simulated slow 4G) | 87–92 | 94–95 | 18 |
| LCP (simulated slow 4G) | 3.2–3.4 s | 2.8–2.9 s | 35.6 s |
| LCP (real throttling, slow 3G: 300 ms RTT, 700 Kbps) | 4.5 s | 4.0 s | — |
| Layout shift (CLS) | 0 | 0 | 1.37 |
| Page weight | 348 KB | 260 KB | 27.8 MB |
| Accessibility / Best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 | — |

How this is achieved:

- **Images:** AVIF/WebP at quality 70, resized for each screen, with no blur-filter placeholders. Every photo except the hero lazy-loads.
- **Fonts:** one font family (about 29 KB).
- **JavaScript:** photos render on the server, and the smooth-scroll code is loaded only on desktop.
- **Map:** loads only when the visitor taps "Show map".

Two optimisations were tried, measured and rejected because they didn't help:

- inlining the CSS
- blur image placeholders, which cost about 1.1 s of main-thread time on mobile

## Commands

```bash
npm install
npm run dev          # http://localhost:3100
npm run build && npm start
npm run lint
npm run typecheck
npm test             # unit tests (Vitest)
npm run test:e2e     # end-to-end, accessibility and SEO tests (Playwright; builds must exist)
node qa/screenshots.mjs   # screenshots at 375/390/430/768/1280/1440 into qa/screenshots/
npm run photos       # rebuild cropped photos from assets/source/
node scripts/make-brand-assets.mjs   # rebuild the Open Graph image and Apple icon
```

## Updating content

| What | Where |
|---|---|
| Phone numbers, WhatsApp, address, map pin, social links, amenities | `src/content/site.ts` (every fact has its source noted) |
| Occasions list | `src/content/occasions.ts` |
| Photos and alt text | `src/content/photos.ts`. Masters live in `assets/source/`, crops in `scripts/process-photos.mjs`. |
| Labels on the call-to-action buttons | `src/content/actions.ts` |
| Navigation | `src/content/navigation.ts` |
| Production domain | Set the `NEXT_PUBLIC_SITE_URL` environment variable. On Vercel the production URL is detected automatically. |

**Adding online booking later.** Add a `"book"` action in `src/content/actions.ts`, handle it in `src/components/ui/ContactActions.tsx`, and create the `/book` route. Every call to action already renders through `ContactActions`, so the page layouts don't need to change.

## Still needed from the client

1. **The WhatsApp number.** The site uses 984-3084204, which is the only number marked "WhatsApp" in the public listings. Also: which number belongs to which person or desk.
2. **Permission to use the photos.** Six are the venue's own photos from its Bihebazaar listing (2022). The other nine were sent over WhatsApp in December 2026. Four of those are phone screenshots of Facebook posts, cropped to the photo and only 738 px wide: the team, the baristas, the room collage and the red-carpet entrance. The originals would be sharper. **A photo of the children's park** is still missing; its card uses an illustration until then.
   - Also: is "Metro Durbar / Metro Hall" the residency and restaurant building? The 3D map labels it only by its sign for now.
3. **Details to publish.** Hall capacity, rooms, menus and rates, opening hours and an email address. None of these are public yet, so the site leaves them out.
4. **What the site may claim.** Should it mention air conditioning, booking the courtyard or lawn for events, or the Metro Lounge or bar by name? All are visible in the photos, but none is stated anywhere, so the site doesn't claim them yet.
5. **Copy approval.** The hero line ("Your celebration, from the gate to the stage.") and the three-step "Visit & contact" process.
6. **The original logo file.** The site uses the logo from the Facebook profile picture, which is a 640px JPEG. A vector (SVG/AI/PDF) or high-resolution PNG would make it sharper. Drop it into `assets/source/` and update `scripts/make-logo.mjs`.
7. **The domain name.**
