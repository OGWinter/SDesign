# Shakti Design — Immersive Studio Spec

Dec 1, 2026 · @Winter

## Direction: The Impression

The site behaves like a design studio at the moment an idea hits paper. A vermilion press comes down, leaves an impression, and that printed sheet becomes the website. "Ideas with visual force" is shown as weight, contact and recoil rather than floating decoration.

Three rules govern every screen:

1. **One signature gesture: the press.** It appears in the intro, in primary buttons and in the contact sign-off, and nowhere else.
2. **Type is the art; 3D is the set.** All words are real HTML above the canvas. The site must still look finished with 3D switched off.
3. **Printed matter, not software UI.** Use hairline rules, folios, crop marks and full-bleed colour. No rounded feature-card grids, gradient blobs, glassmorphism, stat counters or logo walls.

Brand name, tagline, five services, palette and type direction are used as approved. Copy written here is draft. Anything in \[square brackets\] needs real information from the designer.

## 1. 3D introduction

The intro runs 4.4 seconds, can be skipped at any moment, and plays once per browser session.

### Scene composition

The set is a tabletop photographed like a still life: a black cutting mat in front of a seamless cobalt sweep, with one paper sheet at the centre. Five objects, one per service, ring the sheet. The press hangs above it. The front-left of the frame stays empty so the composition feels art-directed, not scattered.

Units: 1 unit ≈ 10 cm. Y is up, the mat surface is y = 0, the origin is the sheet centre, +Z points toward the viewer.

| Object | Meaning | Form and size (units) | Position (x, y, z) and rotation | Material |
| --- | --- | --- | --- | --- |
| Cyclorama | Studio | Curved sweep, 24 w × 12 h | back edge at z = −5 | Cobalt, matte |
| Cutting mat | Workbench | 12 × 0.08 × 8, 0.5 grid | 0, −0.04, 0 | Ink, matte; Paper grid lines at 12% |
| Paper sheet | The future homepage | 4.4 × 0.01 × 3.2 | 0, 0.006, 0 | Paper, uncoated grain |
| Press | Signature | Plate 3.0 × 0.35 × 1.8; round handle 1.4 high | 0, 2.6, 0 | Vermilion lacquer; rubber face with a raised, mirrored "SHAKTI Design" lockup, inked in two colours |
| Seal stamp | Branding | Cylinder r 0.45, h 1.1 | −3.0, 0.55, −1.2; yaw 15° | Moss lacquer, brass collar |
| Route pins and cord | Creative Strategy | 4 pins h 0.5 joined by a cord, span 2.2 | −3.1, 0, 1.0 | Marigold cord, Ink pin heads |
| Swatch fan | Visual Identity | 7 chips 0.5 × 1.5, spread 70° | 2.9, 0.05, −1.3; yaw −20° | The 7 palette colours, coated card |
| Drafting compass and rings | Logo Design | Compass h 1.8; 3 thin construction rings | 3.1, 0, 0.4; lean 8° | Brushed steel; Cobalt rings |
| Format cards | Social Media Design | 1:1, 4:5 and 9:16 cards, largest 1.2 × 2.1, stacked | 2.2, 0.05, 1.7; yaw 12° | Stock card, flat colour-block art |

Card art uses abstract shapes and type specimens only. It must not resemble client work.

### Camera

- Perspective camera, 30° vertical field of view (a long-lens product look).
- Opening: position (6.0, 5.0, 8.0), looking at (0, 0.4, 0).
- Impact: slow push to (4.8, 4.2, 6.6), same target.
- Handoff: straight above at (0, 3.0, 0.001), looking at the origin, sheet's long edge horizontal. At this height the sheet overfills screens up to about 21:9.
- Portrait phones do not play the 3D intro (see section 6).

### Lighting

