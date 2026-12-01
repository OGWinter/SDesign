# Shakti Design Portfolio — Technical Architecture & Implementation Plan (v3.0)

> [!IMPORTANT]
> **Status:** Revised to **v3.0** incorporating [IMMERSIVE-3D-CREATIVE-SPEC.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/IMMERSIVE-3D-CREATIVE-SPEC.md) (**"The Impression"**), all **seven required refinements**, and [MILESTONE-2-CREATIVE-DIRECTION.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/MILESTONE-2-CREATIVE-DIRECTION.md). **Do not start Milestone 2 coding until this v3.0 plan is approved.**

## Goal Description

Build the **Shakti Design** graphic design and social media design portfolio at the repository root ([D:/SHAKTI-DESIGN-PORTFOLIO/](file:///D:/SHAKTI-DESIGN-PORTFOLIO)) *(relocated from `website/` for zero-config Vercel deployment while keeping `docs/` and raw `assets/` alongside it)* around the approved **"The Impression"** concept: a vermilion printing press strikes an uncoated paper sheet on a black cutting mat before a cobalt studio sweep, and that printed sheet becomes the six-sheet editorial portfolio.

### Specification Precedence
1. **Primary Creative & Technical Spec:** [IMMERSIVE-3D-CREATIVE-SPEC.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/IMMERSIVE-3D-CREATIVE-SPEC.md) + the **7 Required Refinements** below.
2. **Milestone 2 & 3D Technical Guidance:** [MILESTONE-2-CREATIVE-DIRECTION.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/MILESTONE-2-CREATIVE-DIRECTION.md) (Part A governs Milestone 2 immediately; Part B holds until Milestone 5A/5B).
3. **Supporting Brand & Honesty Baseline:** [SHAKTI-DESIGN-BRIEF.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/SHAKTI-DESIGN-BRIEF.md), [ORIGINAL-CREATIVE-BRIEF.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/ORIGINAL-CREATIVE-BRIEF.md), and [Claude-Art-Direction.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/Claude-Art-Direction.md) (content honesty, accessibility, zero-fabrication rules).

---

## 1. Preserving Existing Milestone 1 Foundation & Scope Boundaries

- **Preserved Packages:** `astro@7.4.13`, `sharp@0.35.6`, `typescript@6.0.3`, `@astrojs/check@0.9.12`.
- **Preserved Self-Hosted Fonts:** [public/fonts/](file:///D:/SHAKTI-DESIGN-PORTFOLIO/public/fonts) contains **Fraunces** (variable normal & italic, `latin` + `latin-ext` covering `Ś` `U+015A`), **Instrument Sans** (variable `400–600`), and **DM Mono** (`400`). Per [IMMERSIVE-3D-CREATIVE-SPEC.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/IMMERSIVE-3D-CREATIVE-SPEC.md#L265) and [MILESTONE-2-CREATIVE-DIRECTION.md](file:///D:/SHAKTI-DESIGN-PORTFOLIO/docs/MILESTONE-2-CREATIVE-DIRECTION.md#L82), keep `DM Mono` and do **not** add IBM Plex Mono.
- **Preserved Tooling & Base Files:** `tsconfig.json` (self-contained strict TS), `astro.config.mjs`, `favicon.svg`, `404.astro`, `state.ts` (safe storage helpers + OS `prefers-reduced-motion` sync), `header.ts`, `Placeholder.astro`, and `site.json`.
- **Milestone 2 Strict Prohibition:** **Do not install `three` or `gsap`, or build any `<canvas>` or 3D intro, in Milestone 2.** Milestone 2 strictly completes Part A (`tokens`, `grid`, `type`, `chrome`).

---

## 2. Approved Creative Direction: "The Impression"

- **Central Metaphor:** Vermilion press impacts Paper (`#F4F1EA`) on an Ink cutting mat (`#161513`) before a Cobalt sweep (`#2340D9`), printing `"SHAKTI Design"`. The printed sheet becomes the homepage, and five service tools reassemble into a balancing Hero stack.
- **Three Non-Negotiable Rules:**
  1. **One signature gesture: the press** — intro impact, primary button press (`2px` down/recoil), and Contact `"RECEIVED"` stamp only.
  2. **Type is the art; 3D is the set** — real HTML sits above `<canvas aria-hidden="true">`. Site looks finished with 3D disabled.
  3. **Printed matter, not software UI** — `0px` corners (circles only for stamps and pin dots), **no UI drop shadows**, hairline rules (`1px` Ink at 20% decorative; `1.5px` solid Ink for outlined controls), crop marks, folios (`SHEET 01 / 06`), subtle `3–4%` paper grain on Paper/Stock, no rounded card grids, gradient blobs, glassmorphism, stat counters, or logo walls.
- **Strict Seven-Colour Interface Palette (Reconciling Milestone 1):**
  - Only seven colours appear in computed UI styles:
    - `Paper` `#F4F1EA`, `Stock` `#FFFDF8`, `Ink` `#161513`, `Vermilion` `#E8452C`, `Cobalt` `#2340D9`, `Marigold` `#F2B01E`, `Moss` `#1F6B4F`.
  - **Milestone 2 Token Cleanup:** Retire Milestone 1's extra `--graphite` (`#55514A`), `--rule` (`#7D776D`), `--vermilion-text` (`#B3301B`), `--guide` (`#00A6D6`), and `--ink-muted` (`#C2BCB0`) tokens from UI computed styles. Use `Ink` / `Cobalt` for light-ground text, `Stock` / `Paper` / `Marigold` on `Ink` and `Cobalt`, `Ink` on `Vermilion` (`4.62:1`), and `1px rgba(22,21,19,0.2)` ONLY for non-essential decorative hairlines (never as the sole border of interactive controls or form fields).
- **Five 3D Studio Objects (Abstract Geometric/Type Form Only):**
  1. `01 Branding` → **Seal stamp** (Moss lacquer, brass collar)
  2. `02 Creative Strategy` → **Route pins & Marigold cord** (4 Ink heads + cord)
  3. `03 Visual Identity` → **Swatch fan** (7 coated chips in the 7 palette colours, `70°` spread)
  4. `04 Logo Design` → **Drafting compass & rings** (Brushed steel + 3 Cobalt rings)
  5. `05 Social Media Design` → **Format cards** (`1:1`, `4:5`, `9:16` Stock cards with abstract geometric/type art only)
- **Six-Sheet Homepage Architecture:**
  - `Sheet 01` **Hero** (`Paper #F4F1EA`) → Poster headline + featured work preview + CTAs + Service index strip + right-side 3D balancing stack (still image on phones/short landscape)
  - `Sheet 02` **Selected Work** (`Paper #F4F1EA`) → Staggered 12-col asymmetric wall (`3` initial projects)
  - `Sheet 03` **Services** (`Ink #161513`) → `"What the studio does."` 5 expandable rows (`aria-expanded`), object still render on right
  - `Sheet 04` **Creative Process** (`Cobalt #2340D9`) → `"From spark to impression."` 4 stages (`Listen`, `Frame`, `Make`, `Release` — `[confirm]`), Stock card building flat SVG layers (`250vh` pinned desktop scrub; static vertical list on `<1024px`/reduced motion)
  - `Sheet 05` **About** (`Stock #FFFDF8`) → `"Shakti means power."` editorial spread, typographic `Ś` specimen until real portrait/workspace image arrives, verified facts only
  - `Sheet 06` **Contact** (`Vermilion #E8452C`) → `"Got an idea? Give it force."` Ink on Vermilion, email/copy/socials + Stock brief panel with real form delivery + CSS `"RECEIVED"` stamp + cropped Footer (`"Replay intro"`, `"Pause motion"`)

---

## 3. Seven Required Refinements (Reconciled Technical Spec)

### 1. HERO — Portfolio-Focused Without Compromising 3D
- Keep oversized two-line Fraunces headline (`clamp(3.5rem, min(11vw, 18svh), 11rem)`): `Ideas with` / `visual force.` (italic Vermilion), supporting copy, CTAs (`See the work`, `Start a project →`), bottom Service index strip (`01`–`05`), `CropMarks`, and right-aligned `SHEET 01 / 06`.
- Add a **Hero Featured Work Preview** inside columns `1–7` (between CTAs and Service strip) highlighting real project previews/quick links (`Project 01–03`), strictly isolated from right columns `8–12` (`9–12` at `1024–1439px`) where the 3D sculpture balances, so type/work never collide with 3D tools.
- On `<768px` and landscape `<500px` height: render pre-rendered AVIF/WebP Hero still image (zero Three.js).

### 2. PORTFOLIO — 3 Initial Real Projects + Honest Placeholders
- Zod-validated schema (`src/content.config.ts`: `title`, `discipline`, `year`, `images`, `alt`, `brief`, `approach`, `outcome`, `isStudy`, `order`, `placeholder`) structured cleanly for **3 initial projects** (`Project 01–03`, expandable up to 6).
- Asymmetric staggered 12-col gallery wall (`7 + 5` then `12` or `8 + 4` offset) with mixed crops (`4:5`, `16:10`, `1:1`, `9:16`), captions below, no borders/shadows/equal card heights.
- Development renders flat bracketed placeholders (`Project 01 — [TITLE]`, etc.) linked to `/work/[slug]`. Production hide-empty flag hides unpopulated slots (and hides Selected Work / nav / `"See the work"` if zero real projects exist). Self-initiated projects carry `"Studio study"`.

### 3. PERFORMANCE — Zero Three.js on Phones/Short Landscape & Fallbacks
- **Strict Mobile Gate (`intro-loader.ts`):** Requires **BOTH** `(min-width: 768px)` **AND** `(min-height: 500px)` before importing `three`. **All phones (including `844 × 390` landscape phones!) download `0` bytes of Three.js or 3D assets**, receiving static AVIF/WebP still images.
- **Single Shared Renderer (`alpha: true`):** One `WebGLRenderer` (Three.js `Timer` + `PCFShadowMap`, DPR capped `1.75` desktop / `1.5` tablet, `<60k` tris, `<80` draw calls) serves both intro and Hero with `alpha: true` from context creation (painting the Cobalt studio background inside the scene for `0.00–4.10s`, then clearing alpha to `0` over HTML Paper at `4.40s+`).
- **Runtime Quality Watchdog (`quality.ts`):** Halts `requestAnimationFrame` when Hero is offscreen, tab hidden, or `"Pause motion"` is active. If average frame time `>25ms`, lowers DPR → lowers/disables shadows → swaps silently to static still image.
- **Fallbacks:** Reduced motion, no WebGL, `Save-Data`, low memory (`deviceMemory <= 2`), `webglcontextlost` (treated cleanly as silent skip/still), `>2.5s` asset load timeout, and JS disabled all resolve cleanly with full visible content and zero error UI.

### 4. CONTACT — Real Form Submission Integration Specification
- Specify real delivery integration (**Formspree** or **Web3Forms** HTTPS endpoint via `PUBLIC_CONTACT_ENDPOINT` / `site.json`), supporting progressive HTML `<form action="..." method="POST">` even with JS disabled plus `fetch()` JSON submission with inline validation, `<fieldset>` 5 service checkboxes, honeypot field, `aria-live` announcements, `"Brief received. Thank you."` + `"RECEIVED"` CSS stamp on **verified HTTP 2xx only**, and error recovery (`"That didn't send. Try again, or email [email]."`).
- **Honesty Staging Guard:** Until a real email and endpoint key are provided, keep `[CONTACT EMAIL]` placeholder without fake `mailto:`, and render a clearly labelled `[CONTACT FORM ENDPOINT REQUIRED]` development notice instead of pretending a static HTML form can send messages.

### 5. ACCESSIBILITY — Always-Skippable Intro, `inert` Partitioning & Focus Rules
- **Skip Button Placement:** `"Skip intro →"` (`>=44×44px`, DM Mono, bottom-right) sits **outside** the `inert` wrapper that covers `<header>`, `<main>` (including `.skip-link`), and `<footer>` while intro runs—making `"Skip intro →"` unambiguously first in tab order at `0.00s`.
- **Focus Handoff:** `Skip intro →` click/tap or `Escape` triggers `0.3s` fade, removes `inert`, and moves focus cleanly to `main#main-content`. Natural completion at `4.40s` removes `inert` quietly without stealing focus.
- **Persistent `"Pause motion"`:** Rendered in **both** Hero and Footer (`aria-pressed` + square indicator) to stop Hero's continuous `<1°` idle sway (WCAG 2.2.2).
- **WCAG 2.2 AA:** `<canvas aria-hidden="true">`, `CropMarks`/`Folio` `aria-hidden="true"`, Service rows `<button aria-expanded>`, Cobalt MobileMenu focus trap (`Escape` closes, Marigold active underline on Cobalt), surface-aware `2px` focus rings (`3px` offset: Cobalt on light, Marigold on Ink/Cobalt, Ink on Vermilion), `200%` text zoom & `320px` layout pass.

### 6. TRANSITION — Calibrated `#F4F1EA` Match & Press-to-Homepage Continuity
- **Choreography (`0.00–4.40s`):** Key light (`0.00–0.50s`) → 5 objects drop clockwise (`0.30–1.48s`, `1–2°` hand-placed settle variation, brief stillness `1.48–1.50s`) → Press anticipation lift (`1.50–1.90s`) → Slam (`1.90–2.08s`, `press` curve) → Impact hop/camera dip (`2.08–2.20s`, spring tail runs smoothly into `2.20–2.90s`) → Press lifts out (hidden once above `y = 3.0` so overhead camera stays unobstructed) revealing `"SHAKTI Design"` letterpress lockup (`SHAKTI` Ink, `Design` Vermilion) → Overhead crane `(0, 3.0, 0.001)` (`2.90–4.10s`, objects exit frame, sheet blends into unlit `toneMapped: false` `#F4F1EA` matching CSS `--paper` pixel-for-pixel) → Linear cross-fade (`4.10–4.40s`) with short subtle dissolve smoothing the `"SHAKTI"`-to-`"Shakti"` case swap into the HTML nav wordmark, keeping Hero interactive at `4.40s` while headline rises and Hero objects spring into place (`<=900ms`, overlapping if profiling warrants).

### 7. TECHNICAL VERIFICATION — Quantitative Audit Protocol
- **Bundles & Assets:** Inspect gzipped output sizes (`< 60 KB` initial JS, `< 220 KB` lazy 3D chunk, `< 1.5 MB` 3D assets); Playwright request assertions verifying `0` Three.js requests on phones (`<768px` or `<500px` height), deep links (`/work/...`), `reduced-motion`, and repeat session visits.
- **Rendering Performance:** Lighthouse & CDP metrics (`LCP < 2.5s` ensuring `<h1>` paints immediately on mobile without waiting on `<canvas>`, `CLS < 0.05`, `INP < 200ms`); verify `< 80` draw calls, `60fps`/`30fps` floor, `quality.ts` step-down under CPU throttling, and `0` active RAF loops when offscreen/hidden/paused.
- **Responsive Matrix:** Playwright screenshots & overflow checks (`scrollWidth <= innerWidth`) across **`320, 390, 768, 1024, 1440, 1680, 1920px`**, landscape `844×390`, and **`200%` text zoom** (specifically testing `"visual force."` wrapping at `320px` and `200%`).
- **Accessibility:** `@axe-core/playwright` (WCAG 2.2 AA) + Lighthouse Accessibility (`100`) + keyboard/screen-reader/fallback suite (`WebGL` null, `webglcontextlost`, `>2.5s` throttle, `Save-Data`, `JS disabled`, `prefers-reduced-motion`).

---

## 4. Technical Risks & Mitigations

| Risk | Mitigation |
| --- | --- |
| **Greybox framing issues (`B3`)** (cropped handle, exposed sweep/mat edges, `4:3` & portrait-tablet clipping) | Test exact projection in **Stage 5A greybox** before modeling final assets: decide widened/rotated sweep, extended floor plane, adjusted card Z, and whether portrait tablet uses a dedicated pose or still fallback. |
| **Colour jump or case-swap flicker at `4.10–4.40s`** | Interpolate sheet to unlit `toneMapped: false` `#F4F1EA`; compare RGB pixel values across cross-fade screenshots; ensure Paper grain doesn't pop; use short cross-dissolve on `"SHAKTI"` → `"Shakti"`. |
| **WebGL alpha mode mismatch across intro & Hero** | Create single `WebGLRenderer` with `alpha: true` at boot; paint Cobalt sweep/floor inside scene during intro, clear alpha on Hero. |
| **Landscape phone (`844×390`) downloading 3D** | Require both `(min-width: 768px)` and `(min-height: 500px)` in `intro-loader.ts`. |
| **Dark Ink pins & Moss stamp low contrast on Ink mat** | Separate via rim light, clearcoat/lacquer highlight, Marigold cord contrast, and **baked soft contact shadows** under every object. |
| **Slam missed at 30fps or `LCP` delayed by intro** | Clamp/pin contact keyframe in `introTimeline` so slam impact frame always renders; measure `<h1>` LCP independently of canvas. |
| **Viewport display type fails `200%` text zoom** | Test `clamp(3.5rem, min(11vw, 18svh), 11rem)` at `320px` and `200%` early in Milestone 2; incorporate `rem` scaling cleanly if needed. |

---

## 5. Open Decisions Needed for Milestone 2 (From `MILESTONE-2-CREATIVE-DIRECTION.md` §5)

> [!IMPORTANT]
> Confirm these **Milestone 2** items before implementation begins (no 3D or Milestone 3 work starts yet):
> 1. **Primary-Only Button Press:** Confirm restricting the `2px` downward press gesture to **primary buttons only** (outline buttons swap fill/text without downward movement, preserving the signature press rule).
> 2. **Cobalt Mobile Menu Scope & Active Colour:** Confirm using **Marigold (`#F2B01E`)** for the active-section underline inside the Cobalt (`#2340D9`) mobile menu, and using that same Cobalt menu for `768–1023px` tablets and `<500px` landscape viewports.
> 3. **Seven-Colour Token Cleanup:** Confirm removing Milestone 1's `--graphite`, `--rule`, `--vermilion-text`, `--guide`, and `--ink-muted` in Milestone 2 so computed styles strictly use only the seven approved colours.
> 4. **Milestone 1 Chrome Replacement:** Confirm replacing Milestone 1's `LayersIndex` rail, `ProofToggle` (`P` grid overlay), and `Artboard` drop shadow with **"The Impression"** chrome (`SiteNav` with `"Start a project"` at `>=1440px`, `MobileMenu`, `CropMarks`, `Folio`, `"Pause motion"`).

---

## 6. Updated Sequential Milestones & Acceptance Criteria

### Milestone 1 — Astro/TS Workspace & Self-Hosted Fonts *(Completed & Preserved)*

### Milestone 2 — "The Impression" Tokens, Grid & Chrome *(Next — Part A Only; No `three`, `gsap`, or `<canvas>`)*
- **Scope:** Update `tokens.css`, `typography.css`, `base.css`, `utilities.css` (strict 7 colours, `0px` corners, zero UI shadows, static `3–4%` subtle paper grain, `press/release/travel/ui` curves, `320–1440px+` grid & `96/128/192px` padding, `display..meta` scale); refactor chrome into `SiteNav` (72px -> 56px sticky scroll-hide, `"Start a project"` at `>=1440px`, Vermilion active underline), Cobalt `MobileMenu`, `Button`, `CropMarks`, `Folio` (`SHEET 01 / 06`), `MotionToggle` (`"Pause motion"`), `Placeholder`, plus a temporary non-shipping `/_specimen` route for colour/type/focus-ring verification.
- **Checks:** `astro check` & `astro build` `0` errors; `0px` radius audit; only 7 colours in computed styles; `320, 390, 768, 1024, 1440, 1920px` + `200%` text zoom (`"visual force."` test) pass with zero overflow; Cobalt menu focus trap + `Escape`; visible focus rings on all 5 surfaces (`Paper`, `Stock`, `Ink`, `Cobalt`, `Vermilion`); screenshots across every breakpoint for creative review.

### Milestone 3 — Portfolio-Focused Static Six-Sheet Homepage, 3-Project Schema & Case Page
- **Scope:** Zod schema (`src/content.config.ts`) + 3 clearly labelled placeholder projects (`Project 01–03`); all 6 static HTML sheets (`Hero` with left-col featured work preview + still placeholder on right, `SelectedWork` 3-project staggered wall + prod hide-empty toggle, `ServicesIndex` 5 Ink `aria-expanded` rows, `ProcessPrint` static 4-stage Cobalt/Stock SVG list, `About` Stock spread with `Ś` specimen, `Contact` Vermilion sheet with `[CONTACT EMAIL]` + endpoint-gated brief form + cropped Footer); `CaseLayout.astro` (`/work/[slug]`) + `/accessibility` (remove temporary `/_specimen` route before shipping).
- **Checks:** 100% readable/usable with JS disabled; zero fabricated data; keyboard accordion & landmark audit; contrast verification across all 6 sheets.

### Milestone 4 — Real Contact Delivery, 2D GSAP Motion & Reduced-Motion Parity
- **Scope:** Install `gsap`; wire real Formspree/Web3Forms delivery integration (progressive HTML POST + `fetch()`, validation, `aria-live`, `"RECEIVED"` press stamp on real HTTP 2xx only); implement `scripts/motion/` (`reveals`, desktop-only `250vh` pinned `processScrub`, `nav` hide/show, `2px` button press, `450ms` service row open, `800ms` upward work mask reveal, `"View"` pointer tag) + `"Pause motion"` / reduced-motion static parity.
- **Checks:** Initial JS `< 60 KB` gzipped; real contact form validation/error/success flow; desktop pinned vs mobile stacked Process check.

### Milestone 5 — Isolated Three.js Studio Intro & Hero Sculpture (5A Greybox → 5B Final)
- **Stage 5A (Greybox Choreography & Framing Sign-off):** Install `three` & `@types/three`; build `StudioCanvas.astro` + `scripts/three/` (`createStage`, `introTimeline`, `heroSculpture`, `handoff`, `quality`, `dispose`) with grey stand-ins using single `WebGLRenderer` (`alpha: true`, `Timer`, `PCFShadowMap`), `(min-width: 768px) and (min-height: 500px)` phone exclusion, `Skip intro →` outside `inert`, `2.5s` load gate, and calibrated unlit `#F4F1EA` Paper handoff. Review greybox framing/shadows/portrait-tablet pose before 5B.
- **Stage 5B (Final Objects, Materials, Lighting & Still Fallbacks):** Final 5 service objects, Vermilion Press (`"SHAKTI Design"` imprint), Ink mat, Cobalt sweep, 3-point + softbox env lighting, baked contact shadows, pointer push (`<=6°`) + `<1°` idle sway, plus pre-rendered AVIF/WebP still fallbacks for phones/Services/WebGL fallback.
- **Checks:** Phones download `0` Three.js bytes; lazy 3D `< 220 KB` gzipped; 3D assets `< 1.5 MB`; `< 80` draw calls; `0` colour jump at `4.10–4.40s`; `0` errors on WebGL block / `webglcontextlost` / `>2.5s` throttle / reduced motion; RAF shuts down offscreen/hidden/paused.

### Milestone 6 — Full Technical Verification Suite & Real Content Integration
- **Scope:** Install `@playwright/test` & `@axe-core/playwright`; run full automated bundle/FPS/LCP/INP/CLS, responsive matrix (`320–1920px` + `844×390` + `200%` zoom), and `@axe-core/playwright` + Lighthouse `100` checks; integrate real projects (`Project 01–03`), wordmark, portrait/bio, email, social handles, and `1200×630` share image when supplied.
- **Checks:** All Section 6 budgets & accessibility checks verified with measured production results; zero remaining unapproved placeholders.
