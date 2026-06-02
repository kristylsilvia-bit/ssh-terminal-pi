/**
 * Tiny Web Audio synth — no audio files needed. Generates arcade-style tones for
 * correct/wrong/level-up/coin/click events. Lazily creates the AudioContext on
 * first use (must be triggered by a user gesture in most browsers).
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  enabled = true;

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** Unlock audio on first user interaction. */
  unlock() {
    this.ensureContext();
  }

  private tone(freq: number, start: number, duration: number, type: OscillatorType = "sine", peak = 0.18) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  private play(notes: { freq: number; at: number; dur: number; type?: OscillatorType; peak?: number }[]) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const n of notes) this.tone(n.freq, now + n.at, n.dur, n.type ?? "sine", n.peak);
  }

  /** Ascending chime for a correct answer. */
  correct() {
    this.play([
      { freq: 523.25, at: 0, dur: 0.14 }, // C5
      { freq: 659.25, at: 0.1, dur: 0.14 }, // E5
      { freq: 783.99, at: 0.2, dur: 0.22 }, // G5
    ]);
  }

  /** Descending buzzer for a wrong answer. */
  wrong() {
    this.play([
      { freq: 220, at: 0, dur: 0.18, type: "sawtooth", peak: 0.14 },
      { freq: 164.81, at: 0.12, dur: 0.28, type: "sawtooth", peak: 0.14 },
    ]);
  }

  /** Triumphant fanfare for leveling up. */
  levelUp() {
    this.play([
      { freq: 523.25, at: 0, dur: 0.12 },
      { freq: 659.25, at: 0.1, dur: 0.12 },
      { freq: 783.99, at: 0.2, dur: 0.12 },
      { freq: 1046.5, at: 0.3, dur: 0.32, peak: 0.2 },
    ]);
  }

  coin() {
    this.play([
      { freq: 987.77, at: 0, dur: 0.07, type: "square", peak: 0.1 },
      { freq: 1318.51, at: 0.06, dur: 0.12, type: "square", peak: 0.1 },
    ]);
  }

  click() {
    this.play([{ freq: 330, at: 0, dur: 0.05, type: "triangle", peak: 0.08 }]);
  }

  gameOver() {
    this.play([
      { freq: 392, at: 0, dur: 0.2, type: "sawtooth", peak: 0.14 },
      { freq: 311.13, at: 0.18, dur: 0.2, type: "sawtooth", peak: 0.14 },
      { freq: 261.63, at: 0.36, dur: 0.4, type: "sawtooth", peak: 0.14 },
    ]);
  }
}

export const sound = new SoundManager();