| Light | Setting | Job |
| --- | --- | --- |
| Key | Warm directional, \~4500 K, from upper left (−5, 8, 4); the only shadow caster | Long soft editorial shadows to the lower right |
| Fill | Hemisphere: Stock above, Cobalt below, about 35% of key | Keeps shadows coloured, never grey |
| Rim | Cool directional from behind right (4, 3, −5), about 50% of key | Separates objects from the sweep |
| Reflections | Small studio softbox environment map | Highlights on lacquer and steel only |

Use filmic tone mapping with restraint, then compare the rendered Paper and Vermilion against the hex values. No bloom, depth of field or lens flare.

### Materials

| Material | Roughness | Metalness | Note |
| --- | --- | --- | --- |
| Uncoated paper | 0.95 | 0 | Subtle grain normal map |
| Coated card | 0.55 | 0 | Flat colour |
| Lacquer | 0.25 | 0 | Clearcoat on the press only |
| Brushed steel | 0.35 | 1 | Compass |
| Rubber and mat | 0.85 | 0 | Absorbs light |

### Entrance choreography

| Time (s) | Action | Easing |
| --- | --- | --- |
| 0.00–0.50 | Key light rises; mat and sheet appear | ease-out |
| 0.30–1.48 | Five objects drop 1.5 units and settle, 0.7 s each, 0.12 s apart, clockwise from the stamp | back-out, overshoot 1.4 |
| 1.50–1.90 | Press lifts 0.4 units (anticipation) | ease-in-out |
| 1.90–2.08 | Press slams onto the sheet | steep ease-in |
| 2.08–2.20 | Impact: objects hop 0.08 units, camera dips 0.04 | damped spring |
| 2.20–2.90 | Press lifts out of frame, revealing SHAKTI printed in Ink with "Design" in Vermilion; camera push completes | expo-out |
| 2.90–4.10 | Camera cranes overhead; objects slide out past the frame edges | cubic-bezier(0.76, 0, 0.24, 1) |
| 4.10–4.40 | Canvas cross-fades to the live homepage | linear |

### Intro-to-home transition

At 4.10 s the screen is entirely Paper. The sheet's material blends to unlit Paper (#F4F1EA) during the crane, so it matches the HTML background exactly. The imprint is 2.0 units wide (1.0 on portrait tablets) so it stays inside the overhead frame. It then shrinks toward the navigation position and swaps for the HTML wordmark. The headline then rises line by line.

- **Skip:** a mono "Skip intro →" button, bottom right, visible from 0 s. Escape, scroll or swipe also skip, using a 0.3 s fade.
- **Slow loading:** if the 3D assets are not ready within 2.5 s, go straight to the homepage.
- **No intro:** reduced motion, repeat visits in the session, deep links to an anchor, and phones.
- **No sound.**

## 2. Main hero

The hero is a poster: an oversized two-line headline on Paper, with a precarious sculpture of studio tools balancing on the right that the visitor can push.

### Layout at 1440 × 900

Grid: 12 columns, 48 px margins, 24 px gutters. Positions are from the top of the viewport.

| Element | Columns | Vertical position | Content |
| --- | --- | --- | --- |
| Navigation | 1–12 | 0–72 | Hairline rule below |
| Kicker | 1–6 | 128 | Mono descriptor |
| Headline | 1–9 | 176–460 | Two lines |
| Supporting copy | 1–4 | 504 | Sans, max 38 characters a line |
| CTAs | 1–5 | 620 | Primary, then secondary |
| 3D sculpture | 8–12 | 96–800 | Bleeds off the right edge |
| Service index strip | 1–12 | bottom 72 | Five numbered services between hairlines |

Crop marks sit at the four corners. A mono folio reading "SHEET 01 / 06" sits above the strip, right aligned.

### Typography and copy

