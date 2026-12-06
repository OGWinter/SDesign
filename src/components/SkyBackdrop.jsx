import { HAS_OPTIONAL_SKY_IMAGE, SKY_THEMES } from '../config';
import { useTheme } from '../context/ThemeContext';

/**
 * Hero sky backdrop. Uses /public/sky.webp if present at build/dev start;
 * otherwise builds layered theme-aware gradients and blurred cloud shapes
 * with a GPU opacity crossfade when switching palettes.
 */
export default function SkyBackdrop({ className = '' }) {
  const { theme, skyTheme } = useTheme();

  if (HAS_OPTIONAL_SKY_IMAGE) {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        <img
          src={skyTheme.optionalImage}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Blue & White Daytime Sky Layer */}
      <div
        className="absolute inset-0 transition-opacity duration-500 ease-out"
        style={{
          opacity: theme === 'blue' ? 1 : 0,
          background: `linear-gradient(180deg, ${SKY_THEMES.blue.top} 0%, ${SKY_THEMES.blue.mid} 52%, ${SKY_THEMES.blue.bottom} 100%)`,
        }}
      />

      {/* Warm Editorial Blue-to-Peach Sky Layer */}
      <div
        className="absolute inset-0 transition-opacity duration-500 ease-out"
        style={{
          opacity: theme === 'warm' ? 1 : 0,
          background: `linear-gradient(180deg, ${SKY_THEMES.warm.top} 0%, ${SKY_THEMES.warm.mid} 52%, ${SKY_THEMES.warm.bottom} 100%)`,
        }}
      />

      {/* Soft Cloud Layers */}
      <div
        className="absolute -top-16 left-[12%] h-64 w-[28rem] rounded-full opacity-50 blur-3xl transition-colors duration-500"
        style={{ backgroundColor: skyTheme.cloud }}
      />
      <div
        className="absolute top-[18%] right-[8%] h-72 w-[30rem] rounded-full opacity-55 blur-3xl transition-colors duration-500"
        style={{ backgroundColor: skyTheme.cloud }}
      />
      <div
        className="absolute bottom-2 left-[28%] h-52 w-[36rem] rounded-full opacity-55 blur-3xl transition-colors duration-500"
        style={{ backgroundColor: skyTheme.cloud }}
      />
    </div>
  );
}
