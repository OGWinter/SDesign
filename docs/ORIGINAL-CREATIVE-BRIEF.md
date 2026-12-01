# The Creative Process — Portfolio Design Spec

Dec 1, 2026 · @Winter

## 1. Creative brief

Build a portfolio where a blank artboard becomes a finished identity, and that same artboard then carries the visitor through work, process, services and contact. The work stays the loudest thing on screen.

| Item | Brief |
| --- | --- |
| Owner | \[DESIGNER NAME\], \[ROLE TITLE\], \[CITY\] |
| Audience | Hiring creative directors, studios, direct clients. Confirm the priority: \[PRIMARY AUDIENCE\] |
| Primary action | Open a project case study |
| Secondary action | Start a conversation or download the CV |
| Visitor should think | "This person thinks in systems and finishes with craft." |
| Tone | Editorial, tactile, confident, curious |
| Avoid | Tech-dashboard styling, generic 3D blobs, scrapbook clutter, motion that delays the work |

**Success tests**

- The name, discipline and a way to the work are visible within 2 seconds of choosing Skip.
- Any project is reachable in 2 clicks from any page.
- Someone with motion turned off gets every piece of content.

### What to take from the reference

I could read only the [reference site](https://animatation-intro-portfolio.vercel.app/)'s page metadata. It needs JavaScript, so I did not see its animation, navigation or section layout. The metadata shows a backend developer's portfolio that invites visitors to "untangle the wires to meet the person behind the system."

| Principle | Basis | Our original translation |
| --- | --- | --- |
| The intro is a metaphor for the person's job | Its tagline, plus your server-room description | The intro performs a design process, not a loading screen |
| The visitor acts to reveal the person | Its tagline | Optional play: nudge a vector point or swatch. Never a gate |
| One world connects the sections | Your brief; not observed | One persistent artboard that changes role in each section |

Before build, record a screen capture of the reference on desktop and phone, and compare its pacing and navigation with sections 4 and 5.

## 2. Design concept and art direction

**THE CREATIVE PROCESS: every screen is a stage of making, and every stage ends in something finished.** The line to design by is "Rough thinking. Precise finish."

### The persistent object: the Artboard

One rectangle with crop marks, a slug line (file name, stage, page number) and four layers. It is recognisably the same object everywhere, which gives continuity without repeating one effect.

| Layer | Content | Meaning |
| --- | --- | --- |
| 1 Sketch | Pencil strokes, margin notes | Exploration |
| 2 Construct | Anchor points, handles, grid, guides | Reasoning |
| 3 Type and form | Letterforms, shapes, images | Craft |
| 4 Colour and surface | Swatches, paper grain | Identity |

### How the motif travels

| Section | Artboard role | Material | Why |
| --- | --- | --- | --- |
| Hero | Assembles the designer's identity | All four layers | Shows the skill before claiming it |
| Projects | Becomes each project's cover and presentation sheet | Registration marks, project swatches | Frames work without competing with it |
| Process | Unstacks into its layers | Tracing paper, sketches | Explains how decisions are made |
| Services | Becomes a swatch fan, one chip per service | Colour chips, die cuts | Makes a list tactile and scannable |
| Contact | Folds into a letter with a stamp-like send button | Folded stock, type | Ends the process with delivery |

### Signature interaction: Proof / Process

A header switch (keyboard `P`) reveals the construction layer of the current screen: grid, type specs, colour values, sketch. It is the memorable idea, and it proves the site itself was designed. Default is Proof, the clean finished view.

### Art direction rules

- **Work dominates.** Project imagery takes at least 70% of a project tile and spans 8 to 12 columns.
- **One accent per view.** Interface stays ink and paper; colour comes mostly from the work.
- **Editorial scale contrast.** Pair very large display type with small mono annotations. Skip timid middle sizes.
- **Controlled imperfection.** Sketches and tape rotate at most 3 degrees. Body text, images of work and controls never rotate.
- **Real materials.** Scan the designer's own paper, strokes and notes. Stock textures read as decoration.
- **Depth is flat.** Use overlap and a single soft contact shadow. No glass, glow or 3D rooms, which would pull attention from the work and date quickly.
- **Annotations tell the truth.** A note shown beside a project must be a real decision from that project.

## 3. Colour, type, grid and responsive rules

The system is warm paper and near-black ink with four print-inspired accents. A quiet base lets any project palette sit on it.

### Colour

| Token | HEX | Use | Contrast |
| --- | --- | --- | --- |
| paper | #F4F1EA | Page background | Ink on it 16.18:1 |
| stock | #FFFDF8 | Artboard and cards | Ink on it 17.95:1 |
| ink | #161513 | Text, dark sections | Paper on it 16.18:1 |
| graphite | #55514A | Secondary text, sketch | 6.99:1 on paper |
| rule | #7D776D | Input borders, meaningful lines | 3.93:1 on paper |
| vermilion | #E8452C | Large fills, display type 24px+ | 3.50:1 on paper; ink on it 4.62:1 |
| vermilion-text | #B3301B | Small red text | 5.55:1 on paper |
| cobalt | #2340D9 | Links, focus ring, vector handles | 6.63:1 on paper |
| marigold | #F2B01E | Highlights, with ink text only | Ink on it 9.56:1 |
| moss | #1F6B4F | Success, a fourth chip | 5.69:1 on paper |
| guide-cyan | #00A6D6 | Decorative guides only | 2.51:1, never text or controls |

Proportion: about 75% paper and stock, 18% ink, 7% accent. On ink backgrounds use paper or marigold for text and focus, because cobalt reaches only 2.44:1 there.

### Typography

All three are open-source Google Fonts. Self-host them as WOFF2.

| Role | Family | Why | Fallback |
| --- | --- | --- | --- |
| Display | Fraunces (variable: weight, optical size, soft, wonk) | Axes can animate from rough to refined | Georgia, serif |
| Body and UI | Instrument Sans (400, 500, 600) | Clear, contemporary, quiet beside the serif | system-ui, sans-serif |
| Annotation | DM Mono (400) | Specs, slugs, timestamps | ui-monospace, monospace |

Handwritten notes are SVG drawings by the designer with a text equivalent, not a fourth font.

| Style | Size (fluid) | Line height | Tracking |
| --- | --- | --- | --- |
| display-xl | clamp(3.5rem, 11vw, 11rem) | 0.9 | -0.03em |
| h1 | clamp(2.75rem, 6vw, 6rem) | 0.98 | -0.02em |
| h2 | clamp(2rem, 4vw, 3.75rem) | 1.05 | -0.015em |
| h3 | clamp(1.375rem, 2vw, 2rem) | 1.2 | 0 |
| body-l | clamp(1.125rem, 1.4vw, 1.375rem) | 1.5 | 0 |
| body | 1rem to 1.125rem | 1.6 | 0 |
| mono-label | 0.8125rem | 1.4 | 0.04em, uppercase for short labels only |

### Grid and spacing

| Range | Columns | Gutter | Margin |
| --- | --- | --- | --- |
| 0 to 599px | 4 | 16px | 16px |
| 600 to 1023px | 8 | 20px | 32px |
| 1024 to 1439px | 12 | 24px | 48px |
| 1440px and up | 12, max width 1680px | 32px | 64px |

Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192px. Section padding is clamp(64px, 10vw, 192px). Measure for reading text is 60 to 72 characters. Radius is 0 on artboards and 2px on controls.

### Responsive rules

- Design mobile compositions on purpose; do not shrink the desktop spread.
- Project grid: 1 column on phone, 2 on tablet, an asymmetric 7/5 then 5/7 rhythm on desktop.
- Pinned and horizontal scroll sequences exist only at 1024px+ with a fine pointer and motion allowed. Elsewhere they stack vertically.
- No information depends on hover. Touch screens show titles and tags permanently.
- Phone intro uses a 4:5 artboard, fewer than half the sketch strokes and lasts at most 4 seconds.
- Use `svh` for full-height scenes and respect safe-area insets.
- Crop images with per-breakpoint art direction; never crop a logo or poster that is itself the work.

### Tokens

```css
:root{
  --paper:#F4F1EA; --stock:#FFFDF8; --ink:#161513; --graphite:#55514A;
  --rule:#7D776D; --vermilion:#E8452C; --vermilion-text:#B3301B;
  --cobalt:#2340D9; --marigold:#F2B01E; --moss:#1F6B4F; --guide:#00A6D6;
  --font-display:'Fraunces',Georgia,serif;
  --font-body:'Instrument Sans',system-ui,sans-serif;
  --font-mono:'DM Mono',ui-monospace,monospace;
  --dur-fast:160ms; --dur-base:320ms; --dur-slow:700ms;
  --ease-out:cubic-bezier(.22,1,.36,1);
  --ease-in-out:cubic-bezier(.65,0,.35,1);
}
```

## 4. Sitemap, navigation and sections

One scrolling home page tells the story; each project has its own URL so it can be shared directly.

| Route | Page | Contents in order |
| --- | --- | --- |
| `/` | Home | Intro overlay, Hero, Selected Work, Process, Services, About, Contact |
| `/work` | Archive | All projects, filter by discipline, grid or list view |
| `/work/[slug]` | Case study | Template in section 6 |
| `/accessibility` | Statement | Features, motion setting, how to report a problem |
| `/404` | Missing artboard | Blank artboard, "This layer is missing", links home and to work |

### Navigation

- Header: name or monogram (home), Work, Process, Services, About, Contact, Proof/Process switch, Motion switch.
- Desktop also shows a slim "layers" index at the left edge: 01 to 06 with the current section marked. Items are ordinary anchor links.
- Phone: top bar with name and a Menu button that opens a full-screen contents page.
- Header hides on scroll down and returns on scroll up or keyboard focus.
- Browser back returns from a case study to the same tile and scroll position.

### Section specifications

| Section | Layout (desktop) | Content | Key behaviour |
| --- | --- | --- | --- |
| Hero | Artboard spans columns 3 to 12; name overlaps its edge | \[DESIGNER NAME\], \[ONE-LINE POSITIONING, max 12 words\], \[AVAILABILITY\], "See the work" | Identity from the intro stays in place; no second reveal |
| Selected Work | Large alternating spreads | 4 to 6 × \[PROJECT TITLE\], discipline, year, role | Tile expands into the case study cover |
| Process | Pinned artboard left (7 columns), text right (5) | Stages: Listen, Sketch, Construct, Refine, Deliver \[confirm these match real practice\] | Scroll adds or removes one layer per stage |
| Services | Swatch fan beside a detail panel | 3 to 5 × \[SERVICE\], deliverables, typical engagement | Selecting a chip updates the panel; links to related work |
| About | Portrait or self-made artefact, 5/7 split | \[BIO, 80 to 120 words\], \[TOOLS\], \[LOCATION\], \[CV PDF\] | Marginal notes appear in Process view |
| Contact | Folded letter on ink background | \[EMAIL\], \[SOCIAL LINKS\], name, email, project type, message | Visible email link comes first; the form is optional |

The hero should show a real project image peeking from the bottom edge. It signals scrolling and gets work on screen early.

## 5. Intro, animation and interaction

The intro lasts 6.4 seconds on desktop, can be skipped from the first frame, and ends as the hero itself, with no cut.

### Storyboard

| Frame | Time (s) | What the visitor sees | Caption | Why |
| --- | --- | --- | --- | --- |
| 1 Blank | 0.0 to 0.6 | Paper, empty artboard, crop marks draw in, cursor appears | 00 / Blank | A moment of stillness sets up the change |
| 2 Sketch | 0.6 to 1.6 | Three rough monogram ideas; one gets circled | 01 / Explore | Shows choosing, not only drawing |
| 3 Vector | 1.6 to 2.8 | The chosen sketch gains anchor points; curves snap clean | 02 / Construct | Rough becomes precise |
| 4 Type | 2.8 to 4.0 | \[DESIGNER NAME\] sets itself; weight and optical size settle | 03 / Set | Typography as the craft centrepiece |
| 5 Colour | 4.0 to 5.0 | Four swatches drop; one floods the mark; paper grain arrives | 04 / Colour | The identity becomes recognisable |
| 6 System | 5.0 to 6.4 | Mark, name and swatches travel to header and hero positions; work peeks in | 05 / Identity | The intro turns into the interface |

### Intro rules

- "Skip intro" sits bottom right, at least 44 × 44px, first in tab order. `Esc` also skips.
- A "Pause" button sits beside it. Scrolling, swiping or pressing Skip completes the intro in 300ms.
- Plays once per browser session. Deep links never play it. A footer link replays it.
- No sound, no percentage loader, no click required to enter.
- Hero content is in the HTML underneath. If scripts fail, the overlay never appears.
- If critical assets are not ready within 1.5s, go straight to the static hero.

### Animation timeline beyond the intro

| Moment | Trigger | Motion | Duration | Easing |
| --- | --- | --- | --- | --- |
| Hero idle | After intro | One anchor handle drifts once, then rests | 3s, once | ease-in-out |
| Section title | 25% in view | Line-mask reveal | 700ms, 60ms stagger | ease-out |
| Project tile enter | 20% in view | Crop marks draw, image uncovers | 600ms | ease-out |
| Tile to case study | Click | Shared-element expand from tile to cover | 600ms | ease-in-out |
| Process layers | Scroll (scrubbed) | Layers separate and recombine, 5 stages | About 300svh of scroll | linear to scroll |
| Swatch fan | In view, then select | Chips fan; selected chip lifts 12px | 500ms; select 240ms | ease-out |
| Contact fold | In view | Flat sheet folds once into a letter | 800ms | ease-in-out |
| Message sent | Server confirms | Stamp lands, text confirmation appears | 400ms | ease-out |
| Proof/Process | Switch or `P` | Construction layer cross-fades | 320ms | ease-out |

### Interaction inventory

| Element | Pointer | Touch | Keyboard | Reduced motion |
| --- | --- | --- | --- | --- |
| Hero anchor point (optional play) | Drag to reshape; "Reset" button | Drag handle only, page still scrolls | Arrow keys move, `Esc` resets | Static, with before and after toggle |
| Project tile | Cursor label "Open", one alternate image | Tap opens; title always shown | `Enter` opens; focus matches hover | Image swaps with no movement |
| Archive filters | Click chips | Tap, wrapping row | Toggle buttons with pressed state | Instant re-layout |
| Before/after slider | Drag divider | Drag | Native range input, arrow keys | Same, no auto-sweep |
| Image zoom | Click | Tap, pinch | Opens dialog, `Esc` closes | No zoom transition |
| Service chips | Click | Tap | Tab pattern with arrow keys | Panel swaps instantly |
| Copy email | Click | Tap | `Enter`; announces "Copied" | Same |
| Contact form | Inline validation after leaving a field | Correct keyboard types | Focus moves to first error on submit | No fold or stamp |

Custom cursor is a small label that supplements the system cursor, never replaces it. Do not hijack scroll speed or add smooth-scroll libraries; native scrolling stays predictable.

## 6. Case study template and content requirements

Every case study shows the finished work first, then the reasoning. Reviewers who skim still see the best image and the designer's role.

### Case study template

| Order | Block | Content | Limit | Required |
| --- | --- | --- | --- | --- |
| 1 | Cover | \[HERO IMAGE or silent loop\], \[PROJECT TITLE\] | 8 words | Yes |
| 2 | Slug line | \[CLIENT or "Self-initiated"\], \[YEAR\], \[ROLE\], \[DISCIPLINE\], \[TOOLS\], \[COLLABORATORS\] | Short fields | Yes |
| 3 | Snapshot | What it was and what was made | 40 words | Yes |
| 4 | Challenge | \[PROBLEM, AUDIENCE, CONSTRAINTS\] | 80 words | Yes |
| 5 | Exploration | \[SKETCHES, MOODBOARD, REJECTED ROUTES\] and why rejected | 3 to 8 images | Yes |
| 6 | System | \[LOGO, GRID, TYPE, COLOUR\] with specimens | Modular | If relevant |
| 7 | Applications | \[FINAL PIECES\], full bleed and detail crops | 4 to 10 images | Yes |
| 8 | Before / after | \[ORIGINAL\] and \[REDESIGN\] | One pair | Optional |
| 9 | Outcome | \[VERIFIED RESULT\]. Omit the block if none exists | 60 words | Optional |
| 10 | Reflection | \[WHAT I LEARNED OR WOULD CHANGE\] | 60 words | Yes |
| 11 | Next project | Next cover and title | One | Yes |

Each project may set one `accent` colour for its slug line and rules. Check it against paper before use.

### Data shape

```ts
type Project = {
  slug: string; title: string; year: string; role: string[];
  client: string | null;          // null shows "Self-initiated"
  concept: boolean;               // true shows a visible "Concept project" label
  disciplines: string[]; tools: string[]; collaborators: string[];
  snapshot: string; challenge: string; reflection: string;
  outcome?: string;               // verified only
  accent?: `#${string}`;
  cover: Media; blocks: Block[]; featured: boolean; order: number;
};
type Media = { src: string; alt: string; width: number; height: number;
               mobileSrc?: string; poster?: string; caption?: string };
