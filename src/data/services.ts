export interface ServiceGroup {
  id: string;
  title: string;
  note: string;
  items: string[];
}

export const serviceGroups: ServiceGroup[] = [
  {
    id: 'branding',
    title: 'Branding',
    note: 'Cohesive worlds around an idea',
    items: [
      'Brand Architecture',
      'Identity Systems',
      'Brand Guidelines',
      'Packaging & Print',
      'Launch Collateral',
    ],
  },
  {
    id: 'strategy',
    title: 'Creative Strategy',
    note: 'Direction before decoration',
    items: [
      'Brand Positioning',
      'Visual Territories',
      'Campaign Concepting',
      'Messaging Hierarchy',
      'Category Audits',
    ],
  },
  {
    id: 'identity',
    title: 'Visual Identity & Logos',
    note: 'Type, colour, grid, and marks',
    items: [
      'Logo Design',
      'Wordmarks & Monograms',
      'Type Systems',
      'Colour Architecture',
      'Editorial Layouts',
    ],
  },
  {
    id: 'social',
    title: 'Social Media Design',
    note: 'Systems built to move in feed',
    items: [
      'Social Art Direction',
      'Carousel Systems',
      'Template Toolkits',
      'Campaign Creatives',
      'Motion Specs',
    ],
  },
];

/** Cross-group connections lit when hovering or focusing any service capability. */
export const serviceLinks: [string, string][] = [
  ['Brand Architecture', 'Brand Positioning'],
  ['Brand Positioning', 'Visual Territories'],
  ['Visual Territories', 'Logo Design'],
  ['Logo Design', 'Identity Systems'],
  ['Type Systems', 'Carousel Systems'],
  ['Colour Architecture', 'Brand Guidelines'],
  ['Campaign Concepting', 'Social Art Direction'],
  ['Social Art Direction', 'Template Toolkits'],
  ['Identity Systems', 'Packaging & Print'],
  ['Wordmarks & Monograms', 'Launch Collateral'],
];

/** Which case studies utilize each capability. */
export const serviceUsage: Record<string, string[]> = {
  'Brand Architecture': ['[PROJECT 01 TITLE]'],
  'Identity Systems': ['[PROJECT 01 TITLE]', '[PROJECT 03 TITLE]'],
  'Brand Guidelines': ['[PROJECT 01 TITLE]'],
  'Brand Positioning': ['[PROJECT 01 TITLE]', '[PROJECT 02 TITLE]'],
  'Campaign Concepting': ['[PROJECT 02 TITLE]'],
  'Logo Design': ['[PROJECT 01 TITLE]', '[PROJECT 03 TITLE]'],
  'Wordmarks & Monograms': ['[PROJECT 01 TITLE]', '[PROJECT 03 TITLE]'],
  'Type Systems': ['[PROJECT 01 TITLE]', '[PROJECT 02 TITLE]'],
  'Colour Architecture': ['[PROJECT 01 TITLE]'],
  'Social Art Direction': ['[PROJECT 02 TITLE]'],
  'Carousel Systems': ['[PROJECT 02 TITLE]'],
  'Template Toolkits': ['[PROJECT 02 TITLE]'],
  'Packaging & Print': ['[PROJECT 03 TITLE]'],
};
