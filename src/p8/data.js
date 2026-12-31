// Prototype 8 content (started as a copy of Prototype 7). Project images are in public/p5/work/.
export const SITE = {
  name: 'Gnana Kumar',
  studio: 'Shakti Studio',
  place: 'Andhra Pradesh',
  email: 'gnana@brandingtelugu.com',
  instagram: 'https://www.instagram.com/shaktidesigner',
}

export const img = id => `./p5/work/${id}.webp`

// The four projects (the fourth is his own concept). prop = what he holds on the project's title, land = what he says when he gets there,
// tap = what he says when you tap him there (their own campaign lines).
export const PROJECTS = [
  {
    id: 'nutri-pop', num: '01', tint: '#F8E6CC', palette: ['#E8402F', '#FFC83D', '#5E9B3A', '#C9A227'], name: 'Nutri Pop', cat: 'Campaign & packaging', year: '2025', shape: 'tall',
    prop: 'popcorn', land: 'Healthy isn’t boring. Want some?', tap: 'Glow from the crunch!',
    intro: 'A popcorn brand for women aged 18 to 35, made to feel like a small self-care ritual instead of just a snack.',
    story: [
      ['Challenge', 'Reach young women as a ritual, not a snack.'],
      ['Strategy', 'Make it more than food: a story of health, glow and confidence.'],
      ['Direction', 'Soft neutrals with pops of green and gold.'],
      ['Result', 'A brand that doesn’t just feed your body. It fuels your confidence.'],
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
    intro: 'Identity for a science-led everyday skincare brand that earns trust by staying calm, not loud.',
    story: [
      ['Logo', 'A high-contrast serif with an open A and a looped g. The dot on the e is a soft four-point star.'],
      ['Icon', 'Eight arms turning around one centre, with the calm star cut out of the middle: sharp outside, soft inside.'],
      ['Colour', 'Mineral green and clay, on cream, peach and sage.'],
      ['Rollout', 'Night cream, face serum, billboards, a website and its browser tab.'],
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
    intro: 'Identity and packaging for a handmade chocolate brand, built on connection, love and craft.',
    story: [
      ['Logo', 'The H is two people coming together; the space between them is a heart. The H and the Y make a smile.'],
      ['Script', '“hand” is written by hand, because every chocolate is made by hand.'],
      ['Colour', 'Cherry red for love, royal purple for craft, sky blue for trust, cream for simplicity.'],
      ['Packaging', '“Delight Delivered”: gift boxes with a heart-shaped window.'],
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
    id: 'pepsi-lifestyle', num: '04', tint: '#E2E7F7', palette: ['#081E57', '#0F0E96', '#FF1400', '#FFFFFF'], name: 'Pepsi Lifestyle', cat: 'Brand concept & footwear', year: 'Concept', shape: 'tall',
    prop: 'shoe', land: 'Refresh your style.', tap: 'Style the future!',
    intro: 'A self-initiated concept that asks: what if Pepsi sold shoes? A lifestyle sneaker brand for Gen Z, built on Pepsi’s energy.',
    story: [
      ['Idea', 'Nike, Adidas and Puma own the game. Pepsi walks in as the game changer.'],
      ['Audience', 'Gen Z, 18 to 30: sneaker and streetwear fans who value individuality and self-expression.'],
      ['Logo', 'The Pepsi globe becomes a movement icon: a bolder, more active mark made for sneaker culture.'],
      ['Rollout', 'Sneakers, boxes, a website, social posts and street posters: “Refresh your style.”'],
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
  intro: 'Shakti Studio is a graphic design practice based in Andhra Pradesh, India. I work closely with a small number of founders each year on brand strategy, identity, logos and packaging, and I stay with every project through the design process and into production.',
  approach: 'Before I draw anything, I want to understand the business: who it’s for, what it should feel like and where it will live. Then I sketch, simplify and test until every piece has a reason to be there. The goal is a brand that feels right on day one and still makes sense years later.',
  facts: [['Based in', 'Andhra Pradesh, India'], ['Practice', 'Brand and packaging design']],
  pills: ['Strategy-led thinking', 'Thoughtful identities', 'From screen to shelf'],
  // the portrait: a placeholder for now. Replace public/p8/about/portrait.jpg with his photo (any portrait crop works, it is cropped to fit)
  photo: { src: './p8/about/portrait.jpg', w: 1200, h: 1500, alt: 'Portrait of Gnana Kumar, the designer behind Shakti Studio' },
  caption: ['Gnana Kumar', 'Independent Brand Designer'],
}
export const ABOUT_SPOT = { land: 'Nice to meet you!', tap: 'Pull up a chair.' }
export const CONTACT_SPOT = { prop: 'pad', land: 'Tell me about it. I’ll take notes.', tap: 'I’m all ears.' }
export const NEEDS = ['Brand strategy', 'Brand identity', 'Logo design', 'Packaging', 'Not sure yet']
export const WHEN = ['As soon as possible', 'In 1 to 3 months', 'Just exploring']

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
