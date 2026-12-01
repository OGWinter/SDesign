# SHAKTI DESIGN
## Creative Direction, Design System & Implementation Playbook

**Project:** Graphic Design & Social Media Portfolio  
**Creative direction:** Expressive Editorial  
**Intro experience:** 3D Creative Studio  
**Working tagline:** Ideas with visual force.  
**Primary goal:** Present memorable visual work and turn visitors into potential clients.

---

# PART 1 — CREATIVE BRIEF

## 1. Brand overview

Shakti Design is a graphic design and social media design portfolio built around the idea that strong visual communication begins with an idea and becomes an identity through creativity, strategy and craft.

The website should feel like entering a designer's creative world: expressive, energetic, imaginative and professionally refined.

The portfolio must demonstrate the quality of the work rather than merely describe the designer's skills.

**Brand positioning**

A creative design practice focused on branding, strategy, visual identity, logo design and social media design.

**Working tagline**

Ideas with visual force.

**Supporting statement**

Building distinctive visual identities and expressive digital experiences through thoughtful design.

These are working lines and can be refined once the designer's actual positioning and services are confirmed.

## 2. Audience

Primary audiences:

- Small businesses and emerging brands looking for a visual identity.
- Founders and entrepreneurs who need branding and design support.
- Businesses seeking consistent social media visuals.
- Creative teams and agencies looking for a graphic design collaborator.

**Primary visitor action:** Explore a project case study.

**Secondary actions:** Start a project conversation, view services, contact Shakti Design or download a CV when available.

After choosing Skip on the introduction, visitors should immediately understand the studio name, design discipline and where to view the work.

## 3. Core creative concept

### THE SHAKTI STUDIO — Ideas take shape

The website begins inside a stylized 3D creative studio.

An empty creative workspace gradually comes alive. Typography, graphic shapes, colour swatches, logo elements, brand boards and social media compositions enter the scene.

They begin as separate creative materials. Through movement and composition, they form a coherent visual identity.

The camera moves toward the finished composition, which transitions into the website's main hero.

The experience communicates the design process:

**Explore → Strategize → Create → Refine → Present.**

This is not a generic 3D showroom or a decorative loading animation. It is a designed metaphor for the work Shakti Design does.

## 4. Visual personality

The website should feel:

- Expressive, not chaotic.
- Editorial, not corporate-template-like.
- Playful, but professionally composed.
- Bold in typography and restrained in supporting interface elements.
- Tactile and dimensional, without becoming visually heavy.
- Creative and distinctive, while keeping project work as the main attraction.

Avoid generic agency templates, excessive glass effects, neon lighting, random 3D blobs, excessive gradients and animations that delay access to the portfolio.

## 5. Website experience

### Home page

1. Intro: The 3D Shakti Studio experience.
2. Hero: Shakti Design identity, positioning and featured work.
3. Selected Work: Large editorial project presentations.
4. Services: Branding, strategy, visual identity, logo design and social media design.
5. Creative Process: How a design project moves from idea to finished work.
6. About: Designer introduction, approach, tools and relevant experience.
7. Contact: A clear invitation to start a project.

### Work archive

A dedicated page containing all projects, with category filters:

- All
- Branding
- Strategy
- Visual Identity
- Logo Design
- Social Media Design

Social Media Design may be used as an additional filter because it is part of the stated designer type.

### Individual project pages

Every project should have its own shareable page.

Recommended project structure:

1. Project title and strongest final visual.
2. Project type, year, role and tools.
3. Short project overview.
4. Challenge and audience.
5. Strategy and creative direction.
6. Explorations, sketches and rejected ideas where available.
7. Visual identity system.
8. Final applications and mockups.
9. Social media applications, if relevant.
10. Reflection and next project.

Only show verified outcomes. Label self-initiated concepts clearly. Do not invent clients, results, testimonials or awards.

## 6. The 3D introduction storyboard

**Target duration:** Approximately 5–6.4 seconds on desktop and no more than 4 seconds on mobile.

The visitor must be able to skip it immediately.

### Frame 01 — The empty studio

A warm paper-coloured creative space appears. A large floating artboard or worktable is visible.

Small registration marks and editorial annotations establish the design atmosphere.

### Frame 02 — Ideas arrive

Colour swatches, geometric forms, typographic pieces and logo-like shapes enter the space.

Objects move deliberately, like materials being placed on a designer's desk.

### Frame 03 — The identity takes shape

Letterforms and graphic elements align into an expressive composition.

