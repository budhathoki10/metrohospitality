> Historical first iteration. The current redesign audit and acceptance results are in REDESIGN-AUDIT.md and REDESIGN-OUTCOME.md.

# Metro Hospitality delivery notes

## Creative direction and reference review

Reviewed Leela Garden in the shared browser at 1280px and 390px, including its homepage, architecture/sequence content and gallery category behavior. Reviewed the supplied Metro ngrok site at 390px and inspected all six authentic source photographs locally. Leela’s useful principles are generous editorial rhythm, venue-first storytelling, clear visit pathways and continuity through a celebration. Its full-screen photographic/video hero, black/gold identity, counts, copy and layouts are not reused.

Metro’s concept follows the curved timber ribs visible in its own hall: a shallow faceted hero frame, a restrained interpretive ceiling study, structured chapter lines and an open publication-like gallery. The SVG is an artistic line study, not a surveyed architectural drawing. Cormorant Garamond provides the editorial voice; Manrope serves navigation and body text. Both use Next.js font optimization. No Nepali copy was supplied, so no unnecessary Devanagari font is downloaded.

Palette: emerald #123D32, tea #CDE5B8, aqua #87C9CC, ivory #F7F4EB, gold #B89A60, teal #164F54, charcoal #202B26. Original logo colours are preserved rather than recoloured. Gold marks fine lines, not text that needs stronger contrast.

## Page architecture

| Route | Purpose |
| --- | --- |
| `/` | Arrival → story → architecture → walkthrough → occasions → facilities → dining → gallery → practical details → invitation |
| `/about` | Metro’s five experiences, togetherness and a visit-led introduction |
| `/venue` | Architecture, four venue chapters and planning details |
| `/celebrations` | Interactive occasion index |
| `/celebrations/weddings` | Family wedding planning sequence and discussion checklist |
| `/celebrations/receptions` | Arrival, stage, meal and reception arrangements |
| `/celebrations/traditional-ceremonies` | Pasni, bratabandha and engagement requirements |
| `/celebrations/corporate-events` | Agenda, delegates, connectivity and equipment questions |
| `/celebrations/family-gatherings` | Birthdays, anniversaries and social gatherings |
| `/experiences` | Accessible five-facility explorer |
| `/experiences/restaurant` | Current-menu and dining inquiry |
| `/experiences/residency` | Room, stay and access questions |
| `/experiences/coffee-shop` | Drinks, hours and seating inquiry |
| `/experiences/childrens-park` | Family visit and supervision questions |
| `/gallery` | Six authentic venue photographs and lightbox |
| `/contact` | All six numbers, WhatsApp, map, directions and visit preparation |
| `/privacy` | External services, local tracking hooks and hosting disclosure |

The existing `/` and `/contact` URLs remain. No route changes require redirects. Pages are statically rendered. The framework’s image optimization is used; there is no custom business backend.

## Signature interactions

- Line-masked headline entrance and independently framed stage photograph. Entrance completes promptly; no loading screen.
- Hero frame gently widens and expands on scroll in browsers supporting CSS view timelines; stable static treatment elsewhere.
- Scroll-drawn ceiling line study with a real hall photograph. Static SVG in unsupported/reduced-motion contexts.
- Desktop sticky gate-to-stage photo sequence, anchor chapter index, masked transitions and genuine evening photograph with colour transition. Mobile uses natural image/text chapters.
- Keyboard/touch-selectable occasion and hospitality indexes. Every panel is server-rendered and remains visible without JavaScript.
- Asymmetric photo gallery, native modal lightbox, captions, previous/next, arrow keys, swipe, Escape and focus restoration.
- Sticky navigation adapts to dark sections. Native modal mobile menu manages focus and scroll locking.
- Direct contextual WhatsApp inquiries, six-number call chooser on the mobile contact bar, click-to-load map and conversion integration hooks.
- Optional desktop Lenis enhancement, excluded on touch/reduced-motion devices. Initialization waits for any ongoing native anchor scroll to settle.

## Missing-photography checklist

All missing entries use labelled, fixed-aspect-ratio foreground placeholders. Replace data in `src/content/editorial.ts` and import approved assets into the photo registry; do not add CSS background photographs.

| Priority | Required photograph | Intended use |
| --- | --- | --- |
| High | Restaurant interior, dining tables, service area | Restaurant explorer and page |
| High | Actual dishes, buffet/catering arrangement | Culinary homepage section |
| High | Residency room and bathroom; room types separately | Residency explorer and page |
| Medium | Coffee shop counter and seating | Coffee explorer and page |
| Medium | Children’s park, play equipment and access | Park explorer and page |
| Medium | Clear current building exterior | Story/venue introduction; no separate uploaded exterior was present in this checkout |
| Medium | Current daytime courtyard and evening courtyard, same camera position | Optional authentic day-to-night transition, not implemented without aligned photos |
| Medium | Weddings, pasni, bratabandha, corporate setup | More specific occasion content; existing stage photos do not claim to document a particular ceremony |
| Medium | Higher-resolution banquet, ceiling and stage | Replace older source imagery for large screens |

Request original files, at least 2400px on the long side where possible, without heavy filters or watermarks. Record photographer permission and releases for identifiable guests, especially children. No guest photographs have been invented or added.

## Client verification before launch

- WhatsApp 984-3084204 is explicitly unconfirmed in the existing source registry. Confirm ownership and preferred inquiry number.
- Reconfirm all six publicly listed numbers, Google Maps pin, address and official social accounts.
- Confirm current facility operation, catering, parking, Wi-Fi, shift options and flexible seating claims inherited from the existing source notes.
- Supply hall capacity by layout, room types/rates/inclusions, restaurant and coffee hours, menus, access and park supervision details. No values are invented.
- Approve publication rights and currency of six existing photographs (registry attributes these to a May 2022 listing).
- Confirm final domain, hosting provider/privacy retention details, privacy contact and Search Console ownership. Set the canonical origin before building for production.
- Supply optional analytics identifiers and privacy requirements if tracking is commissioned. Current hooks are not an active analytics service.

## Review outcomes and limits

Creative/art direction: replaced neutral grey/navy, generic badges and repeated arches with open editorial compositions and a venue-specific frame. Reused actual photography and official logo.

Motion/UX: removed the old mobile pinning pattern; mobile chapters keep image and text together. Header stays available. Photo/occasion controls use real buttons/links. No horizontal scroll hijack or mandatory snapping.

Engineering/accessibility: added static page generation, route-specific metadata, sitemap coverage, LocalBusiness/EventVenue schema, reduced-motion treatment, visible focus, semantic placeholders and no-JavaScript fallbacks. Automated review found low-contrast chapter labels and a missing desktop photo fallback; both were corrected. A native-scroll/Lenis startup race was also addressed.

Marketing: dedicated occasion routes, consistent name/address/phone data, contextual inquiry links and refreshed authentic social preview. No fictional testimonials, prices, statistics, awards or tracking identifiers.

Remaining limits: newer/facility-specific photographs and verified operational details are needed for a complete public launch. CSS scroll timelines progressively degrade to static imagery. Manual assistive-technology testing, real iOS/Android device testing, field INP and production CDN/network measurement are not completed by a local Chromium audit. Search rankings and campaign results cannot be established locally. See QA report for actual measurements; a synthetic score is not proof of full WCAG compliance or real-world conversion performance.
