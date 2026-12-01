import { incident, pick } from '@/data/studioIncident';
import { experience } from '@/state/experience';
import { clamp, damp, lerp, type Pt } from '@/utils/math';
import { sound } from '@/utils/sound';
import { cursorState } from '@/components/cursorState';
import { IncidentLog, type LogDom } from './IncidentLog';
import { StudioCharacter } from './StudioCharacter';
import { WireWorld, type HeroAnchors } from './WireWorld';
import { INTRO } from './introTimeline';

export interface IntroDom {
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  hit: HTMLElement;
  card: HTMLElement;
  hint: HTMLElement;
  bubble: HTMLElement;
  night: HTMLElement;
  log: LogDom;
  onCardInteractive: (on: boolean) => void;
  onCue: (on: boolean) => void;
  onAutoPlayEnd?: () => void;
  onCardAutoOpen?: () => void;
}

export class IntroEngine {
  readonly world: WireWorld;
  readonly char: StudioCharacter;
  private readonly log: IncidentLog;
  private readonly backCtx: CanvasRenderingContext2D;
  private readonly frontCtx: CanvasRenderingContext2D;
  private readonly dom: IntroDom;

  private W = window.innerWidth;
  private H = window.innerHeight;
  private dpr = Math.min(2, window.devicePixelRatio || 1);

  private raf = 0;
  private lastT = 0;
  private paused = false;
  private portfolio = false;
  private reduced = false;
  private nightClass = true;

  private autoPlay = false;
  private autoFocusT = 0;
  private idle = 0;
  private demoDone = 0;
  private demoing = false;
  private demoT = 0;
  private holding = false;
  private keyPull = false;
  private drag: { kind: 'wire' | 'card'; pointerId: number; last: Pt } | null = null;
  private cardFrozen = false;

  private sceneT = 0;
  private noticeDone = false;
  private recoverDone = false;
  private revealT = 0;
  private bubbleAlpha = 0;
  private lastBubbleText = '';
  private nudgeIndex = 0;

  constructor(dom: IntroDom, reduced: boolean) {
    this.dom = dom;
    this.reduced = reduced;
    this.backCtx = dom.back.getContext('2d')!;
    this.frontCtx = dom.front.getContext('2d')!;
    this.world = new WireWorld(this.W, this.H);
    const L = this.world.layout;
    this.char = new StudioCharacter(-30, L.ground, L.charH);
    this.log = new IncidentLog(dom.log);
    this.log.reset();

    this.world.onUp = (wire, upCount, total) => {
      sound.plug();
      this.log.wireUp(wire.spec.id, upCount, total);
      if (upCount === total) {
        this.log.resolve();
        this.startRecovery();
      }
    };

    this.resize(true);
    if (reduced) {
      this.setupReduced();
    } else {
      this.bindEvents();
      this.startLoop();
    }
  }

  private setupReduced() {
    this.world.markAllUp();
    this.world.params.night = 0;
    this.world.params.recover = 1;
    this.world.params.reveal = 1;
    this.world.placeAll();
    this.char.x = this.world.layout.charX;
    this.char.setMode('urge');
    this.world.card.revealed = true;
    this.world.card.opacity = 1;
    this.world.card.scale = 1;
    this.dom.night.style.opacity = '0';
    document.documentElement.classList.remove('is-night');
    this.nightClass = false;
    this.log.resolve();
    experience.set('CARD_FOCUS');
    this.dom.onCardInteractive(true);
    this.dom.onCue(true);
    this.syncDom();
    this.render();
  }

  setHeroAnchors(a: HeroAnchors) {
    this.world.setHeroAnchors(a);
    this.wake();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (!paused) this.wake();
  }

  wake() {
    if (!this.raf && !this.paused && !this.reduced) {
      this.lastT = performance.now();
      this.raf = requestAnimationFrame(this.loop);
    }
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.unbindEvents();
  }

  private onResize = () => this.resize(false);

