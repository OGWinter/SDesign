import { useEffect, useState } from 'react';
import { profile } from '@/data/profile';

export type PhotoStatus = 'loading' | 'ok' | 'missing';

let status: PhotoStatus = profile.photo ? 'loading' : 'missing';
let started = false;
const listeners = new Set<(s: PhotoStatus) => void>();

function preload() {
  if (typeof window === 'undefined' || started) return;
  started = true;
  if (!profile.photo) {
    set('missing');
    return;
  }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => set(img.naturalWidth > 0 ? 'ok' : 'missing');
  img.onerror = () => set('missing');
  img.src = profile.photo;
}

function set(s: PhotoStatus) {
  status = s;
  listeners.forEach((l) => l(s));
}

export function usePhoto(): PhotoStatus {
  const [s, setS] = useState(status);
  useEffect(() => {
    listeners.add(setS);
    preload();
    setS(status);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  return s;
}
