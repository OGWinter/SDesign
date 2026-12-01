import { profile } from '@/data/profile';
import { usePhoto } from '@/utils/usePhoto';

interface Props {
  className?: string;
  variant?: 'card' | 'hero';
  eager?: boolean;
}

/**
 * Shakti Design studio artefact frame. Displays real imagery once supplied at `profile.photo`;
 * otherwise renders an authentic graphic artboard & geometric specimen frame (never fake portraits).
 */
export function Portrait({ className = '', variant = 'card', eager = false }: Props) {
  const status = usePhoto();

  if (status === 'ok' && profile.photo) {
    return (
      <img
        className={`portrait ${className}`}
        src={profile.photo}
        alt={profile.photoAlt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
    );
  }

  return (
    <div
      className={`portrait portrait--placeholder portrait--${variant} ${className}`}
      role="img"
      aria-label={profile.photoAlt}
    >
      <svg className="portrait__dummy" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Minimalist registration crop marks & studio artboard geometry */}
        <g stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" fill="none">
          <line x1="0" y1="120" x2="400" y2="120" />
          <line x1="0" y1="380" x2="400" y2="380" />
          <line x1="88" y1="0" x2="88" y2="500" />
          <line x1="312" y1="0" x2="312" y2="500" />
          <circle cx="200" cy="250" r="112" />
          <rect x="88" y="120" width="224" height="260" rx="6" />
        </g>

        {/* Vermilion studio seal */}
        <circle cx="200" cy="240" r="68" fill="#E8452C" />
        <rect x="164" y="204" width="72" height="72" fill="none" stroke="#F4F1EA" strokeWidth="2.5" />
        <path
          d="M172 246 C 186 218, 214 262, 228 234"
          fill="none"
          stroke="#F4F1EA"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Swatch chips aligned along upper-right quadrant clear of status bar and center frame */}
        <g transform="translate(296, 86)">
          <rect x="0" y="0" width="14" height="14" rx="3" fill="#E8452C" />
          <rect x="18" y="0" width="14" height="14" rx="3" fill="#2340D9" />
          <rect x="36" y="0" width="14" height="14" rx="3" fill="#F2B01E" />
          <rect x="54" y="0" width="14" height="14" rx="3" fill="#1F6B4F" />
        </g>

        <text
          x="200"
          y="344"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.62"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="12"
          letterSpacing="3"
        >
          SHAKTI DESIGN
        </text>
      </svg>
      <span className="portrait__tag">Visual specimen · photo slot</span>
    </div>
  );
}
