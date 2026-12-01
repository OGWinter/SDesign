import { clamp, type Pt } from '@/utils/math';

/**
 * Verlet chain: points integrated by inertia + target attraction + distance constraints.
 */
export class Rope {
  readonly n: number;
  readonly pos: Float32Array;
  readonly prev: Float32Array;
  readonly tgt: Float32Array;
  readonly weight: Float32Array;
  readonly rest: Float32Array;
  pinStart = true;
  pinEnd = true;
  pinAIndex = -1;
  pinAPt: Pt = { x: 0, y: 0 };
  pinBIndex = -1;
  pinBPt: Pt = { x: 0, y: 0 };

  constructor(n: number) {
    this.n = n;
    this.pos = new Float32Array(n * 2);
    this.prev = new Float32Array(n * 2);
    this.tgt = new Float32Array(n * 2);
    this.weight = new Float32Array(n);
    this.rest = new Float32Array(n - 1);
  }

  place(pts: Float32Array) {
    this.pos.set(pts);
    this.prev.set(pts);
  }

  setTargets(pts: Float32Array) {
    this.tgt.set(pts);
  }

  restFromTargets(slack = 1.0) {
    for (let i = 0; i < this.n - 1; i++) {
      const dx = this.tgt[(i + 1) * 2] - this.tgt[i * 2];
      const dy = this.tgt[(i + 1) * 2 + 1] - this.tgt[i * 2 + 1];
      this.rest[i] = Math.hypot(dx, dy) * slack;
    }
  }

  step(dt: number, pull: number, stiffness: number, damping: number, gravity: number, groundY: number, iters = 7) {
    const { n, pos, prev, tgt, weight, rest } = this;
    const dampMul = Math.exp(-damping * dt);
    const dt2 = dt * dt;

    for (let i = 0; i < n; i++) {
      if ((i === 0 && this.pinStart) || (i === n - 1 && this.pinEnd) || i === this.pinAIndex || i === this.pinBIndex) {
        continue;
      }
      const ix = i * 2;
      const iy = ix + 1;
      const vx = (pos[ix] - prev[ix]) * dampMul;
      const vy = (pos[iy] - prev[iy]) * dampMul;
      prev[ix] = pos[ix];
      prev[iy] = pos[iy];
      const f = pull * weight[i];
      pos[ix] += vx + (tgt[ix] - pos[ix]) * f;
      pos[iy] += vy + (tgt[iy] - pos[iy]) * f + gravity * dt2;
    }

    for (let it = 0; it < iters; it++) {
      if (this.pinStart) {
        pos[0] = tgt[0];
        pos[1] = tgt[1];
      }
      if (this.pinEnd) {
        const last = (n - 1) * 2;
        pos[last] = tgt[last];
        pos[last + 1] = tgt[last + 1];
      }
      if (this.pinAIndex >= 0 && this.pinAIndex < n) {
        const k = this.pinAIndex * 2;
        pos[k] = this.pinAPt.x;
        pos[k + 1] = this.pinAPt.y;
        prev[k] = this.pinAPt.x;
        prev[k + 1] = this.pinAPt.y;
      }
      if (this.pinBIndex >= 0 && this.pinBIndex < n) {
        const k = this.pinBIndex * 2;
        pos[k] = this.pinBPt.x;
        pos[k + 1] = this.pinBPt.y;
        prev[k] = this.pinBPt.x;
        prev[k + 1] = this.pinBPt.y;
      }

      for (let i = 0; i < n - 1; i++) {
        const ix = i * 2;
        const jx = ix + 2;
        const dx = pos[jx] - pos[ix];
        const dy = pos[jx + 1] - pos[ix + 1];
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = ((d - rest[i]) / d) * stiffness;
        const aPin = (i === 0 && this.pinStart) || i === this.pinAIndex || i === this.pinBIndex;
        const bPin = (i + 1 === n - 1 && this.pinEnd) || i + 1 === this.pinAIndex || i + 1 === this.pinBIndex;
        if (aPin && bPin) continue;
        if (aPin) {
          pos[jx] -= dx * diff;
          pos[jx + 1] -= dy * diff;
        } else if (bPin) {
          pos[ix] += dx * diff;
          pos[ix + 1] += dy * diff;
        } else {
          const half = diff * 0.5;
          pos[ix] += dx * half;
          pos[ix + 1] += dy * half;
          pos[jx] -= dx * half;
          pos[jx + 1] -= dy * half;
        }
      }

      if (pull > 0.01) {
        for (let i = 1; i < n - 1; i++) {
          if (i === this.pinAIndex || i === this.pinBIndex) continue;
          const ix = i * 2;
          const k = clamp(pull * weight[i] * 0.45, 0, 0.7);
          pos[ix] += (tgt[ix] - pos[ix]) * k;
          pos[ix + 1] += (tgt[ix + 1] - pos[ix + 1]) * k;
        }
      }

      for (let i = 1; i < n - 1; i++) {
        if (i === this.pinAIndex || i === this.pinBIndex) continue;
        const iy = i * 2 + 1;
        if (pos[iy] > groundY) pos[iy] = groundY;
      }
    }
  }

  impulse(tNorm: number, ix: number, iy: number, radius = 0.22) {
    const center = clamp(tNorm) * (this.n - 1);
    const r = radius * (this.n - 1);
    for (let i = 1; i < this.n - 1; i++) {
      const d = Math.abs(i - center);
      if (d > r) continue;
      const w = Math.cos((d / r) * Math.PI * 0.5);
      const k = i * 2;
      this.prev[k] -= ix * w;
      this.prev[k + 1] -= iy * w;
    }
  }

  nearest(x: number, y: number): { dist: number; t: number; point: Pt } {
    let bestD = Infinity;
    let bestI = 0;
    for (let i = 0; i < this.n; i++) {
      const d = Math.hypot(x - this.pos[i * 2], y - this.pos[i * 2 + 1]);
      if (d < bestD) {
        bestD = d;
        bestI = i;
      }
    }
    return {
      dist: bestD,
      t: bestI / (this.n - 1),
      point: { x: this.pos[bestI * 2], y: this.pos[bestI * 2 + 1] },
    };
  }

  sample(tNorm: number): Pt {
    const f = clamp(tNorm) * (this.n - 1);
    const i = Math.min(this.n - 2, Math.floor(f));
    const a = f - i;
    const ix = i * 2;
    return {
      x: this.pos[ix] + (this.pos[ix + 2] - this.pos[ix]) * a,
      y: this.pos[ix + 1] + (this.pos[ix + 3] - this.pos[ix + 1]) * a,
    };
  }
}
