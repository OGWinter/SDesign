import { useId } from 'react';

/**
 * Shakti Studio circular S-mark vector logo.
 * Uses a per-instance clipPath ID so multiple marks on the same page stay valid.
 */
export default function ShaktiLogo({ className = 'h-7 w-7' }) {
  const clipId = useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      className={`rounded-full ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <circle cx="50" cy="50" r="50" fill="#251FB3" />
        <g stroke="#FFFFFF" strokeWidth="7.6" strokeLinecap="square">
          <line x1="65" y1="-3" x2="28" y2="42.6" />
          <line x1="27.4" y1="32.2" x2="65.2" y2="67.4" />
          <line x1="65" y1="56.6" x2="29.5" y2="103" />
        </g>
      </g>
    </svg>
  );
}
