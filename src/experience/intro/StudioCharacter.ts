import { clamp, damp, lerp, smoothstep, solveIK, type Pt } from '@/utils/math';

export type Mode = 'walk' | 'idle' | 'notice' | 'pull' | 'exit' | 'urge' | 'cheer';
export type Emotion = 'neutral' | 'surprised' | 'curious' | 'effort' | 'happy' | 'excited';

interface Pose {
  hip: Pt;
  neck: Pt;
  head: Pt;
  headAngle: number;
  shoulder: Pt;
  feet: [Pt, Pt];
  footAngles: [number, number];
  hands: [Pt, Pt];
  torsoAngle: number;
}

/* Shakti Design Studio Character Palette — original studio aesthetic */
const LINE = '#161513';
const SKIN = '#D89E78';
const SKIN_SHADE = '#BE845E';
const BLUSH = 'rgba(232, 69, 44, 0.24)';
const HAIR = '#23201E';
const HAIR_LIGHT = '#3C3633';
const SHIRT = '#E8452C'; /* Shakti Vermilion studio top */
const SHIRT_SHADE = '#B3301B';
const SHIRT_LIGHT = '#F56952';
const PANTS = '#222633';
const PANTS_BACK = '#171A24';
const PANTS_LIGHT = '#363C4E';
const SHOE = '#161513';
const SOLE = '#F4F1EA';
const ACCENT = '#E8452C';

/**
 * Procedural 2-bone IK studio designer character used in both the intro scene
 * and the ambient hero / margin companion canvases.
 */
export class StudioCharacter {
  x: number;
  ground: number;
  height: number;
  targetX: number;
  facing: 1 | -1 = 1;
  mode: Mode = 'idle';
  emotion: Emotion = 'neutral';
  alpha = 1;

  sitting = false;
  look: Pt | null = null;
  holding = false;
  wireDir: Pt = { x: 1, y: 0 };
  pullTarget = 0;
  exciteTarget = 0;
  pointAtPt: Pt | null = null;
  pointTarget = 0;
  mood: Emotion | null = null;
  mug: 'none' | 'hand' | 'floor' = 'hand';
  mugHand: 0 | 1 = 0;
  mugFloor: Pt = { x: 0, y: 0 };
  sipTarget = 0;
  waveTarget = 0;
  phoneTarget = 0;

  bubble = 0;

  private speed = 0;
  private phase = 0;
  private walkAmt = 0;
  private pull = 0;
  private pullV = 0;
  private brace = 0;
  private effortShake = 0;
  private scratch = 0;
  private lean = 0;
  private reach = 0;
  private point = 0;
  private cheer = 0;
  private tiptoe = 0;
  private hop = 0;
  private lookViewer = 0;
  private lookAngle = 0;
  private eye: Pt = { x: 0.3, y: 0 };
  private excite = 0;
  private sipAmt = 0;
  private waveAmt = 0;
  private phoneAmt = 0;
  private blink = 0;
  private blinkClock = 2.4;
  private hairOff = 0;
  private hairV = 0;
  private prevHeadY = Number.NaN;
  private modeTime = 0;
  private urgeT = 0;
  private pose: Pose;

  constructor(x: number, ground: number, height: number) {
    this.x = x;
    this.targetX = x;
    this.ground = ground;
    this.height = height;
    this.pose = this.computePose();
  }

  get u() {
    return this.height / 100;
  }

  resize(ground: number, height: number) {
    this.ground = ground;
    this.height = height;
  }

  walkTo(x: number) {
    this.targetX = x;
    if (Math.abs(x - this.x) > 4 && this.mode !== 'pull' && this.mode !== 'cheer') {
      this.setMode(this.mode === 'exit' ? 'exit' : 'walk');
    }
  }

  setMode(m: Mode) {
    if (this.mode === m) return;
    if (this.mug === 'hand' && (m === 'pull' || m === 'urge' || m === 'cheer')) this.putMugDown();
    this.mode = m;
    this.modeTime = 0;
    if (m === 'urge') this.urgeT = 0;
  }

  pickMugUp() {
    this.mug = 'hand';
  }

  putMugDown() {
    this.mug = 'floor';
    this.mugFloor = { x: this.x - 13 * this.u * this.facing, y: this.ground };
  }

  grip(): Pt {
    return this.pose.hands[0];
  }

  gripPair(): [Pt, Pt] {
    return [this.pose.hands[0], this.pose.hands[1]];
  }

  isWalking() {
    return this.mode === 'walk' || this.mode === 'exit';
  }

