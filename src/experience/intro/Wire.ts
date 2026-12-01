import { bezierResample, clamp, lerp, routeResample, splineResample, type Pt } from '@/utils/math';
import { Rope } from './WirePhysics';

export type WireRole = 'carrier' | 'tangle' | 'thread' | 'patch';

export interface WireSpec {
  id: number;
  role: WireRole;
  block: number;
  label?: string;
  front: boolean;
  /** Light, dark, and Shakti Vermilion active color triples */
  color: [number, number, number];
  darkColor: [number, number, number];
  hot: [number, number, number];
  width: number;
  layer: number;
  seed: number;
  order: number;
  /** 0..4 maps to the 5 navigation pills in the Hero */
  nav?: number;
  portSide?: 'left' | 'right';
  /** Index of the port in the studio block (when >1) */
  special?: 'up' | 'down' | 'right';
}

export interface WireLayout {
  pts: Float32Array;
  pinStart: boolean;
  pinEnd: boolean;
  slack: number;
  weight?: (t: number) => number;
}

const WEIGHT_ALL = () => 1;
const WEIGHT_HALF = (t: number) => Math.max(0.25, 1 - t * 0.55);

export class Wire {
  readonly spec: WireSpec;
  readonly rope: Rope;
  readonly chaos: Float32Array;
  readonly chaosRest: Float32Array;
  readonly organized: Float32Array;
  readonly flow: Float32Array;
  readonly hero: Float32Array;
  readonly targets: Float32Array;

  chaosPinStart = true;
  chaosPinEnd = false;
  chaosSlack = 1.06;
  weightFn: (t: number) => number = WEIGHT_HALF;

  org = 0;
  up = false;
  upTime = 0;
  glow = 0;
  glowTarget = 0;
  packet = -1;
  packetSpeed = 0.65;
  pulse = 0;
  glint = 0;

  constructor(spec: WireSpec, nodes = 28) {
    this.spec = spec;
    this.rope = new Rope(nodes);
    this.chaos = new Float32Array(nodes * 2);
    this.chaosRest = new Float32Array(nodes - 1);
    this.organized = new Float32Array(nodes * 2);
    this.flow = new Float32Array(nodes * 2);
    this.hero = new Float32Array(nodes * 2);
    this.targets = new Float32Array(nodes * 2);
  }

  get n() {
    return this.rope.n;
  }

  setChaos(ctrl: Pt[], pinStart = true, pinEnd = true, slack = 1.02) {
    splineResample(ctrl, this.n, this.chaos);
    this.chaosPinStart = pinStart;
    this.chaosPinEnd = pinEnd;
    this.chaosSlack = slack;
    this.weightFn = pinEnd ? WEIGHT_ALL : WEIGHT_HALF;
    for (let i = 0; i < this.n - 1; i++) {
      const dx = this.chaos[(i + 1) * 2] - this.chaos[i * 2];
      const dy = this.chaos[(i + 1) * 2 + 1] - this.chaos[i * 2 + 1];
      this.chaosRest[i] = Math.hypot(dx, dy) * slack;
    }
  }

  setOrganized(p: [Pt, Pt, Pt, Pt]) {
    bezierResample(p, this.n, this.organized);
  }

  setFlow(pts: Pt[]) {
    if (pts.length === 4) bezierResample(pts as [Pt, Pt, Pt, Pt], this.n, this.flow);
    else routeResample(pts, 16, this.n, this.flow);
  }

  setHero(pts: Pt[]) {
    if (pts.length === 4) bezierResample(pts as [Pt, Pt, Pt, Pt], this.n, this.hero);
    else routeResample(pts, 20, this.n, this.hero);
  }

  updateTargets(reveal: number, morph: number, portfolio: number) {
    const o = clamp(this.org);
    const { chaos, chaosRest, organized, flow, hero, targets, rope, n } = this;
    for (let i = 0; i < n * 2; i++) {
      const a = lerp(chaos[i], organized[i], o);
      const b = reveal > 0.001 ? lerp(a, flow[i], reveal) : a;
      targets[i] = portfolio > 0.001 ? lerp(b, hero[i], portfolio) : b;
    }
    rope.setTargets(targets);
    const shapePin = reveal > 0.05 || portfolio > 0.05 || o > 0.28;
    rope.pinStart = this.chaosPinStart || shapePin;
    rope.pinEnd = this.chaosPinEnd || shapePin;

    const restK = Math.max(o, reveal, portfolio);
    if (restK < 0.001) {
      rope.rest.set(chaosRest);
    } else {
      for (let i = 0; i < n - 1; i++) {
        const dx = targets[(i + 1) * 2] - targets[i * 2];
        const dy = targets[(i + 1) * 2 + 1] - targets[i * 2 + 1];
        const targetDist = Math.hypot(dx, dy);
        rope.rest[i] = lerp(chaosRest[i], targetDist, restK);
      }
    }

    const wFloor = Math.max(o * 0.7, reveal, portfolio);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      rope.weight[i] = Math.max(wFloor, this.weightFn(t));
    }

    if (portfolio > 0.01 && morph > 0) {
      /* ensure clean routing */
      void morph;
    }
  }
}
