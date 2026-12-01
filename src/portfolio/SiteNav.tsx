import { useState } from 'react';
import { profile } from '@/data/profile';
import { sections } from '@/data/sections';
import { scrollToTarget } from '@/animations/scroll';
import { sound } from '@/utils/sound';
import { theme, type Theme } from '@/utils/theme';

interface Props {
  active: string;
  pastHero: boolean;
  revealed: boolean;
}

export function SiteNav({ active, pastHero, revealed }: Props) {
  const [soundOn, setSoundOn] = useState(sound.isOn());
  const [mode, setMode] = useState<Theme>(() => theme.get());

  const toggleSound = () => setSoundOn(sound.toggle());
  const toggleTheme = () => setMode(theme.toggle());

  return (
    <header className={`sitenav ${revealed ? 'is-in' : ''} ${pastHero ? 'is-scrolled' : ''}`}>
      <div className="sitenav__start">
        <a
          href="#top"
          className="sitenav__brand"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(0);
          }}
        >
          <span className="sitenav__mono">{profile.mono}</span>
          <span className="sitenav__name">{profile.name}</span>
        </a>

        <button
          type="button"
          className={`sitenav__sound ${soundOn ? 'is-on' : ''}`}
          aria-label={soundOn ? 'Mute sound effects' : 'Enable subtle sound effects'}
          aria-pressed={soundOn}
          onClick={toggleSound}
          title={soundOn ? 'Sound on' : 'Sound off'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            {soundOn ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
              </>
            ) : (
              <path d="m22 9-6 6m0-6 6 6" />
            )}
          </svg>
        </button>

        <button
          type="button"
          className="sitenav__theme"
          aria-label={`Switch to ${mode === 'dark' ? 'light paper' : 'dark studio'} theme`}
          aria-pressed={mode === 'dark'}
          onClick={toggleTheme}
          title={mode === 'dark' ? 'Light Warm Paper theme' : 'Dark Studio theme'}
        >
          {mode === 'dark' ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2m10-10h-2M4 12H2m16.95-7.05-1.41 1.41M6.46 17.54l-1.41 1.41m13.9 0-1.41-1.41M6.46 6.46 5.05 5.05" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </div>

      <nav className="sitenav__links" aria-label="Section navigation">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={active === s.id ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(`#${s.id}`);
            }}
          >
            {s.label}
          </a>
        ))}
      </nav>

      <a
        href="#contact"
        className="sitenav__cta"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget('#contact');
        }}
      >
        Start a brief
      </a>
    </header>
  );
}