The camera reveals the relationship between typography, form and colour.

### Frame 04 — Design applications

A brand board, logo presentation and social media layouts appear as physical-looking panels or layered creative surfaces.

They should look like graphic design presentations, not generic technology dashboards.

### Frame 05 — Shakti Design reveal

The Shakti Design name becomes the central focal point.

The visual identity settles into its final composition.

### Frame 06 — Transition into the portfolio

The camera moves toward the artboard. It transforms into the website's hero composition.

The visitor can immediately see the first featured project.

### Intro controls

- Skip Intro is visible from the first frame.
- Include a Pause control.
- Escape key skips the introduction.
- Scrolling or tapping Skip moves directly into the portfolio.
- Play the introduction once per browser session.
- Do not replay it on direct project links.
- Provide a Replay Intro option later.
- If the 3D scene takes too long to load, show the static hero instead.

The introduction must never act as a required gateway to the website.

---

# PART 2 — DESIGN SYSTEM

## 1. Colour palette

Use warm editorial neutrals as the foundation. Let the design projects provide most of the additional colour.

| Token | HEX | Purpose |
|---|---|---|
| Paper | #F4F1EA | Main page background |
| Stock | #FFFDF8 | Cards and artboard surfaces |
| Ink | #161513 | Main typography and dark sections |
| Graphite | #55514A | Supporting typography |
| Rule | #7D776D | Dividers and borders |
| Vermilion | #E8452C | Primary expressive accent |
| Cobalt | #2340D9 | Links, graphic details and focus |
| Marigold | #F2B01E | Highlights and bold graphic accents |
| Moss | #1F6B4F | Supporting accent |
| Vermilion Text | #B3301B | Smaller red text where needed |

### Colour usage

- Use Paper and Stock as the main backgrounds.
- Use Ink for strong typography.
- Use Vermilion as the primary expressive accent.
- Use Cobalt for interactive details and selected graphic elements.
- Use Marigold sparingly for contrast and emphasis.
- Use Moss only when a composition needs a secondary accent.

Keep one dominant accent per view. Do not use every accent colour everywhere.

For text, controls and focus states, use accessible contrast combinations. Decorative guide colours must not be used for essential text.

## 2. Typography

Use three complementary type families.

**Display — Fraunces**

Use for expressive headlines, large statements and selected editorial moments. Its variable characteristics can create subtle differences between rough and refined states.

**Body and interface — Instrument Sans**

Use for paragraphs, navigation, buttons, labels and project information.

**Annotations — DM Mono**

Use for small project metadata, captions, file references, colour codes, dates and creative-process notes.

Typography hierarchy:

- Display XL: clamp(3.5rem, 11vw, 11rem)
- H1: clamp(2.75rem, 6vw, 6rem)
- H2: clamp(2rem, 4vw, 3.75rem)
- H3: clamp(1.375rem, 2vw, 2rem)
- Body: 1rem–1.125rem
- Small labels: 0.8125rem

Use strong scale contrast. Avoid making every heading look equally important.

Self-host WOFF2 font files where practical, with sensible system fallbacks.

## 3. Layout and grid

Use an editorial grid with asymmetric compositions.

| Screen width | Columns | Gutter | Margin |
|---|---:|---:|---:|
| 0–599px | 4 | 16px | 16px |
| 600–1023px | 8 | 20px | 32px |
| 1024–1439px | 12 | 24px | 48px |
| 1440px+ | 12 | 32px | 64px |

Use a maximum content width of approximately 1680px.

Project layouts should be intentionally composed:

- Mobile: One column.
- Tablet: Two columns where appropriate.
- Desktop: Asymmetric 7/5 and 5/7 layouts for selected work.

Give large images and mockups enough space. Project imagery should dominate project cards rather than being reduced to small decorative thumbnails.

## 4. Art direction and materials

The primary design language is expressive editorial.

Use:

- Oversized typography.
- Large poster-like compositions.
- Asymmetric grids.
- Layered artboards.
- Registration marks and crop marks.
- Colour swatches.
- Editorial annotations.
- Carefully chosen overlaps.
- Tactile paper surfaces and restrained grain.
- Strong project imagery and full-bleed case-study sections.

### 3D material language

For the intro only, use a controlled visual world made of:

- Matte paper surfaces.
- Extruded typographic pieces.
- Dimensional geometric forms.
- Layered presentation boards.
- Colour cards and design objects.
- Soft directional shadows.
- Deliberately composed camera movement.

