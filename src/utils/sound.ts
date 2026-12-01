/**
 * Synthesized tactile feedback using Web Audio API. Off by default; toggled via the
 * top bar sound button.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private on = false;

  isOn() {
    return this.on;
  }

  toggle(): boolean {
    this.on = !this.on;
    if (this.on) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ctx && Ctx) this.ctx = new Ctx();
      if (this.ctx?.state === 'suspended') void this.ctx.resume();
      this.tone(520, 0.06, 0.04);
    }
    return this.on;
  }

  private tone(freq: number, dur: number, gain: number, endFreq?: number) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  plug() {
    this.tone(180, 0.07, 0.08, 95);
    window.setTimeout(() => this.tone(620, 0.09, 0.04, 780), 30);
  }

  pluck(intensity = 0.5) {
    const f = 140 + intensity * 120;
    this.tone(f, 0.14, 0.035 * Math.min(1, intensity), f * 0.7);
  }

  reveal() {
    [330, 415, 494, 659].forEach((f, i) => window.setTimeout(() => this.tone(f, 0.28, 0.035), i * 65));
  }

  whoosh() {
    this.tone(240, 0.25, 0.045, 580);
  }
}

export const sound = new SoundEngine();
