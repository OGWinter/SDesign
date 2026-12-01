import { incident } from '@/data/studioIncident';
import {
  clamp,
  distToSegment,
  drift,
  lerp,
  mixColor,
  mulberry32,
  polylineLength,
  type Pt,
} from '@/utils/math';
import { CardRig } from './CardRig';
import { Wire, type WireSpec } from './Wire';

export interface HeroAnchors {
  photo: { x: number; y: number; w: number; h: number };
  ports: Pt[];
  exits?: Pt[];
  clearY?: number;
}

export interface WorldLayout {
  w: number;
  h: number;
  mobile: boolean;
  ground: number;
  charH: number;
  charX: number;
  panelX: number;
  panelY: number;
  panelW: number;
  panelH: number;
  rackX: number;
  rackTop: number;
  rackW: number;
  rackH: number;
  rackSlots: number;
  cardH: number;
  cardAnchor: Pt;
}

export function computeLayout(w: number, h: number): WorldLayout {
  const mobile = w < 760;
  const ground = Math.round(h * 0.84);
  const charH = Math.round(clamp(h * (mobile ? 0.18 : 0.22), 104, 178));

  // Left: Tall 8-slot folio stack rack
  const rackW = mobile ? clamp(w * 0.18, 56, 78) : clamp(w * 0.092, 86, 124);
  const rackTop = Math.round(h * (mobile ? 0.16 : 0.14));
  const rackH = Math.round(ground - rackTop - 8);
  const rackX = mobile ? Math.max(12, Math.round(w * 0.035)) : Math.max(24, Math.round(w * 0.065));

  // Right: Color-coded studio discipline panel (BRAND / IDENT / MARKS / SOCIAL)
  const panelW = mobile ? clamp(w * 0.16, 48, 68) : clamp(w * 0.075, 72, 104);
  const panelH = Math.round(h * (mobile ? 0.4 : 0.46));
  const panelY = Math.round(ground - panelH - (mobile ? 18 : 28));
  const panelX = Math.round(w - panelW - (mobile ? 12 : Math.max(24, w * 0.065)));

  const charX = mobile
    ? Math.round(w * 0.36)
    : Math.round(rackX + rackW + (panelX - (rackX + rackW)) * 0.34);

  const cardH = mobile ? 236 : clamp(h * 0.33, 232, 286);
  const cardAnchor = {
    x: mobile ? Math.round(w * 0.56) : Math.round(w * 0.52),
    y: Math.round(clamp(h * 0.28, 128, Math.max(140, ground - cardH - 52))),
  };

  return {
    w,
    h,
    mobile,
    ground,
    charH,
    charX,
    panelX,
    panelY,
    panelW,
    panelH,
    rackX,
    rackTop,
    rackW,
    rackH,
    rackSlots: 8,
    cardH,
    cardAnchor,
  };
}

const LIGHT_VERMILION: [number, number, number] = [232, 69, 44];
const LIGHT_COBALT: [number, number, number] = [35, 64, 217];
const LIGHT_MARIGOLD: [number, number, number] = [208, 146, 14];
const LIGHT_MOSS: [number, number, number] = [31, 107, 79];
const LIGHT_INK: [number, number, number] = [28, 27, 25];

const DARK_INK: [number, number, number] = [226, 222, 214];
const DARK_VERMILION: [number, number, number] = [242, 92, 67];

const SWATCH_TRIPLE: [number, number, number][] = [
  LIGHT_VERMILION,
  LIGHT_COBALT,
  LIGHT_MARIGOLD,
  LIGHT_MOSS,
];

function createSpecs(): WireSpec[] {
  const navMap: (number | undefined)[] = [0, undefined, 1, undefined, 2, 3, undefined, 4];
  const specs: WireSpec[] = [];
  for (let i = 0; i < 8; i++) {
    const block = Math.floor(i / 2);
    const isCarrier = i === 0;
    const base = isCarrier ? LIGHT_VERMILION : SWATCH_TRIPLE[block] ?? LIGHT_INK;
    specs.push({
      id: i,
      role: isCarrier ? 'carrier' : 'tangle',
      block,
      label: incident.blocks[block]?.ports[i % 2],
      front: isCarrier || i === 2 || i === 5,
      color: isCarrier ? LIGHT_VERMILION : base,
      darkColor: isCarrier ? DARK_VERMILION : DARK_INK,
      hot: LIGHT_VERMILION,
      width: isCarrier ? 3.2 : 2.25,
      layer: i,
      seed: 13.7 + i * 7.13,
      order: i / 7,
      nav: navMap[i],
    });
  }
  return specs;
}

