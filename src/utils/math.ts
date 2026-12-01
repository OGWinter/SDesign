export const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const smoothstep = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/** Frame-rate independent exponential smoothing. */
export const damp = (current: number, target: number, rate: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-rate * dt));

/** Seedable PRNG so layout tangles look consistent on every visit. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const drift = (t: number, seed: number) =>
  Math.sin(t * 0.9 + seed * 12.9898) * 0.6 +
  Math.sin(t * 1.7 + seed * 78.233) * 0.3 +
  Math.sin(t * 3.1 + seed * 3.7) * 0.1;

export function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number) {
  const it = 1 - t;
  return it * it * it * p0 + 3 * it * it * t * p1 + 3 * it * t * t * p2 + t * t * t * p3;
}

export interface Pt {
  x: number;
  y: number;
}

/** Two-bone inverse kinematics returning the middle joint (elbow / knee). */
export function solveIK(ax: number, ay: number, tx: number, ty: number, l1: number, l2: number, bend: number): Pt {
  const dx = tx - ax;
  const dy = ty - ay;
  const dist = Math.hypot(dx, dy);
  const d = clamp(dist, Math.abs(l1 - l2) + 0.001, l1 + l2 - 0.001);
  const base = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const a = Math.acos(cosA);
  const ang = base + bend * a;
  return { x: ax + Math.cos(ang) * l1, y: ay + Math.sin(ang) * l1 };
}

export function splineResample(ctrl: Pt[], n: number, out?: Float32Array): Float32Array {
  const dense: number[] = [];
  const steps = 14;
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      dense.push(
        0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      );
    }
  }
  const last = ctrl[ctrl.length - 1];
  dense.push(last.x, last.y);
  return resamplePolyline(dense, n, out);
}

export function resamplePolyline(flat: number[] | Float32Array, n: number, out?: Float32Array): Float32Array {
  const m = flat.length / 2;
  const cum = new Float32Array(m);
  for (let i = 1; i < m; i++) {
    cum[i] = cum[i - 1] + Math.hypot(flat[i * 2] - flat[i * 2 - 2], flat[i * 2 + 1] - flat[i * 2 - 1]);
  }
  const total = cum[m - 1] || 1;
  const res = out ?? new Float32Array(n * 2);
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / (n - 1)) * total;
    while (j < m - 2 && cum[j + 1] < target) j++;
    const seg = cum[j + 1] - cum[j] || 1;
    const t = clamp((target - cum[j]) / seg);
    res[k * 2] = lerp(flat[j * 2], flat[j * 2 + 2], t);
    res[k * 2 + 1] = lerp(flat[j * 2 + 1], flat[j * 2 + 3], t);
  }
  return res;
}

export function bezierResample(p: [Pt, Pt, Pt, Pt], n: number, out?: Float32Array): Float32Array {
  const dense: number[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    dense.push(cubicBezier(p[0].x, p[1].x, p[2].x, p[3].x, t), cubicBezier(p[0].y, p[1].y, p[2].y, p[3].y, t));
  }
  return resamplePolyline(dense, n, out);
}

export function polylineLength(flat: Float32Array): number {
  let len = 0;
  for (let i = 2; i < flat.length; i += 2) len += Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]);
  return len;
}

export function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

export function mixColor(a: [number, number, number], b: [number, number, number], t: number) {
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

export function routeResample(pts: Pt[], radius: number, n: number, out?: Float32Array): Float32Array {
  const dense: number[] = [pts[0].x, pts[0].y];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const l2 = Math.hypot(c.x - b.x, c.y - b.y) || 1;
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const p = { x: b.x + ((a.x - b.x) / l1) * r, y: b.y + ((a.y - b.y) / l1) * r };
    const q = { x: b.x + ((c.x - b.x) / l2) * r, y: b.y + ((c.y - b.y) / l2) * r };
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const u = 1 - t;
      dense.push(
        u * u * p.x + 2 * u * t * b.x + t * t * q.x,
        u * u * p.y + 2 * u * t * b.y + t * t * q.y,
      );
    }
  }
  const last = pts[pts.length - 1];
  dense.push(last.x, last.y);
  return resamplePolyline(dense, n, out);
}