Avoid shiny generic spheres, random floating shapes, excessive glass, glowing neon and photorealistic room simulations.

The 3D scene should resemble a beautifully art-directed creative workspace rather than a realistic office.

## 5. Components and interface rules

Create reusable components for:

- SiteHeader
- IntroSequence
- StudioScene
- HeroSection
- ProjectSpread
- ProjectGrid
- ProjectFilter
- ProjectCard
- CaseStudy
- ServiceList
- ProcessSection
- AboutSection
- ContactSection
- Footer
- MotionToggle
- IntroReplay
- Placeholder

Use consistent spacing from a 4px-based scale:

4, 8, 12, 16, 24, 32, 48, 64, 96, 128 and 192px.

Artboards and image compositions should generally have square corners. Keep control radii subtle, around 2px.

Buttons and interactive targets should be comfortably touchable, preferably at least 44 × 44px.

## 6. Motion system

Motion should communicate creative decisions and guide attention.

Suggested timing:

- Fast: 160ms.
- Base: 320ms.
- Slow: 700ms.
- Intro: Approximately 5–6.4 seconds.

Preferred easing:

- Ease out: cubic-bezier(.22,1,.36,1)
- Ease in-out: cubic-bezier(.65,0,.35,1)

Recommended interactions:

- 3D objects assemble during the intro.
- Hero typography reveals through a controlled mask.
- Project images uncover through crop-mark or panel motion.
- Project cards respond subtly to hover.
- Process layers separate and recombine as the visitor scrolls.
- Service labels reveal their corresponding visual applications.
- Navigation responds with restrained editorial motion.

Do not hijack native scrolling. Avoid unnecessary perpetual animations.

## 7. Responsive design

Mobile is a deliberate composition, not a reduced desktop layout.

- Use a simplified 3D introduction.
- Reduce the number of objects and movements.
- Keep Skip Intro immediately available.
- Stack project spreads vertically.
- Keep project titles and categories visible without hover.
- Disable desktop-only pinned or horizontal-scroll sequences on small screens.
- Respect safe-area insets.
- Ensure layouts work at 320px width and 200% text zoom.

## 8. Accessibility and fallback behaviour

- Respect prefers-reduced-motion.
- Provide a site-level motion switch.
- Provide static alternatives to animated sequences.
- Keep all content available when WebGL is unavailable.
- Provide keyboard alternatives to drag interactions.
- Use visible keyboard focus.
- Maintain semantic landmarks and one main H1 per page.
- Add meaningful alt text to project images.
- Keep text readable in the DOM if typography is animated.
- Do not make navigation hover-dependent.
- Ensure the intro can be skipped, paused and replayed.

For reduced motion, show the assembled Shakti Design composition as a static hero instead of playing the 3D sequence.

---

# PART 3 — CONTENT AND ASSET REQUIREMENTS

## Information Shakti Design needs to provide

- Designer's personal name, if different from the studio name.
- Final positioning line.
- Location, if it should be displayed.
- Short biography.
- Services and deliverables.
- Contact email.
- Social profile links.
- CV, if available.
- Availability status, if relevant.

## Project assets

Aim for 4–6 strong featured projects where possible.

For each project, collect:

- Project title.
- Project category.
- Year.
- Client or self-initiated status.
- Designer's role.
- Challenge.
- Strategy.
- Creative direction.
- Final logo and identity assets.
- Colour and typography specifications.
- Applications and mockups.
- Social media executions where relevant.
- Reflection or learning.

Use original work and approved client material. Do not use invented portfolio work as though it were genuine.

## Recommended asset folders

public/
  images/
    projects/
      project-01/
      project-02/
      project-03/
    profile/
    social/
    og-image.webp
  models/
    intro/
  textures/
  fonts/

docs/
  CREATIVE_BRIEF.pdf
  SHAKTI_DESIGN_DESIGN_SYSTEM.md

The 3D model and texture files should be kept lightweight and loaded only when needed.

---

# PART 4 — TECHNICAL IMPLEMENTATION DIRECTION

## Recommended stack

- Astro + TypeScript for the website and static routes.
- MDX or JSON for project content.
- GSAP for carefully controlled timeline animation.
- GSAP ScrollTrigger for selected scroll-linked sections.
- Three.js for the intro scene only.
- Inline SVG for graphic strokes, marks and decorative design details.
- CSS for layout, typography and simple interactions.
- Responsive WebP or AVIF images.

The 3D introduction must be a separate, lazy-loaded experience. The rest of the portfolio should remain fast and usable without it.