export class WireWorld {
  layout: WorldLayout;
  readonly wires: Wire[];
  readonly card = new CardRig();

  params = {
    reveal: 0,
    morph: 0,
    portfolio: 0,
    labels: 1,
    ground: 1,
    night: 1,
    recover: 0,
    glow: 0,
  };

  progress = 0;
  tension = 0;
  dark = false;
  heroAnchors: HeroAnchors | null = null;
  onUp?: (wire: Wire, upCount: number, total: number) => void;

  private activeWire: Wire | null = null;
  private dragOffset: Pt = { x: 0, y: 0 };
  private dragPoint: Pt | null = null;
  private holdPt: Pt | null = null;
  private holdPt2: Pt | null = null;
  private dragWireT = 0.5;
  private time = 0;
  private weight: Pt = { x: 0, y: 0 };
  private weightTarget: Pt = { x: 0, y: 0 };
  private ambient = 0;

  constructor(w: number, h: number) {
    this.layout = computeLayout(w, h);
    this.wires = createSpecs().map((s) => new Wire(s, 30));
    this.layoutAll();
    this.placeAll();
  }

  resize(w: number, h: number) {
    this.layout = computeLayout(w, h);
    this.layoutAll();
  }

  setHeroAnchors(a: HeroAnchors) {
    this.heroAnchors = a;
    this.layoutHero();
  }

  private blockPort(index: number): Pt {
    const L = this.layout;
    const step = (L.panelH - 28) / 7;
    return {
      x: L.panelX + 4,
      y: L.panelY + 14 + index * step,
    };
  }

  private rackPort(index: number): Pt {
    const L = this.layout;
    const step = (L.rackH - 42) / 7;
    return {
      x: L.rackX + L.rackW - 6,
      y: L.rackTop + 26 + index * step,
    };
  }

  private layoutAll() {
    const L = this.layout;
    const rng = mulberry32(4209);
    const floorY = L.ground - 3;
    const minMidX = L.rackX + L.rackW + 24;
    const maxMidX = L.panelX - 24;

    this.wires.forEach((wire, i) => {
      const pStart = this.blockPort(i);
      const pEnd = this.rackPort(i);
      const midX1 = lerp(pStart.x, pEnd.x, 0.25 + rng() * 0.2);
      const midX2 = lerp(pStart.x, pEnd.x, 0.52 + rng() * 0.22);
      const droop1 = L.ground - 4 - rng() * (L.mobile ? 28 : 42);
      const droop2 = L.ground - 2 - rng() * (L.mobile ? 18 : 26);

      if (i === 0) {
        // Primary carrier wire trails right past character height so he can grab & yank it leftward
        const grabPt = { x: L.charX + L.charH * 0.14, y: L.ground - L.charH * 0.45 };
        const tailEnd = { x: Math.max(minMidX, L.charX - L.charH * 0.12), y: floorY - 3 };
        wire.setChaos(
          [
            pStart,
            { x: lerp(pStart.x, grabPt.x, 0.45), y: lerp(pStart.y, L.ground - 28, 0.65) },
            grabPt,
            { x: lerp(grabPt.x, tailEnd.x, 0.55), y: floorY - 12 },
            tailEnd,
          ],
          true,
          false,
          1.06,
        );
      } else {
        const tailEnd: Pt =
          i % 3 === 0
            ? { x: lerp(minMidX, maxMidX, rng()), y: floorY - rng() * 14 }
            : { x: pEnd.x + 16 + rng() * 34, y: floorY - rng() * 18 };

        wire.setChaos(
          [
            pStart,
            { x: midX1, y: lerp(pStart.y, floorY, 0.65) },
            { x: midX2, y: droop1 },
            { x: lerp(midX2, tailEnd.x, 0.55), y: droop2 },
            tailEnd,
          ],
          true,
          false,
          1.07,
        );
      }

      // Clean organized Bezier arches from RIGHT discipline board -> LEFT stack rack
      const span = pEnd.x - pStart.x;
      const archDip = 22 + (i % 3) * 14;
      wire.setOrganized([
        pStart,
        { x: pStart.x + span * 0.34, y: pStart.y + archDip },
        { x: pStart.x + span * 0.68, y: pEnd.y + archDip * 0.85 },
        pEnd,
      ]);

      // Card focus flow: primary carrier wire arches overhead cleanly into hanging studio card clip
      if (wire.spec.role === 'carrier') {
        const ax = L.cardAnchor.x;
        const ay = L.cardAnchor.y;
        wire.setFlow([
          pStart,
          { x: lerp(pStart.x, ax, 0.45), y: Math.max(38, pStart.y - 135) },
          { x: ax + 44, y: 24 },
          { x: ax, y: ay },
        ]);
      } else {
        const edgeY = L.rackTop + 26 + i * ((L.rackH - 42) / 7);
        wire.setFlow([
          pStart,
          { x: pStart.x + span * 0.32, y: lerp(pStart.y, edgeY, 0.3) - 14 },
          { x: pStart.x + span * 0.72, y: edgeY + 12 },
          pEnd,
        ]);
      }
    });

    this.layoutHero();
    this.card.anchor = { ...L.cardAnchor };
    this.card.snap();
    this.weight = { ...L.cardAnchor };
    this.weightTarget = { ...L.cardAnchor };
  }

