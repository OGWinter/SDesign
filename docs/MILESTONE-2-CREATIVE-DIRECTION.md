# MILESTONE-2-CREATIVE-DIRECTION.md

**Shakti Design · "The Impression" · 1 December 2026**
Additional creative guidance for Antigravity. It does not replace `IMMERSIVE-3D-CREATIVE-SPEC.md` (the Spec) or `implementation_plan.md` v2.0 (the Plan).

## 0. How to read this

| Label | Meaning |
| --- | --- |
| **[A]** | Approved in the Spec or Plan. Build as written. |
| **[S]** | Suggestion. Optional, and needs your approval before use. |
| **[M]** | Missing from the supplied documents. Do not invent it. |
| **[C]** | Conflict, ambiguity or risk that needs attention. |

**Precedence [A]:** Spec plus the Plan's seven refinements first. The Brief is the supporting brand and honesty baseline.

### Scope [C]

The request calls Milestone 2 "The Impression 3D Studio". Plan §8 defines it differently. This document follows the Plan.

| Milestone | Contents | Where here |
| --- | --- | --- |
| **2 (next)** | Tokens, grid, type, chrome (nav, mobile menu, crop marks, folio, motion toggle, button press) | **Part A: build now** |
| 3 | Static six-sheet homepage, content schema, case page | Not directed here |
| 4 | Contact delivery, 2D motion, reduced motion | Not directed here |
| **5A / 5B** | Greybox choreography, then final 3D | **Part B: hold until Milestone 5** |

**Antigravity: do not install `three` or `gsap`, or build any canvas or intro, in Milestone 2.**

**Not reviewed:** no website screenshots arrived, and I have not seen the project code. Nothing here judges the current build.

---

## 1. Creative concept

**[A]** The site behaves like a design studio at the moment an idea hits paper. A vermilion press comes down, leaves an impression, and the printed sheet becomes the website.

**[A] Three rules**
1. One signature gesture, the press: intro, primary buttons, contact sign-off.
2. Type is the art; 3D is the set. Words are real HTML, and the site looks finished with 3D off.
3. Printed matter, not software UI.

| Quality | What carries it |
| --- | --- |
| Creativity | Five tools arriving around a blank sheet |
| Graphic design | Cutting mat, grid, crop marks, folios, flat colour |
| Typography | Oversized Fraunces; the wordmark as the printed result |
| Visual identity | Swatch fan, seal stamp, compass, one fixed palette |
| Printmaking | Weight, contact, recoil, imprint, uncoated grain |
| Craftsmanship | Exact alignment, calm timing, no colour jump at handoff |

**[S] Art-direction test for any new detail:** could it exist on a printed sheet or a studio table? If not, leave it out.

---

# Part A: Milestone 2 direction (build now)

## A1. Colour

**[A]** The interface uses only these seven:

| Token | Hex |
| --- | --- |
| Paper | #F4F1EA |
| Stock | #FFFDF8 |
| Ink | #161513 |
| Vermilion | #E8452C |
| Cobalt | #2340D9 |
| Marigold | #F2B01E |
| Moss | #1F6B4F |

**[C]** The Brief also lists Graphite #55514A, Rule #7D776D and Vermilion Text #B3301B. The Spec's "seven colours only" rule excludes them. Check whether Milestone 1 tokens still carry them.

**[A] Pairings**
- Ink on Paper 16.18:1; Ink on Stock 17.95:1; Stock on Cobalt 7.36:1; Ink on Vermilion 4.62:1.
- Vermilion on Paper (3.50:1) is for large text and graphics only.
- Paper is the default surface, with one dominant accent per section.
- Focus rings: 2 px, 3 px offset. Cobalt on light, Marigold on Ink and Cobalt, Ink on Vermilion.

## A2. Typography

**[A]** Fraunces (display), Instrument Sans (body, UI), DM Mono 400 (annotations), using the self-hosted Milestone 1 files. The Spec names IBM Plex Mono but allows existing fonts, so DM Mono stays and no Plex package is needed.