Use a static fallback image or HTML composition if WebGL is unsupported, disabled or too slow.

## Suggested project architecture

src/
  components/
    layout/
      SiteHeader.astro
      Footer.astro
    intro/
      IntroSequence.astro
      StudioScene.ts
      IntroFallback.astro
    home/
      HeroSection.astro
      SelectedWork.astro
      ServicesSection.astro
      ProcessSection.astro
      AboutSection.astro
      ContactSection.astro
    projects/
      ProjectCard.astro
      ProjectGrid.astro
      ProjectFilter.ts
      CaseStudyLayout.astro
    ui/
      Button.astro
      MotionToggle.astro
      SectionHeading.astro
      Placeholder.astro

  content/
    projects/

  data/
    projects.json
    services.json

  layouts/
    BaseLayout.astro

  pages/
    index.astro
    work/
      index.astro
      [slug].astro
    accessibility.astro

  scripts/
    motion.ts
    intro.ts

  styles/
    tokens.css
    global.css
    typography.css
    components.css

public/
  images/
  fonts/
  models/
  textures/

Adjust this structure if there is a compelling technical reason, but preserve clear separation between the 3D intro, portfolio content and reusable layout.

## Performance targets

Use these as targets to test, not as claims to make without measurement:

- LCP under 2.5 seconds.
- INP under 200ms.
- CLS under 0.1.
- Initial JavaScript under 170KB compressed where practical.
- Intro assets under approximately 250KB where practical.

Lazy-load the 3D experience, use compressed assets and avoid loading every project image immediately.

---

# PART 5 — BUILD ORDER

Build the website in stages.

1. Establish tokens, typography, grid and static pages.
2. Build the project data structure and case-study templates.
3. Complete responsive layouts and navigation.
4. Implement accessibility and reduced-motion behaviour.
5. Create the 3D studio introduction and its static fallback.
6. Add GSAP animation and selected scroll interactions.
7. Refine art direction, imagery and micro-interactions.
8. Test across devices, browsers and production build conditions.

The static site must remain publishable before complex animation is introduced.

---

# PART 6 — PROMPT FOR CLAUDE FREE

## Prompt 1: Creative director and design-system reviewer

I am creating a graphic design and social media design portfolio called **Shakti Design**.

I will provide:
1. The original 15-page PDF, The Creative Process — Portfolio Design Spec.
2. The tailored Shakti Design creative brief and design system from this document.

Act as a senior creative director, editorial designer and digital art director.

Your job is to refine the creative direction for Shakti Design.

The approved direction is:
- Brand: Shakti Design.
- Designer type: Graphic and social media designer.
- Visual style: Expressive editorial.
- Intro concept: 3D creative studio.
- Categories: Branding, Strategy, Visual Identity, Logo Design and Social Media Design.

The website should feel expressive, memorable, professional and visually distinctive. Its main purpose is to showcase real design work and encourage potential clients to make contact.

### Your tasks

1. Review the original PDF and the tailored Shakti Design brief.
2. Identify any conflicts between the original brief and the selected 3D intro concept.
3. Refine the 3D studio experience so it feels like a unique graphic design environment, not a generic 3D landing page.
4. Define the visual art direction for the home page, project archive, case studies, services, about and contact sections.
5. Refine the colour, type, spacing, grid, shape, image and material rules.
6. Describe a visual moodboard in words, including concrete visual references and composition ideas.
7. Develop a detailed intro storyboard with camera movement, objects, timing and transitions.
8. Define the visual treatment of branding, logo and social media case studies.
9. Identify the real images, project information and personal details I still need to supply.
10. Give specific art-direction recommendations that can be translated into frontend implementation.

### Important constraints

- Keep the work as the most important element.
- No invented clients, awards, testimonials or project results.
- Do not replace the approved concept with a completely different one.
- Use 3D selectively, mainly for the introduction.
- The intro must have a static and reduced-motion alternative.
- The website must work beautifully on mobile.
- Do not write code at this stage.
- Do not claim to have inspected animations on the reference website unless you actually verified them.

### Deliverable

Give me a final creative-direction document with:
1. Refined concept.
2. Visual moodboard direction.
3. Final design-system recommendations.
4. Page-by-page visual direction.
5. 3D intro storyboard.
6. Motion and interaction guide.
7. Case-study presentation guide.
8. Asset checklist.
9. Potential design risks and solutions.

Keep the recommendations specific enough that a frontend developer can implement them without guessing.

