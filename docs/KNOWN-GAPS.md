# Known gaps, open questions and unverified items

This goes with [`TRANSFORMATION-REPORT.md`](TRANSFORMATION-REPORT.md). Nothing here is hidden from visitors behind invented content. Where a fact is unknown, the site leaves it out.

## Needs the client

1. **WhatsApp number.** The site uses 984-3084204, the only number marked "WhatsApp" in public listings. It is flagged `confirmed: false` in `src/content/site.ts`. Please confirm it, and say which number belongs to which desk or person.
2. **Email, opening hours, hall capacity.** All three are `null` in `site.pending`, and the components hide them. Capacity is described as flexible ("tell the team how many guests you expect"), with no number.
3. **Prices, packages, room counts, menus.** None were supplied, so none are published. Every "Ask about…" link opens WhatsApp with a pre-filled question instead.
4. **Staff names and roles.** None were supplied. The People chapter shows the team without names and does not alter anyone's appearance.
5. **Photo permissions.** Please confirm the venue may publish all 19 photographs. That includes the 7 older listing photos: the two stages, the hall, the entrance, the kitchen, after dark and the courtyard at dusk.
6. **Sharper originals for three photos.** The red-carpet entrance, the team namaste and the baristas came as phone screenshots. They are cropped to the photo and are 923px wide. They are used at sizes that hold up, but the camera originals would be sharper, especially the red-carpet image, which fills the screen at the end of the 3D chapter.
7. **A photograph of the children's park.** None exists, so the park appears as text only. A photo can drop into `StayDine.tsx` without any layout changes.
8. **Logo source.** The logo is extracted from a 640px social-media JPEG. A vector or high-resolution file would make it sharper.
9. **Copy approval.** This covers the hero line ("Your family's big day, at Metro Durbar."), the chapter titles, and the occasion and stage-sequence wording. Decoration wording was kept modest: it says what the photographs show, not what is promised for every event.
10. **Domain.** Set `NEXT_PUBLIC_SITE_URL` before a production build.

## 3D: honest limits

- **Proportions are approximate.** The model is built from two front photographs, scaled from a person and standard door heights. The site says so next to the scene.
- **The rear, the roof and the right wing's depth are inferred.** The camera stays in front of the building, where the references support the model.
- **The sky is a clean gradient,** not the cloudy sky in the hero photograph. Matching clouds in 3D would add weight, and the photograph already carries that mood.
- **Planting is approximate.** Trees and shrubs are rendered billboards, not individually modelled; their positions follow the photographs.
- **Payload.** Reaching the chapter downloads about 4.5 MB on phones and 4.9 MB on desktop (model, lightmaps, sprites, decoder, scene code). This happens only when the chapter is close, and never with reduced motion, data saver or no WebGL. On slow mobile connections, the still frame shows until the scene is ready.
- **No textures or details invented beyond what's visible.** The script lettering, damask columns, crests and paving pattern are modelled from the photographs. Anything not visible was kept plain.

## Performance and testing limits

- **Home LCP on simulated mobile is 2.6 s,** against a 2.5 s target. This is Lighthouse's slow-4G simulation. In the same runs, observed traces show 0.76–1.1 s. The hero image is already preloaded at high priority and was cut from 132 KB to 73 KB. The rest is bandwidth shared with three preloaded font files (about 100 KB). Not preloading the italic face would save about 0.1 s, but because of how `next/font` splits families it would show a faked italic in the headline, so it wasn't done.
- **INP is unmeasured.** It needs field data from real visitors (for example the Chrome UX Report or Vercel Speed Insights after launch). The lab proxy, TBT, is 490–640 ms on home mobile under 4× CPU throttling: React hydration plus the first layout of a long page.
- **Browsers.** Automated tests and screenshots ran in Chromium only, desktop plus mobile emulation. Safari (iOS and macOS) and Firefox have not been tested. CSS scroll-driven animation (the hero parallax) is applied only where supported, so other browsers simply show a still hero.
- **No physical devices.** Testing used emulated phone and tablet viewports and touch. A pass on real mid-range Android and iOS phones is recommended, especially for 3D smoothness and memory.
- **The image optimiser's first request is slow.** On a cold cache (the first Lighthouse run after a restart) the server encodes AVIF on demand. A CDN, such as Vercel's image cache, removes this after first use.

## Repository housekeeping

- **Archived prototype.** The old editorial prototype is in `docs/archive/editorial-prototype/`, excluded from type-checking and lint. Delete it once it's no longer wanted.
- **Large intermediate files.** `blender/out/` holds intermediates of about 190 MB (bake `.npy` arrays and full-resolution PNGs). They aren't needed to run the site. Before any commit, decide whether to keep them, move them to Git LFS, or ignore them.
- **Uncommitted work.** Nothing has been committed.
- **Two photo scripts.** Both are in use: `npm run photos:prepare` builds 18 photos into `src/assets/photos/`, and `npm run photos` (the earlier script) still builds the courtyard-at-dusk photo into `src/assets/venue/`. Consolidating them is a small follow-up.
- **Older QA scripts.** `qa/hero-frames.mjs`, `qa/scene-frames.mjs`, `qa/full-page.mjs` and the other scripts at the top level of `qa/` were written for the previous design and target markup that no longer exists. The current tools are in `qa/tools/`.