  update(dt: number) {
    this.modeTime += dt;
    const u = this.u;
    const m = this.mode;
    const prevX = this.x;

    const dx = this.targetX - this.x;
    const moving = (m === 'walk' || m === 'exit') && Math.abs(dx) > 2;
    const maxSpeed = (m === 'exit' ? 160 : 105) * (u / 1.9);
    const desired = moving ? Math.sign(dx) * Math.min(maxSpeed, Math.abs(dx) * 2.4 + 20) : 0;
    this.speed = damp(this.speed, desired, 6, dt);
    const step = this.speed * dt;
    if (moving && Math.abs(step) >= Math.abs(dx)) {
      this.x = this.targetX;
      this.speed = 0;
    } else if (moving) {
      this.x += step;
    } else {
      this.speed = damp(this.speed, 0, 12, dt);
    }
    if (moving && Math.abs(dx) > 6) this.facing = dx > 0 ? 1 : -1;
    this.walkAmt = damp(this.walkAmt, clamp(Math.abs(this.speed) / (60 * (u / 1.9))), 8, dt);
    if (m === 'pull' && this.holding) {
      const pullMove = Math.abs(this.x - prevX);
      this.phase += (pullMove / (9 * u)) * Math.PI + (this.pull > 0.35 ? dt * 1.9 : 0);
    } else {
      this.phase += ((Math.abs(this.speed) * dt) / (20 * u)) * Math.PI;
    }
    if (m === 'walk' && !moving && Math.abs(this.speed) < 4) this.setMode('idle');

    const target = m === 'pull' ? this.pullTarget : 0;
    const c = m === 'pull' ? 22 : 9;
    this.pullV += ((target - this.pull) * 120 - this.pullV * c) * dt;
    this.pull = clamp(this.pull + this.pullV * dt, -0.25, 1.25);
    this.brace = damp(this.brace, m === 'pull' ? 1 : 0, 6, dt);
    this.effortShake =
      m === 'pull' && this.pull > 0.55 ? Math.sin(performance.now() / 22) * (this.pull - 0.55) * 0.9 : 0;

    const t = this.modeTime;
    let scratch = 0;
    let lean = m === 'idle' ? 0.02 : 0;
    let reach = 0;
    let point = 0;
    let cheer = 0;
    let tiptoe = 0;
    let hop = 0;
    let viewer = 0;
    let bubble = 0;
    let emotion: Emotion = 'neutral';

    if (m === 'notice') {
      if (t < 0.55) {
        emotion = 'surprised';
        hop = Math.sin(clamp(t / 0.32) * Math.PI) * 3.5;
        lean = -0.1;
      } else {
        emotion = 'curious';
        scratch = t < 2.2 ? 1 : 0;
        lean = 0.06;
      }
    } else if (m === 'pull') {
      emotion = this.pull > 0.22 ? 'effort' : 'curious';
    } else if (m === 'urge') {
      this.urgeT += dt * (1 + this.excite * 0.6);
      const ph = this.urgeT % 4.4;
      if (ph < 1.4) {
        reach = smoothstep(ph / 0.35) * (1 - smoothstep((ph - 1.15) / 0.25));
        tiptoe = reach;
        hop = Math.max(0, Math.sin(ph * Math.PI * 2.4)) * 2.2 * reach;
        emotion = 'excited';
      } else if (ph < 3.3) {
        const k = ph - 1.4;
        point = smoothstep(k / 0.25) * (1 - smoothstep((k - 1.6) / 0.3));
        viewer = smoothstep((k - 0.1) / 0.2) * (1 - smoothstep((k - 1.2) / 0.25));
        hop = Math.max(0, Math.sin(k * Math.PI * 2.6)) * 3 * (k < 1.2 ? 1 : 0);
        bubble = point;
        emotion = 'happy';
      } else {
        emotion = 'excited';
        lean = 0.05;
      }
      if (this.excite > 0.3) {
        emotion = 'happy';
        hop = Math.max(hop, Math.max(0, Math.sin(performance.now() / 120)) * 2.5 * this.excite);
      }
    } else if (m === 'cheer') {
      cheer = smoothstep(t / 0.18);
      hop = Math.max(0, Math.sin(t * Math.PI * 3.2)) * 6 * (t < 1 ? 1 : 0);
      emotion = 'happy';
    }

    if (this.mood && (m === 'idle' || m === 'walk')) emotion = this.mood;
    if (this.excite > 0.3 && m !== 'pull') emotion = m === 'urge' ? emotion : 'excited';

    this.scratch = damp(this.scratch, scratch, 8, dt);
    this.lean = damp(this.lean, lean, 5, dt);
    this.reach = damp(this.reach, reach, 10, dt);
    const handFree = this.mug !== 'hand' || this.mugHand === 1;
    this.point = damp(this.point, Math.max(point, handFree ? this.pointTarget : 0), 10, dt);
    this.cheer = damp(this.cheer, cheer, 12, dt);
    this.tiptoe = damp(this.tiptoe, tiptoe, 10, dt);
    this.hop = damp(this.hop, hop, 18, dt);
    this.lookViewer = damp(this.lookViewer, viewer, 9, dt);
    this.bubble = bubble;
    this.emotion = emotion;
    this.excite = damp(this.excite, this.exciteTarget, 6, dt);
    this.sipAmt = damp(this.sipAmt, this.mug === 'hand' && !this.holding ? this.sipTarget : 0, 3.2, dt);
    this.waveAmt = damp(this.waveAmt, this.waveTarget, 7, dt);
    this.phoneAmt = damp(this.phoneAmt, this.phoneTarget, 6, dt);
    if (this.sipAmt > 0.55) this.emotion = 'happy';

    const headPos = this.pose ? this.pose.head : { x: this.x, y: this.ground - this.height * 0.7 };
    if (this.look) {
      const ang = Math.atan2(this.look.y - headPos.y, (this.look.x - headPos.x) * this.facing);
      this.lookAngle = damp(this.lookAngle, clamp(ang * 0.6, -0.55, 0.3) * (1 - this.lookViewer), 5, dt);
      const ex = clamp(((this.look.x - headPos.x) * this.facing) / 200, -1, 1);
      const ey = clamp((this.look.y - headPos.y) / 200, -1, 1);
      this.eye.x = damp(this.eye.x, lerp(ex, -0.25, this.lookViewer), 10, dt);
      this.eye.y = damp(this.eye.y, lerp(ey, 0, this.lookViewer), 10, dt);
    } else {
      this.lookAngle = damp(this.lookAngle, 0, 3, dt);
      this.eye.x = damp(this.eye.x, 0.4, 6, dt);
      this.eye.y = damp(this.eye.y, 0, 6, dt);
    }

    this.blinkClock -= dt;
    if (this.blinkClock < 0) {
      this.blink = 1;
      this.blinkClock = 2.4 + Math.random() * 3;
    }
    this.blink = Math.max(0, this.blink - dt * 8);

    this.pose = this.computePose();

    const hy = this.pose.head.y;
    if (!Number.isNaN(this.prevHeadY) && dt > 0) {
      const vy = (hy - this.prevHeadY) / dt;
      this.hairV += (-this.hairOff * 260 - this.hairV * 14 - vy * 1.2) * dt;
      this.hairOff = clamp(this.hairOff + this.hairV * dt, -3, 3);
    }
    this.prevHeadY = hy;
  }

