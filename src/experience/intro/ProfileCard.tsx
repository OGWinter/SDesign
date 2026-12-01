import { forwardRef, useRef, type PointerEvent as PE } from 'react';
import { cursorState } from '@/components/cursorState';
import { Portrait } from '@/components/Portrait';
import { profile } from '@/data/profile';
import { incident } from '@/data/studioIncident';

interface Props {
  interactive: boolean;
  cueVisible: boolean;
  onOpen: () => void;
  onDragStart: (e: PE) => void;
  onHover: (hovering: boolean) => void;
}

export const ProfileCard = forwardRef<HTMLDivElement, Props>(function ProfileCard(
  { interactive, cueVisible, onOpen, onDragStart, onHover },
  ref,
) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const onMove = (e: PE) => {
    if (!interactive || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (tiltRef.current) {
      tiltRef.current.style.transform = `perspective(900px) rotateX(${(-ny * 5.5).toFixed(2)}deg) rotateY(${(nx * 6.5).toFixed(2)}deg)`;
    }
    if (bodyRef.current) {
      bodyRef.current.style.setProperty('--gx', `${((nx * 0.5 + 0.5) * 100).toFixed(1)}%`);
      bodyRef.current.style.setProperty('--gy', `${((ny * 0.5 + 0.5) * 100).toFixed(1)}%`);
    }
  };

  const resetTilt = () => {
    if (tiltRef.current) tiltRef.current.style.transform = '';
  };

  return (
    <div
      ref={ref}
      className={`pcard ${interactive ? 'is-interactive' : ''}`}
      aria-hidden={!interactive}
      onPointerEnter={() => {
        onHover(true);
        if (interactive) cursorState.set('card', 'OPEN');
      }}
      onPointerLeave={() => {
        onHover(false);
        resetTilt();
        if (interactive) cursorState.set('default');
      }}
      onPointerMove={onMove}
      onPointerDown={(e) => {
        if (!interactive || (e.target as HTMLElement).closest('button')) return;
        onDragStart(e);
      }}
    >
      <div className={`intro-cue ${cueVisible ? 'is-on' : ''}`}>{incident.cardCue}</div>

      <svg className="pcard__clip" width="28" height="32" viewBox="0 0 28 32" aria-hidden="true">
        <path d="M9 2h10v7H9z" fill="#161513" />
        <rect x="6" y="7" width="16" height="19" rx="3" fill="#2d3138" stroke="#161513" strokeWidth="1.4" />
        <circle cx="14" cy="14" r="3.2" fill="#e8452c" />
        <path d="M11 24h6v6h-6z" fill="#161513" />
      </svg>

      <div ref={tiltRef} className="pcard__tilt">
        <div ref={bodyRef} className="pcard__body">
          <div className="pcard__sheen" />
          <div className="pcard__access" aria-hidden="true">
            {incident.cardAccess}
          </div>

          <div className="pcard__badge">
            <span>{incident.cardBadgeLeft}</span>
            <span className="pcard__ok">● {incident.cardBadgeRight}</span>
          </div>

          <div className="pcard__photo" data-card-photo>
            <Portrait variant="card" eager />
          </div>

          <div className="pcard__meta">
            <h2 className="pcard__name">{profile.name}</h2>
            <p className="pcard__role">{profile.role}</p>
          </div>

          <div className="pcard__row">
            <div className="pcard__disciplines" aria-hidden="true">
              <span>Brand</span>
              <span>Identity</span>
              <span>Social</span>
            </div>
            <span className="pcard__go" aria-hidden="true">
              →
            </span>
          </div>

          <button
            type="button"
            className="pcard__open"
            disabled={!interactive}
            tabIndex={interactive ? 0 : -1}
            aria-label={`Open ${profile.name} portfolio`}
            onClick={onOpen}
          />
        </div>
      </div>
    </div>
  );
});
