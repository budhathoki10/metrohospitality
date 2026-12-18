> Historical: describes the previous iteration. The current transformation is in TRANSFORMATION-REPORT.md, and open items are in KNOWN-GAPS.md.

# Independent inspection and redesign register

Prepared before implementation, 16 December 2026. These are internal design judgments by one agency-style review process, not external expert reviews or user-study results. Scores are deliberately critical of the current outcome.

## Evidence and scope

Opened the supplied Metro ngrok URL in the shared browser at 1440×900, 1920×1080, 768×1024, 390×844 and 320×844. Saved viewport evidence in the browser artifacts. Scrolled down into the venue sequence, returned upward, attempted the mobile menu, examined image states and inspected link destinations. The public page remained unhydrated: explorer `data-enhanced=false`, no Lenis/root enhancement classes, no open menu after activation, and the first image remained active while chapter three was visible. Development scripts are present. The precise public script-loading failure is not established; it must not be confused with the local production build's functioning interactions.

Supplementary full-page and hero baseline screenshots of the corresponding **local production build** are in `qa/screenshots/review-before/` at all five requested sizes. Their source is explicitly recorded in `qa/review-before.json`; they are not represented as captures of the broken public JavaScript runtime. Reduced motion is used for stable full-page stills. Live interactions are inspected separately.

Reference: opened Leela Garden, scrolled its architecture and wedding sequence, inspected desktop/mobile compositions and activated its mobile menu. Its large contextual photographs and clear narrative are useful; its video background, black/gold treatment, cookie overlay and exact compositions are not adopted. Instant scroll jumps can capture its animations mid-reveal, so transient blank images are not assumed to be broken assets.

Repository: Next.js 16, React 19, strict TypeScript, Tailwind 4, Lenis, native dialogs, six authentic 2048×1365 venue source photographs, an official raster logo, 17 public pages and existing Playwright/axe/Vitest checks. No framework migration or business backend is justified. Existing uncommitted work is the prior implementation and is retained as the working baseline.

## Independent scores and issue register

Each row records page/section, observed evidence, consequence, severity, root cause, proposed correction and acceptance test.

| Area / score | Evidence and customer consequence | Severity / root cause | Correction and acceptance |
| --- | --- | --- | --- |
| First impression **4/10** | Home: a conventional left-headline/right-stage split. Three lines occupy space without introducing the whole destination. | High: composition chosen as a type/photo arrangement rather than a specific arrival story. | Recompose as a broad editorial masthead with photograph spanning the page grid. Hero, location and two actions must be legible at all widths. |
| Visual identity **4/10** | Repeated emerald, teal, tea, aqua, ivory and gold surfaces compete with brightly coloured real photographs. | High: too many independent decorative roles. | Only tea/aqua families plus white/ink; audit computed surfaces and token references. |
| Royal/luxury impression **3/10** | Decorative faceted frame and ceiling sketch do not compensate for sparse copy and small interfaces. | High: ornaments used as a quality signal. | Remove frame/sketch emphasis; establish luxurious proportions, readable type and coherent image hierarchy. |
| Colour consistency **3/10** | Architecture is emerald, walkthrough tea then teal, experiences saturated aqua, invitation emerald, footer darker green. | High: each section treated as its own poster. | Mostly continuous warm white; tea invitation and restrained aqua explorer accents. No gold or additional teal tokens. |
| Typography hierarchy **4/10** | Hero serif is expressive, but desktop nav is 11.2px, body 14.4px and captions 9.6–10.9px. | Critical: aesthetic scale was set independently of reading needs. | Nav 16px+, body 18px desktop/17px mobile, captions 14px+, meaningful heading hierarchy. |
| Readability **3/10** | Walk facts, tiny labels and contact affordances require close reading. Older customers will struggle. | Critical: excessive small rem-based component overrides. | Replace type system across all routes, not only home. Verify computed sizes and line lengths. |
| Layout proportions **4/10** | At 768px, title meets the photograph awkwardly; body and CTAs become squeezed beside it. | High: desktop overlap survives too far into tablet. | Tablet gets its own stacked masthead; no headline/photo collision or horizontal overflow. |
| Whitespace **4/10** | On live site, all unenhanced explorer panels produce sections over 4000px tall. Story's location coordinates consume space without aiding planning. | High: weak fallback pacing and decoration-led grids. | Compact no-JS layouts, remove coordinates, bound chapters by real content. |
| Photographic art direction **4/10** | Same throne-stage photograph recurs in hero, occasion and gallery; irregular portrait crops obscure horizontal spaces. | High: crop rules and shot assignments not planned together. | Assign hero sofa-stage, hall architecture, entrance/courtyard journey; landscape-first ratio system and curated rail. |
| Navigation **3/10** | Public mobile menu does not respond; header stays sticky in both directions. | Critical: live enhancement failure plus no direction controller. | Reliable native-dialog menu and rAF direction-aware header; test down/up/top, jitter, focus and menu exceptions. |
| Scrolling **3/10** | Fixed-size hero photograph barely changes; walkthrough can show wrong image on public page. | High: tiny CSS scale change and failed client runtime. | Real contained-to-wide crop expansion; synchronized five-stage walkthrough in verified production runtime. |
| Animation choreography **4/10** | Entrance and view-timeline states exist, but the live page lacks enhancement and transitions do not form a clear spatial story. | High: effects accumulated independently. | Small vocabulary: masthead expansion, chapter masks, explorer reveal, user-controlled rail. Reduced-motion equivalent remains complete. |
| Micro-interactions **5/10** | Underlines and lightbox controls are useful in local implementation, but very small labels reduce discovery. | Medium: polish concentrated on mouse feedback. | Increase controls, maintain focus feedback and touch access; test input parity. |
| Mobile experience **4/10** | Natural chapters are a useful starting point; tiny labels and long page repeat photos and copy. | High: hierarchy resized rather than fully edited. | 17px body, deliberate mobile crops, compact chapter narration, readable scrollable explorer and persistent direct contact. |
| Accessibility **5/10** | Semantic landmarks/dialogs exist in source, but public menu failure blocks navigation and text is difficult despite nominal contrast. | Critical: lab checks previously mistaken for real-site usability. | Test current actual runtime, keyboard/focus, axe, reduced motion and no-JS; disclose limits. |
| Originality **4/10** | Serif/italic headline, architectural SVG and section colour bands form a familiar generated hospitality composition. | High: styling carries the concept instead of property-specific editing. | Make authentic photo sequencing, venue information and large publication structure do the work. |
| Emotional storytelling **4/10** | Many abstract headings, little sense of moving between distinct real spaces. | High: story interrupted by independent section posters. | Arrival→hall→stage→hospitality→invitation with transitional captions and purposeful photographs. |
| Hospitality presentation **4/10** | Facilities exist in copy, but four have placeholders and dining lacks visual evidence. | High: unavailable assets and overly large placeholder areas. | Honest smaller editorial placeholders, concise facility explanations and required-photography checklist. No fabricated imagery. |
| Conversion pathways **6/10** | Phone/WhatsApp/maps builders and contextual links are sound in source; 11–13px CTAs understate them. | Medium: visual hierarchy undervalues visit action. | Readable primary actions at top, menu, occasion, facility and invitation; verify registered numbers and URLs. |
| Frontend/performance **5/10** | Production-ready static routes exist; public development runtime is unenhanced. Prior performance reports concern a different measured build. | Critical: serving and QA evidence are not tied to the same runtime. | Isolate Next development and production output; build and test fresh server; record current measurements separately from historical ones. |

