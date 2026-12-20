// Simple product mockups drawn in SVG, used as stand-ins until real project images are added.
const B = '#251FB3', N = '#0B1040', P = '#E8ECFF', W = '#ffffff'

const covers = {
  box: (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="600" fill={B} />
      <circle cx="640" cy="120" r="180" fill="#2C27C8" />
      <ellipse cx="400" cy="520" rx="230" ry="26" fill="#1A1690" />
      <path d="M260 190 L400 150 L540 190 L400 230Z" fill="#3F3AE0" />
      <path d="M260 190 L400 230 L400 520 L260 480Z" fill={W} />
      <path d="M540 190 L400 230 L400 520 L540 480Z" fill="#D9DEFF" />
      <path d="M285 330 l35 -45 l25 30 l20 -20 l30 40" fill="none" stroke={B} strokeWidth="5" strokeLinejoin="round" />
      <text x="330" y="400" textAnchor="middle" fontFamily="Geist, sans-serif" fontWeight="700" fontSize="22" fill={B} transform="skewY(16) translate(0 -95)">ARANYA</text>
      <rect x="290" y="420" width="80" height="4" fill={B} transform="skewY(16) translate(0 -95)" />
    </svg>
  ),
  cards: (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="600" fill={P} />
      {Array.from({ length: 16 }, (_, i) => <line key={i} x1="0" x2="800" y1={i * 40} y2={i * 40} stroke="#D6DCFF" />)}
      <g transform="rotate(-8 330 300)">
        <rect x="170" y="150" width="320" height="400" rx="6" fill={W} />
        <rect x="200" y="190" width="120" height="10" fill={B} /><rect x="200" y="210" width="80" height="6" fill="#B9C0F5" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x="200" y={270 + i * 22} width={220 - (i % 3) * 40} height="5" fill="#E1E5FB" />)}
      </g>
      <g transform="rotate(10 560 330)">
        <rect x="430" y="250" width="280" height="170" rx="8" fill={B} />
        <text x="460" y="345" fontFamily="Geist, sans-serif" fontWeight="700" fontSize="40" fill={W}>kalam</text>
        <rect x="460" y="365" width="60" height="4" fill="#8F95FF" />
      </g>
      <g transform="rotate(-4 560 470)">
        <rect x="470" y="400" width="250" height="150" rx="8" fill={W} />
        <rect x="495" y="430" width="90" height="8" fill={B} /><rect x="495" y="450" width="60" height="5" fill="#B9C0F5" />
      </g>
    </svg>
  ),
  pouch: (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="600" fill={N} />
      <circle cx="150" cy="480" r="220" fill="#141A5C" />
      <ellipse cx="400" cy="530" rx="170" ry="20" fill="#05082A" />
      <path d="M290 140 h220 l-10 40 l25 340 h-250 l25 -340z" fill={W} />
      <path d="M290 140 h220 l-10 40 h-200z" fill="#D9DEFF" />
      <path d="M500 180 l25 340 h-30 l-20 -340z" fill="#000" opacity=".08" />
      <circle cx="400" cy="300" r="56" fill={B} />
      <path d="M372 312 q28 -60 56 0" fill="none" stroke={W} strokeWidth="6" strokeLinecap="round" />
      <text x="400" y="410" textAnchor="middle" fontFamily="Geist, sans-serif" fontWeight="700" fontSize="34" fill={N}>VEDA</text>
      <text x="400" y="438" textAnchor="middle" fontFamily="Geist, sans-serif" fontSize="13" letterSpacing="4" fill={B}>ARAKU VALLEY</text>
    </svg>
  ),
  bottle: (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="600" fill={W} />
      <circle cx="400" cy="300" r="230" fill={P} />
      <ellipse cx="400" cy="520" rx="200" ry="18" fill="#DCE1FA" />
      <rect x="300" y="120" width="70" height="60" rx="8" fill={B} />
      <rect x="280" y="175" width="110" height="345" rx="30" fill={B} />
      <circle cx="335" cy="330" r="30" fill={W} /><circle cx="347" cy="322" r="26" fill={B} />
      <text x="335" y="410" textAnchor="middle" fontFamily="Geist, sans-serif" fontWeight="600" fontSize="22" fill={W}>nila</text>
      <rect x="430" y="380" width="140" height="140" rx="22" fill={W} stroke="#C9CFF5" strokeWidth="3" />
      <rect x="425" y="350" width="150" height="45" rx="12" fill={B} />
      <circle cx="500" cy="455" r="20" fill={B} /><circle cx="508" cy="450" r="17" fill={W} />
    </svg>
  )
}

export default function Cover({ type }) {
  return <div className="cover">{covers[type]}</div>
}