  private layoutHero() {
    const L = this.layout;
    const A = this.heroAnchors;
    if (!A) {
      // Fallback Hero routing before HeroAnchors DOM measure runs
      this.wires.forEach((wire, i) => {
        const sx = L.w * 0.7 + (i % 5) * 18;
        const sy = L.h * 0.82;
        const tx = L.mobile ? L.w * (0.1 + (i % 5) * 0.2) : _gutter(L, i);
        wire.setHero([
          { x: sx, y: sy },
          { x: sx, y: L.h * 0.89 },
          { x: tx, y: L.h * 0.89 },
          { x: tx, y: L.h * 0.93 },
        ]);
      });
      return;
    }

    const { photo, ports, exits, clearY } = A;
    const laneBase = clearY ?? photo.y + photo.h + 26;

    this.wires.forEach((wire, i) => {
      const navIdx = wire.spec.nav;
      if (navIdx !== undefined && ports[navIdx]) {
        const dst = ports[navIdx];
        const exit =
          exits && exits[navIdx]
            ? exits[navIdx]
            : L.mobile
              ? { x: L.w + 4, y: Math.min(dst.y - 36, photo.y + photo.h + 44 + navIdx * 18) }
              : { x: photo.x + 26 + navIdx * 18, y: photo.y + photo.h };
        const laneY = L.mobile
          ? Math.min(dst.y - 12, laneBase + navIdx * 7)
          : Math.min(dst.y - 14, Math.max(exit.y + 18, laneBase + navIdx * 6));
        if (L.mobile) {
          wire.setHero([
            { x: L.w + 4, y: laneY - 20 },
            { x: Math.max(dst.x + 12, L.w - 30), y: laneY - 20 },
            { x: dst.x, y: laneY - 20 },
            dst,
          ]);
        } else {
          wire.setHero([
            exit,
            { x: exit.x, y: laneY },
            { x: dst.x, y: laneY },
            dst,
          ]);
        }
      } else {
        // Subtle architectural accent lines framing right border behind Hero
        const startX = photo.x + photo.w;
        const startY = photo.y + 44 + (i % 4) * 34;
        const edgeX = L.w + 6;
        wire.setHero([
          { x: startX, y: startY },
          { x: lerp(startX, edgeX, 0.55), y: startY },
          { x: lerp(startX, edgeX, 0.55), y: startY + 28 },
          { x: edgeX, y: startY + 28 },
        ]);
      }
    });
  }

  markAllUp() {
    this.progress = 1;
    for (const w of this.wires) {
      w.up = true;
      w.org = 1;
    }
  }

  placeAll() {
    for (const w of this.wires) {
      w.updateTargets(this.params.reveal, this.params.morph, this.params.portfolio);
      w.rope.place(w.targets);
    }
  }

  capture() {
    for (const w of this.wires) w.updateTargets(this.params.reveal, this.params.morph, this.params.portfolio);
  }

  blockAnchor(index = 0): Pt {
    return this.blockPort(index);
  }

  rackAnchor(index = 0): Pt {
    return this.rackPort(index);
  }

