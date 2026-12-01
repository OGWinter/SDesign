/**
 * Case studies presented with an interactive system flow diagram showing how each
 * creative brief connects strategy, visual craft, and final touchpoints.
 * All entries use explicit placeholders until real client projects are supplied.
 */
export interface ArchNode {
  id: string;
  label: string;
  /** 0–100, left to right */
  x: number;
  /** 0–100, top to bottom */
  y: number;
  /** core deliverables receive the Shakti Vermilion dot */
  core?: boolean;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface CaseStudy {
  id: string;
  index: string;
  name: string;
  tagline: string;
  status: string;
  statusKind?: 'up' | 'busy';
  problem: string;
  built: string;
  depth: string[];
  stack: string[];
  result: string;
  links: { label: string; href: string }[];
  arch: { nodes: ArchNode[]; edges: ArchEdge[] };
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'project-01-brand-identity',
    index: '01',
    name: '[PROJECT 01 TITLE]',
    tagline:
      '[ONE-LINE BRANDING & VISUAL IDENTITY SUMMARY — CLIENT / SECTOR PENDING REAL PROJECT DATA]',
    status: 'Placeholder · Studio study',
    statusKind: 'up',
    problem:
      '[Client challenge and repositioning need to be added once approved real project details are provided.]',
    built:
      '[Comprehensive visual identity architecture spanning positioning, primary logotype and monogram lockups, colour and type tokens, and a documented brand book ready for roll-out.]',
    depth: [
      '[Brand audit & visual territory exploration]',
      '[Primary wordmark, symbol & responsive mark lockups]',
      '[Calibrated colour system & editorial type hierarchy]',
      '[Usage rules across print stationery and digital surfaces]',
    ],
    stack: ['Branding', 'Creative Strategy', 'Visual Identity', 'Logo Design'],
    result: '[Outcome, deliverables scope, or launch impact statement — pending client metrics.]',
    links: [],
    arch: {
      nodes: [
        { id: 'brief', label: 'Brief', x: 7, y: 50 },
        { id: 'strategy', label: 'Creative Strategy', x: 30, y: 50, core: true },
        { id: 'logo', label: 'Logo System', x: 54, y: 16, core: true },
        { id: 'type', label: 'Type & Colour', x: 54, y: 54 },
        { id: 'guide', label: 'Brand Book', x: 77, y: 32 },
        { id: 'print', label: 'Print Craft', x: 77, y: 78 },
        { id: 'rollout', label: 'Brand Rollout', x: 95, y: 52, core: true },
      ],
      edges: [
        { from: 'brief', to: 'strategy' },
        { from: 'strategy', to: 'logo', label: 'mark' },
        { from: 'strategy', to: 'type' },
        { from: 'logo', to: 'guide', label: 'spec' },
        { from: 'type', to: 'guide' },
        { from: 'type', to: 'print' },
        { from: 'guide', to: 'rollout' },
        { from: 'print', to: 'rollout' },
      ],
    },
  },
  {
    id: 'project-02-social-system',
    index: '02',
    name: '[PROJECT 02 TITLE]',
    tagline:
      '[MODULAR SOCIAL MEDIA DESIGN & CAMPAIGN ART DIRECTION — DETAILS PENDING REAL ASSETS]',
    status: 'Placeholder · Campaign',
    statusKind: 'busy',
    problem:
      '[Audience attention gap or fragmented social feed visual language — full brief pending real copy.]',
    built:
      '[A scalable social media visual system built around defined content pillars, carousel storytelling grids, typography motion rules, and repeatable campaign templates.]',
    depth: [
      '[Content pillars mapped to distinct typographic formats]',
      '[Modular 4:5 feed, carousel & story layout library]',
      '[Motion timing & kinetic text templates for reels]',
      '[Handover kit built for daily publishing velocity]',
    ],
    stack: ['Social Media Design', 'Creative Strategy', 'Visual Identity'],
    result: '[Campaign reach, cadence, or engagement outcome — pending confirmed figures.]',
    links: [],
    arch: {
      nodes: [
        { id: 'audit', label: 'Feed Audit', x: 7, y: 50 },
        { id: 'pillars', label: 'Content Pillars', x: 30, y: 50, core: true },
        { id: 'grid', label: 'Carousel Grid', x: 55, y: 24, core: true },
        { id: 'motion', label: 'Motion Rules', x: 55, y: 78 },
        { id: 'kit', label: 'Template Kit', x: 78, y: 48 },
        { id: 'launch', label: 'Campaign Feed', x: 95, y: 50, core: true },
      ],
      edges: [
        { from: 'audit', to: 'pillars' },
        { from: 'pillars', to: 'grid', label: 'layout' },
        { from: 'pillars', to: 'motion' },
        { from: 'grid', to: 'kit' },
        { from: 'motion', to: 'kit' },
        { from: 'kit', to: 'launch', label: 'ship' },
      ],
    },
  },
  {
    id: 'project-03-logo-craft',
    index: '03',
    name: '[PROJECT 03 TITLE]',
    tagline:
      '[DISTINCTIVE LOGO MARK CONSTRUCTION & TANGIBLE BRAND APPLICATION — DETAILS PENDING]',
    status: 'Placeholder · Concept study',
    statusKind: 'up',
    problem:
      '[Need for an unmistakable primary mark that stays sharp from favicons and stamps to signage.]',
    built:
      '[Bespoke geometric and optical mark study tested across 1-colour print stamps, embossing, merchandise, and digital avatars.]',
    depth: [
      '[Optical grid alignment & weight balancing]',
      '[Single-colour stencil to full-palette scalability]',
      '[Physical packaging & production specification notes]',
    ],
    stack: ['Logo Design', 'Branding', 'Visual Identity'],
    result: '[Mark system status and application notes — pending final confirmation.]',
    links: [],
    arch: {
      nodes: [
        { id: 'sketch', label: 'Mark Sketches', x: 8, y: 50 },
        { id: 'geometry', label: 'Optical Grid', x: 38, y: 50, core: true },
        { id: 'mono', label: '1-Colour Test', x: 72, y: 22 },
        { id: 'pack', label: 'Packaging Mock', x: 72, y: 78 },
        { id: 'master', label: 'Vector Masters', x: 95, y: 50, core: true },
      ],
      edges: [
        { from: 'sketch', to: 'geometry', label: 'refine' },
        { from: 'geometry', to: 'mono' },
        { from: 'geometry', to: 'pack' },
        { from: 'mono', to: 'master' },
        { from: 'pack', to: 'master' },
      ],
    },
  },
];

export interface IndexStudy {
  name: string;
  line: string;
  stack: string;
  href?: string;
}

export const moreStudies: IndexStudy[] = [
  {
    name: '[STUDY 01 — LOGO MARKS]',
    line: 'Explorations in geometric emblems, custom wordmarks, and monogram marks.',
    stack: 'Logo Design · Mark Craft',
  },
  {
    name: '[STUDY 02 — EDITORIAL GRID]',
    line: 'Poster and typographic layouts balancing hierarchy, negative space, and ink rhythm.',
    stack: 'Visual Identity · Print',
  },
  {
    name: '[STUDY 03 — SOCIAL CAROUSELS]',
    line: 'Swipe-driven narrative structures built for clarity and brand recall on mobile feeds.',
    stack: 'Social Media Design',
  },
  {
    name: '[STUDY 04 — BRAND TERRITORY]',
    line: 'Strategy sprints turning founder direction into concrete art direction boards.',
    stack: 'Creative Strategy · Branding',
  },
];
