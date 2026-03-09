class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled: boolean = false;
  private volumeMultiplier: number = 0.5;

  private initCtx() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextClass) this.ctx = new AudioContextClass();
      }
      if (this.ctx?.state === 'suspended') this.ctx.resume();
    } catch (e) {
      console.warn('[SoundEffects] Web Audio context initialization failed:', e);
    }
  }

  setEnabled(val: boolean) {
    this.enabled = val;
    if (val) this.initCtx();
  }

  setVolume(percent: number) {
    this.volumeMultiplier = percent / 100;
  }

  private osc(
    type: OscillatorType,
    freqStart: number, freqEnd: number,
    gainStart: number, _gainEnd: number,
    startAt: number, duration: number,
    rampType: 'exp' | 'lin' = 'exp',
  ) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freqStart, startAt);
    if (rampType === 'exp') {
      o.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 0.01), startAt + duration);
    } else {
      o.frequency.linearRampToValueAtTime(freqEnd, startAt + duration);
    }
    g.gain.setValueAtTime(gainStart * this.volumeMultiplier, startAt);
    g.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(startAt);
    o.stop(startAt + duration + 0.005);
  }

  // Short mechanical "thock" — two-layer: click transient + low body
  playClick() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      this.osc('square', 1200, 280, 0.05, 0.001, t, 0.012);
      this.osc('sine',   150,  55,  0.07, 0.001, t, 0.028);
    } catch { /* silent */ }
  }

  // Warm triangle arpeggio (C5→E5→G5→C6) — softer than square, final note sustained
  playSuccess() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      const step  = 0.075;
      notes.forEach((freq, i) => {
        const isLast = i === notes.length - 1;
        this.osc('triangle', freq, freq, 0.18, 0.001, t + i * step, isLast ? 0.32 : step + 0.01);
      });
      // Warm sine pad underneath final note for richness
      this.osc('sine', 523.25, 523.25, 0.04, 0.001, t + 3 * step, 0.35);
    } catch { /* silent */ }
  }

  // Two-note descending alarm — "dun-dun" with staggered sawtooth
  playFailure() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      this.osc('sawtooth', 220, 90, 0.22, 0.001, t,        0.19, 'lin');
      this.osc('sawtooth', 165, 65, 0.18, 0.001, t + 0.12, 0.19, 'lin');
    } catch { /* silent */ }
  }

  // Boot sweep — dual sine (root + fifth) ramping to 900 Hz
  playPowerOn() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Root sweep
      this.osc('sine', 180, 900,  0.07, 0.001, t, 0.45);
      // Fifth above (×1.5)
      this.osc('sine', 270, 1350, 0.03, 0.001, t, 0.45);
    } catch { /* silent */ }
  }

  // Triumphant 5-note arpeggio → held major chord
  playLevelUp() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t    = this.ctx.currentTime;
      const arp  = [392, 494, 587, 784, 988]; // G4 B4 D5 G5 B5
      const step = 0.065;
      arp.forEach((freq, i) => {
        this.osc('sine', freq, freq, 0.20, 0.001, t + i * step, step + 0.04);
      });
      // Held triad: G4 + D5 + G5
      const chordStart = t + arp.length * step + 0.02;
      [[392, 0.12], [587, 0.09], [784, 0.07]].forEach(([freq, gain]) => {
        this.osc('sine', freq as number, freq as number, gain as number, 0.001, chordStart, 0.55);
      });
    } catch { /* silent */ }
  }

  // Ascending two-note ping for skill/feature unlock
  playUnlock() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      this.osc('sine', 800,  800,  0.14, 0.001, t,        0.10);
      this.osc('sine', 1200, 1200, 0.10, 0.001, t + 0.07, 0.22);
    } catch { /* silent */ }
  }
}

export const sound = new SoundEffects();
