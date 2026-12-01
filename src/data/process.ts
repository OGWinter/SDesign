export interface ProcessStage {
  title: string;
  mono: string;
  role: string;
  period: string;
  kind: 'primary' | 'standard';
  points: string[];
  link?: { label: string; href: string };
}

export const processStages: ProcessStage[] = [
  {
    title: '01 · Listen & Audit',
    mono: '01',
    role: 'Discovery & Brief Alignment · [WORKFLOW PLACEHOLDER]',
    period: 'Stage 01',
    kind: 'primary',
    points: [
      'Unpack goals, audience, and where the brand currently falls flat visually',
      'Audit competitor cues and category clichés worth breaking away from',
      'Define clear deliverables, timeline checkpoints, and creative scope',
    ],
  },
  {
    title: '02 · Frame Strategy',
    mono: '02',
    role: 'Creative Strategy & Territory Boards · [WORKFLOW PLACEHOLDER]',
    period: 'Stage 02',
    kind: 'standard',
    points: [
      'Build focused visual territories pairing typography, mood, and composition',
      'Align on the core creative thesis before committing to polished craft',
      'Clarify brand voice and social storytelling structure upfront',
    ],
  },
  {
    title: '03 · Craft Identity',
    mono: '03',
    role: 'Logo, Type, Colour & Social Systems · [WORKFLOW PLACEHOLDER]',
    period: 'Stage 03',
    kind: 'standard',
    points: [
      'Develop bespoke logo marks, responsive lockups, and optical spacing',
      'Calibrate typographic scale, colour tokens, and modular layout grids',
      'Stress-test every asset across packaging, posters, and mobile social feeds',
    ],
  },
  {
    title: '04 · Ship & Document',
    mono: '04',
    role: 'Brand Book & Launch Toolkits · [WORKFLOW PLACEHOLDER]',
    period: 'Stage 04',
    kind: 'standard',
    points: [
      'Deliver master vector, print-ready, and digital export packages',
      'Compile practical brand guidelines and editable social template kits',
      'Support launch rollout so the visual force holds across every post',
    ],
    link: { label: 'Start a brief', href: '#contact' },
  },
];