  private computePose(): Pose {
    const u = this.u;
    const f = this.facing;
    const m = this.mode;
    const pull = Math.max(0, this.pull);
    const t = performance.now() / 1000;
    const breathe = Math.sin(t * 1.7) * 0.5 * u * (1 - this.walkAmt);

    const heave = m === 'pull' && this.holding && pull > 0.2 ? Math.sin(t * 7.2) : 0;
    const lift = this.hop * u + this.tiptoe * 2.5 * u;
    const hipX = this.x - f * (pull * 6.8 + Math.max(0, heave) * 1.8) * u + this.effortShake * u;
    const bob = -Math.abs(Math.sin(this.phase)) * 1.8 * u * this.walkAmt;
    const squat = m === 'pull' && this.holding ? pull * 2.2 * u + Math.max(0, heave) * 1.1 * u : 0;
    const hipY = this.sitting
      ? this.ground - 8 * u + breathe * 0.2
      : this.ground - 32.5 * u * (1 - pull * 0.16) + bob + squat - lift + breathe * 0.2;
    const torsoAngle = this.sitting
      ? f * (-0.05 + this.lean * 0.5)
      : f * (-pull * 0.56 - Math.max(0, heave) * 0.08 + this.walkAmt * 0.06 + this.lean - this.reach * 0.05) +
        Math.min(0, this.pull) * -0.3 * f;

    const torsoLen = 25 * u;
    const neck = { x: hipX + Math.sin(torsoAngle) * torsoLen, y: hipY - Math.cos(torsoAngle) * torsoLen + breathe };
    const shoulder = { x: neck.x - Math.sin(torsoAngle) * 3.5 * u, y: neck.y + Math.cos(torsoAngle) * 3.5 * u };
    const headAngle =
      torsoAngle * 0.4 +
      this.lookAngle * f * (1 - this.sipAmt) +
      this.scratch * 0.12 * f -
      this.point * 0.06 * f -
      this.sipAmt * 0.16 * f +
      this.phoneAmt * 0.14 * f;
    const head = { x: neck.x + Math.sin(headAngle) * 15.5 * u, y: neck.y - Math.cos(headAngle) * 15.5 * u };

    const feet: [Pt, Pt] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    const footAngles: [number, number] = [0, 0];
    const airborne = this.hop * u;
    for (let i = 0; this.sitting && i < 2; i++) {
      const swing = Math.sin(t * 1.4 + i * 1.9) * 1.8 * u;
      feet[i] = { x: hipX + (i === 0 ? -7.4 : 7.4) * u + swing, y: this.ground + 15 * u - Math.abs(swing) * 0.25 };
      footAngles[i] = swing / (14 * u);
    }
    for (let i = 0; !this.sitting && i < 2; i++) {
      const ph = this.phase + i * Math.PI;
      const walkX = Math.sin(ph) * 10 * u * f;
      const step = Math.max(0, Math.cos(ph)) * 4.5 * u * this.walkAmt;
      const pullStepLift =
        m === 'pull' && this.holding && pull > 0.25 ? Math.max(0, Math.sin(this.phase + i * Math.PI)) * 2.2 * u : 0;
      const pullStepX =
        m === 'pull' && this.holding && pull > 0.25 ? Math.cos(this.phase + i * Math.PI) * 3.2 * u : 0;
      const standX = (i === 0 ? 4.5 : -3.5) * u * f;
      const braceX = (i === 0 ? 15 : -3) * u * f + pullStepX;
      const sx = lerp(standX, braceX, this.brace * Math.min(1, pull * 1.4 + 0.25));
      const tip = this.tiptoe * 2.4 * u;
      feet[i] = {
        x: this.x + lerp(sx, walkX, this.walkAmt),
        y: this.ground - 4 * u - Math.max(step, pullStepLift) - airborne - tip,
      };
      footAngles[i] =
        this.walkAmt * Math.sin(ph) * 0.22 * f - (i === 0 ? this.brace * pull * 0.44 * f : 0) + this.tiptoe * 0.45 * f;
    }

    const reachLen = 24 * u;
    const swing = Math.sin(this.phase) * 0.6 * this.walkAmt;
    const sway = Math.sin(t * 1.3) * 0.05;
    const hang = (a: number): Pt => ({
      x: shoulder.x + Math.sin(a) * reachLen * 0.9 * f,
      y: shoulder.y + Math.cos(a) * reachLen * 0.9,
    });
    let hands: [Pt, Pt] = [hang(swing + sway + 0.12), hang(-swing + sway - 0.06)];

    if (this.holding) {
      const d = this.wireDir;
      const yank = -heave * 1.8 * u;
      const r = reachLen * (0.9 + pull * 0.06) + yank;
      const rawLen = Math.hypot(d.x, d.y) || 1;
      const ux = d.x / rawLen;
      const uy = clamp(d.y / rawLen, -0.45, 0.72);
      const len = Math.hypot(ux, uy) || 1;
      const dxN = ux / len;
      const dyN = uy / len;
      const front = { x: shoulder.x + dxN * r, y: shoulder.y + 3 * u + dyN * r };
      const back = { x: front.x - dxN * 6.2 * u, y: front.y - dyN * 6.2 * u };
      hands = [front, back];
    } else {
      if (this.sitting && this.mugHand === 1) {
        hands[0] = { x: hipX - 8 * u, y: this.ground - 0.5 * u };
      }
      if (this.reach > 0.01) {
        const wiggle = Math.sin(t * 16) * 1.4 * u;
        const dir = (dx: number, dy: number): Pt => {
          const l = Math.hypot(dx, dy);
          return { x: shoulder.x + (dx / l) * reachLen * 0.99 * f, y: shoulder.y + (dy / l) * reachLen * 0.99 };
        };
        const a = dir(0.86, -0.5);
        const b = dir(0.8, -0.62);
        hands = [mix(hands[0], { x: a.x + wiggle, y: a.y }, this.reach), mix(hands[1], { x: b.x - wiggle, y: b.y + 2 * u }, this.reach)];
      }
      if (this.point > 0.01) {
        const p = this.pointAtPt ?? this.look ?? { x: shoulder.x + 100 * f, y: shoulder.y };
        let vx = p.x - shoulder.x;
        let vy = p.y - shoulder.y;
        const l = Math.hypot(vx, vy) || 1;
        vx /= l;
        vy = Math.max(vy / l, -0.3);
        const l2 = Math.hypot(vx, vy);
        const tgt = { x: shoulder.x + (vx / l2) * reachLen * 0.98, y: shoulder.y + (vy / l2) * reachLen * 0.98 };
        const onHip = { x: hipX - 7.5 * u * f, y: hipY - 6 * u };
        hands = [mix(hands[0], tgt, this.point), this.mugHand === 1 ? hands[1] : mix(hands[1], onHip, this.point)];
      }
      if (this.cheer > 0.01) {
        const wave = Math.sin(t * 14) * 2 * u;
        hands = [
          mix(hands[0], { x: shoulder.x + reachLen * 0.76 * f + wave, y: shoulder.y - reachLen * 0.64 }, this.cheer),
          mix(hands[1], { x: shoulder.x - reachLen * 0.7 * f - wave, y: shoulder.y - reachLen * 0.7 }, this.cheer),
        ];
      }
      if (this.sitting) {
        hands[1] = { x: hipX + 8 * u, y: this.ground - 0.5 * u };
      }
      if (this.sipAmt > 0.01) {
        const lx = 8 * u * f;
        const ly = 9 * u;
        const c = Math.cos(headAngle);
        const sn = Math.sin(headAngle);
        const mouth = { x: head.x + lx * c - ly * sn, y: head.y + lx * sn + ly * c };
        const mh = this.mugHand;
        hands[mh] = mix(hands[mh], { x: mouth.x - 1.1 * u * f * (mh ? -1 : 1), y: mouth.y + 2.4 * u }, this.sipAmt);
      }
      if (this.phoneAmt > 0.01) {
        hands[0] = mix(hands[0], { x: shoulder.x + 8.5 * u * f, y: shoulder.y + 7 * u }, this.phoneAmt);
      }
      if (this.waveAmt > 0.01 && !(this.mugHand === 1 && this.mug === 'hand')) {
        const wv = Math.sin(t * 11) * 3 * u;
        hands[1] = mix(hands[1], { x: shoulder.x - 16.5 * u * f + wv, y: shoulder.y - 16.5 * u }, this.waveAmt);
      }
      if (this.scratch > 0.01) {
        const wiggle = Math.sin(t * 15) * 1.4 * u;
        const tgt = { x: head.x - 8 * u * f + wiggle, y: head.y - 5 * u };
        hands[1] = mix(hands[1], tgt, this.scratch);
      }
    }

    return { hip: { x: hipX, y: hipY }, neck, head, headAngle, shoulder, feet, footAngles, hands, torsoAngle };
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.alpha <= 0.01) return;
    const u = this.u;
    const P = this.pose;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const air = this.sitting ? 1 : clamp(this.hop / 6);
    ctx.fillStyle = `rgba(22,21,19,${this.sitting ? 0 : 0.16 * (1 - air * 0.5)})`;
    ctx.beginPath();
    const sx = (P.feet[0].x + P.feet[1].x) / 2;
    const spread = Math.abs(P.feet[0].x - P.feet[1].x) / 2 + 10 * u;
    ctx.ellipse(sx, this.ground + 1, spread * (1 - air * 0.25), 2.4 * u, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.mug === 'floor') this.drawMug(ctx, this.mugFloor.x, this.mugFloor.y - 3.4 * u, false);

