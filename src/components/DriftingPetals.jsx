import { useTheme } from '../context/ThemeContext';

const BIRDS = [
  { top: '15%', delay: '-3s', duration: '24s', flap: '1.15s', size: 42, opacity: 0.72, tone: 'dark' },
  { top: '22%', delay: '-14s', duration: '29s', flap: '1.3s', size: 30, opacity: 0.52, tone: 'dark' },
  { top: '12%', delay: '-19s', duration: '34s', flap: '1.45s', size: 24, opacity: 0.42, tone: 'dark' },
  { top: '34%', delay: '-8s', duration: '26s', flap: '1.05s', size: 38, opacity: 0.85, tone: 'light' },
  { top: '28%', delay: '-22s', duration: '31s', flap: '1.25s', size: 28, opacity: 0.62, tone: 'dark' },
  { top: '52%', delay: '-11s', duration: '27s', flap: '1.1s', size: 34, opacity: 0.78, tone: 'light' },
  { top: '64%', delay: '-5s', duration: '23s', flap: '1.2s', size: 44, opacity: 0.68, tone: 'dark' },
  { top: '44%', delay: '-25s', duration: '36s', flap: '1.4s', size: 26, opacity: 0.48, tone: 'dark' },
];

/**
 * Realistic silhouette birds gliding across the hero sky behind the 3D cards.
 * Animates exclusively via transform and opacity, and disables automatically
 * under prefers-reduced-motion.
 */
export default function DriftingPetals({ active = true }) {
  const { theme } = useTheme();

  if (!active) return null;

  const darkFill = theme === 'blue' ? '#0A1A44' : '#111111';
  const lightFill = theme === 'blue' ? '#FFFFFF' : '#FFFDF9';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden motion-reduce:hidden"
    >
      {BIRDS.map((bird, idx) => {
        const fillColor = bird.tone === 'light' ? lightFill : darkFill;
        const height = Math.round(bird.size * 0.65);

        return (
          <div
            key={idx}
            className="bird-glide absolute left-0"
            style={{
              top: bird.top,
              width: `${bird.size}px`,
              height: `${height}px`,
              animationDuration: bird.duration,
              animationDelay: bird.delay,
              '--bird-opacity': bird.opacity,
            }}
          >
            <svg
              viewBox="0 0 64 42"
              fill="none"
              className="h-full w-full overflow-visible"
            >
              {/* Far wing (slightly muted for natural depth) */}
              <g
                className="bird-wing-far"
                style={{
                  '--flap-dur': bird.flap,
                  '--flap-delay': `${-(idx * 0.27).toFixed(2)}s`,
                }}
              >
                <path
                  d="M31 24 C27 14 19 8 9 7 C15 11 21 17 26 24 Z"
                  fill={fillColor}
                  opacity="0.72"
                />
              </g>

              {/* Streamlined avian body, tapered tail, and beak */}
              <path
                d="M12 24 C18 22.8 25 21.6 33 21.8 C39 22 44.5 22.8 49 23.6 C51.5 24 53.5 24.4 55 24.8 C52.8 25.3 50.2 25.5 47.8 25.8 C42.5 26.8 35.5 27.4 28.5 26.8 C22 26.2 16 25.6 10 26.2 C11.4 25.2 12.2 24.5 12 24 Z"
                fill={fillColor}
              />

              {/* Near wing with natural elbow sweep and primary tip */}
              <g
                className="bird-wing-near"
                style={{
                  '--flap-dur': bird.flap,
                  '--flap-delay': `${-(idx * 0.27).toFixed(2)}s`,
                }}
              >
                <path
                  d="M34 23.5 C31 12 22 4 7 2 C15 7.5 22 14.5 27.5 23.5 Z"
                  fill={fillColor}
                />
              </g>
            </svg>
          </div>
        );
      })}
    </div>
  );
}
