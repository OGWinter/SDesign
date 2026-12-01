export interface SectionMeta {
  id: string;
  index: string;
  label: string;
  short: string;
}

export const sections: SectionMeta[] = [
  { id: 'about', index: '01', label: 'About', short: 'About' },
  { id: 'work', index: '02', label: 'Work', short: 'Work' },
  { id: 'services', index: '03', label: 'Services', short: 'Services' },
  { id: 'process', index: '04', label: 'Process', short: 'Process' },
  { id: 'contact', index: '05', label: 'Contact', short: 'Contact' },
];
