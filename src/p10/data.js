// Prototype 10 content: the "poster wall". Project images are in public/p5/work/, his sketch pages in public/p10/sk/.
export const SITE = {
  name: 'Gnana Kumar',
  studio: 'Shakti Studio',
  place: 'Andhra Pradesh',
  email: 'gnanakumar710@gmail.com',
  instagram: 'https://www.instagram.com/shaktidesigner',
  handle: '@shaktidesigner',
}

export const img = id => `./p5/work/${id}.webp`
export const sk = id => `./p10/sk/${id}.webp`

// One poster per project, in its own brand colours: bg = the paper, ti = the big title, fg = the text.
// wall = the two photos taped on the poster (the first is the big one).
export const PROJECTS = [
  {
    id: 'nutri-pop', num: '01', name: 'Nutri Pop', lines: ['Nutri', 'Pop'], cat: 'Campaign & packaging', year: '',
    bg: '#E8402F', ti: '#FFC83D', fg: '#FFF3DE', shape: 'tall',
    lead: 'Popcorn, made to feel like a little self-care ritual.',
    facts: [
      ['Brief', 'Reach young women as a ritual, not a snack.'],
      ['Idea', '“Glow from crunch”: health, glow and confidence in every bag.'],
      ['Made', 'Identity, packaging and the campaign.'],
    ],
    intro: 'A popcorn brand for women aged 18 to 35, made to feel like a small self-care ritual instead of just a snack.',
    story: [
      ['Challenge', 'Reach young women as a ritual, not a snack.'],
      ['Strategy', 'Make it more than food: a story of health, glow and confidence.'],
      ['Direction', 'Soft neutrals with pops of green and gold.'],
      ['Result', 'A brand that doesn’t just feed your body. It fuels your confidence.'],
    ],
    wall: [0, 2],
    images: [
      { id: 'np-1', w: 1200, h: 1500, alt: 'Nutri Pop campaign poster: the popcorn bag in a wooden crate of corn, in a corn field at sunset' },
      { id: 'np-2', w: 1080, h: 1350, alt: 'Nutri Pop identity: rows of red and yellow popcorn bags on red' },
      { id: 'np-4', w: 1080, h: 1350, alt: 'Nutri Pop emotion poster: a smiling woman holding a popcorn tub, with stickers saying healthy isn’t boring' },
      { id: 'np-3', w: 1080, h: 1350, alt: 'Nutri Pop design direction: round stickers of the NP monogram in green, yellow and pink' },
      { id: 'np-5', w: 1080, h: 1350, alt: 'Nutri Pop result poster: the bag in a crate among corn cobs' },
    ],
  },
  {
    id: 'age-essential', num: '02', name: 'Age Essential', lines: ['Age', 'Essential'], cat: 'Visual identity', year: '2026',
    bg: '#204B42', ti: '#FFEADE', fg: '#F5F1EA', accent: '#C98150', shape: 'wide',
    lead: 'Everyday skincare that earns trust by staying calm, not loud.',
    facts: [
      ['Brief', 'Everyday skincare, calmly backed by science.'],
      ['Idea', 'Sharp outside, soft inside: a calm star at the heart of the mark.'],
      ['Made', 'Logo, icon, colour, packs and billboards.'],
    ],
    intro: 'Identity for a science-led everyday skincare brand that earns trust by staying calm, not loud.',
    story: [
      ['Logo', 'A high-contrast serif with an open A and a looped g. The dot on the e is a soft four-point star.'],
      ['Icon', 'Eight arms turning around one centre, with the calm star cut out of the middle: sharp outside, soft inside.'],
      ['Colour', 'Mineral green and clay, on cream, peach and sage.'],
      ['Rollout', 'Night cream, face serum, billboards, a website and its browser tab.'],
    ],
    wall: [4, 0],
    images: [
      { id: 'ae-1', w: 1920, h: 1080, alt: 'An Age Essential billboard by a road: a woman touching her cheek beside the icon and the line simple essential skincare' },
      { id: 'ae-2', w: 1920, h: 1080, alt: 'The Age Essential logo in mineral green on cream: a serif Age with a star for the dot of the e, and essential below' },
      { id: 'ae-3', w: 1920, h: 1080, alt: 'The eight-arm Age Essential icon on mineral green, cut out to show a woman’s face' },
      { id: 'ae-4', w: 1920, h: 1080, alt: 'A white Age Essential night cream tube with a green flip cap, the icon cropped at its bottom edge' },
      { id: 'ae-5', w: 1920, h: 1080, alt: 'Three Age Essential face serum bottles in green glass, floating on mineral green' },
    ],
  },
  {
    id: 'happy-hand', num: '03', name: 'Happy Hand', lines: ['Happy', 'Hand'], cat: 'Brand identity & packaging', year: '2026',
    bg: '#A30445', ti: '#9DD8F9', fg: '#F5EBDD', shape: 'wide',
    lead: 'Handmade chocolate, with a heart hidden in the H.',
    facts: [
      ['Brief', 'A chocolate brand built on connection, love and craft.'],
      ['Idea', 'The H is two people coming together; the space between them is a heart.'],
      ['Made', 'Logo, colours and the “Delight Delivered” gift boxes.'],
    ],
    intro: 'Identity and packaging for a handmade chocolate brand, built on connection, love and craft.',
    story: [
      ['Logo', 'The H is two people coming together; the space between them is a heart. The H and the Y make a smile.'],
      ['Script', '“hand” is written by hand, because every chocolate is made by hand.'],
      ['Colour', 'Cherry red for love, royal purple for craft, sky blue for trust, cream for simplicity.'],
      ['Packaging', '“Delight Delivered”: gift boxes with a heart-shaped window.'],
    ],
    wall: [0, 1],
    images: [
      { id: 'hh-4', w: 1920, h: 1080, alt: 'A Happy Hand chocolate box with a heart window on a marble counter' },
      { id: 'hh-1', w: 1920, h: 1080, alt: 'The Happy Hand logo in cream on cherry red' },
      { id: 'hh-2', w: 1920, h: 1080, alt: 'Happy Hand logo concept with handwritten notes about the H, the heart and the smile' },
      { id: 'hh-5', w: 1920, h: 1080, alt: 'Two pairs of hands passing a Happy Hand gift box' },
      { id: 'hh-3', w: 1920, h: 1080, alt: 'Happy Hand colour palette: cherry red, royal purple, sky blue and cream' },
    ],
  },
]

// What I do: the four services, each pinned next to one of his real sketchbook pages.
export const SERVICES = [
  { id: 'strategy', num: '01', name: 'Brand strategy', text: 'Who it’s for, why they’d care and how it should feel. The answers become the brief.', page: 's-dart-notes', w: 953, h: 854, alt: 'His notes page for Dart: what a dart is, with pencil studies of targets, arrows and patterns' },
  { id: 'logo', num: '02', name: 'Logo design', text: 'Pages of tries, until one mark works on a tiny sticker and on a shop sign.', page: 's-mizora', w: 627, h: 558, alt: 'His logo tries for Mizora: circles, M shapes and many versions of the wordmark' },
  { id: 'identity', num: '03', name: 'Brand identity', text: 'Colour, type, mascots and patterns: one small system, so everything looks like you.', page: 's-pendaro', w: 593, h: 308, alt: 'His sketch of Pendaro, a penguin mascot, next to the Dart wordmark' },
  { id: 'packaging', num: '04', name: 'Packaging design', text: 'Boxes and bags people want to pick up and keep, delivered print-ready.', page: 's-happy', w: 1000, h: 1068, alt: 'His ink drawing for a Happy Hand box lid: a temple arch, two swans and lotus vines' },
]
