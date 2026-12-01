export type MotionPreference = 'full' | 'reduced';

const MOTION_STORAGE_KEY = 'shakti:motion';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function getMotionState(): MotionPreference {
  const attr = document.documentElement.dataset.motion;
  if (attr === 'reduced' || attr === 'full') return attr;
  const stored = readStorage(MOTION_STORAGE_KEY);
  if (stored === 'reduced' || stored === 'full') return stored;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
}

export function syncMotionControls(mode: MotionPreference): void {
  document.documentElement.dataset.motion = mode;
  const isPaused = mode === 'reduced';

  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isPaused));
  });
}

export function setMotionState(mode: MotionPreference, persist = true): void {
  if (persist) {
    writeStorage(MOTION_STORAGE_KEY, mode);
  }
  syncMotionControls(mode);
  window.dispatchEvent(new CustomEvent('shakti:motion-change', { detail: { mode } }));
}

export function initGlobalState(): void {
  syncMotionControls(getMotionState());

  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next: MotionPreference = getMotionState() === 'reduced' ? 'full' : 'reduced';
      setMotionState(next, true);
    });
  });

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mediaQuery.addEventListener('change', (event) => {
    if (!readStorage(MOTION_STORAGE_KEY)) {
      setMotionState(event.matches ? 'reduced' : 'full', false);
    }
  });
}

initGlobalState();
