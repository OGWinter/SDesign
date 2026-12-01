export type SocialKind = 'instagram' | 'behance' | 'linkedin' | 'web' | 'email';

export interface Social {
  label: string;
  value: string;
  href: string | null;
  kind: SocialKind;
  pending?: boolean;
}

export const profile = {
  name: 'Shakti Design',
  shortName: 'Shakti',
  mono: 'SD',
  role: 'Graphic Design · Branding · Social Media',
  roles: ['Branding & Strategy', 'Visual Identity', 'Logo & Social Media Design'],
  headline: ['Ideas with', 'visual', 'force.'] as const,
  lede:
    'A graphic design studio building brand systems, visual identities, logos, and social media design — structured for clarity, made to hold attention.',
  /** Set once real artwork or studio portrait is placed in public/images/ */
  photo: '',
  photoAlt: 'Shakti Design studio artefact frame (artwork coming soon)',
  /** Set once the studio email address is confirmed */
  email: null as string | null,
  emailPlaceholder: '[CONTACT EMAIL]',
  /** Optional credentials deck / portfolio PDF once ready */
  deckUrl: null as string | null,
  location: '[CITY / REGION — REMOTE WORLDWIDE]',
  availability: '[AVAILABILITY TO CONFIRM]',
  socials: [
    {
      label: 'Instagram',
      value: '[INSTAGRAM HANDLE]',
      href: null,
      kind: 'instagram',
      pending: true,
    },
    {
      label: 'Behance / Portfolio',
      value: '[BEHANCE / DRIBBBLE LINK]',
      href: null,
      kind: 'behance',
      pending: true,
    },
  ] satisfies Social[],
  metrics: [
    { value: '5', label: 'Core design disciplines' },
    { value: '[YR]', label: '[STUDIO YEAR / FOUNDED]' },
    { value: '[QTY]', label: '[PROJECTS DELIVERED]' },
  ],
};