| Token | Face, weight | Size, mobile to desktop | Leading | Tracking |
| --- | --- | --- | --- | --- |
| display | Fraunces 600 | 56–176 px | 0.90 | −0.03em |
| h1 | Fraunces 600 | 48–120 px | 0.95 | −0.025em |
| h2 | Fraunces 500 | 36–72 px | 1.0 | −0.02em |
| h3 | Fraunces 500 | 26–40 px | 1.1 | −0.01em |
| lead | Instrument 400 | 18–22 px | 1.5 | 0 |
| body | Instrument 400 | 16–18 px | 1.6 | 0 |
| ui | Instrument 600 | 15–16 px | 1.2 | 0 |
| meta | DM Mono 400 caps | 12–13 px | 1.4 | +0.12em |

- **[A]** Fluid rem sizing; body measure 60–70 characters.
- **[A]** Hero headline: `clamp(3.5rem, min(11vw, 18svh), 11rem)`.
- **[C]** The Brief's type scale differs. Use the Spec's.
- **[S]** Test "visual force." at 320 px and at 200% text size early. Viewport-based sizes can respond poorly to zoom.
- **[M]** Whether the Fraunces files include the optical-size axis, and which setting to use.

## A3. Grid, spacing, surfaces

| Width | Columns | Gutter | Margin | Section padding |
| --- | --- | --- | --- | --- |
| Under 768 | 4 | 16 | 20 | 96 |
| 768–1023 | 8 | 20 | 32 | 128 |
| 1024–1439 | 12 | 24 | 32 | 192 |
| 1440 and up | 12 | 24 | 48 | 192 |

- **[A]** All values in px. Content max 1600. Spacing steps 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- **[A]** 0 px corners; circles only for stamps and pin dots. No UI drop shadows.
- **[A]** Hairlines 1 px Ink at 20%; outlined controls 1.5 px solid Ink.
- **[A]** Paper grain 3–4% on Paper and Stock. **[M]** No grain texture is supplied.
- **[S]** Keep grain static and behind text. It should be felt at arm's length, not seen as noise.
- **[C]** The 20% hairline is about 1.5:1. That is fine as decoration, but not as the only edge of a control or form field.
- **[C]** The Brief's grid, margins, 2 px radius and 1680 px max are superseded.

## A4. Motion tokens

| Token | Curve | Duration |
| --- | --- | --- |
| press | cubic-bezier(0.7, 0, 0.84, 0) | 120–200 ms |
| release | cubic-bezier(0.16, 1, 0.3, 1) | 400–900 ms |
| travel | cubic-bezier(0.76, 0, 0.24, 1) | 600–1200 ms |
| ui | cubic-bezier(0.2, 0, 0, 1) | 120–240 ms |
| spring (3D only, Milestone 5) | damping about 0.55 | settles 600–900 ms |

Define the four CSS curves now. Native scrolling only.

## A5. Chrome and components

### SiteNav
- **[A]** "Shakti Design" in Fraunces 22 px left; Work, Services, Process, About, Contact centred; outlined "Start a project" right at 1440 px and up only.
- **[A]** 72 px with a hairline below. After the hero: 56 px, solid Paper, hides on scroll down, returns on scroll up or keyboard focus.
- **[A]** Current section: Vermilion underline. Hover: underline draws in. Reduced motion: bar stays fixed.
- **[A]** Anchored content is never hidden under the bar. Targets at least 44 × 44 px.
- **[S]** Keep the bar identical over every sheet colour. It reads as a running head on a printed book.

### MobileMenu
- **[A]** Full-screen Cobalt, large serif links, 400 ms wipe (travel); reduced motion 150 ms fade. Focus trapped; closes on Escape.
- **[S]** Links in Stock, left aligned to the 20 px margin, with hairlines between and small DM Mono numbers.
- **[C]** Vermilion on Cobalt is only about 1.9:1, so the nav's current-section underline will not read here. **[S]** Use a Marigold underline inside the menu.
- **[M]** Whether 768–1023 px and short landscape use this same Cobalt menu. **[S]** Yes.