  gripPoint(): Pt {
    const carrier = this.wires[0];
    return carrier.rope.sample(0.75);
  }

  holdAt(front: Pt | null, back: Pt | null = null) {
    this.holdPt = front;
    this.holdPt2 = back;
  }

  carrierTail(): Pt {
    return this.wires[0].rope.sample(0.95);
  }

  hitTest(x: number, y: number, maxDist = 42): { wire: Wire; t: number; point: Pt } | null {
    let best: { wire: Wire; t: number; point: Pt; dist: number } | null = null;
    for (const w of this.wires) {
      const n = w.rope.nearest(x, y);
      if (n.dist < maxDist && (!best || n.dist < best.dist)) {
        best = { wire: w, t: n.t, point: n.point, dist: n.dist };
      }
    }
    return best ? { wire: best.wire, t: best.t, point: best.point } : null;
  }

  pull(x: number, y: number) {
    if (!this.activeWire) {
      const hit = this.hitTest(x, y, 56) ?? { wire: this.wires[0], t: 0.72, point: { x, y } };
      this.activeWire = hit.wire;
      this.dragWireT = hit.t;
      this.dragOffset = { x: hit.point.x - x, y: hit.point.y - y };
    }
    this.dragPoint = { x: x + this.dragOffset.x, y: y + this.dragOffset.y };
  }

  endPull() {
    if (this.activeWire) this.pluck(this.activeWire, 0.75);
    this.activeWire = null;
    this.dragPoint = null;
  }

  pluck(wire: Wire, power = 0.8) {
    wire.rope.impulse(0.5, (Math.random() - 0.5) * 40 * power, -110 * power, 0.35);
    wire.pulse = Math.max(wire.pulse, power * 0.9);
  }

  update(dt: number) {
    this.time += dt;
    const P = this.params;
    const isHero = P.portfolio > 0.5;
    const p = clamp(this.progress);

    let upCount = 0;
    for (let i = 0; i < this.wires.length; i++) {
      const w = this.wires[i];
      const gate = clamp((p - i * 0.085) / 0.32);
      const targetOrg = isHero ? 1 : gate;
      w.org = lerp(w.org, targetOrg, Math.min(1, dt * (isHero ? 10 : 7.5)));

      if (!w.up && (w.org > 0.92 || isHero)) {
        w.up = true;
        w.upTime = 0;
        w.glint = 1;
        this.onUp?.(w, this.wires.filter((x) => x.up).length, this.wires.length);
      }
      if (w.up) {
        upCount++;
        w.upTime += dt;
      }

      w.glow = lerp(w.glow, w.glowTarget, Math.min(1, dt * 10));
      w.pulse = Math.max(0, w.pulse - dt * 1.4);
      w.glint = Math.max(0, w.glint - dt * 1.6);

      if (w.glow > 0.15 && w.packet < 0) w.packet = 0;
      if (w.packet >= 0) {
        w.packet += dt * (w.glow > 0.15 ? 0.95 : w.packetSpeed);
        if (w.packet > 1) w.packet = w.glow > 0.15 ? 0 : -1;
      } else if ((w.up || isHero) && Math.random() < dt * (isHero ? 0.14 : 0.35)) {
        w.packet = 0;
      }

      w.updateTargets(P.reveal, P.morph, P.portfolio);

      // Interactive pointer deformation on dragged cable
      if (this.activeWire === w && this.dragPoint) {
        w.rope.impulse(this.dragWireT, (this.dragPoint.x - w.rope.sample(this.dragWireT).x) * 0.35, (this.dragPoint.y - w.rope.sample(this.dragWireT).y) * 0.35, 0.25);
      }

      const isHeldCarrier = i === 0 && !isHero && P.reveal < 0.05 && this.holdPt && this.progress < 0.9;
      if (isHeldCarrier && this.holdPt) {
        const g1 = Math.round(0.75 * (w.n - 1));
        w.rope.pinAIndex = g1;
        w.rope.pinAPt = this.holdPt;
        if (this.holdPt2) {
          w.rope.pinBIndex = Math.min(w.n - 2, g1 + 2);
          w.rope.pinBPt = this.holdPt2;
        } else {
          w.rope.pinBIndex = -1;
        }
        // Subtle taut-rope vibration under strain
        if (this.progress > 0.25) {
          w.rope.impulse(0.38, 0, Math.sin(this.time * 34) * 2.8, 0.28);
        }
      } else {
        w.rope.pinAIndex = -1;
        w.rope.pinBIndex = -1;
      }

      const idleOsc = isHero ? 0 : drift(this.time, w.spec.seed) * (1 - w.org) * 3.5;
      const pullForce = isHeldCarrier
        ? 0.025
        : Math.max(w.org * 0.55, P.reveal * 0.7, P.portfolio * 0.94);
      const floorLimit = isHero ? this.layout.h + 40 : this.layout.ground;
      const iters = isHeldCarrier ? 10 : 7;
      w.rope.step(
        dt,
        pullForce,
        isHero ? 0.95 : isHeldCarrier ? 0.94 : 0.78,
        isHero ? 11 : 5.5,
        isHero ? 0 : 320 + idleOsc * 20,
        floorLimit,
        iters,
      );
    }

    // Update hanging studio pass anchor & bind carrier cable end directly to clip
    this.ambient = Math.sin(this.time * 1.3) * 0.08;
    const dropAnchor = {
      x: this.layout.cardAnchor.x,
      y: lerp(Math.max(24, this.layout.cardAnchor.y - 72), this.layout.cardAnchor.y, clamp(P.reveal * 1.15)),
    };
    const cx = dropAnchor.x + this.card.dragShift.x * 0.55;
    const cy = dropAnchor.y + this.card.dragShift.y * 0.55;
    this.weightTarget = { x: cx, y: cy };
    this.card.applyWeight(this.weight, this.weightTarget, dt, P.reveal);
    this.card.setAnchor(dropAnchor, dt);
    this.card.update(dt, this.ambient);

    if (P.reveal > 0.05 && P.portfolio < 0.65) {
      const carrier = this.wires[0];
      const nLast = (carrier.n - 1) * 2;
      carrier.rope.tgt[nLast] = this.card.hx;
      carrier.rope.tgt[nLast + 1] = this.card.hy;
      carrier.rope.pos[nLast] = lerp(carrier.rope.pos[nLast], this.card.hx, clamp(P.reveal * 1.2));
      carrier.rope.pos[nLast + 1] = lerp(carrier.rope.pos[nLast + 1], this.card.hy, clamp(P.reveal * 1.2));
    }

    void upCount;
  }

