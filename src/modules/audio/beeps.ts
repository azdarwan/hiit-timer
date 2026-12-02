/** Bips générés par Web Audio, aucun fichier son. */
export class BeepService {
  private ctx: AudioContext | null = null;
  private volume = 0.7;

  /** À appeler depuis un gestionnaire de clic (débloque Safari/iOS). */
  init(): void {
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      // silencieux
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  /** Bip de décompte (3, 2, 1). */
  tick(): void {
    this.beep(880, 90);
  }

  /** Bip de moitié d'exercice (double, plus aigu, distinct du 3-2-1). */
  half(): void {
    this.beep(1046, 80);
    setTimeout(() => this.beep(1046, 80), 150);
  }

  /** Signal de transition de phase. */
  transition(): void {
    this.beep(660, 180);
  }

  /** Signal de fin de séance. */
  finish(): void {
    this.beep(523, 250);
    setTimeout(() => this.beep(659, 250), 260);
    setTimeout(() => this.beep(784, 400), 520);
  }

  private beep(freq: number, durationMs: number): void {
    if (!this.ctx || this.volume <= 0) return;
    try {
      const ctx = this.ctx;
      // Safari/iOS : le contexte peut être « suspended » ou « interrupted »
      // (état propre à WebKit, absent du type TS) quand une autre source
      // audio a pris le relais : on tente un resume à chaque bip, le
      // prochain sonne (bug du 1/12 : bips muets en puce Musique).
      if (ctx.state !== 'running') void ctx.resume();
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const oscGain = ctx.createGain();
      const harmGain = ctx.createGain();
      const env = ctx.createGain();
      // Bips plus perçants (2/12) : onde carrée (beaucoup plus puissante
      // que l'ancien sinus, même à volume égal) + une harmonique à
      // l'octave pour la brillance, sans écrêtage (crête ~0,87 à fond).
      osc.type = 'square';
      osc.frequency.value = freq;
      harm.type = 'sine';
      harm.frequency.value = freq * 2;
      oscGain.gain.value = 0.62;
      harmGain.gain.value = 0.25;
      const t = ctx.currentTime;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(this.volume, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + durationMs / 1000);
      osc.connect(oscGain);
      harm.connect(harmGain);
      oscGain.connect(env);
      harmGain.connect(env);
      env.connect(ctx.destination);
      osc.start(t);
      harm.start(t);
      osc.stop(t + durationMs / 1000 + 0.05);
      harm.stop(t + durationMs / 1000 + 0.05);
    } catch {
      // silencieux
    }
  }
}