| Level | Style at 1440 px | Copy |
| --- | --- | --- |
| Kicker | Mono 12 px, caps, +0.12em | SHAKTI DESIGN — INDEPENDENT GRAPHIC & SOCIAL DESIGN |
| Headline line 1 | Serif 158 px, weight 600, leading 0.9, Ink | Ideas with |
| Headline line 2 | Same size; "force." italic, Vermilion | visual force. |
| Support | Sans 20 px, leading 1.5 | Branding, identity, logos and social design for ideas that need to be seen and remembered. |
| Primary CTA | Sans 16 px semibold; Ink fill, Stock text | See the work |
| Secondary CTA | Sans 16 px, underlined text link | Start a project → |
| Service strip | Mono 12 px, caps | 01 Branding · 02 Creative Strategy · 03 Visual Identity · 04 Logo Design · 05 Social Media Design |

Headline size: clamp(3.5rem, min(11vw, 18svh), 11rem), so short laptop screens keep the CTAs above the fold.

### 3D composition

The five intro objects reassemble as one balancing stack, reading bottom to top: press block (base), format cards, swatch fan, seal stamp, compass on its point. The marigold cord loops around the stack. It sits slightly off balance, which gives the page its tension.

- Camera: 30° field of view, near eye level, tilted down 8°.
- Background is transparent, with a soft contact shadow only.
- Pointer movement pushes the stack: objects tilt up to 6° and spring back. A click gives one stronger nudge. Nothing topples.
- The headline is HTML and always sits above the canvas. At most two columns overlap, and no object passes behind body copy or CTAs.

### Navigation

Left: "Shakti Design" in the serif at 22 px (a text wordmark until a logo file is supplied). Centre: Work, Services, Process, About, Contact. Right: "Start a project" as an outlined button.

After the hero, the bar shrinks to 56 px on solid Paper. It hides on scroll down and returns on scroll up or keyboard focus. The current section gets a Vermilion underline.

### Responsive behaviour

| Width | Layout | 3D | Navigation |
| --- | --- | --- | --- |
| 1440 px and up | As above; content max 1600 px | Live | Full |
| 1024–1439 px | Same grid, 32 px margins; sculpture in columns 9–12 | Live | Full, no right button |
| 768–1023 px | 8 columns; headline full width, sculpture below the CTAs at 50svh | Live, lighter | Menu button |
| Under 768 px | 4 columns, 20 px margins; kicker, headline at about 17vw, still image, copy, stacked CTAs; service strip becomes a list | Pre-rendered image | Full-screen Cobalt menu with large serif links |
| Landscape under 500 px high | Headline and CTAs only, image to the right | Image | Menu button |

## 3. Homepage

The page reads like a printed portfolio of six sheets, each with its own stock colour and layout.

| Sheet | Section | Surface | Layout idea |
| --- | --- | --- | --- |
| 01 | Hero | Paper | Poster |
| 02 | Selected Work | Paper | Asymmetric gallery wall |
| 03 | Services | Ink | Oversized index |
| 04 | Creative Process | Cobalt | Four-colour print run |
| 05 | About | Stock | Editorial spread |
| 06 | Contact | Vermilion | Full-bleed sign-off |

### Selected Work

Heading: **Selected work.** Intro: "Identity, logo and social pieces, shown at the size they deserve."

- Up to six projects in a staggered 12-column wall: 7 + 5, then a full-width 12, then 4 + 8, then 6 offset.
- Mixed crops (4:5, 16:10, 1:1, 9:16). No equal-height cards, borders or shadows.
- Caption under each: mono number, serif title, then discipline and year, all from real project data.
- Hover: the image scales to 1.03 inside its frame and a Vermilion "View" tag follows the pointer. On touch, captions are always visible.
- Each project opens a case page: full-bleed opener; brief, approach, outcome; image sequence; next project.
- **No invented projects.** In development, show flat placeholders labelled "Project 01 — \[title\]". In production, hide any empty slot. With no projects at all, hide the section, its nav link and the "See the work" CTA. Self-initiated pieces are labelled "Studio study".

### Services

