/**
 * Copy and layer layout for the Shakti Design interactive studio canvas intro.
 */
export interface StudioBlock {
  label: string;
  color: string;
  ports: string[];
}

export const incident = {
  headerTag: 'studio · shakti',
  statuses: {
    down: 'unaligned',
    recovering: 'aligning',
    up: 'ready',
  },
  countUnit: 'layers',
  initial: [
    '> board · 08 unaligned paths',
    '> type & swatch tokens detached',
    '! deadline · morning presentation',
  ],
  blocks: [
    { label: 'brand', color: '#E8452C', ports: ['brief', 'tone'] },
    { label: 'ident', color: '#2340D9', ports: ['type', 'grid'] },
    { label: 'marks', color: '#F2B01E', ports: ['logo', 'scale'] },
    { label: 'social', color: '#1F6B4F', ports: ['feed', 'motion'] },
  ] satisfies StudioBlock[],
  wireLogs: [
    'aligned > brand · brief',
    'aligned > brand · tone',
    'aligned > ident · type grid',
    'aligned > ident · swatch system',
    'aligned > marks · primary logo',
    'aligned > marks · monogram lockup',
    'aligned > social · feed templates',
    'aligned > social · campaign kit',
  ],
  notice: "wait — client review's in the morning.",
  nudge: [
    'loose ribbons on the artboard…',
    'pull the threads toward the grid',
    'almost balanced — one more pull',
  ],
  hint: 'Pull a thread',
  hintKeyboard: 'Pull or hold Space',
  recoveredLog: 'all 08 layers locked — studio online',
  recoveredBubble: "board's clean.",
  cardCue: 'open studio pass',
  cardBadgeLeft: 'studio pass',
  cardBadgeRight: 'online',
  cardAccess: 'STUDIO READY',
  wrongWire: [
    'wrong anchor — pull another thread',
    'that corner is pinned',
    'already aligned — try the floor cables',
  ],
  hero: {
    badgeLeft: 'studio · shakti',
    statusUp: 'ready',
    facts: [
      '05 core design disciplines',
      'branding + social media',
      'paper #F4F1EA · ink #161513',
      'ideas with visual force',
    ],
  },
  calm: {
    heroOpen: [
      'coffee first.',
      'grid is set.',
      'welcome to the studio.',
      'got a brief in mind?',
    ],
    hover: {
      about: ['ideas with force.', 'studio overview.'],
      work: ['system to screen.', 'three core placeholders.'],
      services: ['hover to trace tools.', 'strategy through launch.'],
      process: ['how a brief moves.', 'four measured stages.'],
      contact: ['ready when you are.', 'send over a brief.'],
    } as Record<string, string[]>,
    idle: [
      'checking optical kerning.',
      'calibrating vermilion ink.',
      'refining mark geometry.',
      'spacing a carousel grid.',
    ],
    click: [
      'espresso helps.',
      'that bezier took a minute.',
      'try pulling a nav tag.',
      'toggle dark studio lights above.',
    ],
    navPull: ['smooth pull.', 'good tension.', 'opening section.'],
  },
};

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
