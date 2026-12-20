export function Mark({ size = 32, bg = '#251FB3', fg = '#fff', draw = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <clipPath id={`m${size}`}><circle cx="50" cy="50" r="50" /></clipPath>
      <g clipPath={`url(#m${size})`}>
        <circle cx="50" cy="50" r="50" fill={bg} />
        <g stroke={fg} strokeWidth="7.6" strokeLinecap="square" className={draw ? 'mark-draw' : ''}>
          <line x1="65" y1="-3" x2="28" y2="42.6" />
          <line x1="27.4" y1="32.2" x2="65.2" y2="67.4" />
          <line x1="65" y1="56.6" x2="29.5" y2="103" />
        </g>
      </g>
    </svg>
  )
}