  draw(backCtx: CanvasRenderingContext2D, frontCtx: CanvasRenderingContext2D) {
    const { w, h } = this.layout;
    backCtx.clearRect(0, 0, w, h);
    frontCtx.clearRect(0, 0, w, h);

    // Subtle paper brightness wash over dark night backdrop as studio lights warm up
    const dayAlpha = 1 - clamp(this.params.night);
    if (dayAlpha > 0.01 && this.params.portfolio < 0.99) {
      const targetRgb = this.dark ? '18,22,32' : '244,241,234';
      backCtx.save();
      backCtx.fillStyle = `rgba(${targetRgb},${dayAlpha.toFixed(3)})`;
      backCtx.fillRect(0, 0, w, h);
      backCtx.restore();
    }

    // Studio ground line + left Patch Panel + right Stack Rack (fade out into Hero)
    if (this.params.ground > 0.01) {
      this.drawStudioStage(backCtx, this.params.ground);
    }

    // Draw wires split across back and front canvases so Hero artwork sits naturally between them
    for (const wire of this.wires) {
      const ctx = wire.spec.front ? frontCtx : backCtx;
      this.drawWire(ctx, wire);
    }
  }

  private drawStudioStage(ctx: CanvasRenderingContext2D, alpha: number) {
    const L = this.layout;
    ctx.save();
    ctx.globalAlpha = alpha;
    const isNight = this.params.night > 0.5;
    const lineCol = isNight ? 'rgba(244,241,234,0.16)' : 'rgba(22,21,19,0.16)';

    // Studio floor horizon line
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, L.ground);
    ctx.lineTo(L.w, L.ground);
    ctx.stroke();

