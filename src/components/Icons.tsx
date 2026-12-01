import type { SocialKind } from '@/data/profile';

export function SocialIcon({ kind, size = 18 }: { kind: SocialKind; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (kind === 'instagram') {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.4" cy="6.6" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (kind === 'behance') {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M7 12h4.2M7 9h3.5a1.5 1.5 0 0 1 0 3H7zm0 3h3.8a1.5 1.5 0 0 1 0 3H7zM14 9h4M14 13.5c0-1.4 1-2.5 2.2-2.5s2.1 1 2.1 2.4H14zm0 0c0 1.4 1 2.5 2.4 2.5 1 0 1.7-.4 2-1" />
      </svg>
    );
  }
  if (kind === 'linkedin') {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="2.5" />
        <path d="M8 10.5V16M8 7.5v.01M12 16v-3.2c0-1.4 1-2.3 2.1-2.3 1.2 0 1.9.8 1.9 2.3V16M12 10.5V16" />
      </svg>
    );
  }
  if (kind === 'web') {
    return (
      <svg {...common}>
        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
        <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

export function ArrowIcon({
  size = 16,
  dir = 'right',
}: {
  size?: number;
  dir?: 'right' | 'down' | 'up-right' | 'left';
}) {
  const rot = dir === 'down' ? 90 : dir === 'up-right' ? -45 : dir === 'left' ? 180 : 0;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: `rotate(${rot}deg)` }}
    >
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}
