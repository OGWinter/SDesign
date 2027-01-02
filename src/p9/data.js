// Prototype 9 content (Prototype 8 with the 31 Dec copy refinement; P8 is kept as it was live). Project images are in public/p5/work/.
export const SITE = {
  name: 'Gnana Kumar',
  studio: 'Shakti Studio',
  place: 'Andhra Pradesh',
  email: 'gnana@brandingtelugu.com',
  instagram: 'https://www.instagram.com/shaktidesigner',
}

export const img = id => `./p5/work/${id}.webp`

// Smaller copies of each picture (made by scripts/img-variants.py, 480/960/1440 px wide, only below the original's width),
// so a phone or a thumbnail never downloads the full-size file. The original stays the largest size and is what the viewer shows.
const STEPS = [480, 960, 1440]
export const srcset = (id, w) => [...STEPS.filter(s => s < w).map(s => `./p5/work/${id}-${s}.webp ${s}w`), `${img(id)} ${w}w`].join(', ')
export const thumbSet = (id, w) => STEPS.filter(s => s < w).slice(0, 2).map(s => `./p5/work/${id}-${s}.webp ${s}w`).join(', ') || `${img(id)} ${w}w`
// tiny blurred copies (about 200 bytes each) shown in the frame while the real picture loads (scripts/img-variants.py)
export const LQIP = {
  'np-1': 'data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAACQBQCdASoTABgAPtFcpU6oJKMiKAqpABoJZACxH0xBrCDR7ll3zCsSB1HqK0T6wsI58BWCYAD+64V9Uxq8XEkI0YArnVlkh8GS7XJ2pBz62HocNWSm80NTtLGd8OhquHQpK2VIl0aWhrG2SskZCZM7yZt8971bXvJQjsgoiN3jk8ws7LMdo+GZx+QaBTOcn2YZrSpJJCqUDfAaE/ppkDLEI6sUlQNQbew9gx0nGOpaAA==',
  'ae-2': 'data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAABwAwCdASoYAA4APtFUo0uoJKMhsAgBABoJaQC7ACHf3nkgOmAA/vNrIzXkBRhVEPytyaINi3aOjDmOAAA=',
  'hh-4': 'data:image/webp;base64,UklGRrgAAABXRUJQVlA4IKwAAACwBACdASoYAA4APtFUo0uoJKMhsAgBABoJaACdMoBOAbTE1M6PCsbW/cP5DMcAAP7sRyADsyPwMn1C0al7TuM06zjlD1hn+61XEUhQPQsQVR2Zn68D89+B6yzpaSW2ZVP8XgKgCm52QX+e5wOO4Q+U9TuTmumgb6wt9gyR9rOjAe3enq/3tvg6R3uwN5u9yjWbLT81HdPeZvhr9eQ0gOhm/pk4o1tOoueCkAAA',
  'pp-1': 'data:image/webp;base64,UklGRswAAABXRUJQVlA4IMAAAABwBQCdASoTABgAPtFgqU+oJSOiKAgBABoJZACdMxglowvK53w6ka/Pq1QFhvP64tOw2isAAP72jjgkndrgc1ft7RFw80liTe2fqj8ZJGXL2pVXOI99Sh879ClNYeIsb/Xx8LZltQwh9iqiRl0Kk7iE6carqsu6tMBh5+gj4Xanv/E7vD4U1dtYn4A4+Ub7Ks3QiQ+cFWCnW8mZxjKqr+u3QQg5basF9CwttTOhvj5sYsog39z0GerAzb2k66QzgAA=',
}
// how wide each key picture is drawn (styles.css: tall = 5 of 12 columns, wide = 8; stacked full width under 860px)
export const SIZES = {
  tall: '(max-width: 860px) min(520px, calc(100vw - 40px)), 37vw',
  wide: '(max-width: 860px) calc(100vw - 40px), 61vw',
  thumb: '(max-width: 520px) 40vw, (max-width: 860px) 22vw, 14vw',
}

