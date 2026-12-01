import { useEffect, useState } from 'react';
import { sections } from '@/data/sections';
import { scrollToTarget } from '@/animations/scroll';
import { cursorState } from './cursorState';

interface Props {
  active: string;
  visible: boolean;
}

const SLOTS = Array.from({ length: 10 }, (_, i) => i);

/**
 * Side margin hardware rails framing desktop viewports:
 * Left = Shakti Studio discipline patch panel linked to sections;
 * Right = Studio scroll progress gauge.
 */
export function StudioRails({ active, visible }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const litCount = Math.max(1, Math.round(progress * SLOTS.length));
  const activeIdx = sections.findIndex((s) => s.id === active);
  const busySlot = activeIdx >= 0 ? Math.min(SLOTS.length - 1, activeIdx * 2 + 1) : 0;

  return (
    <>
      <aside className={`rails rails--left ${visible ? 'is-in' : ''}`} aria-label="Section index rail">
        <div className="rail-panel">
          {sections.map((s) => {
            const on = active === s.id;
            return (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`rail-block ${on ? 'is-on' : ''}`}
                aria-label={s.label}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(`#${s.id}`);
                }}
                onPointerEnter={() => cursorState.set('link')}
                onPointerLeave={() => cursorState.set('default')}
              >
                <span className="rail-block__led" aria-hidden="true" />
                <div className="rail-block__ports" aria-hidden="true">
                  <span />
                  <span />
                </div>
                <span className="rail-block__label">{s.short}</span>
              </a>
            );
          })}
        </div>
      </aside>

      <aside className={`rails rails--right ${visible ? 'is-in' : ''}`} aria-hidden="true">
        <div className="rail-rack">
          <div className="rail-bundle">
            <i />
            <i />
            <i />
          </div>
          <div className="rail-rack__head">SD</div>
          {SLOTS.map((i) => {
            const isOn = i < litCount;
            const isBusy = i === busySlot;
            return (
              <div key={i} className={`rail-unit ${isOn ? 'is-on' : ''} ${isBusy ? 'is-busy' : ''}`}>
                <i />
                <i />
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
