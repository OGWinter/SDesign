// Prototype 8 content (started as a copy of Prototype 7). Project images are in public/p5/work/.
export const SITE = {
  name: 'Gnana Kumar',
  studio: 'Shakti Studio',
  place: 'Andhra Pradesh',
  email: 'gnanakumar710@gmail.com',
  instagram: 'https://www.instagram.com/shaktidesigner',
}

export const img = id => `./p5/work/${id}.webp`

// The three real projects. prop = what he holds on the project's title, land = what he says when he gets there,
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
]

export const SERVICES = [
  { id: 'strategy', name: 'Brand strategy', text: 'Who it’s for, what it stands for, and the story behind every design choice.', line: 'First I ask: who is it for, and why should they care?' },
  { id: 'identity', name: 'Brand identity', text: 'The whole look: logo, colour, type, imagery and the rules that hold it together.', line: 'Then the look: colour, type, the whole kit.' },
  { id: 'logo', name: 'Logo design', text: 'Simple, lasting marks that read on a tiny sticker and on a shop front.', line: 'A mark that works on a sticker and on a shop sign.' },
  { id: 'packaging', name: 'Packaging design', text: 'Packs that earn a second look on the shelf, delivered print-ready.', line: 'And a pack people want to pick up and keep.' },
]
// What I do, acted out (Process.jsx) on his own sketch pages: the four services in the order a brand gets made. pose and line are his.
export const PROCESS = [
  { id: 'strategy', name: 'Brand strategy', title: 'First, the questions.', text: 'Who is it for, why would they care, and how should it feel? The answers become the brief every design choice comes back to.', pose: 'think', line: 'Calm, not loud. That’s the brief.' },
  { id: 'logo', name: 'Logo design', title: 'Then, lots of sketches.', text: 'Pencil first, always. The one that survives gets redrawn in Illustrator, point by point, until it works on a tiny sticker and on a shop sign.', pose: 'draw', line: 'Sketch, sketch… this one!' },
  { id: 'identity', name: 'Brand identity', title: 'Then, the whole kit.', text: 'Colour, type, patterns and the way it talks. A small system, so everything you put out looks like you.', pose: 'present', line: 'Age Essential: one calm look, everywhere.' },
  { id: 'packaging', name: 'Packaging design', title: 'Finally, the shelf.', text: 'Dielines, mockups and print-ready files, for packs people pick up, and keep.', pose: 'point', line: 'And onto the shelf it goes!' },
]
// The toolbox (Tools.jsx): one window per tool, each with one of his projects open. In the order he reaches for them.
// open: the caption under the windows. Illustrator and Photoshop are what his own files were made in.
export const TOOLS = [
  { id: 'pencil', name: 'Pencil and paper', use: 'Where every single idea starts. Fast, messy, and lots of it.', open: 'Logo tries for Age Essential. Circle the one worth keeping.' },
  { id: 'ai', name: 'Illustrator', short: 'Ai', bg: '#330000', fg: '#FF9A00', use: 'Logos, marks and packaging dielines. Where the vectors live.', open: 'The Happy Hand logo, in outline view and then preview.' },
  { id: 'ps', name: 'Photoshop', short: 'Ps', bg: '#001E36', fg: '#31A8FF', use: 'Mockups, retouching and campaign visuals.', open: 'The Nutri Pop key visual, painting the sunset back in.' },
  { id: 'id', name: 'InDesign', short: 'Id', bg: '#49021F', fg: '#FF3366', use: 'Brand books and anything printed with many pages.', open: 'The Lumina brand book, on its grid, page by page.' },
  { id: 'figma', name: 'Figma', use: 'Social posts, decks and quick layouts to share.', open: 'Nutri Pop posts, laid out side by side to share.' },
]
export const TOOLS_SPOT = { land: 'Open all day.', tap: 'Pencil first. Always.' }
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
// The colour button (Colours.jsx). THEMES recolour the whole site (data-theme on .p8, styles.css); sw: page, text,
// accent (the vibrant ones: page, their gradient, accent). BANDS recolour just the hero and footer (data-band); 'site'
// leaves them in the theme's own colours.
export const THEMES = [
  { id: 'purple', name: 'Purple page', note: 'Off-white type on deep purple', sw: ['#2D0C5E', '#F6F1E9', '#FF6D00'] },
  { id: 'firefox', name: 'Firefox purple', note: 'Deep purple and orange on white', sw: ['#F9F9FB', '#210340', '#FF6D00'] },
  { id: 'paper', name: 'Warm paper', note: 'Black ink and orange on off-white', sw: ['#F4EFE6', '#17161A', '#FF6421'] },
  { id: 'kalamkari', name: 'Kalamkari', note: 'Indigo and madder red on cotton', sw: ['#EFE2CA', '#1C2050', '#B8352B'] },
  { id: 'mineral', name: 'Mineral green', note: 'Age Essential’s green and clay on cream', sw: ['#F3EFE7', '#173A33', '#C0632B'] },
  { id: 'cobalt', name: 'Cobalt', note: 'Navy and electric blue on white', sw: ['#F4F4F1', '#0C0E33', '#2D3BFF'] },
  { id: 'midnight', name: 'Midnight', note: 'Cream and orange on near-black', sw: ['#141318', '#F2EDE4', '#FF6B2C'] },
  { id: 'firefox-vivid', vibrant: true, name: 'Firefox purple', note: 'Lilac page, deep purple to violet', sw: ['linear-gradient(160deg, #F4ECFF, #FFEFE3)', 'linear-gradient(160deg, #210340, #4A1A9E 50%, #9059FF)', '#FF6D00'] },
  { id: 'sunset', vibrant: true, name: 'Sunset', note: 'Peach and pink page, plum to coral', sw: ['linear-gradient(160deg, #FFF3EA, #FFE0EA)', 'linear-gradient(160deg, #2A0B35, #8E1A6B 52%, #F0533A)', '#FFC93C'] },
  { id: 'ocean', vibrant: true, name: 'Ocean', note: 'Sky and mint page, navy to teal', sw: ['linear-gradient(160deg, #EAF4FF, #DDF5F2)', 'linear-gradient(160deg, #051B33, #0B4F8A 50%, #0E8F9C)', '#FFB547'] },
  { id: 'neon', vibrant: true, name: 'Neon', note: 'Lilac and pink page, violet to hot pink', sw: ['linear-gradient(160deg, #F2EBFF, #FFE6F2)', 'linear-gradient(160deg, #1A0B3D, #4A22E0 52%, #E0287E)', '#FFE14D'] },
  { id: 'peacock', vibrant: true, name: 'Peacock', note: 'Blue and green page, navy to green', sw: ['linear-gradient(160deg, #E8F2FF, #DFF4EA)', 'linear-gradient(160deg, #0B1F4B, #0B5E8A 50%, #128C6A)', '#FFC93C'] },
]
export const BANDS = [
  { id: 'site', name: 'Match the site', note: 'The whole-site colours above', sw: [] },
  { id: 'firefox', name: 'Firefox purple', note: 'Deep purple to violet', sw: ['linear-gradient(180deg, #210340, #3A0F6E 45%, #7543E3)', '#FF6D00'] },
  { id: 'sunset', name: 'Sunset', note: 'Plum, magenta and coral', sw: ['linear-gradient(160deg, #2A0B35, #8E1A6B 52%, #F0533A)', '#FFC93C'] },
  { id: 'ocean', name: 'Ocean', note: 'Navy, blue and teal', sw: ['linear-gradient(160deg, #051B33, #0B4F8A 50%, #0E8F9C)', '#FFB547'] },
  { id: 'neon', name: 'Neon', note: 'Violet and hot pink', sw: ['linear-gradient(160deg, #1A0B3D, #4A22E0 52%, #E0287E)', '#FFE14D'] },
  { id: 'peacock', name: 'Peacock', note: 'Navy, peacock blue and green', sw: ['linear-gradient(160deg, #0B1F4B, #0B5E8A 50%, #128C6A)', '#FFC93C'] },
  { id: 'mango', name: 'Mango', note: 'Chilli red to mango orange', sw: ['linear-gradient(160deg, #3A0B0B, #B3261E 50%, #E8771F)', '#FFE14D'] },
  { id: 'aurora', name: 'Aurora', note: 'Night blue, indigo and teal', sw: ['linear-gradient(160deg, #0B1230, #3B2A8C 50%, #0F8F8F)', '#7CFFCB'] },
  { id: 'ink', name: 'Ink', note: 'Plain near-black', sw: ['linear-gradient(160deg, #17161A, #2B2930)', '#FF6421'] },
]