No overall average is used to imply a commercial valuation.

## Owner feedback consolidation

All owner issues are mandatory: excess colours → identity/colour; missing royal quality and generic AI appearance → composition/originality; dull scrolling → motion/scrolling; messy photos → art direction; fixed navigation → navigation; small text and hard reading → type/readability; boring UX → storytelling/mobile/interaction; insufficient client quality → all categories. The independent audit confirms that changing variables alone cannot resolve these issues.

## Root-cause synthesis

1. Aesthetics were optimized as isolated sections rather than a cohesive venue visit.
2. Component-specific tiny typography accumulated across the CSS, overriding a reasonable base size.
3. Six photographs were stretched across too many compositions without a shot plan.
4. Dark backgrounds, gold lines and decorative outlines were treated as proxies for luxury.
5. Interactive behavior was not verified on the exact supplied public runtime.
6. Header requirements changed from adaptive colour to adaptive direction; implementation did not meet the owner's desired behavior.

## Revised creative direction and internal review resolution

**Contemporary Royal Hospitality: the invitation, the place, the occasion.** Broad warm-white pages, confident 500-weight Cormorant headings, 18–20px Manrope body, tea-green invitation and aqua selected states. Dominant photos use 3:2, architecture 16:9, hero a contained panoramic composition expanding to a wider crop. The authentic logo remains unchanged.

Creative direction proposed an oversized masthead; UX constrained it to preserve visible visit actions. Art direction preferred large photographs; engineering limits hero delivery with responsive image sizing and dimensions. Motion proposed longer pinning; QA/UX limit desktop chapters to content-led distances and mobile to normal vertical image/text. Marketing wants facility proof; authenticity requires labelled placeholders until the missing original photographs arrive. Accessibility rejects thin tiny labels and automatic carousels. These are internal reasoning perspectives, not independent human endorsements.

Implementation must replace the homepage hero/story/architecture/gallery compositions, rebuild the walkthrough and header, simplify the whole site's visual system, preserve existing useful routes/contact data and verify behavior in a fresh production server. Exterior photo is currently unavailable: only the prior logo screenshot is attached. Proceed with a dedicated exterior slot and record the unmet asset criterion rather than substituting another building or claiming integration.


### Asset update after initial audit
The owner supplied the exterior JPEG during implementation. Its 1280×692 original was preserved as `assets/source/metro-lounge-exterior-original.jpg`; a separate WebP is integrated in Welcome to Metro without recolouring. The initial missing-asset observation above is retained as audit history, not a remaining acceptance gap.
