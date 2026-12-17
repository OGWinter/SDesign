// Editable copy and project portfolio data for Shakti Studio.
// Update text, stats, contact details, and project entries here without touching components.

export const SERVICES_LIST = [
  'Brand Strategy',
  'Brand Identity',
  'Logo Design',
  'Packaging Design',
];

export const SITE_CONTENT = {
  brand: {
    wordmark: 'Shakti Studio',
    loaderWordmark: 'Shakti.',
    city: 'Andhra Pradesh, India',
    tagline:
      'Graphic designer offering Brand Strategy, Brand Identity, Logo Design and Packaging Design.',
  },
  seo: {
    title: 'Shakti Studio — Brand Identity & Packaging Designer, Andhra Pradesh, India',
    description:
      'Portfolio of Shakti Studio, a graphic designer in Andhra Pradesh, India specializing in Brand Strategy, Brand Identity, Logo Design, and Packaging Design.',
    ogImage: '/og-share.png',
  },
  nav: {
    brandLabel: 'Shakti Studio',
    links: [
      { label: 'Brand Worlds', href: '/#work', sectionId: 'work' },
      { label: 'Services', href: '/#process', sectionId: 'process' },
      { label: 'Who i’m', href: '/#about', sectionId: 'about' },
    ],
    contactCta: {
      label: 'Contact',
      href: '/#contact',
      sectionId: 'contact',
    },
  },
  hero: {
    statement: {
      leadBoldItalic: 'Creating brands',
      middle: ' that feel fresh today and ',
      accentBoldItalic: 'timeless',
      suffix: ' tomorrow.',
    },
    subcopy:
      'I design identities, logos and packaging for businesses that want to be remembered. Every project starts with listening and ends with a brand you can grow into.',
    ctas: {
      primary: { label: 'See my work', sectionId: 'work' },
      secondary: { label: 'Start a project', sectionId: 'contact' },
    },
    // Leave value empty ('') to hide an individual stat automatically.
    stats: [
      { value: '', label: 'projects' },
      { value: '', label: 'clients' },
      { value: '', label: 'years' },
    ],
  },
  work: {
    headingStart: '',
    headingItalic: 'Brand Worlds',
    worldsHeadlineLead: 'Creating brands that feel fresh today and timeless tomorrow.',
    worldsIntro:
      'A great brand is more than a logo. It is the colour you remember, the voice you recognise and the package you want to keep. Here are eight worlds, each built from one clear idea.',
    ctaCard: {
      headline: 'Your brand could be the next world.',
      description:
        "Tell me what you're building, and we'll shape how it looks, sounds and feels.",
      buttonLabel: 'Start a project',
    },
    filters: ['All', ...SERVICES_LIST],
  },
  services: {
    eyebrow: 'Services',
    items: [
      {
        title: 'Brand Strategy',
        description:
          'Positioning, audience clarity, and narrative foundations that give every visual choice purpose.',
      },
      {
        title: 'Brand Identity',
        description:
          'Cohesive visual languages built from typography, colour, grid, and tone across every touchpoint.',
      },
      {
        title: 'Logo Design',
        description:
          'Distilled, enduring marks engineered to stay legible from a tiny stamp to a storefront sign.',
      },
      {
        title: 'Packaging Design',
        description:
          'Tactile shelf presence and structural storytelling crafted to earn attention and trust at first touch.',
      },
    ],
    processEyebrow: 'Process',
    processSteps: [
      { number: '01', title: 'Talk', description: 'Understanding your product, audience, and ambitions.' },
      { number: '02', title: 'Sketch', description: 'Exploring strategic directions and visual territories.' },
      { number: '03', title: 'Design', description: 'Refining typography, marks, systems, and packaging.' },
      { number: '04', title: 'Deliver', description: 'Production-ready files, guidelines, and launch support.' },
    ],
  },
  about: {
    eyebrow: 'About',
    name: 'Gnana kumar',
    role: 'creative director',
    cardLabel: 'Shakti Studio  /  Portrait',
    bio: 'Shakti Studio is an independent graphic design practice based in Andhra Pradesh, India, focused on calm, enduring brand identities and thoughtful packaging systems.',
    portrait: {
      src: '/portrait.webp',
      alt: 'Portrait of Gnana kumar, creative director at Shakti Studio',
      width: 800,
      height: 800,
    },
    tools: ['Photoshop', 'Illustrator', 'Figma', 'InDesign', 'After Effects'],
    facts: [
      { label: 'Based in', value: 'Andhra Pradesh, India' },
      { label: 'Practice', value: 'Brand & Packaging Design' },
      { label: 'Disciplines', value: 'Strategy · Identity · Logo · Packaging' },
    ],
  },
  contact: {
    headlineStart: "Let's turn ideas",
    headlineItalic: 'into identity',
    email: 'gnanakumar710@gmail.com',
    whatsappUrl: 'https://wa.me/', // Replace with your WhatsApp link, e.g. 'https://wa.me/91XXXXXXXXXX'
    whatsappLabel: 'WhatsApp',
    socials: [
      {
        label: 'Instagram',
        href: 'https://www.instagram.com/shaktidesigner?lqvp=NTN3cXgyaXB2M2w4',
        featured: true,
      },
      { label: 'Behance', href: 'https://behance.net' },
    ],
  },
  footer: {
    wordmark: 'Shakti Studio',
    copyright: '© 2026',
    backToTopLabel: 'Back to top',
  },
};

