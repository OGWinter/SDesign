import { clamp, damp, type Pt } from '@/utils/math';

const DETENT = 0.03;
const MAX_ANGLE = 0.72;
const SCALE_AT_REVEAL = 0.25;

/**
 * Physical hanging card driven by its pivot tension & pendulum inertia.
 */
export class CardRig {
  anchor: Pt = { x: 0, y: 0 };
  offset: Pt = { x: 0, y: 0 };
  hookOffset = 2;

  hx = 0;
  hy = 0;
  theta = 0;
  omega = 0;
  scale = SCALE_AT_REVEAL;
  revealed = false;
  frozen = false;

  dragging = false;
  hovered = false;
  lift = 0;
  opacity = 0;
  dragShift: Pt = { x: 0, y: 0 };

  private lastAnchor: Pt = { x: 0, y: 0 };
  private anchorVx = 0;

  setAnchor(anchor: Pt, dt: number) {
    if (dt > 0 && (this.lastAnchor.x !== 0 || this.lastAnchor.y !== 0)) {
      this.anchorVx = damp(this.anchorVx, (anchor.x - this.lastAnchor.x) / dt, 10, dt);
    }
    this.lastAnchor = { ...anchor };
    this.anchor = { ...anchor };
    this.hx = anchor.x + this.offset.x + this.dragShift.x;
    this.hy = anchor.y + this.offset.y + this.dragShift.y + this.hookOffset;
  }

  applyWeight(weight: Pt, weightTarget: Pt, dt: number, wireStrength: number) {
    const k = clamp(1 - Math.exp(-9 * dt));
    weight.x += (weightTarget.x - weight.x) * k;
    weight.y += (weightTarget.y - weight.y) * k;
    if (this.revealed && wireStrength > 0.01) {
      weight.x += (this.hx - weight.x) * wireStrength;
      weight.y += (this.hy - weight.y) * wireStrength;
    }
  }

  snap() {
    this.hx = this.anchor.x + this.offset.x + this.dragShift.x;
    this.hy = this.anchor.y + this.offset.y + this.dragShift.y + this.hookOffset;
  }

  update(dt: number, ambientImpulse: number) {
    if (this.frozen) return;

    this.omega += (ambientImpulse - this.anchorVx * 0.0022) * dt;
    this.omega -= (Math.sin(this.theta) * 14 + this.omega * 2.2) * dt;
    if (Math.abs(this.theta) < DETENT) this.omega -= this.theta * 18 * dt;
    this.theta = clamp(this.theta + this.omega * dt, -MAX_ANGLE, MAX_ANGLE);

    this.scale = this.revealed ? damp(this.scale, 1, 7, dt) : SCALE_AT_REVEAL;
    this.opacity = this.revealed ? damp(this.opacity, 1, 8, dt) : 0;
    this.lift = damp(this.lift, this.dragging ? 1 : this.hovered ? 0.35 : 0, 10, dt);
    if (!this.dragging) {
      this.dragShift.x = damp(this.dragShift.x, 0, 10, dt);
      this.dragShift.y = damp(this.dragShift.y, 0, 10, dt);
    }
    this.snap();
  }

  drag(dx: number, dy: number) {
    this.dragShift.x = clamp(dx * 0.25, -30, 30);
    this.dragShift.y = clamp(dy * 0.25, -24, 24);
    this.omega += dx * 0.0018;
  }
}