### Button
| State | Primary | Outline |
| --- | --- | --- |
| Default | Ink fill, Stock text | 1.5 px Ink border |
| Hover | Cobalt fill | Ink fill, Stock text |
| Active | Down 2 px | Down 2 px |
| Disabled | 40% opacity | 40% opacity |

- **[A]** Down 120 ms, back 200 ms. Reduced motion: colour change only.
- **[C]** Rule 1 limits the press to *primary* buttons, but the Spec's state table also moves outline buttons down 2 px. **[S]** Give the movement to primary only, to protect the signature. Confirm before building.

### CropMarks and Folio
- **[A]** Crop marks at the four hero corners; DM Mono folio "SHEET 01 / 06"; both hidden from screen readers.
- **[S]** Draw marks as 1 px Ink lines, offset from the corner without touching, about 24 px long. Use them sparingly.

### MotionToggle
- **[A]** "Pause motion", available in the hero and footer, following the system setting by default and remembered through the existing state helpers.
- **[M]** The label when paused, and how the control appears when the system already asks for reduced motion.
- **[S]** Keep the label "Pause motion" and show on/off with `aria-pressed` plus a visible square mark.

### Placeholders
- **[A]** Flat, bracketed, clearly labelled. No stock imagery or invented content.

## A6. Milestone 2 acceptance

**From the Plan**
- [ ] `astro check` and `astro build` pass with 0 errors.
- [ ] No radius above 0 except stamps and pin dots.
- [ ] No overflow or clipped header at 320, 390, 768, 1024, 1440, 1920 px.
- [ ] Menu opens, traps focus and closes by Menu / Close / Escape.

**[S] Also check**
- [ ] Only the seven colours appear in computed styles.
- [ ] Focus ring is visible on all five surface colours.
- [ ] A swatch and type specimen check is done on a temporary page that does not ship.
- [ ] Screenshots at each width are sent for creative review.

---

# Part B: 3D studio direction (hold until Milestone 5)

## B1. Environment and composition

**[A]** A still-life tabletop. Black cutting mat before a seamless cobalt sweep, one paper sheet at centre, five objects ringing it, press above. Front-left stays empty. 1 unit ≈ 10 cm; Y up; mat top y = 0; +Z toward viewer.

**[A] Spatial hierarchy:** (1) press, (2) sheet and imprint, (3) five objects, (4) mat, (5) sweep.
**[S]** Hold that order with contrast: the press is the only large Vermilion mass, and nothing else competes at the centre.

| Element | Size (units) | Position; rotation | Finish | Identity [S] |
| --- | --- | --- | --- | --- |
| Cyclorama | 24 w × 12 h | back edge z = −5 | Cobalt matte | Seamless, no horizon line |
| Mat | 12 × 0.08 × 8; grid 0.5 | 0, −0.04, 0 | Ink; Paper lines 12% | Quiet measuring surface |
| Sheet | 4.4 × 0.01 × 3.2 | 0, 0.006, 0 | Uncoated Paper | Calm and blank |
| Press | plate 3.0 × 0.35 × 1.8; handle 1.4 h | 0, 2.6, 0 | Vermilion lacquer, rubber face | Heavy, simple, hand tool |
| Seal stamp (Branding) | r 0.45, h 1.1 | −3.0, 0.55, −1.2; yaw 15° | Moss lacquer, brass collar | Solid and upright |
| Route pins and cord (Strategy) | 4 pins h 0.5; span 2.2 | −3.1, 0, 1.0 | Ink heads, Marigold cord | A path with a decision in it |
| Swatch fan (Identity) | 7 chips 0.5 × 1.5; spread 70° | 2.9, 0.05, −1.3; yaw −20° | Seven palette colours, coated | An orderly system |
| Compass and rings (Logo) | h 1.8; 3 rings | 3.1, 0, 0.4; lean 8° | Brushed steel; Cobalt rings | Precise, fine-lined |
| Format cards (Social) | 1:1, 4:5, 9:16; largest 1.2 × 2.1 | 2.2, 0.05, 1.7; yaw 12° | Stock card, flat art | Abstract shapes and type only |