export const PROJECTS = [
  {
    id: 'sample-01',
    title: 'Sample Project 01',
    slug: 'sample-project-01',
    category: 'Brand Strategy',
    year: '2026',
    client: 'Placeholder Client',
    role: 'Brand Strategy & Positioning',
    tools: ['Figma', 'Illustrator'],
    cover: {
      src: '/projects/sample-01.webp',
      alt: 'Sample Project 01 — Brand Strategy cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-01.webp',
        alt: 'Sample Project 01 — Grid and typography placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Strategic grid & typographic hierarchy exploration',
      },
      {
        src: '/projects/spread-04.webp',
        alt: 'Sample Project 01 — Brand application placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Brand collateral and editorial system overview',
      },
    ],
    problem:
      'Placeholder brief describing the core brand positioning challenge and market context.',
    idea:
      'Placeholder strategic direction aligning verbal tone, audience insights, and visual architecture.',
    finalDesign:
      'Placeholder summary of the completed strategic framework and brand rollout assets.',
  },
  {
    id: 'sample-02',
    title: 'Sample Project 02',
    slug: 'sample-project-02',
    category: 'Brand Strategy',
    year: '2026',
    client: 'Placeholder Client',
    role: 'Brand Architecture & Direction',
    tools: ['Figma', 'InDesign'],
    cover: {
      src: '/projects/sample-02.webp',
      alt: 'Sample Project 02 — Brand Strategy cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-04.webp',
        alt: 'Sample Project 02 — Brand architecture placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Brand architecture & visual direction board',
      },
      {
        src: '/projects/spread-01.webp',
        alt: 'Sample Project 02 — Editorial system placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Typographic grid and narrative hierarchy',
      },
    ],
    problem:
      'Placeholder brief outlining the challenge of unifying multiple product lines under one story.',
    idea:
      'Placeholder concept introducing a clear hierarchy and repeatable brand narrative.',
    finalDesign:
      'Placeholder outcome detailing the delivered strategy deck and creative north star.',
  },
  {
    id: 'sample-03',
    title: 'Sample Project 03',
    slug: 'sample-project-03',
    category: 'Brand Identity',
    year: '2026',
    client: 'Placeholder Client',
    role: 'Visual Identity System',
    tools: ['Illustrator', 'Figma', 'InDesign'],
    cover: {
      src: '/projects/sample-03.webp',
      alt: 'Sample Project 03 — Brand Identity cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-01.webp',
        alt: 'Sample Project 03 — Visual identity grid placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Core identity layout grid and typographic pairing',
      },
      {
        src: '/projects/spread-02.webp',
        alt: 'Sample Project 03 — Brand mark proportion placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Mark construction and clear-space proportions',
      },
    ],
    problem:
      'Placeholder challenge defining why the existing visual language lacked cohesion across digital and print.',
    idea:
      'Placeholder identity system built around restrained typography, balanced spacing, and recognizable graphic cues.',
    finalDesign:
      'Placeholder summary of the identity guidelines, stationery, and digital templates.',
  },
  {
    id: 'sample-04',
    title: 'Sample Project 04',
    slug: 'sample-project-04',
    category: 'Brand Identity',
    year: '2025',
    client: 'Placeholder Client',
    role: 'Identity & Editorial System',
    tools: ['Illustrator', 'Photoshop', 'InDesign'],
    cover: {
      src: '/projects/sample-04.webp',
      alt: 'Sample Project 04 — Brand Identity cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-04.webp',
        alt: 'Sample Project 04 — Collateral system placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Editorial stationery and collateral system',
      },
      {
        src: '/projects/spread-01.webp',
        alt: 'Sample Project 04 — Type scale placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Modular layout and responsive grid study',
      },
    ],
    problem:
      'Placeholder brief focused on creating a calm, editorial identity capable of scaling effortlessly.',
    idea:
      'Placeholder concept pairing high-contrast serif headlines with structured typographic grids.',
    finalDesign:
      'Placeholder deliverable summary covering brand book, type pairings, and collateral.',
  },
  {
    id: 'sample-05',
    title: 'Sample Project 05',
    slug: 'sample-project-05',
    category: 'Logo Design',
    year: '2025',
    client: 'Placeholder Client',
    role: 'Logomark & Wordmark',
    tools: ['Illustrator', 'Figma'],
    cover: {
      src: '/projects/sample-05.webp',
      alt: 'Sample Project 05 — Logo Design cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-02.webp',
        alt: 'Sample Project 05 — Geometric mark construction placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Geometric symbol construction and optical balance',
      },
      {
        src: '/projects/spread-04.webp',
        alt: 'Sample Project 05 — Wordmark application placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Primary lockups across digital and print surfaces',
      },
    ],
    problem:
      'Placeholder challenge requiring a distinctive mark that stays legible at favicon scale and on signage.',
    idea:
      'Placeholder exploration rooted in clean geometric proportions and custom letterform balance.',
    finalDesign:
      'Placeholder summary of the primary mark, responsive lockups, and clear-space rules.',
  },
  {
    id: 'sample-06',
    title: 'Sample Project 06',
    slug: 'sample-project-06',
    category: 'Logo Design',
    year: '2025',
    client: 'Placeholder Client',
    role: 'Monogram & Brand Mark',
    tools: ['Illustrator', 'After Effects'],
    cover: {
      src: '/projects/sample-06.webp',
      alt: 'Sample Project 06 — Logo Design cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-02.webp',
        alt: 'Sample Project 06 — Monogram grid placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Monogram construction grid and circle ratios',
      },
      {
        src: '/projects/spread-01.webp',
        alt: 'Sample Project 06 — Brand mark usage placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Responsive scale applications from stamp to poster',
      },
    ],
    problem:
      'Placeholder brief requesting an understated emblem with strong cultural and contemporary resonance.',
    idea:
      'Placeholder concept distilling the brand initials into a single timeless silhouette.',
    finalDesign:
      'Placeholder outcome including vector masters, monochrome variants, and subtle motion lockup.',
  },
  {
    id: 'sample-07',
    title: 'Sample Project 07',
    slug: 'sample-project-07',
    category: 'Packaging Design',
    year: '2026',
    client: 'Placeholder Client',
    role: 'Packaging System & Print Production',
    tools: ['Illustrator', 'Photoshop', 'InDesign'],
    cover: {
      src: '/projects/sample-07.webp',
      alt: 'Sample Project 07 — Packaging Design cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-03.webp',
        alt: 'Sample Project 07 — Packaging dieline placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Structural carton elevation and front-of-pack hierarchy',
      },
      {
        src: '/projects/spread-04.webp',
        alt: 'Sample Project 07 — Shelf system placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Multi-SKU label system and tactile detail',
      },
    ],
    problem:
      'Placeholder brief centered on elevating shelf visibility while keeping packaging material minimal and clear.',
    idea:
      'Placeholder structural and typographic concept using tactile label hierarchy and calm white space.',
    finalDesign:
      'Placeholder summary of die-lines, print finishes, and multi-SKU packaging system.',
  },
  {
    id: 'sample-08',
    title: 'Sample Project 08',
    slug: 'sample-project-08',
    category: 'Packaging Design',
    year: '2025',
    client: 'Placeholder Client',
    role: 'Structural & Label Design',
    tools: ['Illustrator', 'Photoshop'],
    cover: {
      src: '/projects/sample-08.webp',
      alt: 'Sample Project 08 — Packaging Design cover artwork',
      width: 800,
      height: 1000,
    },
    gallery: [
      {
        src: '/projects/spread-03.webp',
        alt: 'Sample Project 08 — Packaging elevation placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Box structure, seal band, and surface finish guide',
      },
      {
        src: '/projects/spread-01.webp',
        alt: 'Sample Project 08 — Label typography placeholder spread',
        width: 1600,
        height: 1000,
        caption: 'Label typography grid and ingredient hierarchy',
      },
    ],
    problem:
      'Placeholder challenge addressing retail clutter and clear product variant differentiation across shelves.',
    idea:
      'Placeholder system combining crisp typographic bands with signature surface texture.',
    finalDesign:
      'Placeholder outcome detailing carton design, seal labels, and press-ready mechanicals.',
  },
];

// Helper that returns `count` gallery cards cleanly cycling through PROJECTS
// without placing identical covers adjacent across the wrap-around seam.
export function getGalleryCards(count) {
  return Array.from({ length: count }, (_, index) => {
    let projectIndex = index % PROJECTS.length;
    if (count > PROJECTS.length && index === count - 1 && projectIndex === 0) {
      projectIndex = Math.floor(PROJECTS.length / 2);
    }
    const project = PROJECTS[projectIndex];
    return {
      cardKey: `${project.id}-slot-${index}`,
      slotIndex: index,
      project,
    };
  });
}
