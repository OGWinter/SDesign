/** Shared handles between the intro and the portfolio. */
export const heroRegistry: {
  photo: HTMLElement | null;
  entry: 'morph' | 'fade';
  pendingHash: string | null;
} = { photo: null, entry: 'morph', pendingHash: null };