### Press proportions
- **[A]** Plate and round handle as above. The face has a raised, mirrored "SHAKTI Design" lockup inked in two colours.
- **[S]** Crisp, small edge bevels so the lacquer catches one clean highlight. No screws, springs or machine frame.
- **[M]** Handle diameter and profile, face thickness, bevel size.
- **[C]** The specified camera stays above the press, so its inked underside is never seen. Keep that face very simple; the printed imprint is what matters. Dropping its detail would need approval.

### Other missing dimensions [M]
Pin head size and cord thickness; compass leg thickness and ring radii; swatch chip thickness and order; 1:1 and 4:5 card sizes; card artwork; lighting colour values, intensities and exposure.

## B2. Materials and light

| Material | Roughness | Metalness |
| --- | --- | --- |
| Uncoated paper (subtle grain normal) | 0.95 | 0 |
| Coated card | 0.55 | 0 |
| Lacquer (clearcoat on press only) | 0.25 | 0 |
| Brushed steel | 0.35 | 1 |
| Rubber and mat | 0.85 | 0 |

**[A] Lighting**
- Key: warm, about 4500 K, from (−5, 8, 4); the only shadow caster.
- Fill: hemisphere, Stock above and Cobalt below, about 35% of key.
- Rim: cool, from (4, 3, −5), about 50% of key.
- Small softbox environment map for lacquer and steel.
- Restrained filmic tone mapping. No bloom, depth of field or lens flare.

**[C] Shadow direction.** The Spec asks for long shadows to the lower right. With the key at (−5, 8, 4), they fall almost straight screen-right from the opening camera, and upper-right seen overhead. At about 51° elevation they are only about 0.8 × object height. **[S]** Test in greybox, then choose: keep the position, or approve a lower light moved behind (negative Z).

**[C] Dark on dark.** Ink pin heads on the Ink mat will nearly vanish, and Moss on Ink is low contrast. Keep the colours; use rim light, a lacquer highlight and the Marigold cord to separate them.

**[S]** Use soft baked contact shadows under every object. `PCFShadowMap` alone may look hard-edged.

## B3. Camera

**[A]** Perspective, 30° vertical field of view.

| Pose | Position | Target |
| --- | --- | --- |
| Opening | 6.0, 5.0, 8.0 | 0, 0.4, 0 |
| Impact push | 4.8, 4.2, 6.6 | 0, 0.4, 0 |
| Handoff | 0, 3.0, 0.001 | 0, 0, 0 |

**[C] Framing problems to resolve in 5A.** These come from projecting key points of the Spec's coordinates, not from a render. They assume the press position is the plate centre and the sweep is centred and square to the X axis.

| Problem | Detail | [S] Fix to test (needs approval) |
| --- | --- | --- |
| Press handle cropped | Its top is well above the opening frame | Accept as a deliberate crop, or widen the framing |
| Sweep edge may show | Upper-left view passes beyond the 24-unit width | Widen or turn the sweep |
| Mat front edge may show | Lower-left view lands in front of the mat | Continue a floor surface forward |
| Format cards cropped | Near edge leaves frame after the push | Move them slightly back |
| 4:3 screens | Pins and swatch fan reach or cross the sides after the push | Pull back for narrower screens |
| **Portrait tablets** | Pins, swatch fan and compass fall largely outside the frame | A portrait camera pose is needed; none is specified |

**Handoff check:** the sheet fills the overhead view as intended. The 2.0-unit imprint takes about 70% of the width at 16:9 but 93% at 4:3. The 1.0-unit portrait imprint takes about 83–89%. Review both for breathing room.

## B4. Animation sequence (4.4 s) [A]

