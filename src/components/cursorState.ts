export type CursorKind = 'default' | 'wire' | 'pull' | 'drag' | 'card' | 'project' | 'link';

export const cursorState = {
  kind: 'default' as CursorKind,
  label: '',
  set(kind: CursorKind, label = '') {
    this.kind = kind;
    this.label = label;
  },
};