    // Left: 8-slot studio folio rack (ports face inward toward center)
    ctx.fillStyle = isNight ? '#1D2230' : '#23262D';
    ctx.strokeStyle = '#161513';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(L.rackX, L.rackTop, L.rackW, L.rackH, 7);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < L.rackSlots; i++) {
      const pt = this.rackPort(i);
      const up = this.wires[i]?.up;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(L.rackX + 8, pt.y - 4, Math.max(12, L.rackW - 30), 8);
      ctx.fillStyle = up ? '#6CE09F' : '#4E5460';
      ctx.beginPath();
      ctx.arc(pt.x - 9, pt.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Right: color-coded discipline studio board (BRAND / IDENT / MARKS / SOCIAL)
    ctx.fillStyle = isNight ? '#1D2230' : '#23262D';
    ctx.strokeStyle = '#161513';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(L.panelX, L.panelY, L.panelW, L.panelH, 7);
    ctx.fill();
    ctx.stroke();

    incident.blocks.forEach((b, bi) => {
      const by = L.panelY + 12 + bi * ((L.panelH - 24) / 4);
      const bh = (L.panelH - 36) / 4;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(L.panelX + L.panelW - 13, by, 5, bh, 2.5);
      ctx.fill();

      if (this.params.labels > 0.2 && !L.mobile) {
        ctx.save();
        ctx.globalAlpha = alpha * this.params.labels;
        ctx.fillStyle = '#EAE6DC';
        ctx.font = '500 9.5px "IBM Plex Mono", monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label.toUpperCase(), L.panelX + 12, by + bh * 0.5);
        ctx.restore();
      }
    });

    ctx.restore();
  }

  private drawWire(ctx: CanvasRenderingContext2D, wire: Wire) {
    const P = wire.rope.pos;
    const n = wire.n;
    const Pnl = this.params.portfolio;
    const isNight = this.params.night > 0.5 && Pnl < 0.5;
    const baseCol = this.dark || isNight ? wire.spec.darkColor : wire.spec.color;

    const heat = Math.max(wire.glow, wire.pulse * 0.7);
    const strokeCol = mixColor(baseCol, wire.spec.hot, clamp(heat));
    const width = Pnl > 0.5 ? lerp(wire.spec.width, 1.8, Pnl) + wire.glow * 1.1 : wire.spec.width + wire.glow;
    const alpha = Pnl > 0.2 ? lerp(1, this.dark ? 0.52 : 0.42, Pnl) + wire.glow * 0.5 : 1;

    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = width;
    if (wire.glow > 0.1 || wire.glint > 0.1) {
      ctx.shadowColor = 'rgba(232,69,44,0.45)';
      ctx.shadowBlur = 10 * Math.max(wire.glow, wire.glint);
    }

    ctx.beginPath();
    ctx.moveTo(P[0], P[1]);
    for (let i = 1; i < n - 1; i++) {
      const cx = P[i * 2];
      const cy = P[i * 2 + 1];
      const nx = (cx + P[(i + 1) * 2]) * 0.5;
      const ny = (cy + P[(i + 1) * 2 + 1]) * 0.5;
      ctx.quadraticCurveTo(cx, cy, nx, ny);
    }
    ctx.lineTo(P[(n - 1) * 2], P[(n - 1) * 2 + 1]);
    ctx.stroke();
    ctx.restore();

    // Signal / design pulse travelling along aligned or hovered cables
    if (wire.packet >= 0 && (wire.up || Pnl > 0.5 || wire.glow > 0.15)) {
      const pt = wire.rope.sample(wire.packet);
      ctx.save();
      ctx.fillStyle = '#E8452C';
      ctx.shadowColor = 'rgba(232,69,44,0.8)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Pnl > 0.5 ? 2.6 : 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Small plug cap during interactive phase (hidden once carrier wire locks into badge clip)
    if (Pnl < 0.85 && !(wire.spec.id === 0 && this.params.reveal > 0.35)) {
      const tail = wire.rope.sample(1);
      const prev = wire.rope.sample(0.92);
      const ang = Math.atan2(tail.y - prev.y, tail.x - prev.x);
      ctx.save();
      ctx.globalAlpha = clamp(1 - Pnl * 1.2);
      ctx.translate(tail.x, tail.y);
      ctx.rotate(ang);
      ctx.fillStyle = wire.up ? '#6CE09F' : '#F4F1EA';
      ctx.strokeStyle = '#161513';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-6, -3.5, 10, 7, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    void distToSegment;
    void polylineLength;
  }
}

const _gutter = (L: WorldLayout, i: number) => L.w * (0.12 + i * 0.13);