// The four projects (the fourth is his own concept). prop = what he holds on the project's title, land = what he says when he gets there,
// tap = what he says when you tap him there (their own campaign lines).
export const PROJECTS = [
  {
    id: 'nutri-pop', num: '01', tint: '#F8E6CC', palette: ['#E8402F', '#FFC83D', '#5E9B3A', '#C9A227'], name: 'Nutri Pop', cat: 'Campaign & packaging', year: '2025', shape: 'tall',
    prop: 'popcorn', land: 'Healthy isn’t boring. Want some?', tap: 'Glow from the crunch!',
    intro: 'A popcorn brand created for women aged 18–35, turning an everyday snack into a small moment of feel-good indulgence.',
    story: [
      ['Challenge', 'Make an everyday popcorn snack feel like a small moment of self-care.'],
      ['Strategy', 'Build an emotional connection around everyday enjoyment, confidence and feel-good moments.'],
      ['Direction', 'A soft, neutral palette creates a calm base, while touches of green and gold bring freshness and energy to the brand.'],
      ['Result', 'A cohesive visual identity across packaging and campaign visuals, built around everyday enjoyment and a more personal take on snacking.'],
    ],
    images: [
      { id: 'np-1', w: 1200, h: 1500, alt: 'Nutri Pop campaign poster: the popcorn bag in a wooden crate of corn, in a corn field at sunset' },
      { id: 'np-2', w: 1080, h: 1350, alt: 'Nutri Pop identity: rows of red and yellow popcorn bags on red' },
      { id: 'np-4', w: 1080, h: 1350, alt: 'Nutri Pop emotion poster: a smiling woman holding a popcorn tub, with stickers saying healthy isn’t boring' },
      { id: 'np-3', w: 1080, h: 1350, alt: 'Nutri Pop design direction: round stickers of the NP monogram in green, yellow and pink' },
      { id: 'np-5', w: 1080, h: 1350, alt: 'Nutri Pop result poster: the bag in a crate among corn cobs' },
    ],
  },
  {
    id: 'age-essential', num: '02', tint: '#E1EAE4', palette: ['#204B42', '#C98150', '#FFEADE', '#D1D3C8'], name: 'Age Essential', cat: 'Visual identity', year: '2026', shape: 'wide',
    prop: 'tube', land: 'Simple essential skincare.', tap: 'Skincare powered by science.',
    intro: 'A visual identity for an everyday skincare brand, designed to communicate trust through clarity, simplicity and restraint.',
    story: [
      ['Logo', 'A high-contrast serif wordmark gives the brand a refined character. An open A, a looped g and a soft four-point star over the e give the lettering its distinctive details.'],
      ['Icon', 'An eight-point symbol built around a central star-shaped cut-out, balancing a crisp outer form with a softer centre.'],
      ['Colour', 'Mineral green and clay anchor a palette of cream, peach and sage.'],
      ['Rollout', 'The identity extends across skincare packaging, campaign imagery, outdoor advertising and digital touchpoints.'],
    ],
    images: [
      { id: 'ae-2', w: 1920, h: 1080, alt: 'The Age Essential logo in mineral green on cream: a serif Age with a star for the dot of the e, and essential below' },
      { id: 'ae-6', w: 1920, h: 1080, alt: 'An Age Essential poster in a subway station: Everyday Moisture Done Right, beside a woman smoothing cream on her cheek' },
      { id: 'ae-3', w: 1920, h: 1080, alt: 'The eight-arm Age Essential icon on mineral green, cut out to show a woman’s face' },
      { id: 'ae-4', w: 1920, h: 1080, alt: 'A white Age Essential night cream tube with a green flip cap, the icon cropped at its bottom edge' },
      { id: 'ae-5', w: 1920, h: 1080, alt: 'Three Age Essential face serum bottles in green glass, floating on mineral green' },
    ],
  },
  {
    id: 'happy-hand', num: '03', tint: '#F6E0E4', palette: ['#A30445', '#5D2F77', '#9DD8F9', '#F5EBDD'], name: 'Happy Hand', cat: 'Brand identity & packaging', year: '2026', shape: 'wide',
    prop: 'box', land: 'Made by hand, for you.', tap: 'Delight delivered!',
    intro: 'A playful identity and gift packaging for a handmade chocolate brand, built around connection, care and the joy of giving.',
    story: [
      ['Logo', 'The H brings two people together, with a heart-shaped space between them. The H and Y also create a subtle smile within the lettering.'],
      ['Script', 'The word ‘hand’ uses a handwritten style, reflecting the care behind every handmade chocolate.'],
      ['Colour', 'A bold palette of cherry red, royal purple, sky blue and cream gives the identity a playful, gift-ready feel.'],
      ['Packaging', 'Gift boxes with a heart-shaped window bring the brand’s idea of thoughtful giving into the packaging itself.'],
    ],
    images: [
      { id: 'hh-4', w: 1920, h: 1080, alt: 'A Happy Hand chocolate box with a heart window on a marble counter' },
      { id: 'hh-1', w: 1920, h: 1080, alt: 'The Happy Hand logo in cream on cherry red' },
      { id: 'hh-2', w: 1920, h: 1080, alt: 'Happy Hand logo concept with handwritten notes about the H, the heart and the smile' },
      { id: 'hh-5', w: 1920, h: 1080, alt: 'Two pairs of hands passing a Happy Hand gift box' },
      { id: 'hh-3', w: 1920, h: 1080, alt: 'Happy Hand colour palette: cherry red, royal purple, sky blue and cream' },
    ],
  },
  {
    // his own concept (not made for Pepsi): year says so instead of a date
    id: 'pepsi-lifestyle', num: '04', tint: '#E2E7F7', palette: ['#081E57', '#0F0E96', '#FF1400', '#FFFFFF'], name: 'Pepsi Lifestyle', cat: 'Brand concept & sneaker design', year: 'Self-initiated concept', shape: 'tall',
    prop: 'shoe', land: 'Refresh your style.', tap: 'Style the future!',
    intro: 'A self-initiated concept exploring what a Pepsi-inspired sneaker line could look like. It translates the brand’s bold visual energy into a lifestyle product for sneaker and streetwear enthusiasts.',
    note: 'An independent concept project, not an official Pepsi collaboration.', // small print under the intro
    story: [
      ['Idea', 'What if Pepsi stepped beyond the drinks aisle? This concept reimagines its visual identity for sneaker culture.'],
      ['Audience', 'Young adults aged 18–30 with an interest in sneakers, streetwear and expressive design.'],
      ['Logo', 'For this concept, the Pepsi globe is reinterpreted as a dynamic symbol inspired by movement and sneaker culture.'],
      ['Rollout', 'The concept extends across sneaker designs, packaging, a campaign website, social posts and street posters.'],
    ],
    images: [
      { id: 'pp-1', w: 1125, h: 1407, alt: 'A white, blue and red Pepsi running sneaker on a dark stage, with the new Pepsi mark and the line Style the Future' },
      { id: 'pp-2', w: 1125, h: 1407, alt: 'Logo evolution: the Pepsi globe, from iconic heritage to a new red and blue movement icon' },
      { id: 'pp-3', w: 1125, h: 1407, alt: 'The Pepsi sneaker drawn from the side, the inside, the bottom and the top' },
      { id: 'pp-4', w: 1125, h: 1407, alt: 'Two friends in tracksuits sitting on steps with Pepsi shoe boxes, wearing the sneakers' },
      { id: 'pp-5', w: 1125, h: 1407, alt: 'A Refresh Your Style poster of the sneakers in a subway station, beside an escalator' },
    ],
  },
]