    const thigh = 15 * u;
    const shin = 14.5 * u;
    const upper = 12.3 * u;
    const fore = 11.9 * u;

    if (this.sitting) {
      this.drawSitLegs(ctx, P);
    } else {
      this.drawLeg(ctx, P.hip, P.feet[1], P.footAngles[1], thigh, shin, PANTS_BACK, -1);
      this.drawLeg(ctx, P.hip, P.feet[0], P.footAngles[0], thigh, shin, PANTS, 1);
    }
    this.drawArm(ctx, P.shoulder, P.hands[1], upper, fore, SHIRT_SHADE, true);
    this.drawTorso(ctx, P);
    this.drawHead(ctx, P);
    this.drawArm(ctx, P.shoulder, P.hands[0], upper, fore, SHIRT, false, this.point);
    if (this.mug === 'hand' && !this.holding) {
      const mh = P.hands[this.mugHand];
      this.drawMug(ctx, mh.x + 2.6 * u * this.facing * (this.mugHand ? -1 : 1), mh.y + 0.6 * u, true);
    }
    if (this.phoneAmt > 0.3) this.drawSwatchPad(ctx, P.hands[0]);
    if (this.emotion === 'effort' && this.pull > 0.55) this.drawSweat(ctx, P);

    ctx.restore();
  }

  /**
   * Draws curled fingers & thumbs on top of the front canvas layer so the
   * held cable physically passes through the clenched palms rather than over them.
   */
  drawFrontGripFingers(ctx: CanvasRenderingContext2D) {
    if (!this.holding || this.alpha <= 0.01) return;
    const u = this.u;
    const P = this.pose;
    const dx = P.hands[0].x - P.hands[1].x;
    const dy = P.hands[0].y - P.hands[1].y;
    const ang = Math.hypot(dx, dy) > 0.5 ? Math.atan2(dy, dx) : Math.atan2(this.wireDir.y, this.wireDir.x);

    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    [P.hands[1], P.hands[0]].forEach((hand, i) => {
      const shade = i === 0 ? SKIN_SHADE : SKIN;
      ctx.save();
      ctx.translate(hand.x, hand.y);
      ctx.rotate(ang);

      // Four curled fingers wrapping around the top/front edge of the cable
      for (let k = 0; k < 3; k++) {
        const kx = (-1.6 + k * 1.55) * u;
        ctx.fillStyle = shade;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 1.05 * u;
        ctx.beginPath();
        ctx.roundRect(kx - 0.85 * u, -2.5 * u, 1.7 * u, 4.4 * u, 0.85 * u);
        ctx.fill();
        ctx.stroke();
      }

      // Opposing thumb knuckle locked over the grip side
      ctx.fillStyle = shade;
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.05 * u;
      ctx.beginPath();
      ctx.ellipse(-1.4 * u, 1.6 * u, 1.7 * u, 1.15 * u, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    });

    ctx.restore();
  }

  private drawLeg(
    ctx: CanvasRenderingContext2D,
    hip: Pt,
    foot: Pt,
    footAngle: number,
    l1: number,
    l2: number,
    color: string,
    side: number,
  ) {
    const u = this.u;
    const f = this.facing;
    const h = { x: hip.x + side * 2.2 * u * f, y: hip.y };
    const knee = solveIK(h.x, h.y, foot.x, foot.y, l1, l2, -f);
    ctx.beginPath();
    ctx.moveTo(h.x, h.y);
    ctx.lineTo(knee.x, knee.y);
    ctx.lineTo(foot.x, foot.y);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 9.6 * u;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 7.2 * u;
    ctx.stroke();

    ctx.save();
    ctx.translate(foot.x, foot.y);
    ctx.rotate(footAngle);
    ctx.scale(f, 1);
    const shoe = new Path2D();
    shoe.moveTo(-4.2 * u, -1.2 * u);
    shoe.quadraticCurveTo(-4.4 * u, -4.6 * u, -0.6 * u, -4.4 * u);
    shoe.lineTo(3 * u, -3.4 * u);
    shoe.quadraticCurveTo(9.8 * u, -1.8 * u, 9.8 * u, 2.4 * u);
    shoe.lineTo(9.8 * u, 3.6 * u);
    shoe.lineTo(-4.6 * u, 3.6 * u);
    shoe.quadraticCurveTo(-5.4 * u, 1.2 * u, -4.2 * u, -1.2 * u);
    shoe.closePath();
    ctx.lineWidth = 2.4 * u;
    ctx.strokeStyle = LINE;
    ctx.stroke(shoe);
    ctx.fillStyle = SHOE;
    ctx.fill(shoe);
    ctx.fillStyle = SOLE;
    ctx.fillRect(-4.6 * u, 2 * u, 14.4 * u, 1.6 * u);
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 1.1 * u;
    ctx.beginPath();
    ctx.moveTo(0.4 * u, -1 * u);
    ctx.quadraticCurveTo(3.4 * u, 0.6 * u, 6.8 * u, -0.6 * u);
    ctx.stroke();
    ctx.restore();
  }

  private drawSitLegs(ctx: CanvasRenderingContext2D, P: Pose) {
    const u = this.u;
    const seat = this.ground;
    const cx = P.hip.x;
    ctx.save();
    const g = ctx.createRadialGradient(cx, seat + 1 * u, 0, cx, seat + 1 * u, 16 * u);
    g.addColorStop(0, 'rgba(0,0,0,0.32)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, seat + 1 * u, 16 * u, 4 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const i of [1, 0] as const) {
      const side = i === 0 ? -1 : 1;
      const color = i === 0 ? PANTS : PANTS_BACK;
      const hip = { x: cx + side * 3.6 * u, y: P.hip.y + 2.5 * u };
      const knee = { x: cx + side * 8 * u, y: seat + 1.8 * u };
      const foot = P.feet[i];

      ctx.beginPath();
      ctx.moveTo(knee.x, knee.y);
      ctx.lineTo(foot.x, foot.y - 1.6 * u);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 8.4 * u;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 6 * u;
      ctx.stroke();
      this.drawFrontShoe(ctx, foot, P.footAngles[i], side);

      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(knee.x, knee.y);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 10.6 * u;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 8.2 * u;
      ctx.stroke();

      ctx.strokeStyle = PANTS_LIGHT;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(hip.x - side * 0.6 * u, hip.y - 1.4 * u);
      ctx.lineTo(knee.x - side * 0.8 * u, knee.y - 2 * u);
      ctx.stroke();
    }
  }

  private drawFrontShoe(ctx: CanvasRenderingContext2D, foot: Pt, angle: number, side: number) {
    const u = this.u;
    ctx.save();
    ctx.translate(foot.x, foot.y + 1 * u);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.4 * u, 3.2 * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = SHOE;
    ctx.fill();
    ctx.lineWidth = 2 * u;
    ctx.strokeStyle = LINE;
    ctx.stroke();
    ctx.fillStyle = SOLE;
    ctx.beginPath();
    ctx.ellipse(0, 2.2 * u, 4 * u, 1.1 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 1 * u;
    ctx.beginPath();
    ctx.moveTo(-2.2 * u * side, -0.6 * u);
    ctx.quadraticCurveTo(0, 0.8 * u, 2.2 * u * side, -0.2 * u);
    ctx.stroke();
    ctx.restore();
  }

  private drawArm(
    ctx: CanvasRenderingContext2D,
    shoulder: Pt,
    hand: Pt,
    l1: number,
    l2: number,
    fill: string,
    back: boolean,
    pointing = 0,
  ) {
    const u = this.u;
    const f = this.facing;
    const elbow = solveIK(shoulder.x, shoulder.y, hand.x, hand.y, l1, l2, f);
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(elbow.x, elbow.y);
    ctx.lineTo(hand.x, hand.y);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 7.6 * u;
    ctx.stroke();
    ctx.strokeStyle = back ? SKIN_SHADE : SKIN;
    ctx.lineWidth = 5.2 * u;
    ctx.stroke();

    const sl = { x: lerp(shoulder.x, elbow.x, 0.62), y: lerp(shoulder.y, elbow.y, 0.62) };
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(sl.x, sl.y);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 10 * u;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = 7.6 * u;
    ctx.stroke();

    const dx = hand.x - elbow.x;
    const dy = hand.y - elbow.y;
    const l = Math.hypot(dx, dy) || 1;
    if (pointing > 0.4) {
      const fx = hand.x + (dx / l) * 4.6 * u;
      const fy = hand.y + (dy / l) * 4.6 * u;
      ctx.beginPath();
      ctx.moveTo(hand.x, hand.y);
      ctx.lineTo(fx, fy);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 3.4 * u;
      ctx.stroke();
      ctx.strokeStyle = SKIN;
      ctx.lineWidth = 1.6 * u;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(hand.x, hand.y, 3.5 * u, 0, Math.PI * 2);
    ctx.fillStyle = back ? SKIN_SHADE : SKIN;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.2 * u;
    ctx.fill();
    ctx.stroke();
  }

  private drawTorso(ctx: CanvasRenderingContext2D, P: Pose) {
    const u = this.u;
    const f = this.facing;
    ctx.save();
    ctx.translate(P.hip.x, P.hip.y);
    ctx.rotate(P.torsoAngle);
    ctx.scale(f, 1);

    const body = new Path2D();
    body.moveTo(-11.5 * u, 3 * u);
    body.bezierCurveTo(-13.8 * u, -6 * u, -13.6 * u, -16 * u, -10 * u, -23.5 * u);
    body.quadraticCurveTo(-4 * u, -28.4 * u, 3 * u, -27.8 * u);
    body.quadraticCurveTo(10.5 * u, -27.2 * u, 11.8 * u, -20.5 * u);
    body.bezierCurveTo(13.8 * u, -12.5 * u, 13.2 * u, -4 * u, 11.8 * u, 3 * u);
    body.quadraticCurveTo(0, 6 * u, -11.5 * u, 3 * u);
    body.closePath();

    ctx.lineWidth = 2.6 * u;
    ctx.strokeStyle = LINE;
    ctx.stroke(body);
    ctx.fillStyle = SHIRT;
    ctx.fill(body);

    ctx.save();
    ctx.clip(body);
    ctx.fillStyle = SHIRT_SHADE;
    ctx.beginPath();
    ctx.ellipse(-12 * u, -10 * u, 7 * u, 22 * u, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = SHIRT_LIGHT;
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(10.6 * u, -19 * u);
    ctx.quadraticCurveTo(12.2 * u, -10 * u, 11 * u, 0);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = SHIRT_LIGHT;
    ctx.lineWidth = 1.1 * u;
    ctx.beginPath();
    ctx.moveTo(-6.5 * u, -26.6 * u);
    ctx.quadraticCurveTo(0.5 * u, -21.6 * u, 7.5 * u, -26.4 * u);
    ctx.stroke();

    /* Crisp Shakti geometric swatch & square frame emblem on chest */
    ctx.fillStyle = '#F4F1EA';
    ctx.fillRect(0.8 * u, -19 * u, 7.2 * u, 7.2 * u);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 0.8 * u;
    ctx.strokeRect(0.8 * u, -19 * u, 7.2 * u, 7.2 * u);
    ctx.fillStyle = '#161513';
    ctx.fillRect(2.6 * u, -17.2 * u, 3.6 * u, 3.6 * u);
    ctx.restore();
  }

  private drawHead(ctx: CanvasRenderingContext2D, P: Pose) {
    const u = this.u;
    const f = this.facing;

    ctx.strokeStyle = LINE;
    ctx.lineWidth = 6.2 * u;
    ctx.beginPath();
    ctx.moveTo(P.neck.x, P.neck.y + 1.5 * u);
    ctx.lineTo(P.neck.x + Math.sin(P.headAngle) * 5 * u, P.neck.y - Math.cos(P.headAngle) * 5 * u);
    ctx.stroke();
    ctx.strokeStyle = SKIN_SHADE;
    ctx.lineWidth = 4 * u;
    ctx.stroke();

    ctx.save();
    ctx.translate(P.head.x, P.head.y);
    ctx.rotate(P.headAngle);
    ctx.scale(f, 1);
    const ho = this.hairOff;

    const back: [number, number, number][] = [
      [-9.2, -5.2, 7],
      [-10.8, 1.2, 5.6],
      [-6.8, -11.4, 7.2],
      [0.2, -13.4, 7.4],
      [7.4, -11.6, 6.2],
      [11.2, -7.2, 4.4],
    ];
    blob(ctx, back, u, 1.5 * u, HAIR, ho);

    ctx.beginPath();
    ctx.ellipse(-6.4 * u, 2.6 * u, 2.9 * u, 3.6 * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = SKIN;
    ctx.fill();
    ctx.lineWidth = 1.4 * u;
    ctx.strokeStyle = LINE;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-6.2 * u, 2.8 * u, 1.2 * u, 1.8 * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = SKIN_SHADE;
    ctx.fill();

    const face = new Path2D();
    face.ellipse(2.2 * u, 1.8 * u, 12.6 * u, 12.8 * u, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2.6 * u;
    ctx.strokeStyle = LINE;
    ctx.stroke(face);
    ctx.fillStyle = SKIN;
    ctx.fill(face);
    ctx.save();
    ctx.clip(face);
    ctx.fillStyle = 'rgba(190,120,80,0.16)';
    ctx.beginPath();
    ctx.ellipse(-8 * u, 4 * u, 6 * u, 14 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const fringe: [number, number, number][] = [
      [-4.2, -10.2, 4.6],
      [0.8, -11.8, 4.8],
      [5.4, -10.8, 4.4],
      [9.4, -8.8, 3.4],
      [-8.2, -6, 3.8],
    ];
    blob(ctx, fringe, u, 1.4 * u, HAIR, ho * 0.6);
    ctx.strokeStyle = HAIR_LIGHT;
    ctx.lineWidth = 0.9 * u;
    ctx.beginPath();
    ctx.arc(0.8 * u, -12 * u + ho * 0.6, 2.4 * u, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();

    this.drawFace(ctx);
    ctx.restore();
  }

  private drawFace(ctx: CanvasRenderingContext2D) {
    const u = this.u;
    const e = this.emotion;

    const ex = this.eye.x * 0.75 * u;
    const ey = this.eye.y * 0.6 * u;
    const eyes: [number, number, number][] = [
      [2.2, 1.4, 1],
      [9.8, 1.1, 0.86],
    ];

    ctx.fillStyle = BLUSH;
    ctx.beginPath();
    ctx.ellipse(0.2 * u, 6 * u, 2.4 * u, 1.4 * u, 0, 0, Math.PI * 2);
    ctx.ellipse(11 * u, 5.8 * u, 1.8 * u, 1.2 * u, 0, 0, Math.PI * 2);
    ctx.fill();

    const raise =
      e === 'surprised' ? -1.6 : e === 'excited' || e === 'happy' ? -0.9 : e === 'curious' ? -0.5 : 0;
    ctx.strokeStyle = HAIR;
    ctx.lineWidth = 1.2 * u;
    ctx.lineCap = 'round';
    eyes.forEach(([x, y, s], i) => {
      const tilt = e === 'effort' ? (i === 0 ? 0.35 : -0.35) : e === 'curious' && i === 1 ? -0.25 : 0;
      const by = (y - 4.4 + raise + (e === 'effort' ? 0.6 : 0)) * u;
      const len = 1.7 * u * s;
      ctx.beginPath();
      ctx.moveTo(x * u - len * Math.cos(tilt), by - len * Math.sin(tilt));
      ctx.lineTo(x * u + len * Math.cos(tilt), by + len * Math.sin(tilt));
      ctx.stroke();
    });

    eyes.forEach(([x, y, s], i) => {
      const cx = x * u + ex * s;
      const cy = y * u + ey;
      ctx.fillStyle = '#161513';
      ctx.strokeStyle = '#161513';
      if (e === 'effort') {
        const d = i === 0 ? 1 : -1;
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.moveTo(cx - d * 1.5 * u * s, cy - 1.3 * u);
        ctx.lineTo(cx + d * 1.2 * u * s, cy);
        ctx.lineTo(cx - d * 1.5 * u * s, cy + 1.3 * u);
        ctx.stroke();
      } else if (e === 'happy') {
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.moveTo(cx - 1.7 * u * s, cy + 0.6 * u);
        ctx.quadraticCurveTo(cx, cy - 2.2 * u, cx + 1.7 * u * s, cy + 0.6 * u);
        ctx.stroke();
      } else {
        const big = e === 'excited' ? 1.22 : e === 'surprised' ? 1.15 : 1;
        const open = Math.max(0.08, 1 - this.blink);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 1.6 * u * s * big, 2.2 * u * s * big * open, 0, 0, Math.PI * 2);
        ctx.fill();
        if (open > 0.5) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(cx - 0.5 * u * s, cy - 0.85 * u * s * big, 0.62 * u * s, 0, Math.PI * 2);
          if (e === 'excited') ctx.arc(cx + 0.55 * u * s, cy + 0.7 * u * s, 0.32 * u * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    ctx.strokeStyle = 'rgba(120,70,45,0.75)';
    ctx.lineWidth = 1 * u;
    ctx.beginPath();
    ctx.moveTo(12.2 * u, 2.8 * u);
    ctx.quadraticCurveTo(14.2 * u, 4.4 * u, 12 * u, 5.4 * u);
    ctx.stroke();

    ctx.save();
    ctx.translate(7 * u, 8.6 * u);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.1 * u;
    if (e === 'surprised') {
      ctx.fillStyle = '#4a1f1a';
      ctx.beginPath();
      ctx.ellipse(0, 0.4 * u, 1.2 * u, 1.6 * u, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e === 'effort') {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(-2.8 * u, -1.1 * u, 5.6 * u, 2.4 * u, 0.9 * u);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 0.6 * u;
      ctx.beginPath();
      ctx.moveTo(-2.6 * u, 0.1 * u);
      ctx.lineTo(2.6 * u, 0.1 * u);
      for (const k of [-1.2, 0, 1.2]) {
        ctx.moveTo(k * u, -1 * u);
        ctx.lineTo(k * u, 1.2 * u);
      }
      ctx.stroke();
    } else if (e === 'happy' || e === 'excited') {
      const w = e === 'happy' ? 3 : 2.5;
      ctx.fillStyle = '#4a1f1a';
      ctx.beginPath();
      ctx.moveTo(-w * u, -0.7 * u);
      ctx.quadraticCurveTo(0, -1.2 * u, w * u, -0.9 * u);
      ctx.quadraticCurveTo(0.4 * u, 4.6 * u, -w * u, -0.7 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e07a74';
      ctx.beginPath();
      ctx.ellipse(0.2 * u, 1.7 * u, 1.3 * u, 0.7 * u, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e === 'curious') {
      ctx.beginPath();
      ctx.moveTo(-1.6 * u, 0.4 * u);
      ctx.quadraticCurveTo(0, -0.3 * u, 1.6 * u, -0.5 * u);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-2 * u, -0.2 * u);
      ctx.quadraticCurveTo(0, 1.5 * u, 2 * u, -0.4 * u);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMug(ctx: CanvasRenderingContext2D, x: number, y: number, held: boolean) {
    const u = this.u;
    const f = this.facing;
    const w = 5.6 * u;
    const h = 6.6 * u;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 1.2 * u;
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.arc(-(w / 2) * f, 0, 2 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, [0.6 * u, 0.6 * u, 1.6 * u, 1.6 * u]);
    ctx.fillStyle = '#F4F1EA';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ACCENT;
    ctx.fillRect(-w / 2 + 0.6 * u, -0.6 * u, w - 1.2 * u, 1.4 * u);
    if (held) {
      const t = performance.now() / 1000;
      ctx.strokeStyle = 'rgba(235,235,240,0.55)';
      ctx.lineWidth = 0.9 * u;
      for (const k of [-1, 1]) {
        const sx = k * 1.3 * u;
        ctx.beginPath();
        ctx.moveTo(sx, -h / 2 - 1 * u);
        ctx.bezierCurveTo(
          sx + Math.sin(t * 3 + k) * 1.6 * u,
          -h / 2 - 3 * u,
          sx - Math.sin(t * 3 + k) * 1.6 * u,
          -h / 2 - 5 * u,
          sx,
          -h / 2 - 7 * u,
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawSwatchPad(ctx: CanvasRenderingContext2D, hand: Pt) {
    const u = this.u;
    const a = clamp((this.phoneAmt - 0.3) / 0.5);
    const t = performance.now() / 1000;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(hand.x, hand.y - 3.6 * u);
    ctx.rotate(-0.12 * this.facing);
    ctx.scale(1.3, 1.3);
    ctx.fillStyle = '#161513';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.1 * u;
    ctx.beginPath();
    ctx.roundRect(-2.6 * u, -4.4 * u, 5.2 * u, 8.8 * u, 1.1 * u);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F4F1EA';
    ctx.fillRect(-1.9 * u, -3.6 * u, 3.8 * u, 6.6 * u);
    ctx.fillStyle = '#E8452C';
    ctx.fillRect(-1.5 * u, -3.2 * u, 3 * u, 2 * u);
    ctx.fillStyle = '#2340D9';
    ctx.fillRect(-1.5 * u, -0.8 * u, 1.4 * u, 1.4 * u);
    ctx.fillStyle = '#F2B01E';
    ctx.fillRect(0.1 * u, -0.8 * u, 1.4 * u, 1.4 * u);
    ctx.restore();

    const tap = Math.max(0, Math.sin(t * 5)) ** 6;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.beginPath();
    ctx.arc(hand.x - 1.2 * u * this.facing, hand.y - 1.6 * u - tap * 1.4 * u, 1.6 * u, 0, Math.PI * 2);
    ctx.fillStyle = SKIN;
    ctx.fill();
    ctx.lineWidth = 0.9 * u;
    ctx.strokeStyle = LINE;
    ctx.stroke();
    ctx.restore();
  }

  private drawSweat(ctx: CanvasRenderingContext2D, P: Pose) {
    const u = this.u;
    const f = this.facing;
    const a = clamp((this.pull - 0.55) / 0.3);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(P.head.x - 9 * u * f, P.head.y - 10 * u);
    ctx.fillStyle = '#a9d3ee';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1 * u;
    ctx.beginPath();
    ctx.moveTo(0, -2.6 * u);
    ctx.quadraticCurveTo(2 * u, 0.4 * u, 0, 1.6 * u);
    ctx.quadraticCurveTo(-2 * u, 0.4 * u, 0, -2.6 * u);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function mix(a: Pt, b: Pt, t: number): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function blob(
  ctx: CanvasRenderingContext2D,
  circles: [number, number, number][],
  u: number,
  line: number,
  fill: string,
  bounce: number,
) {
  const pass = (grow: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y, r] of circles) {
      const by = y < -6 ? bounce : bounce * 0.3;
      ctx.moveTo((x + r) * u + grow, y * u + by);
      ctx.arc(x * u, y * u + by, r * u + grow, 0, Math.PI * 2);
    }
    ctx.fill();
  };
  pass(line, LINE);
  pass(0, fill);
}