| # / time | Start | Movement | Duration | Easing | End | Leads to |
| --- | --- | --- | --- | --- | --- | --- |
| 1 · 0.00–0.50 | Dark set | Key rises; mat and sheet appear | 0.50 s | ease-out | Stage lit | Overlaps the first drop at 0.30 |
| 2 · 0.30–1.48 | Objects 1.5 units above rest | Drop clockwise: stamp, swatch, compass, cards, pins | 0.70 s each, 0.12 s apart | back-out 1.4 | All settled | Stillness before the lift |
| 3 · 1.50–1.90 | Press at rest height | Lifts 0.4 | 0.40 s | ease-in-out | Loaded | Anticipates the slam |
| 4 · 1.90–2.08 | Press raised | Slams to sheet | 0.18 s | press (steep ease-in) | Contact | Triggers impact |
| 5 · 2.08–2.20 | Contact | Objects hop 0.08; camera dips 0.04 | 0.12 s | damped spring | Weight felt | Release |
| 6 · 2.20–2.90 | Press on sheet | Lifts out of frame; imprint revealed; push completes | 0.70 s | expo-out | SHAKTI (Ink), Design (Vermilion) | Reading the mark |
| 7 · 2.90–4.10 | 3/4 view | Crane overhead; objects slide out; sheet turns unlit Paper | 1.20 s | travel | Full-screen Paper | Matched cut |
| 8 · 4.10–4.40 | Paper canvas | Cross-fade to live page | 0.30 s | linear | Homepage | Wordmark and headline |
| 9 · after | Imprint centred | Shrinks to nav and swaps to HTML wordmark | **[M]** | **[S]** travel | Wordmark seated | Headline |
| 10 · then | Headline masked | Rises by line | 0.7 s each, 90 ms apart | release | Poster set | Sculpture |
| 11 · hero | Objects off frame | Reassemble: press block, cards, fan, stamp, compass; cord loops | 0.9 s | spring | Slightly off balance | Idle sway under 1°, 6 s |

**[M]** When the camera push begins; the push and dip curves; step 9 timing; where hero objects start from; whether step 11 overlaps step 10.

**Animation risks [C]**
- The slam is about 11 frames at 60 fps and 5 at 30 fps. Test that the contact frame always renders.
- A spring settling in 600–900 ms cannot finish inside step 5. Let its tail run into step 6.
- Hide the press once it leaves frame. The overhead camera (y = 3.0) sits near its height and could be blocked.
- Steps 9–11 add time after 4.4 s. Keep the page usable immediately at 4.4 s.

**[S] Premium refinements, within the approved timeline**
- Keep everything still from 1.48 to 1.50 and let nothing else move during the slam.
- No camera shake beyond the 0.04 dip.
- Give the imprint slightly uneven ink density and a crisp edge, like real letterpress. Even it out as the sheet turns flat, so it matches the HTML wordmark.
- Vary each object's settling angle by a degree or two so the drops feel hand-placed.

## B5. Brand and wordmark

- **[A]** Imprint reads "SHAKTI Design" in Fraunces: SHAKTI in Ink, Design in Vermilion. The mirrored face must print the right way round.
- **[A]** Navigation uses the "Shakti Design" text wordmark until a logo file is supplied.
- **[A]** Cobalt is the studio sweep, rings and menu. It is not an imprint colour.
- **[A]** Instrument Sans for controls; DM Mono for "Skip intro →" and folios.
- **[M]** Approved vector lockup: line arrangement, weight, italic use, spacing. Also whether the nav wordmark is one colour or two.
- **[S]** Show one-line and stacked drafts for designer approval. Do not treat either as final.
- **[C]** The imprint ("SHAKTI") and the nav ("Shakti") differ in case, so a pure shrink will visibly change at the swap. Use a short dissolve near the end of the travel.

**Colour match at handoff [A]:** the sheet ends as unlit, non-tone-mapped #F4F1EA. **[S]** Compare screenshot pixels on both sides of the cross-fade, check the Ink and Vermilion imprint too, and make sure HTML grain does not pop in.

---

## 2. Performance and fallback direction

