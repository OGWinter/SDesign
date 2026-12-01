import { engineRegistry } from '@/experience/engineRegistry';

export type Theme = 'light' | 'dark';

const KEY = 'shakti-theme';
const META_BG: Record<Theme, string> = { light: '#F4F1EA', dark: '#121620' };

export const theme = {
  get(): Theme {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  },
  set(t: Theme) {
    if (t === 'dark') document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = META_BG[t];
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* ignore storage errors */
    }
    engineRegistry.current?.wake();
  },
  toggle(): Theme {
    const next: Theme = this.get() === 'dark' ? 'light' : 'dark';
    this.set(next);
    return next;
  },
};
