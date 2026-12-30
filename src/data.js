// Edit everything about the site here.
export const SITE = {
  studio: 'Shakti Studio',
  person: 'Gnana Kumar',
  role: 'Creative director',
  place: 'Andhra Pradesh, India',
  email: 'gnana@brandingtelugu.com',
  links: [
    { label: 'Instagram', href: 'https://www.instagram.com/shaktidesigner' },
    { label: 'Behance', href: 'https://www.behance.net/' },
    { label: 'WhatsApp', href: 'https://wa.me/' }
  ]
}

export const SERVICES = [
  { id: 'strategy', name: 'Brand Strategy', img: 'veda-1', text: 'Positioning, audience clarity and a story that gives every visual choice a reason.', items: ['Research and workshops', 'Positioning', 'Brand story and voice'] },
  { id: 'identity', name: 'Brand Identity', img: 'kalam-1', text: 'A complete visual language of type, colour, grid and imagery that works on every touchpoint.', items: ['Visual system', 'Brand guidelines', 'Stationery and social kit'] },
  { id: 'logo', name: 'Logo Design', img: 'shakti-0', text: 'Simple, lasting marks that stay legible from a tiny stamp to a storefront sign.', items: ['Logo and symbol', 'Responsive versions', 'Master files'] },
  { id: 'packaging', name: 'Packaging Design', img: 'aranya-1', text: 'Shelf presence and structure that earn attention, delivered print-ready.', items: ['Structure and dielines', 'Label and range system', 'Print supervision'] }
]

// Sample projects: replace with your own four best. Images live in public/img/work/.
export const WORK = [
  { id: 'aranya', name: 'Aranya Organics', cat: 'Packaging Design', year: '2026', tone: '#251FB3',
    brief: 'An organic spice brand from the Eastern Ghats needed packs that felt premium without losing their honest, farm-first roots.',
    idea: 'One deep blue box with a single white line drawing of the hills each spice comes from. Each spice gets one small coloured sun, so the range reads instantly on a shelf.',
    did: ['Packaging structure', 'Illustration system', 'Range architecture', 'Print-ready artwork'] },
  { id: 'kalam', name: 'Kalam Stationery', cat: 'Brand Identity', year: '2026', tone: '#3B35E0',
    brief: 'A family-run stationery maker wanted to reach design students and young offices without looking like a school supply brand.',
    idea: 'A modular grid borrowed from ruled paper drives the wordmark, layouts and patterns, so every product feels like part of one family.',
    did: ['Identity system', 'Wordmark', 'Stationery suite', 'Brand guidelines'] },
  { id: 'veda', name: 'Veda Coffee', cat: 'Brand Strategy', year: '2025', tone: '#0B1040',
    brief: 'A coffee roaster from Araku had great beans but no clear reason for city buyers to choose them over imports.',
    idea: 'Workshops led to one promise: coffee that tells you where it grew. Origin became the hero of the name system, labels and voice.',
    did: ['Brand workshops', 'Positioning', 'Naming system', 'Tone of voice'] },
  { id: 'nila', name: 'Nila Skincare', cat: 'Logo Design', year: '2025', tone: '#2F2AC9',
    brief: 'A new skincare label needed a mark calm enough for sensitive skin and strong enough to be read from across a store.',
    idea: 'A soft lowercase wordmark with an open, rounded rhythm, drawn to work embossed, printed in one colour and as a small cap icon.',
    did: ['Wordmark', 'Embossing tests', 'Label layout', 'Product family system'] }
]

export const STEPS = [
  { name: 'Talk', text: 'We understand your product, your audience and your ambitions.' },
  { name: 'Sketch', text: 'Strategic directions and visual territories, shared early.' },
  { name: 'Design', text: 'Typography, marks, systems and packaging refined together.' },
  { name: 'Deliver', text: 'Production-ready files, guidelines and launch support.' }
]

export const TOOLS = ['Photoshop', 'Illustrator', 'Figma', 'InDesign', 'After Effects']
export const img = id => `./img/work/${id}.webp`