## Prompt 2: Claude visual review after implementation

Act as a senior digital art director reviewing the current Shakti Design portfolio.

I will provide screenshots or recordings of the implemented website.

Evaluate the design against the approved Shakti Design creative brief.

Review:
- Brand identity and overall impression.
- Typography hierarchy.
- Composition and white space.
- Colour balance.
- Editorial art direction.
- Project imagery and presentation.
- 3D intro quality.
- Transitions and animation pacing.
- Mobile design.
- Consistency across sections.
- Whether project work remains the visual priority.

First identify the five most important problems.

For each problem:
1. Explain why it weakens the experience.
2. Identify the relevant page or component.
3. Give a practical correction.
4. Suggest specific layout, typography, CSS or motion changes where appropriate.

Do not redesign the entire site unnecessarily. Preserve elements that work. Do not invent content or claim performance results from screenshots.

---

# PART 7 — PROMPTS FOR ANTIGRAVITY PRO

## Prompt 1: Understand the brief and prepare the implementation plan

Act as the lead frontend architect and creative developer for Shakti Design.

Read the complete original PDF and the tailored Shakti Design creative brief and design system.

The project is a graphic design and social media design portfolio with an expressive editorial style and a distinctive 3D creative studio introduction.

Reference:
https://animatation-intro-portfolio.vercel.app/

Use the reference only as inspiration for interactive storytelling and experience quality. Do not copy its exact layout, branding, assets or source code.

### Before coding

1. Inspect the current project workspace.
2. Read the complete creative brief.
3. Recommend an Astro + TypeScript architecture with MDX or JSON for project content, unless the existing project provides a strong reason to choose differently.
4. Explain how to implement the 3D intro separately from the normal website.
5. Recommend how to use Three.js, GSAP, ScrollTrigger, SVG and CSS without adding unnecessary dependencies.
6. Propose the component architecture and folder structure.
7. Explain responsive behaviour and reduced-motion fallbacks.
8. Identify missing assets and content.
9. List implementation risks, especially 3D performance and mobile compatibility.
10. Create a phased implementation roadmap.

### Critical design requirements

- Brand name: Shakti Design.
- Graphic and social media designer.
- Expressive editorial visual style.
- 3D creative studio introduction.
- Main project categories: Branding, Strategy, Visual Identity, Logo Design.
- Social Media Design can be an additional category.
- Use the approved palette and typography in the design system.
- Keep portfolio projects as the main focus.
- Do not invent projects or personal details.
- Keep missing material as clearly marked placeholders.

### First deliverable

Present the implementation plan, proposed architecture, dependency choices, file structure and asset requirements.

**Do not create or modify files yet. Do not start coding until I approve the plan.**

## Prompt 2: Build the static portfolio foundation

The implementation plan is approved.

Now build the static Shakti Design portfolio foundation.

Follow the creative brief and design system precisely.

### Build

- Responsive site header and navigation.
- Hero section.
- Selected Work section.
- Work archive and category filters.
- Reusable project card.
- Individual case-study page template.
- Services section.
- Creative Process section.
- About section.
- Contact section.
- Footer.
- Responsive layout and typography.
- Global design tokens and component styles.

### Art direction

Use expressive editorial composition, large typography, warm paper backgrounds, strong contrast, asymmetric project layouts and carefully managed colour accents.

Project images should occupy meaningful space. Do not make the site look like a generic admin dashboard or agency template.

### Content

Use clearly marked placeholders until I provide actual project assets, project descriptions and personal information.

Do not generate fictitious portfolio projects, clients, testimonials or achievements.

### Development rules

- Use accessible semantic HTML.
- Use the approved responsive grid.
- Build reusable components.
- Store project data separately from presentation.
- Support keyboard navigation.
- Ensure the site works without animation.
- Keep the initial page lightweight.
- Set proper image dimensions and responsive image behaviour.

### Before finishing

Run the production build, inspect the actual browser output on desktop and mobile, check for console errors, broken links, horizontal overflow and layout defects.

Do not add the complex 3D intro yet. First make the static portfolio look polished and complete.

## Prompt 3: Create the 3D Shakti Studio introduction

The static portfolio foundation is ready.

Now implement the signature 3D introduction for Shakti Design.

### Creative direction

Create a stylized 3D creative studio where ideas become a finished visual identity.

This should feel like a beautifully art-directed editorial design space, not a generic 3D website.

### Scene elements