type Block =
  | { type: 'text'; heading: string; body: string }
  | { type: 'gallery'; layout: 'full' | 'pair' | 'grid'; items: Media[] }
  | { type: 'compare'; before: Media; after: Media }
  | { type: 'specimen'; colors: string[]; fonts: string[] };
```

### Content requirements from the designer

- [ ] Name, role title, location, availability, positioning line
- [ ] 4 to 6 featured projects with the fields above
- [ ] Permission to publish each client project, and credit for collaborators
- [ ] Process sketches, rejected routes and one real note per project
- [ ] Cover images at 2400px wide or more, plus phone crops
- [ ] Alt text for every meaningful image
- [ ] Personal monogram sketches and vector source for the intro
- [ ] Scanned paper, pencil strokes and handwriting
- [ ] Service list with deliverables
- [ ] Bio, portrait or artefact, CV as an accessible PDF
- [ ] Email, social links, form destination, privacy note
- [ ] Page title, description and 1200 × 630 sharing image

Until content arrives, use flat placeholder blocks labelled with the bracketed field name. Do not fill them with stock work or invented clients, awards or testimonials. There is no testimonials section unless real, approved quotes exist.

## 7. Accessibility and developer handoff

Target WCAG 2.2 AA. Reduced motion is a designed edition of the site, not a broken one.

### Reduced-motion edition

Turn it on when `prefers-reduced-motion: reduce` is set or the visitor uses the header Motion switch. The visitor's switch choice wins and is remembered.

| Full experience | Reduced edition |
| --- | --- |
| 6.4s intro | No intro; static hero, with an optional "View the process" strip of the 6 frames |
| Scroll-scrubbed Process | 5 stacked figures with captions |
| Shared-element transition | Instant navigation or a fade under 150ms |
| Fan, fold, stamp, drift | Final states shown |
| Looping project video | Poster image with a Play button |

### Accessibility rules

- Semantic landmarks, one `h1` per page, ordered headings, skip-to-content link.
- Visible focus: 2px cobalt outline with 3px offset (marigold on ink).
- Targets 44 × 44px by design; never below 24 × 24px.
- Any auto-moving content over 5 seconds can be paused, stopped or hidden ([W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide)). This covers the 6.4s intro and project loops.
- Nothing flashes more than 3 times a second.
- Decorative sketches and textures are hidden from screen readers; informative sketches get alt text.
- Animated type keeps one readable text string in the DOM; split letters are hidden from assistive technology.
- Drag interactions always have a button or keyboard alternative.
- No text over textures or busy images without a solid backing.
- Layout works at 320px width and 200% text zoom.
- Form fields have visible labels; errors are written out, not shown by colour alone.

### Recommended build

| Concern | Choice | Reason |
| --- | --- | --- |
| Framework | Astro or Next.js with static generation, TypeScript | Fast, indexable case study pages |
| Content | MDX or JSON using the schema in section 6 | Projects change without layout code |
| Motion | CSS first; GSAP with ScrollTrigger for intro and Process | One timeline can be skipped, paused and tested |
| Drawing | Inline SVG; no WebGL | The concept is flat and print-based |
| Page transitions | View Transitions API with a plain fallback | Progressive enhancement |
| Images | AVIF or WebP, responsive sizes, explicit dimensions | Protects the work and layout stability |

**Components:** `IntroSequence`, `Artboard`, `LayerStack`, `SiteHeader`, `ProofToggle`, `MotionToggle`, `ProjectSpread`, `ProjectGrid`, `CaseStudy`, `CompareSlider`, `SwatchFan`, `ContactLetter`, `Placeholder`.

**State:** `motion: full | reduced`, `view: proof | process`, `introSeen: boolean`. Wrap storage access so the site still works when it is blocked.

**Performance budgets (targets):** LCP under 2.5s, INP under 200ms, CLS under 0.1, initial JavaScript under 170KB compressed, intro assets under 250KB.

### Build order

1. Tokens, grid, type and static pages with placeholders.
2. Case study template and content loading.
3. Reduced-motion edition and keyboard behaviour.
4. Intro, Process layers and transitions.
5. Textures, Proof/Process view and polish.
6. Testing on real phones, screen readers and slow networks.

The static site comes before motion so the portfolio is publishable at every step after step 2.

### Acceptance checks

- [ ] Skip works by click, tap, `Enter` and `Esc` from the first frame
- [ ] Reduced edition contains all content and no large movement
- [ ] Whole site usable by keyboard, with no focus traps
- [ ] Home page readable with JavaScript disabled
- [ ] Back button restores position in the work list
- [ ] Process view never hides or blocks content
- [ ] No invented content; every placeholder is visibly marked
- [ ] Performance budgets measured on a mid-range phone
