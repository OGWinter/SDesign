import { useEffect, useRef } from 'react';
import { clamp, damp, lerp, splineResample, type Pt } from '@/utils/math';
import { cursorState, type CursorKind } from './cursorState';

const SIZE: Record<CursorKind, number> = {
  default: 22,
  wire: 34,
  pull: 46,
  drag: 20,
  card: 64,
  project: 72,
  link: 42,
};

/** How long a swept stroke lingers in screen space before dissolving along its path. */
const TRAIL_MS = 380;
/** Uniform arc-length spline samples used for razor-smooth calligraphic tapering. */
const RESAMPLE_N = 64;

interface Sample extends Pt {
  t: number;
}

/**
 * Custom pointer with a high-frequency coalesced-event Catmull-Rom calligraphic
 * Shakti Vermilion trail + interactive ring state labels (PULL, GRAB, OPEN, VIEW).
 */
export function Cursor() {
  const trailCanvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('has-cursor');

    const canvas = trailCanvas.current!;
    const ctx = canvas.getContext('2d')!;
    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let x = -100;
    let y = -100;
    let hx = -100;
    let hy = -100;
    let rx = x;
    let ry = y;
    let size = SIZE.default;
    let clickPulse = 0;
    let speedSmooth = 0;
    let last = performance.now();
    let raf = 0;
    let lastKind: CursorKind | null = null;
    let lastLabel = '';
    let visible = false;
    let hadTrail = false;

    const history: Sample[] = [];
    const spineBuf = new Float32Array(RESAMPLE_N * 2);

    const pushSample = (sx: number, sy: number, st: number) => {
      const n = history.length;
      if (n === 0 || Math.hypot(sx - history[n - 1].x, sy - history[n - 1].y) >= 3) {
        history.push({ x: sx, y: sy, t: st });
        if (history.length > 140) history.shift();
      }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      const events = e.getCoalescedEvents?.();

      if (!visible) {
        visible = true;
        x = e.clientX;
        y = e.clientY;
        hx = x;
        hy = y;
        rx = x;
        ry = y;
        history.length = 0;
        history.push({ x, y, t: now });
        dot.current!.style.opacity = '1';
        ring.current!.style.opacity = '1';
      } else if (!reducedMotion && events && events.length > 0) {
        const count = events.length;
        for (let i = 0; i < count; i++) {
          const ev = events[i];
          const tSample = now - ((count - 1 - i) / count) * 12;
          pushSample(ev.clientX, ev.clientY, tSample);
        }
        x = e.clientX;
        y = e.clientY;
      } else {
        x = e.clientX;
        y = e.clientY;
        if (!reducedMotion) pushSample(x, y, now);
      }

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button');
      if (cursorState.kind === 'default' && interactive) cursorState.set('link');
      else if (cursorState.kind === 'link' && !interactive) cursorState.set('default');
    };

    const leave = () => {
      visible = false;
      dot.current!.style.opacity = '0';
      ring.current!.style.opacity = '0';
    };
    const down = () => {
      clickPulse = 1;
      ring.current?.classList.add('is-down');
    };
    const up = () => ring.current?.classList.remove('is-down');

    const drawRibbon = (now: number) => {
      if (reducedMotion) return;

      const cutoff = now - TRAIL_MS;
      let firstExpired: Sample | null = null;
      while (history.length > 0 && history[0].t < cutoff) {
        firstExpired = history.shift()!;
      }

      // Build ordered control path from surviving tail -> live head
      const ctrl: Pt[] = [];
      if (history.length > 0) {
        if (firstExpired) {
          const next = history[0];
          const span = Math.max(1, next.t - firstExpired.t);
          const f = clamp((cutoff - firstExpired.t) / span);
          ctrl.push({ x: lerp(firstExpired.x, next.x, f), y: lerp(firstExpired.y, next.y, f) });
        }
        for (let i = 0; i < history.length; i++) {
          ctrl.push(history[i]);
        }
      }

      if (visible) {
        const tail = ctrl[ctrl.length - 1];
        if (!tail || Math.hypot(hx - tail.x, hy - tail.y) >= 0.6) {
          ctrl.push({ x: hx, y: hy });
        }
      }

      if (ctrl.length < 2) {
        if (hadTrail) {
          ctx.clearRect(0, 0, W, H);
          hadTrail = false;
        }
        return;
      }

      // Measure chord length so tiny jitter never triggers rendering
      let pathLen = 0;
      for (let i = 1; i < ctrl.length; i++) {
        pathLen += Math.hypot(ctrl[i].x - ctrl[i - 1].x, ctrl[i].y - ctrl[i - 1].y);
      }
      if (pathLen < 2.5) {
        if (hadTrail) {
          ctx.clearRect(0, 0, W, H);
          hadTrail = false;
        }
        return;
      }

      hadTrail = true;
      ctx.clearRect(0, 0, W, H);

      // Resample Catmull-Rom curve evenly along arc length (tail at 0 -> head at RESAMPLE_N - 1)
      const pts = splineResample(ctrl, RESAMPLE_N, spineBuf);

      const isDarkBackdrop =
        document.documentElement.dataset.theme === 'dark' ||
        document.documentElement.classList.contains('is-night');

      const coreColor = isDarkBackdrop ? '#FF531E' : '#E8452C';
      const glowColor = isDarkBackdrop ? 'rgba(255, 83, 30, 0.22)' : 'rgba(232, 69, 44, 0.14)';
      const headWidth = clamp(4.2 + speedSmooth * 0.0012 + clickPulse * 1.6, 4.0, 6.4);
      const lengthAlpha = clamp((pathLen - 2.5) / 28, 0.15, 1);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pass 1: Single-fill tapered outer bloom polygon (zero overlap beads)
      ctx.fillStyle = glowColor;
      ctx.globalAlpha = lengthAlpha;
      const leftPts: number[] = [];
      const rightPts: number[] = [];
      for (let i = 0; i < RESAMPLE_N; i++) {
        const px = pts[i * 2];
        const py = pts[i * 2 + 1];
        const prevI = Math.max(0, i - 1);
        const nextI = Math.min(RESAMPLE_N - 1, i + 1);
        const tx = pts[nextI * 2] - pts[prevI * 2];
        const ty = pts[nextI * 2 + 1] - pts[prevI * 2 + 1];
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        const u = i / (RESAMPLE_N - 1);
        const hw = lerp(0.25, headWidth * 1.15, Math.pow(u, 1.35));
        leftPts.push(px + nx * hw, py + ny * hw);
        rightPts.push(px - nx * hw, py - ny * hw);
      }
      ctx.beginPath();
      ctx.moveTo(leftPts[0], leftPts[1]);
      for (let i = 1; i < RESAMPLE_N; i++) ctx.lineTo(leftPts[i * 2], leftPts[i * 2 + 1]);
      const lastIdx = (RESAMPLE_N - 1) * 2;
      const prevIdx = (RESAMPLE_N - 2) * 2;
      const hxPt = pts[lastIdx];
      const hyPt = pts[lastIdx + 1];
      const headAngle = Math.atan2(hyPt - pts[prevIdx + 1], hxPt - pts[prevIdx]);
      ctx.arc(hxPt, hyPt, headWidth * 1.15, headAngle + Math.PI / 2, headAngle - Math.PI / 2, true);
      for (let i = RESAMPLE_N - 1; i >= 0; i--) ctx.lineTo(rightPts[i * 2], rightPts[i * 2 + 1]);
      ctx.closePath();
      ctx.fill();

      // Pass 2: Solid opaque Shakti Vermilion blade tapering cleanly to needle point
      ctx.strokeStyle = coreColor;
      ctx.globalAlpha = lengthAlpha;
      for (let i = 1; i < RESAMPLE_N; i++) {
        const u = i / (RESAMPLE_N - 1);
        const w = lerp(0.15, headWidth, Math.pow(u, 1.35));
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(pts[(i - 1) * 2], pts[(i - 1) * 2 + 1]);
        ctx.lineTo(pts[i * 2], pts[i * 2 + 1]);
        ctx.stroke();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const prevHx = hx;
      const prevHy = hy;
      hx = damp(hx, x, 54, dt);
      hy = damp(hy, y, 54, dt);
      const instSpeed = Math.hypot(hx - prevHx, hy - prevHy) / dt;
      speedSmooth = damp(speedSmooth, instSpeed, 10, dt);
      clickPulse = damp(clickPulse, 0, 14, dt);

      rx = damp(rx, x, 22, dt);
      ry = damp(ry, y, 22, dt);
      const kind = cursorState.kind;
      size = damp(size, SIZE[kind], 14, dt);

      dot.current!.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0)`;
      ring.current!.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      ring.current!.style.width = ring.current!.style.height = `${size.toFixed(1)}px`;

      const movingFast = visible && kind === 'default' && speedSmooth > 180;
      ring.current!.style.opacity = visible ? (movingFast ? '0.26' : '1') : '0';

      if (kind !== lastKind || cursorState.label !== lastLabel) {
        lastKind = kind;
        lastLabel = cursorState.label;
        ring.current!.dataset.kind = kind;
        label.current!.textContent = cursorState.label;
      }

      if (!reducedMotion && (visible || hadTrail || history.length > 0)) {
        drawRibbon(now);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <canvas ref={trailCanvas} className="cursor__trail" />
      <div ref={ring} className="cursor__ring" data-kind="default">
        <span ref={label} className="cursor__label" />
      </div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