Use a controlled selection of:
- A floating artboard or designer's worktable.
- Extruded typographic elements.
- Matte paper surfaces.
- Geometric graphic forms.
- Colour swatches.
- Logo and identity presentation boards.
- Social media post layouts.
- Subtle shadows and directional lighting.

The scene should be composed deliberately, with a clear focal point.

### Animation sequence

1. Reveal an empty studio and artboard.
2. Introduce graphic shapes and typography.
3. Assemble an identity composition.
4. Reveal branding and social media applications.
5. Present the Shakti Design name.
6. Transition the final composition into the website hero.

### Technical requirements

- Use Three.js only for this isolated intro experience.
- Lazy-load the 3D assets and code.
- Keep the website usable without WebGL.
- Create a good static HTML/CSS fallback.
- Avoid unnecessary physics or expensive continuous rendering.
- Stop the animation loop when it is not required.
- Dispose of scene resources correctly.
- Respect prefers-reduced-motion.
- Simplify the scene for mobile.
- Keep Skip Intro visible from the first frame.
- Provide Pause and Replay behaviour.
- Allow Escape to skip.
- Play once per browser session.
- Never make the introduction block access to the actual portfolio.

The desktop sequence should take approximately 5–6.4 seconds. The mobile sequence should be simplified and take no more than 4 seconds.

### Verification

Test:
- Desktop.
- Tablet.
- Mobile.
- Keyboard interaction.
- Reduced-motion mode.
- WebGL unavailable or disabled.
- Slow asset loading.
- Skip and replay behaviour.

Do not compromise the static site to achieve the 3D effect.

## Prompt 4: Add motion, interactions and final polish

The static portfolio and 3D intro are implemented.

Now refine the site's motion and interactions according to the Shakti Design brief.

### Motion requirements

- Editorial typography reveals.
- Project image reveals.
- Restrained hover states.
- Navigation interactions.
- Scroll-linked Creative Process section.
- Service selection interactions.
- Smooth but predictable section transitions.
- Carefully timed 3D-to-hero transition.

Use GSAP and ScrollTrigger where appropriate. Use CSS for simple state changes.

### Interaction requirements

- Project cards must be usable with mouse, touch and keyboard.
- Filters must provide visible selected states.
- No information may depend on hover.
- Navigation must remain accessible.
- Do not hijack native scroll behaviour.
- Avoid unnecessary cursor effects.
- Respect reduced-motion preferences.

### Visual polish

Check typography, image crops, section spacing, alignment, colours, responsive layouts and the consistency of the editorial design system.

Keep animation purposeful. Remove any motion that does not help communication.

## Prompt 5: Final quality assurance

Act as a senior frontend engineer conducting a production-readiness audit of Shakti Design.

Test the actual running website, not just the source code.

### Test

- Desktop, tablet and mobile layouts.
- Navigation and all internal links.
- Every project card and case-study route.
- Category filtering.
- Contact links and form behaviour.
- Intro skip, pause and replay.
- Keyboard-only use.
- Focus states.
- Reduced-motion behaviour.
- WebGL fallback.
- Image loading and broken assets.
- Console and build errors.
- Horizontal overflow.
- Layout shifts.
- Animation cleanup and unnecessary rendering.
- Direct loading of project URLs.
- Browser back and forward navigation.

Measure performance using appropriate browser tooling. Report actual values only when measured.

### Final deliverable

Give me:
1. Issues found.
2. Fixes made.
3. Remaining issues.
4. Performance observations.
5. Accessibility observations.
6. Production build result.
7. A list of assets and content that still need to be replaced with my real materials.

Do not fabricate test results or claim checks that were not performed.

---

# PART 8 — RECOMMENDED WORKFLOW

1. Save this document and the original 15-page PDF inside the project’s docs folder.
2. Give Claude Free Prompt 1 and ask it to refine the creative direction.
3. Bring Claude's response into Antigravity as additional design guidance.
4. Give Antigravity Prompt 1. Review the plan before approving code changes.
5. Use Antigravity Prompt 2 to build the static portfolio.
6. Review the visual result with Claude Free.
7. Use Antigravity Prompt 3 to build the 3D studio introduction.
8. Use Antigravity Prompt 4 for motion and interaction polish.
9. Use Antigravity Prompt 5 for final testing.

**Working principle:** Claude acts as creative director and reviewer. Antigravity acts as the implementation and browser-testing agent.

**Most important rule:** Make the portfolio visually excellent before making it technically impressive. The 3D introduction should make visitors curious; the actual design projects should convince them to work with Shakti Design.