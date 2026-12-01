import { useRef, type PointerEvent as PE } from 'react';
import gsap from 'gsap';
import { sections } from '@/data/sections';
import { scrollToTarget } from '@/animations/scroll';
import { engineRegistry } from '@/experience/engineRegistry';
import { sound } from '@/utils/sound';
import { clamp } from '@/utils/math';
import { cursorState } from './cursorState';
import { NAV_EVENT } from './StudioCompanion';

const ARM_DIST = 54;
const MAX_PULL = 86;

export function WireNavigation({ onPullChange }: { onPullChange?: () => void }) {
  const dragRef = useRef<{
    index: number;
    el: HTMLAnchorElement;
    startX: number;
    startY: number;
    dx: number;
    dy: number;
    armed: boolean;
    moved: boolean;
  } | null>(null);

  const highlight = (index: number | null) => engineRegistry.current?.highlightNav(index);

  const onDown = (index: number, e: PE<HTMLAnchorElement>) => {
    if (e.button > 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    gsap.killTweensOf(el);
    dragRef.current = {
      index,
      el,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      armed: false,
      moved: false,
    };
    el.classList.add('is-pulled');
    cursorState.set('drag', 'PULL');
    highlight(index);
  };

  const onMove = (e: PE<HTMLAnchorElement>) => {
    const d = dragRef.current;
    if (!d || d.el !== e.currentTarget) return;
    const rx = e.clientX - d.startX;
    const ry = e.clientY - d.startY;
    const dist = Math.hypot(rx, ry);
    if (dist > 6) d.moved = true;
    const dampDist = Math.min(MAX_PULL, dist * 0.72);
    const scale = dist > 0 ? dampDist / dist : 0;
    d.dx = rx * scale;
    d.dy = ry * scale;
    d.el.style.transform = `translate3d(${d.dx.toFixed(1)}px, ${d.dy.toFixed(1)}px, 0)`;
    d.el.style.setProperty('--tension', clamp(dampDist / MAX_PULL).toFixed(2));
    onPullChange?.();

    const wasArmed = d.armed;
    d.armed = dampDist >= ARM_DIST;
    d.el.classList.toggle('is-armed', d.armed);
    if (d.armed && !wasArmed) {
      sound.pluck(0.7);
      window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: { pulling: true } }));
    }
  };

  const endPull = (targetId: string, e: PE<HTMLAnchorElement>) => {
    const d = dragRef.current;
    if (!d || d.el !== e.currentTarget) return;
    const { el, armed, moved } = d;
    dragRef.current = null;
    el.classList.remove('is-pulled', 'is-armed');
    el.style.setProperty('--tension', '0');
    cursorState.set('default');
    highlight(null);

    if (armed) {
      sound.plug();
      scrollToTarget(`#${targetId}`);
    } else if (!moved) {
      scrollToTarget(`#${targetId}`);
    }

    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.75,
      ease: 'elastic.out(1, 0.4)',
      clearProps: 'transform',
      onUpdate: onPullChange,
    });
  };

  return (
    <nav className="wire-nav hero__fade" aria-label="Primary portfolio sections" style={{ ['--i' as string]: 4 }}>
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="wire-nav__item"
              data-port={i}
              onClick={(e) => e.preventDefault()}
              onPointerDown={(e) => onDown(i, e)}
              onPointerMove={onMove}
              onPointerUp={(e) => endPull(s.id, e)}
              onPointerCancel={(e) => endPull(s.id, e)}
              onPointerEnter={() => {
                if (!dragRef.current) {
                  cursorState.set('pull', 'PULL');
                  highlight(i);
                }
              }}
              onPointerLeave={() => {
                if (!dragRef.current) {
                  cursorState.set('default');
                  highlight(null);
                }
              }}
              onFocus={() => highlight(i)}
              onBlur={() => highlight(null)}
            >
              <span className="wire-nav__port" aria-hidden="true" />
              <span className="wire-nav__idx">{s.index}</span>
              <span className="wire-nav__label wire-nav__full">{s.label}</span>
              <span className="wire-nav__label wire-nav__short">{s.short}</span>
              <span className="wire-nav__go" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
