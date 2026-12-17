import { useLocation, useNavigate } from 'react-router-dom';
import {
  BG_COLORS,
  ENABLE_BG_COLOR_TOGGLE,
  ENABLE_LOADER_TOGGLE,
  ENABLE_NAV_LINKS_TOGGLE,
  ENABLE_THEME_TOGGLE,
  SKY_THEMES,
} from '../config';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ hiddenForLoader = false }) {
  const {
    theme,
    toggleTheme,
    bgColor,
    setBgColor,
    cycleBgColor,
    showNavLinks,
    toggleNavLinks,
    loaderVariant,
    playLoaderVariant,
  } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (
    !ENABLE_THEME_TOGGLE &&
    !ENABLE_LOADER_TOGGLE &&
    !ENABLE_BG_COLOR_TOGGLE &&
    !ENABLE_NAV_LINKS_TOGGLE
  ) {
    return null;
  }

  const nextTheme = theme === 'blue' ? 'warm' : 'blue';
  const currentMeta = SKY_THEMES[theme];
  const activeBgMeta = BG_COLORS.find((option) => option.id === bgColor) || BG_COLORS[0];
  const activeBgHex = activeBgMeta.hex ?? (theme === 'blue' ? '#FFFFFF' : '#FAFAF8');

  const handleLoaderPick = (variant) => {
    window.scrollTo(0, 0);
    if (pathname !== '/') {
      navigate('/');
    }
    playLoaderVariant(variant);
  };

  return (
    <div
      aria-hidden={hiddenForLoader}
      className={[
        'fixed bottom-3 left-3 right-3 z-50 flex flex-wrap items-center justify-end gap-2 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-4 sm:left-auto sm:right-4',
        hiddenForLoader
          ? 'pointer-events-none opacity-0 translate-y-3'
          : 'opacity-100 translate-y-0',
      ].join(' ')}
    >
      {ENABLE_NAV_LINKS_TOGGLE && (
        <button
          type="button"
          tabIndex={hiddenForLoader ? -1 : undefined}
          aria-pressed={showNavLinks}
          onClick={toggleNavLinks}
          aria-label={`${showNavLinks ? 'Hide' : 'Show'} top navigation links`}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-bg/95 px-3 py-1.5 text-xs text-ink shadow-sm backdrop-blur-md transition-transform hover:scale-[1.02] active:scale-[0.98] sm:px-3.5 sm:py-2"
        >
          <span
            aria-hidden="true"
            className={[
              'inline-block h-2 w-2 rounded-full transition-colors',
              showNavLinks ? 'bg-accent' : 'bg-muted/40',
            ].join(' ')}
          />
          <span className="label-mono text-[10px]">
            Nav: {showNavLinks ? 'Shown' : 'Hidden'}
          </span>
        </button>
      )}

      {ENABLE_LOADER_TOGGLE && (
        <div
          role="group"
          aria-label="Loader variant preview switcher"
          className="flex items-center gap-0.5 rounded-full border border-hairline bg-bg/95 p-1 shadow-sm backdrop-blur-md"
        >
          <span className="label-mono hidden px-2 text-[10px] text-muted sm:inline">
            Loader
          </span>
          {['arch', 'ring'].map((variant) => {
            const active = loaderVariant === variant;
            return (
              <button
                key={variant}
                type="button"
                tabIndex={hiddenForLoader ? -1 : undefined}
                aria-pressed={active}
                aria-label={`Play ${variant} loader animation`}
                onClick={() => handleLoaderPick(variant)}
                className={[
                  'label-mono cursor-pointer rounded-full px-2.5 py-1 text-[10px] transition-colors',
                  active
                    ? 'bg-chip-active-bg text-chip-active-text'
                    : 'text-ink hover:bg-chip-bg',
                ].join(' ')}
              >
                {variant}
              </button>
            );
          })}
        </div>
      )}

      {ENABLE_BG_COLOR_TOGGLE && (
        <div
          role="group"
          aria-label="Background color preview switcher"
          className="flex items-center gap-1.5 rounded-full border border-hairline bg-bg/95 p-1 shadow-sm backdrop-blur-md"
        >
          <button
            type="button"
            tabIndex={hiddenForLoader ? -1 : undefined}
            onClick={cycleBgColor}
            aria-label={`Toggle background color. Current: ${activeBgMeta.label} (${activeBgHex})`}
            className="label-mono flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[10px] text-ink transition-colors hover:bg-chip-bg"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full border border-ink/25"
              style={{ backgroundColor: activeBgHex }}
            />
            <span>Bg: {activeBgHex}</span>
          </button>
          <div className="flex items-center gap-1 pr-1.5">
            {BG_COLORS.filter((option) => option.id !== 'default').map((option) => {
              const isActive =
                bgColor === option.id ||
                (bgColor === 'default' &&
                  ((theme === 'blue' && option.id === 'white') ||
                    (theme === 'warm' && option.id === 'ivory')));
              return (
                <button
                  key={option.id}
                  type="button"
                  tabIndex={hiddenForLoader ? -1 : undefined}
                  aria-pressed={isActive}
                  aria-label={`Set background color to ${option.label} (${option.hex})`}
                  title={`${option.label} (${option.hex})`}
                  onClick={() => setBgColor(bgColor === option.id ? 'default' : option.id)}
                  className={[
                    'h-4 w-4 cursor-pointer rounded-full border transition-transform hover:scale-110',
                    isActive
                      ? 'scale-110 border-ink ring-2 ring-ink/30'
                      : 'border-ink/25',
                  ].join(' ')}
                  style={{ backgroundColor: option.hex }}
                />
              );
            })}
          </div>
        </div>
      )}

      {ENABLE_THEME_TOGGLE && (
        <button
          type="button"
          tabIndex={hiddenForLoader ? -1 : undefined}
          onClick={toggleTheme}
          aria-label={`Switch theme to ${SKY_THEMES[nextTheme].label}. Currently ${currentMeta.label}`}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-bg/95 px-3 py-1.5 text-xs text-ink shadow-sm backdrop-blur-md transition-transform hover:scale-[1.02] active:scale-[0.98] sm:gap-2.5 sm:px-3.5 sm:py-2"
        >
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 rounded-full border border-hairline"
            style={{
              background:
                theme === 'blue'
                  ? 'linear-gradient(135deg, #4C8DF6, #1D4ED8)'
                  : 'linear-gradient(135deg, #7DB3FF, #FFD9B8)',
            }}
          />
          <span className="label-mono text-[10px]">
            Palette: {currentMeta.label}
          </span>
        </button>
      )}
    </div>
  );
}
