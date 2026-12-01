import type { IntroEngine } from './intro/IntroEngine';

/**
 * The intro engine outlives the intro (its threads become the hero background),
 * so portfolio components reach it through this registry without prop drilling.
 */
export const engineRegistry: { current: IntroEngine | null } = { current: null };
