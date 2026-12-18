> Historical: describes the previous iteration. The current transformation is in TRANSFORMATION-REPORT.md, and open items are in KNOWN-GAPS.md.

# Photography inventory and shot plan

Inspected all six authentic source photographs in the contact sheet and read source dimensions with Sharp. Every original remains unchanged. All are landscape, 2048×1365, JPEG; dated listing photographs, not new event evidence. Existing processed variants are in `src/assets/venue`; the central registry is `src/content/photos.ts`.

| Original | Subject / quality | Assigned composition / crop / focal point | Prior use |
| --- | --- | --- | --- |
| `p1-entrance.jpg` | Decorated banquet entrance; daylight, slightly bright highlights | Walk chapter entrance; 3:2, central doors at 50% 45% | Prior walkthrough, gallery |
| `p2-stage-sofa.jpg` | Floral stage, red sofa; balanced horizontal frame, moderate source detail | New hero; preserve full stage at 50% 50%, contained 16:9 expanding to 2:1 | Prior receptions/gallery |
| `p3-hall.jpg` | Covered chairs and timber-ribbed ceiling; useful architectural evidence, older quality | Architecture 16:9 with upper ceiling visible, 50% 35%; walk hall 3:2 | Prior architecture/facility/walk/gallery |
| `p4-after-dark.jpg` | Lounge buildings and actual lighting at dusk; low-light grain | Final walkthrough chapter, 3:2 at 55% 50%; no invented night edit | Prior walkthrough/gallery |
| `p5-stage-thrones.jpg` | Decorated throne stage; strong symmetry, moderate source quality | Occasion showcase and gallery; 3:2 at 50% 50% | Prior hero/walk/occasion/gallery (overused) |
| `p6-courtyard-arch.jpg` | Decorated courtyard and banquet exterior; tree/car visible | Walk courtyard, 3:2 at 50% 50%; gallery context | Prior hero/story/gallery |
| `logo-facebook-profile.jpg` | 640×629 profile image; raster source only | Existing extracted official logo, never a property photograph | Header/icons/social preview |
| `metro-lounge-exterior-original.jpg` | Client supplied during audit; 1280×692, landscape, clear daylight view of red panels and connecting structure | Welcome to Metro, 1.85:1 desktop / 1.4:1 mobile; 50% 50%; optimized separate WebP without upscaling or recolouring | Newly integrated |

## Missing shot checklist

- Higher-resolution exterior original would improve large-screen detail; supplied 1280×692 original is preserved and already integrated.
- Restaurant interior and dining seating.
- Real dishes and catering/buffet arrangement.
- Residency rooms and bathrooms, separately labelled by room type.
- Coffee counter and seating.
- Children's park and access.
- Current occasion-specific photographs with publication permission; do not label a generic decorated stage as evidence of a particular ceremony.
- Prefer new high-resolution hall/ceiling/stage originals for large desktop use.

Replace the corresponding `photo` in `src/content/editorial.ts` or the `exterior` entry in its asset manifest. Placeholder dimensions and foreground media semantics are shared with real images. Obtain publication rights and identifiable-guest consent before adding event photos.
