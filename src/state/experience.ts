import { useSyncExternalStore } from 'react';

/**
 * Deterministic state machine for the entry story.
 * Only moves forward along ALLOWED unless reset (Replay intro).
 */
export type ExperienceState =
  | 'INTRO'
  | 'DISCOVERY'
  | 'PULLING'
  | 'ORGANIZING'
  | 'CARD_REVEAL'
  | 'CARD_FOCUS'
  | 'TRANSITION'
  | 'PORTFOLIO';

const ORDER: ExperienceState[] = [
  'INTRO',
  'DISCOVERY',
  'PULLING',
  'ORGANIZING',
  'CARD_REVEAL',
  'CARD_FOCUS',
  'TRANSITION',
  'PORTFOLIO',
];

const ALLOWED: Record<ExperienceState, ExperienceState[]> = {
  INTRO: ['DISCOVERY', 'ORGANIZING', 'CARD_REVEAL', 'PORTFOLIO'],
  DISCOVERY: ['PULLING', 'ORGANIZING', 'PORTFOLIO'],
  PULLING: ['ORGANIZING', 'PORTFOLIO'],
  ORGANIZING: ['CARD_REVEAL', 'PORTFOLIO'],
  CARD_REVEAL: ['CARD_FOCUS', 'PORTFOLIO'],
  CARD_FOCUS: ['TRANSITION', 'PORTFOLIO'],
  TRANSITION: ['PORTFOLIO'],
  PORTFOLIO: [],
};

let current: ExperienceState = 'INTRO';
const listeners = new Set<() => void>();

export const experience = {
  get: (): ExperienceState => current,
  reached: (s: ExperienceState) => ORDER.indexOf(current) >= ORDER.indexOf(s),
  set(next: ExperienceState) {
    if (next === current || !ALLOWED[current].includes(next)) return;
    current = next;
    listeners.forEach((l) => l());
  },
  reset() {
    current = 'INTRO';
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useExperience(): ExperienceState {
  return useSyncExternalStore(experience.subscribe, experience.get, experience.get);
}