| Condition | What the visitor sees [A] |
| --- | --- |
| Phone | No Three.js or 3D assets. Still sculpture image, headline, copy, stacked CTAs; service list |
| Tablet | Lighter scene; no pointer push, tap to nudge; smaller shadows; pixel ratio 1.5 |
| Reduced motion or Pause motion | No intro; still image; content instant |
| WebGL missing or context lost | Still image; no error message |
| Data saver or low memory | Still image |
| Assets not ready in 2.5 s | Straight to homepage |
| Slow frames (over 25 ms average) | Lower pixel ratio, then shadows, then still image |
| Repeat visit or anchor link | No intro |
| Skip button | Visible from 0 s, bottom right, first in focus order; 0.3 s fade; keyboard use moves focus to main content |
| Escape, scroll, swipe | 0.3 s fade; Escape also moves focus to main content |
| Natural end | Focus is not moved |
| No JavaScript | Full content |

**[S] Still images** should be framed as finished poster art, using the same light and slightly off-balance stack, not as a paused frame.

**[C] Items to fix before Milestone 5**
1. **Landscape phones.** An 844 × 390 phone passes the Plan's `min-width: 768px` check and would download Three.js. The Spec wants an image under 500 px high. Gate on height as well.
2. **One renderer, two alpha modes.** The Plan describes `alpha: false` for the intro and `alpha: true` for the hero. WebGL fixes alpha when the context is created. Create it with alpha on and paint the studio background in the scene.
3. **Skip button and `inert`.** The button must sit outside the inert regions. The existing skip-to-content link should not come before it while the intro is active.
4. **Headline speed.** An overlay and a masked headline rise can delay the largest-paint measure. Measure it, as the Plan requires.
5. **[M]** The "low memory" threshold; what a mid-intro Pause or context loss does (**[S]** end as a skip).

## 3. Quality review

### Weaknesses and complexity
| Issue | Why it matters | [S] Action |
| --- | --- | --- |
| Portrait tablet framing | The intro loses most of its objects | Define a pose, or approve no intro there |
| Imprint depends on a missing lockup | The key moment cannot be finalised | Request artwork before 5B |
| No real projects yet | 3D could outshine empty work frames | Collect three projects before polish |
| Detail on unseen press face | Effort with no visible return | Keep minimal |
| Intro, headline, sculpture in a row | Can feel slow | Overlap steps 10 and 11 after testing |
| Seven swatches plus coloured objects | Can read as busy | Judge in 5B under final light |

### Where premium quality will come from
**[S]** In order: type spacing and alignment; exact grid and hairlines; a seamless colour handoff; one convincing impact; real project imagery.

### Document conflicts [C]

| Topic | Brief says | Spec and Plan say (use these) |
| --- | --- | --- |
| Intro length | 5–6.4 s | 4.4 s |
| Mobile intro | Simplified, up to 4 s | None on phones |
| Intro Pause button | Required | Not specified; Skip only |
| Intro content | Extruded type, brand boards | Press and five objects |
| Radius | About 2 px | 0 px |
| Extra colours | Graphite, Rule, Vermilion Text | Seven only |
| CLS; initial JS | Under 0.1; 170 KB | Under 0.05; 60 KB |
| Work archive with filters | Required | Not in the Spec; the Plan mentions an optional index |

Brass and brushed steel are specified 3D materials. Treat the seven-colour rule as an interface rule.

## 4. Missing information [M]

- Current website screenshots.
- `ORIGINAL-CREATIVE-BRIEF.md`, `Claude-Art-Direction.md` and the 15-page PDF, which the documents cite.
- Approved wordmark or logo vector.
- Three real projects, images, details and permissions.
- About text, portrait or workspace photo, verified facts.
- Email, social handles, form endpoint.
- Confirmed service deliverables and process stage names.
- Approval of draft copy.
- Share image.

## 5. Decisions for you

| Decision | Needed by | Recommendation [S] |
| --- | --- | --- |
| Press movement on outline buttons | Milestone 2 | Primary only |
| Current-section colour in Cobalt menu | Milestone 2 | Marigold |
| Cobalt menu from 768–1023 px | Milestone 2 | Same menu |
| Wordmark lockup | Before 5B | Designer supplies or approves |
| Portrait tablet intro | 5A | Test a portrait pose first |
| Shadow direction and framing fixes | 5A | Decide from greybox renders |