Heading: **What the studio does.** Five full-width rows on Ink, separated by hairlines. Each has a mono number, a very large serif name and one line of copy. The open row reveals its 3D object as a still render on the right.

| No. | Service | Line | Typical deliverables \[confirm\] | Object |
| --- | --- | --- | --- | --- |
| 01 | Branding | Give the idea a character people recognise. | Positioning, voice, brand applications | Seal stamp |
| 02 | Creative Strategy | Decide what to say before deciding how it looks. | Creative brief, concept routes, content direction | Route pins |
| 03 | Visual Identity | A system that holds together everywhere. | Colour, type, layout rules, guidelines | Swatch fan |
| 04 | Logo Design | One mark that works small, large and in one colour. | Primary mark, variants, usage sheet | Compass |
| 05 | Social Media Design | Posts that stop the scroll and still look like you. | Templates, campaign sets, story formats | Format cards |

Rows expand on click or Enter, one at a time, with the first open by default. Hover only previews the title colour (Marigold).

### Creative Process

Heading: **From spark to impression.** Four stages, each printed like a press pass. On desktop the section pins while the sheet gains one layer per stage; on mobile it is a simple vertical list.

| Stage | Name \[confirm\] | Copy | Layer added |
| --- | --- | --- | --- |
| 01 | Listen | Goals, audience, constraints. What has to change? | Marigold shapes |
| 02 | Frame | One clear idea and the routes that could carry it. | Vermilion type |
| 03 | Make | Design, test in real formats, refine together. | Moss structure |
| 04 | Release | Final files and the rules for using them well. | Ink detail and registration marks |

The sheet is a Stock-coloured card on the Cobalt field, built from flat SVG layers, so no 3D is needed.

### About

Heading: **Shakti means power.** A two-page editorial spread: large statement on the left, short columns and one image on the right.

- Statement: "Design should do more than decorate. It should move an idea forward."
- Body: "Shakti Design is an independent graphic and social media design practice. \[Two or three sentences from the designer: who they are, how they work, who they like working with.\]"
- Facts column, only if true: \[location\], \[availability\], \[languages\].
- Image: the designer's portrait or workspace photo \[supply\]. Until then, use a typographic specimen of the letter Ś, not a stock photo.

No credentials, client logos, testimonials, awards or years of experience unless supplied and verified.

### Contact

Heading, filling the width: **Got an idea? Give it force.** Ink text on Vermilion.

- Left: "Tell me what you're making, who it's for and when you need it." Then \[email\] as a large link with a copy button, and \[social handles\].
- Right: a form with Name, Email, "What do you need?" (five service checkboxes) and "About the project". Fields are ruled lines on a Stock panel.
- Submit button: "Send the brief". Success: "Brief received. Thank you." Failure: "That didn't send. Try again, or email \[email\]."
- Sign-off: on success only, a small press stamps "RECEIVED" onto the panel (CSS, not 3D).
- Footer: oversized "Shakti Design" cropped by the bottom edge, services, socials, © year, "Replay intro".

## 4. Motion system

Motion behaves like print under pressure: fast contact, short recoil, then stillness.

### Easing and duration tokens

| Token | Curve | Range | Use |
| --- | --- | --- | --- |
| press | cubic-bezier(0.7, 0, 0.84, 0) | 120–200 ms | Downward impact |
| release | cubic-bezier(0.16, 1, 0.3, 1) | 400–900 ms | Reveals and settles |
| travel | cubic-bezier(0.76, 0, 0.24, 1) | 600–1200 ms | Camera and large moves |
| ui | cubic-bezier(0.2, 0, 0, 1) | 120–240 ms | Hover, focus, menus |
| spring | Damping ratio about 0.55 | settles in 600–900 ms | 3D objects |

### Animations

