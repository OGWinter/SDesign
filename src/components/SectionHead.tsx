import type { ReactNode } from 'react';

interface Props {
  index: string;
  label: string;
  title?: ReactNode;
  note?: ReactNode;
  id: string;
}

export function SectionHead({ index, label, title, note, id }: Props) {
  return (
    <header className="section-head">
      <div className="section-head__row" data-reveal>
        <span className="section-head__node" data-wire-node aria-hidden="true" />
        <p className="eyebrow section-head__eyebrow">
          {index} — {label}
        </p>
      </div>
      {title && (
        <h2 className="section-title" id={`${id}-title`} data-reveal style={{ ['--d' as string]: '0.08s' }}>
          {title}
        </h2>
      )}
      {note && (
        <p className="section-note" data-reveal style={{ ['--d' as string]: '0.16s' }}>
          {note}
        </p>
      )}
    </header>
  );
}