export const SERVICES = [
  { id: 'strategy', name: 'Brand strategy', text: 'Who it’s for, what it stands for, and the story behind every design choice.', line: 'First I ask: who is it for, and why should they care?' },
  { id: 'identity', name: 'Brand identity', text: 'The whole look: logo, colour, type, imagery and the rules that hold it together.', line: 'Then the look: colour, type, the whole kit.' },
  { id: 'logo', name: 'Logo design', text: 'Simple, lasting marks that read on a tiny sticker and on a shop front.', line: 'A mark that works on a sticker and on a shop sign.' },
  { id: 'packaging', name: 'Packaging design', text: 'Packs that earn a second look on the shelf, delivered print-ready.', line: 'And a pack people want to pick up and keep.' },
]
// What I do, acted out (Process.jsx) on his own sketch pages: the four services in the order a brand gets made. pose and line are his.
export const PROCESS = [
  { id: 'strategy', name: 'Brand strategy', title: 'First, the questions.', text: 'Who is it for? What should it stand for? And how should it feel? The answers shape the brief and guide every design decision that follows.', pose: 'think', line: 'Calm, not loud. That’s the brief.' },
  { id: 'logo', name: 'Logo design', title: 'Then, lots of sketches.', text: 'Pencil first, always. I explore different directions on paper, then refine the strongest idea digitally until it works everywhere — from a tiny label to a shop sign.', pose: 'draw', line: 'Sketch, sketch… this one!' },
  { id: 'identity', name: 'Brand identity', title: 'Then, the full identity.', text: 'Colour, typography, graphics and tone of voice come together in one flexible system, so every touchpoint feels like part of the same brand.', pose: 'present', line: 'Age Essential: one calm look, everywhere.' },
  { id: 'packaging', name: 'Packaging design', title: 'Finally, the shelf.', text: 'I take the identity onto the packaging — from dielines and mockups to print-ready artwork. The goal is a design that looks considered on screen and works just as well in production.', pose: 'point', line: 'And onto the shelf it goes!' },
]
// About (About.jsx): the person behind the studio. Only what he gave us: no awards, years or client claims.
export const ABOUT = {
  title: ['An independent practice for calm, ', 'lasting', ' brands.'], // the middle word is set in the italic serif
  intro: 'Shakti Studio is an independent graphic design practice based in Andhra Pradesh, India. I work directly with founders to shape brands through strategy, visual identity and packaging — from the first conversation to the final production files.',
  approach: 'Before I start designing, I take time to understand the business: who it serves, what makes it different and where the brand needs to show up. Then I sketch, refine and test each idea until every element has a clear purpose. The aim is to create a brand that feels considered from day one and has room to grow.',
  facts: [['Based in', 'Andhra Pradesh, India'], ['Focus', 'Brand strategy, identity and packaging']],
  pills: ['Strategy-led thinking', 'Thoughtful identities', 'From screen to shelf'],
  // his own photo (sent 1 Jan 2027), kept byte for byte as he sent it (1086 x 1448), cropped to fit the 4:5 frame
  photo: { src: './p9/about/portrait.jpg', w: 1086, h: 1448, srcset: './p9/about/portrait-480.webp 480w, ./p9/about/portrait-960.webp 960w, ./p9/about/portrait.jpg 1086w', sizes: '(max-width: 860px) min(560px, calc(100vw - 40px)), 34vw', lqip: 'data:image/webp;base64,UklGRtgAAABXRUJQVlA4IMwAAADQBQCdASoSABgAPtFUpk2oJCOiMBgIAQAaCWQAVYJU/n/wDHqp6gX4ut/33GzQk7mu1p19ZoyIAPpyLcl+86BE5arlfFl7Dr6ffwvR7MVJVL5Zt18AUlmvasqkHfdr7h4lE8fK//KuM45WIN/8OwdQ0jTXk7AnQLmiwv/uhLk5Fb6VqHutGHIWdPLPzsYACirpSsXqloefjrTyYnhhfD5zc5xnHFd0j1l66hCfXWc7fJeLs6DPik08VmHeYhtL3n4y4un53UTPjMAAAAA=', alt: 'Gnana Kumar smiling at a café table, holding a white coffee cup' },
  caption: ['Gnana Kumar', 'Independent Brand Designer'],
}
export const ABOUT_SPOT = { land: 'Nice to meet you!', tap: 'Pull up a chair.' }
export const CONTACT_SPOT = { prop: 'pad', land: 'Tell me about it. I’ll take notes.', tap: 'I’m all ears.' }
export const NEEDS = ['Brand strategy', 'Brand identity', 'Logo design', 'Packaging design', 'Not sure yet']
export const WHEN = ['As soon as possible', 'Within 1–3 months', 'Just exploring']

// What he says in his speech bubble. taps: [move, line, mood]
export const LINES = {
  hello: 'Hey! I’m Gnana. I build brands.',
  scroll: 'Scroll down, I’ll show you around.',
  dock: 'I’ll tag along.',
  bye: 'Thanks for stopping by!',
  taps: [
    ['wave', 'Oh, hi again!', 'happy'],
    ['sip', 'Coffee first. Then logos.'],
    ['scratch', 'Hmm… what if the logo smiled?'],
    ['watch', 'Wait, is it that late already?', 'wow'],
    ['stretch', 'Long day of kerning.'],
    ['hop', 'Got an idea? I’m in!', 'happy'],
  ],
}