| Animation | Trigger | Duration and easing | Reduced-motion alternative |
| --- | --- | --- | --- |
| Intro | First visit in session | 4.4 s; section 1 timeline | Not played |
| Headline rise by line | Intro end or page load | 700 ms each, 90 ms apart; release | Visible immediately |
| Sculpture assembly | Hero enters after load | 900 ms; spring | Static image |
| Pointer push | Pointer move or click on sculpture | 600–900 ms; spring | Off |
| Sculpture idle sway | Hero in view | 6 s loop, under 1°; sine | Off |
| Navigation hide and show | Scroll direction | 220 ms; ui | Stays fixed |
| Section heading reveal | 30% in view, once | 600 ms; release | Visible immediately |
| Work image reveal (mask upward) | 20% in view, once | 800 ms; release | Visible immediately |
| Work hover | Hover or focus | 240 ms; ui | Tag appears, no scale or follow |
| Service row open | Click or Enter | 450 ms; release | Instant |
| Process layers print | Scroll-linked, pinned for 250vh | Scrubbed | All four stages in a static list |
| Button impression | Press | Down 2 px in 120 ms, back in 200 ms | Colour change only |
| Mobile menu | Menu button | 400 ms wipe; travel | 150 ms fade |
| Case page transition | Project link | 600 ms sheet wipe; travel | Normal navigation |
| RECEIVED stamp | Form success | 180 ms press, 400 ms settle | Stamp appears |

Reduced motion follows the system setting and a visible "Pause motion" toggle in the footer and hero. The toggle is needed because the idle sway runs continuously. Without JavaScript, all content is visible and nothing waits for a reveal. Scrolling stays native, with no smooth-scroll hijacking.

## 5. Design system

Big type, flat colour, square edges and hairlines carry the identity.

### Typefaces

Recommended open-licence choices: **Fraunces** (editorial serif), **Instrument Sans** (body and UI) and **IBM Plex Mono** (technical details). If the existing project already uses brand fonts in these three roles, keep those.

### Type scale

| Token | Face and weight | Size, mobile to desktop | Leading | Tracking |
| --- | --- | --- | --- | --- |
| display | Serif 600 | 56–176 px | 0.90 | −0.03em |
| h1 | Serif 600 | 48–120 px | 0.95 | −0.025em |
| h2 | Serif 500 | 36–72 px | 1.0 | −0.02em |
| h3 | Serif 500 | 26–40 px | 1.1 | −0.01em |
| lead | Sans 400 | 18–22 px | 1.5 | 0 |
| body | Sans 400 | 16–18 px | 1.6 | 0 |
| ui | Sans 600 | 15–16 px | 1.2 | 0 |
| meta | Mono 400, caps | 12–13 px | 1.4 | +0.12em |

Sizes scale fluidly in rem units. Body measure is 60–70 characters.

### Spacing and grid

