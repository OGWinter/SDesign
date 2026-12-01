import { useCallback, useEffect, useRef, useState } from 'react';
import { incident, pick } from '@/data/studioIncident';
import { StudioCharacter } from '@/experience/intro/StudioCharacter';
import { cursorState } from './cursorState';

export const NAV_EVENT = 'shakti:nav';

interface Props {
  pose: 'sit' | 'stand';
  activeSection?: string;
  visible: boolean;
  pointAt?: HTMLElement | null;
  className?: string;
}

const CW = 96;
const CH = 112;

export function StudioCompanion({ pose, activeSection = '', visible, pointAt, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const charRef = useRef<StudioCharacter | null>(null);
  const [line, setLine] = useState('');
  const timerRef = useRef(0);
  const sipTimer = useRef(0);
  const lastSection = useRef('');

  const say = useCallback((text: string, ms = 3200) => {
    setLine(text);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setLine(''), ms);
  }, []);

  const wave = useCallback(() => {
    const ch = charRef.current;
    if (!ch) return;
    ch.waveTarget = 1;
    window.setTimeout(() => {
      if (charRef.current === ch) ch.waveTarget = 0;
    }, 1200);
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = CW * dpr;
    c.height = CH * dpr;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ch = new StudioCharacter(CW * 0.56, pose === 'sit' ? CH - 24 : CH - 6, pose === 'sit' ? 76 : 84);
    ch.sitting = pose === 'sit';
    ch.facing = -1;
    ch.mug = 'hand';
    ch.mugHand = 1;
    charRef.current = ch;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (pose === 'sit' && pointAt) {
        const cr = c.getBoundingClientRect();
        const pr = pointAt.getBoundingClientRect();
        if (cr.width > 0 && pr.width > 0) {
          ch.pointAtPt = { x: pr.left + pr.width / 2 - cr.left, y: pr.top + pr.height / 2 - cr.top };
          ch.pointTarget = 0.85;
        }
      }

      ch.update(dt);
      ctx.clearRect(0, 0, CW, CH);
      ch.draw(ctx);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect();
      ch.look = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const scheduleSip = () => {
      sipTimer.current = window.setTimeout(() => {
        if (!charRef.current) return;
        charRef.current.sipTarget = 1;
        window.setTimeout(() => {
          if (charRef.current) charRef.current.sipTarget = 0;
        }, 1600);
        scheduleSip();
      }, 4500 + Math.random() * 5500);
    };
    scheduleSip();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.clearTimeout(sipTimer.current);
      window.clearTimeout(timerRef.current);
      charRef.current = null;
    };
  }, [pose, pointAt]);

  useEffect(() => {
    if (!visible) return;
    if (pose === 'sit') {
      const id = window.setTimeout(() => say(pick(incident.calm.heroOpen), 2800), 1000);
      return () => window.clearTimeout(id);
    }
  }, [visible, pose, say]);

  useEffect(() => {
    if (pose !== 'stand' || !visible || !activeSection || activeSection === lastSection.current) return;
    lastSection.current = activeSection;
    const pool = incident.calm.hover[activeSection];
    if (pool) say(pick(pool), 2800);
  }, [activeSection, pose, visible, say]);

  useEffect(() => {
    if (pose !== 'sit') return;
    const onNav = (e: Event) => {
      const detail = (e as CustomEvent<{ pulling?: boolean }>).detail;
      if (detail?.pulling) say(pick(incident.calm.navPull), 1800);
    };
    window.addEventListener(NAV_EVENT, onNav);
    return () => window.removeEventListener(NAV_EVENT, onNav);
  }, [pose, say]);

  return (
    <div
      className={`${pose === 'sit' ? 'hero__dev' : 'dev-companion'} ${visible ? 'is-in' : ''} ${
        line ? 'has-line' : ''
      } ${className}`}
    >
      <p className={`dev-bubble ${line ? 'is-on' : ''}`} role="status" aria-live="polite">
        {line}
      </p>
      <canvas
        ref={canvasRef}
        className="dev-canvas"
        style={{ width: CW, height: CH }}
        role="img"
        aria-label={`Shakti studio character calmly sipping coffee ${
          pose === 'sit' ? 'perched on the hero frame' : 'by the margin rail'
        }`}
        onPointerEnter={() => {
          cursorState.set('link', 'HI');
          wave();
        }}
        onPointerLeave={() => cursorState.set('default')}
        onClick={() => {
          wave();
          say(pick(incident.calm.click));
        }}
      />
    </div>
  );
}