  private resize(force: boolean) {
    const prevH = this.H;
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    if (!force && this.W < 760 && Math.abs(prevH - this.H) < 140) return;

    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [this.dom.back, this.dom.front]) {
      c.width = Math.round(this.W * this.dpr);
      c.height = Math.round(this.H * this.dpr);
      c.style.width = `${this.W}px`;
      c.style.height = `${this.H}px`;
    }
    this.backCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.frontCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.world.resize(this.W, this.H);
    const L = this.world.layout;
    this.char.resize(L.ground, L.charH);
    this.syncDom();
    this.render();
  }

  private onPointerDown = (e: PointerEvent) => {
    if (this.portfolio || experience.reached('TRANSITION')) return;
    if (e.button > 0) return;
    const hit = this.world.hitTest(e.clientX, e.clientY, 54);
    this.dom.hit.setPointerCapture(e.pointerId);
    this.drag = { kind: 'wire', pointerId: e.pointerId, last: { x: e.clientX, y: e.clientY } };
    this.holding = true;
    this.idle = 0;
    if (hit) {
      this.world.pluck(hit.wire, 0.9);
      sound.pluck(0.75);
    } else {
      sound.pluck(0.45);
    }
    if (experience.get() === 'DISCOVERY' || experience.get() === 'INTRO') experience.set('PULLING');
    this.world.pull(e.clientX, e.clientY);
    cursorState.set('drag', 'PULL');
  };

  private onPointerMove = (e: PointerEvent) => {
    const x = e.clientX;
    const y = e.clientY;
    if (!this.portfolio) {
      this.char.look = { x, y };
    }
    if (this.drag) {
      const dx = x - this.drag.last.x;
      const dy = y - this.drag.last.y;
      this.drag.last = { x, y };
      if (this.drag.kind === 'card') {
        this.world.card.drag(dx, dy);
      } else {
        this.world.pull(x, y);
        const speed = Math.hypot(dx, dy);
        if (speed > 2) {
          this.world.progress = clamp(this.world.progress + speed / (this.W * 2.2));
        }
      }
      this.idle = 0;
      return;
    }

    if (!this.portfolio && !experience.reached('CARD_REVEAL') && e.pointerType === 'mouse') {
      const hit = this.world.hitTest(x, y, 36);
      cursorState.set(hit ? 'wire' : 'default', hit ? 'GRAB' : '');
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.drag || this.drag.pointerId !== e.pointerId) return;
    if (this.drag.kind === 'wire') {
      this.world.endPull();
      this.world.progress = clamp(this.world.progress + INTRO.releaseBonus);
    } else {
      this.world.card.dragging = false;
    }
    this.drag = null;
    this.holding = false;
    cursorState.set('default');
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.portfolio || experience.reached('CARD_REVEAL')) return;
    if (e.code === 'Space' || e.code === 'ArrowLeft') {
      if ((e.target as HTMLElement)?.tagName === 'BUTTON') return;
      e.preventDefault();
      this.keyPull = true;
      this.holding = true;
      if (experience.get() === 'DISCOVERY' || experience.get() === 'INTRO') experience.set('PULLING');
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'Space' || e.code === 'ArrowLeft') {
      this.keyPull = false;
      this.holding = false;
    }
  };

  startCardDrag(e: { clientX: number; clientY: number; pointerId: number }) {
    if (this.portfolio || this.cardFrozen) return;
    this.world.card.dragging = true;
    this.drag = { kind: 'card', pointerId: e.pointerId, last: { x: e.clientX, y: e.clientY } };
    cursorState.set('drag', 'DRAG');
  }

  hoverCard(hovering: boolean) {
    this.world.card.hovered = hovering;
    this.char.exciteTarget = hovering ? 1 : 0;
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.dom.hit.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private unbindEvents() {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.dom.hit.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  private startRecovery() {
    if (this.recoverDone) return;
    this.recoverDone = true;
    experience.set('ORGANIZING');
    this.char.holding = false;
    this.char.setMode('idle');
    this.showBubble(incident.recoveredBubble);
    sound.reveal();
  }

  private startLoop() {
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    if (this.paused) {
      this.raf = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastT) / 1000));
    this.lastT = now;

    this.step(dt);
    this.syncDom();
    this.render();

    this.raf = requestAnimationFrame(this.loop);
  };

  private step(dt: number) {
    const s = experience.get();
    const L = this.world.layout;
    this.sceneT += dt;

    if (!this.portfolio) {
      // Phase 1: Studio designer walks in & discovers scattered layers
      if (s === 'INTRO' && this.sceneT > INTRO.enterDelay) {
        this.char.walkTo(L.charX);
        if (!this.noticeDone && Math.abs(this.char.x - L.charX) < 10) {
          this.noticeDone = true;
          this.char.setMode('notice');
          this.showBubble(incident.notice);
          experience.set('DISCOVERY');
        }
      }

      // Phase 2: Pull / autoPlay / nudge
      if (s === 'DISCOVERY' || s === 'PULLING') {
        const wallAnchor = this.world.blockAnchor(0);
        const rackAnchor = this.world.rackAnchor(0);
        const shoulderY = L.ground - L.charH * 0.55;
        const aimDir = { x: wallAnchor.x - this.char.x, y: wallAnchor.y - shoulderY };
        const startPullX = L.charX;
        const endPullX = L.rackX + L.rackW + L.charH * 0.24;
        const dragTargetX = lerp(startPullX, Math.max(startPullX - L.charH * 0.72, endPullX), clamp(this.world.progress));
        if (this.autoPlay || this.holding || this.keyPull) {
          this.idle = 0;
          const rate = this.autoPlay ? INTRO.autoRate * 1.45 : INTRO.pullRate * 1.45;
          this.world.progress = clamp(this.world.progress + dt * rate);
          if (this.char.mode !== 'pull') this.char.setMode('pull');
          this.char.facing = 1;
          this.char.holding = true;
          this.char.pullTarget = clamp(0.55 + this.world.progress * 0.55);
          this.char.x = damp(this.char.x, dragTargetX, 5.5, dt);
          this.char.targetX = this.char.x;
          this.char.wireDir = aimDir;
          this.char.look = this.world.progress > 0.7 ? rackAnchor : wallAnchor;
          const [h0, h1] = this.char.gripPair();
          this.world.holdAt(h0, h1);
        } else {
          this.idle += dt;

          if (this.idle > INTRO.demoAfter && this.demoDone < INTRO.demoCount && !this.demoing) {
            this.demoing = true;
            this.demoT = 0;
            this.showBubble(incident.nudge[this.nudgeIndex % incident.nudge.length]);
            this.nudgeIndex++;
          }
          if (this.demoing) {
            this.demoT += dt;
            this.char.setMode('pull');
            this.char.facing = 1;
            this.char.holding = true;
            this.char.pullTarget = 0.65;
            this.char.x = damp(this.char.x, dragTargetX, 5.5, dt);
            this.char.targetX = this.char.x;
            this.char.wireDir = aimDir;
            this.char.look = wallAnchor;
            const [h0, h1] = this.char.gripPair();
            this.world.holdAt(h0, h1);
            this.world.progress = clamp(this.world.progress + dt * INTRO.demoBonus);
            if (this.demoT > 1.1) {
              this.demoing = false;
              this.demoDone++;
              this.idle = 0;
              this.char.holding = false;
              this.world.holdAt(null);
              this.char.setMode('idle');
            }
          } else {
            this.char.holding = false;
            this.char.pullTarget = 0;
            this.world.holdAt(null);
            if (this.char.mode === 'pull') this.char.setMode('idle');
          }
        }
        this.log.setProgress(this.world.progress);
      } else {
        this.world.holdAt(null);
      }

      // Phase 3: Lights warm up, card descends
      if (s === 'ORGANIZING') {
        this.world.params.recover = damp(this.world.params.recover, 1, 3.2, dt);
        this.world.params.night = damp(this.world.params.night, 0, 2.5, dt);
        this.world.params.reveal = damp(this.world.params.reveal, 1, 2.2, dt);
        this.revealT += dt;
        if (this.revealT > 0.65 && !this.world.card.revealed) {
          this.world.card.revealed = true;
          experience.set('CARD_REVEAL');
        }
      }

      if (s === 'CARD_REVEAL') {
        this.world.params.recover = damp(this.world.params.recover, 1, 4, dt);
        this.world.params.night = damp(this.world.params.night, 0, 4, dt);
        this.world.params.reveal = damp(this.world.params.reveal, 1, 3.2, dt);
        this.revealT += dt;
        if (this.revealT > 1.55) {
          experience.set('CARD_FOCUS');
          this.dom.onCardInteractive(true);
          this.dom.onCue(true);
          this.char.pointAtPt = { x: L.cardAnchor.x, y: L.cardAnchor.y + L.cardH * 0.45 };
          this.char.setMode('urge');
        }
      }

      if (s === 'CARD_FOCUS') {
        this.world.params.night = damp(this.world.params.night, 0, 5, dt);
        this.world.params.reveal = damp(this.world.params.reveal, 1, 5, dt);
        if (this.autoPlay) {
          this.autoFocusT += dt;
          if (this.autoFocusT > INTRO.autoOpenAfter) {
            this.autoPlay = false;
            this.dom.onAutoPlayEnd?.();
            this.dom.onCardAutoOpen?.();
          }
        }
      }
    }

    this.char.update(dt);
    this.world.update(dt);
  }

  private showBubble(text: string) {
    if (text === this.lastBubbleText && this.bubbleAlpha > 0.5) return;
    this.lastBubbleText = text;
    this.dom.bubble.textContent = text;
    this.bubbleAlpha = 1;
  }

  private syncDom() {
    const L = this.world.layout;
    const s = experience.get();
    const w = this.world;

    // Hanging profile card transform & depth shadow
    const c = w.card;
    const cardAlpha = c.revealed ? c.opacity : 0;
    this.dom.card.style.opacity = cardAlpha.toFixed(3);
    this.dom.card.style.transform = `translate3d(${c.hx.toFixed(1)}px, ${c.hy.toFixed(1)}px, 0) translateX(-50%) rotate(${c.theta.toFixed(4)}rad) scale(${c.scale.toFixed(3)})`;
    this.dom.card.style.setProperty('--lift', c.lift.toFixed(3));

    // Hint chip shown before first full pull
    const showHint = (s === 'DISCOVERY' || s === 'PULLING') && !this.holding && !this.autoPlay && w.progress < 0.7;
    const hintAlpha = showHint ? 1 : 0;
    const g = w.gripPoint();
    this.dom.hint.style.opacity = hintAlpha.toFixed(2);
    this.dom.hint.style.transform = `translate3d(${clamp(g.x - 42, 16, L.w - 190).toFixed(1)}px, ${(g.y - 46).toFixed(1)}px, 0)`;

    // Speech bubble near character's head
    if (this.sceneT > 4.2 && !this.holding && s === 'DISCOVERY') {
      this.bubbleAlpha = Math.max(0, this.bubbleAlpha - 0.004);
    } else if (s === 'CARD_FOCUS') {
      this.bubbleAlpha = clamp(this.char.bubble);
      if (this.bubbleAlpha > 0.3 && this.lastBubbleText !== incident.cardCue) {
        this.lastBubbleText = incident.cardCue;
        this.dom.bubble.textContent = incident.cardCue;
      }
    } else if (this.sceneT > 3.2 && s !== 'ORGANIZING') {
      this.bubbleAlpha = Math.max(0, this.bubbleAlpha - 0.01);
    }

    const headX = this.char.x + L.charH * 0.06;
    const headY = L.ground - L.charH * 0.85;
    this.dom.bubble.style.opacity = this.bubbleAlpha.toFixed(3);
    this.dom.bubble.style.transform = `translate3d(${headX.toFixed(1)}px, ${(headY - L.charH * 0.25).toFixed(1)}px, 0) scale(${(0.85 + this.bubbleAlpha * 0.15).toFixed(3)})`;

    const night = w.params.night > 0.5;
    if (night !== this.nightClass) {
      this.nightClass = night;
      document.documentElement.classList.toggle('is-night', night);
    }
    this.dom.night.style.opacity = w.params.night.toFixed(3);
  }

  private render() {
    this.world.dark = document.documentElement.dataset.theme === 'dark';
    this.world.draw(this.backCtx, this.frontCtx);
    if (!this.portfolio) {
      this.char.draw(this.backCtx);
      this.char.drawFrontGripFingers(this.frontCtx);
    }
  }

  cardPose() {
    const c = this.world.card;
    return { x: c.hx, y: c.hy, theta: c.theta };
  }

  beginTransition() {
    this.cardFrozen = true;
    this.world.card.frozen = true;
    this.world.card.revealed = false;
    if (this.drag) this.drag = null;
    this.world.capture();
    this.char.holding = false;
    this.char.exciteTarget = 0;
    this.char.setMode('cheer');
    this.wake();
  }

  enterPortfolio() {
    this.portfolio = true;
    this.dom.hit.style.pointerEvents = 'none';
    this.char.alpha = 0;
    this.world.params.labels = 0;
    this.world.params.ground = 0;
    cursorState.set('default');
    this.wake();
  }

  play(): boolean {
    const s = experience.get();
    if (this.autoPlay || this.reduced || experience.reached('TRANSITION')) return false;
    this.autoPlay = true;
    this.idle = 0;
    if (s === 'CARD_FOCUS') this.autoFocusT = INTRO.autoOpenAfter - 0.6;
    this.wake();
    return true;
  }

  skip() {
    this.autoPlay = false;
    this.drag = null;
    this.world.markAllUp();
    this.world.params.recover = 1;
    this.world.params.night = 0;
    this.world.params.reveal = 0;
    this.world.params.portfolio = 1;
    this.world.progress = 1;
    this.cardFrozen = true;
    this.world.card.frozen = true;
    this.world.card.revealed = false;
    this.world.capture();
    this.dom.card.style.visibility = 'hidden';
    this.dom.night.style.opacity = '0';
    document.documentElement.classList.remove('is-night');
    this.char.alpha = 0;
    this.wake();
  }

  snap() {
    this.world.placeAll();
    this.wake();
  }

  highlightNav(index: number | null) {
    for (const wire of this.world.wires) {
      const on = index !== null && wire.spec.nav === index;
      if (on && wire.glowTarget === 0) this.world.pluck(wire, 0.7);
      wire.glowTarget = on ? 1 : 0;
    }
    this.wake();
  }
}

void pick;