- Spacing steps (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- Section padding: 96 px mobile, 128 px tablet, 192 px desktop.

| Range | Columns | Gutter | Margin |
| --- | --- | --- | --- |
| Under 768 px | 4 | 16 px | 20 px |
| 768–1023 px | 8 | 20 px | 32 px |
| 1024–1439 px | 12 | 24 px | 32 px |
| 1440 px and up | 12 | 24 px | 48 px |

### Colour pairings

Contrast ratios are calculated from the approved hex values.

| Text on surface | Ratio | Allowed for |
| --- | --- | --- |
| Ink #161513 on Stock #FFFDF8 | 17.95 | All text |
| Ink on Paper #F4F1EA | 16.18 | All text |
| Ink on Marigold #F2B01E | 9.56 | All text |
| Marigold on Ink | 9.56 | All text |
| Stock on Cobalt #2340D9 | 7.36 | All text |
| Cobalt on Paper | 6.63 | All text, links |
| Stock on Moss #1F6B4F | 6.31 | All text |
| Ink on Vermilion #E8452C | 4.62 | All text |
| Stock on Vermilion | 3.88 | Large text only |
| Vermilion on Paper | 3.50 | Large text and graphics only |

Never set small text in Vermilion on Paper or in Marigold on Paper. Paper is the default; use one dominant accent per section.

### Surfaces and borders

- Corners: 0 px. Circles only for stamps and pin dots.
- Rules: 1 px Ink at 20% for hairlines, 1.5 px solid Ink for outlined controls.
- No UI drop shadows. Depth belongs to the 3D scene.
- Paper grain: a tiled texture at 3–4% on Paper and Stock, never over body text images.
- Print details: crop marks, folios and registration targets, used sparingly and hidden from screen readers.

### Interaction states

| Element | Default | Hover | Focus-visible | Active | Disabled / error |
| --- | --- | --- | --- | --- | --- |
| Primary button | Ink fill, Stock text | Cobalt fill | 2 px ring, 3 px offset | Down 2 px | 40% opacity, no pointer |
| Outline button | 1.5 px Ink border | Ink fill, Stock text | Same ring | Down 2 px | 40% opacity |
| Text link | Underline 1 px | Underline 3 px | Same ring | Cobalt | — |
| Nav link | Ink | Underline draws in | Same ring | Vermilion underline | — |
| Form field | Bottom rule | Rule 1.5 px | Rule 2 px Cobalt plus ring | — | Message in Ink with icon, Vermilion rule |
| Service row | Stock text on Ink | Marigold title | Marigold ring | Expanded | — |

Ring colour: Cobalt on light surfaces, Marigold on Ink and Cobalt, Ink on Vermilion. Touch targets are at least 44 × 44 px.

## 6. Technical specification

Build a static Astro site with semantic HTML first, and load one Three.js canvas as an enhancement. No UI framework is needed.

### Component architecture

| Folder (under src/) | Contents |
| --- | --- |
| layouts | BaseLayout (head, fonts, skip link), CaseLayout |
| pages | index, work/\[slug\], 404 |
| components/chrome | SiteNav, MobileMenu, Footer, MotionToggle, CropMarks, Folio |
| components/sections | Hero, SelectedWork, ServicesIndex, ProcessPrint, About, Contact |
| components/ui | Button, TextLink, SectionHeading, WorkTile, ServiceRow, FormField |
| components/three | StudioCanvas (canvas, still image, skip control) |
| scripts/three | createStage, loadAssets, introTimeline, heroSculpture, handoff, quality, dispose |
| scripts/motion | reveals, processScrub, nav, preferences |
| content | Work collection with a typed schema: title, discipline, year, images, alt text, brief, approach, outcome, isStudy, order |
| styles | tokens, base, utilities |

One renderer serves both the intro and the hero. The Three.js bundle is dynamically imported only after the capability checks pass. If client-side page transitions are used, dispose and re-create the scene on navigation.

### Dependencies

| Package | Use |
| --- | --- |
| astro, typescript | Existing framework |
| three, @types/three | 3D scene |
| gsap (with ScrollTrigger) | Intro timeline and process scrub |
| @fontsource-variable/fraunces, @fontsource-variable/instrument-sans, @fontsource/ibm-plex-mono | Self-hosted fonts, including Latin Extended for Ś |
| @gltf-transform/cli (development) | Model and texture compression |
| @playwright/test, @axe-core/playwright (development) | Layout and accessibility checks |

- **Versions checked 1 December 2026:** [Astro 7.4.13](https://astrobuild.eu/en/releases) and [three.js r187](https://www.utsubo.com/blog/threejs-2026-what-changed). Check the project's package.json first, and treat any major Astro upgrade as a separate task. [Astro 7](https://astro.build/blog/astro-7/) is stricter about HTML markup and whitespace.
- **Renderer:** use WebGLRenderer. The three.js source above suggests WebGPURenderer for new projects; this recommendation differs because the scene is small and simple. Use Timer, not the deprecated Clock, and PCFShadowMap.
- **GSAP:** [free including plugins and commercial use](https://webflow.com/blog/gsap-becomes-free); read its licence terms before shipping.

### Assets

| Asset | Specification |
| --- | --- |
| Studio models | One GLB, under 60,000 triangles, Meshopt compressed; simple shapes may be built in code |
| Textures | KTX2, 1024 px maximum; paper grain 512 px tiling |
| Press imprint | Vector artwork of the SHAKTI Design lockup, supplied or approved by the designer |
| Environment map | Small studio softbox, 256 px |
| Still fallbacks | Hero sculpture (portrait and landscape) and five service objects, AVIF with WebP |
| Work images | Real projects only, at least 2400 px wide, with alt text |
| Social image and favicon | 1200 × 630 share card; SVG favicon |

### Performance budget (targets)

| Measure | Target |
| --- | --- |
| Largest Contentful Paint, mobile | Under 2.5 s |
| Interaction to Next Paint | Under 200 ms |
| Cumulative Layout Shift | Under 0.05 |
| Initial JavaScript without 3D | Under 60 KB gzipped |
| 3D code, lazy loaded | Under 220 KB gzipped |
| 3D assets | Under 1.5 MB |
| Draw calls / frame rate | Under 80 / 60 fps desktop, 30 fps floor |

- Cap pixel ratio at 1.75 on desktop and 1.5 on tablet.
- One 2048 px shadow map (1024 on tablet); bake contact shadows where possible.
- Stop rendering when the hero is off screen or the tab is hidden; render on demand when idle motion is paused.
- If average frame time stays above 25 ms, lower pixel ratio, then shadows, then switch to the still image.
- The headline is the intended LCP element. It must never wait for the canvas; test that the intro overlay does not distort LCP.

### Accessibility (WCAG 2.2 AA)

- Canvas is decorative (aria-hidden); nothing is said only in 3D.
- Skip-to-content link, one h1, logical heading order and landmarks.
- Full keyboard use; visible focus; the sticky nav never covers the focused element.
- Intro: skip button is first in focus order; the page behind is inert until it ends, then focus is not moved unexpectedly. No flashing.
- Service rows are real buttons with aria-expanded. The mobile menu traps focus and closes on Escape.
- Forms have visible labels, linked error messages and an announced status. The service checkboxes sit in a fieldset.
- Layout works at 200% zoom and 320 px width.

### Mobile and fallback

| Condition | Experience |
| --- | --- |
| Phone (under 768 px) | No Three.js download; still images, type reveals, no pinned sections |
| Tablet | Lighter scene: no pointer push, tap to nudge, smaller shadows |
| Reduced motion | No intro, still images, instant content |
| Data saver, no WebGL, low memory or context lost | Still images; no error message |
| No JavaScript | Full content, expanded service rows, working form submission |

## Antigravity handoff

Build in this order, and review each stage before starting the next:

1. Audit the existing project (versions, fonts, routes, content); report before changing it.
2. Tokens, grid, type and navigation.
3. All homepage sections as static HTML, fully responsive.
4. Contact form and case page.
5. 2D motion and reduced-motion behaviour.
6. 3D scene with grey placeholder shapes; approve camera and timing.
7. Final models, materials, lighting, handoff and still renders.
8. Performance and accessibility pass on real devices.

### Done when

- [ ] The site is complete and attractive with 3D disabled.
- [ ] The intro matches the timeline, can be skipped, and hands off with no visible colour jump.
- [ ] No invented project, client, credential or testimonial appears in production.
- [ ] Only the seven approved colours are used in the interface.
- [ ] Layouts pass at 320, 390, 768, 1024, 1440 and 1920 px.
- [ ] Budgets and accessibility requirements in section 6 are met.

### Needed from the designer

- [ ] Real projects, images and permission to show them
- [ ] Logo or wordmark file, if one exists
- [ ] About text, portrait or workspace image, and any true facts to list
- [ ] Email, social handles and a form delivery service (a static site needs one)
- [ ] Confirmation of service deliverables and the four process stage names
- [ ] Approval of the draft copy and the three fonts
