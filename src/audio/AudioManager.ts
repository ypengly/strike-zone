/** Everything is synthesised with WebAudio: rolling rumble, pin clacks, strike/spare jingles, crowd, music. */
export class AudioManager {
  paused = false;
  private ac?: AudioContext; private sg!: GainNode; private mu!: GainNode; private roll!: GainNode; private nb!: AudioBuffer;
  private beat = 0; private sfx = 0.7; private mus = 0.3;
  private static NOTES = [110, 110, 165, 110, 131, 131, 196, 131];

  /** Must be called from a user gesture. Safe to call repeatedly. */
  init(): void {
    if (this.ac) { if (this.ac.state === 'suspended') void this.ac.resume(); return; }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = new AC(); this.ac = ac;
      this.sg = ac.createGain(); this.mu = ac.createGain(); this.sg.connect(ac.destination); this.mu.connect(ac.destination); this.setVolumes(this.sfx, this.mus);
      const n = ac.sampleRate * 2; this.nb = ac.createBuffer(1, n, ac.sampleRate);
      const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = this.nb; src.loop = true;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
      this.roll = ac.createGain(); this.roll.gain.value = 0; src.connect(f); f.connect(this.roll); this.roll.connect(this.sg); src.start();
      setInterval(() => this.music(), 260);
    } catch { this.ac = undefined; }
  }
  setVolumes(sfx: number, mus: number): void { this.sfx = sfx; this.mus = mus; if (this.ac) { this.sg.gain.value = sfx; this.mu.gain.value = mus * 0.35; } }
  setRoll(level: number): void { if (this.ac) this.roll.gain.value = level; }
  private music(): void {
    if (!this.ac || this.paused) return;
    const f = AudioManager.NOTES[this.beat % 8];
    this.tone(f, 0, 0.22, 'sawtooth', 0.3, this.mu); if (this.beat % 4 === 0) this.tone(f * 4, 0, 0.1, 'triangle', 0.15, this.mu); this.beat++;
  }
  private tone(f: number, t: number, d: number, type: OscillatorType = 'square', g = 0.2, out?: GainNode): void {
    const ac = this.ac; if (!ac) return;
    const o = ac.createOscillator(), e = ac.createGain(), T = ac.currentTime + t;
    o.type = type; o.frequency.value = f; e.gain.setValueAtTime(g, T); e.gain.exponentialRampToValueAtTime(0.001, T + d);
    o.connect(e); e.connect(out || this.sg); o.start(T); o.stop(T + d + 0.05);
  }
  private noise(d: number, freq: number, g: number): void {
    const ac = this.ac; if (!ac) return;
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), e = ac.createGain(), T = ac.currentTime;
    s.buffer = this.nb; b.type = 'bandpass'; b.frequency.value = freq;
    e.gain.setValueAtTime(0.001, T); e.gain.linearRampToValueAtTime(g, T + d * 0.2); e.gain.exponentialRampToValueAtTime(0.001, T + d);
    s.connect(b); b.connect(e); e.connect(this.sg); s.start(T); s.stop(T + d + 0.05);
  }
  click(): void { this.tone(700, 0, 0.06, 'square', 0.12); }
  hit(v: number): void { this.tone(500 + Math.random() * 900, 0, 0.08, 'square', Math.min(0.4, v * 0.12)); this.noise(0.1, 2000, Math.min(0.5, v * 0.15)); }
  strike(): void { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.09, 0.4, 'triangle', 0.25)); this.noise(1.8, 1100, 0.5); }
  spare(): void { this.tone(523, 0, 0.3, 'triangle', 0.25); this.tone(784, 0.12, 0.4, 'triangle', 0.25); this.noise(1.2, 1100, 0.3); }
}
