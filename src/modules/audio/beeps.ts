/**
 * Bips générés par Web Audio, aucun fichier son.
 *
 * Cycle de vie du contexte (bugs iOS successifs) :
 * - déblocage par geste utilisateur (Start) à la création ;
 * - resume() tenté à chaque bip si l'état n'est pas « running » (bug du
 *   1/12 : contexte « suspended »/« interrupted » après le relais d'une
 *   autre source audio — resume suffit pour « suspended ») ;
 * - RECRIATION du contexte si WebKit l'a laissé « interrupted » (bug du
 *   29/12, rapport utilisateur : pendant une séance avec Spotify en
 *   lecture, un aller-retour sur Spotify (liker un son) coupe les bips
 *   pour le reste de la séance). Sur un contexte « interrupted », le
 *   resume() de WebKit ne fait RIEN : la seule reprise fiable est un
 *   contexte NEUF (même parade que Howler.js). Un cycle d'interruption
 *   ne recrée qu'UNE fois : si le neuf est recoupé (l'autre source joue
 *   toujours), on retente juste resume() à chaque bip.
 */

export interface BeepServiceDeps {
  /**
   * Fabrique de contexte audio (injection pour les tests ; en production,
   * window.AudioContext / webkitAudioContext, créé au premier besoin).
   */
  createAudioContext?: () => AudioContext | null;
}

/** Bips générés par Web Audio, aucun fichier son. */
export class BeepService {
  private ctx: AudioContext | null = null;
  private volume = 0.7;
  /**
   * Le contexte courant a-t-il déjà été recréé pour l'interruption EN
   * COURS ? Remis à zéro dès que le contexte tourne à nouveau.
   */
  private recreatedForInterrupt = false;
  private readonly createContext: () => AudioContext | null;

  constructor(deps: BeepServiceDeps = {}) {
    this.createContext =
      deps.createAudioContext ??
      (() => {
        try {
          const AC =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          return AC ? new AC() : null;
        } catch {
          return null;
        }
      });
  }

  /** À appeler depuis un gestionnaire de clic (débloque Safari/iOS). */
  init(): void {
    this.ensureContext();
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

  /**
   * Contexte utilisable, ou null. Recréé si WebKit l'a laissé
   * « interrupted » : cf. en-tête du fichier (bug du 29/12).
   */
  private ensureContext(): void {
    try {
      if (!this.ctx) {
        this.ctx = this.createContext();
        this.recreatedForInterrupt = false;
        if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
        return;
      }
      // AudioContextState standard : 'running' | 'suspended' | 'closed' ;
      // 'interrupted' est propre à WebKit, d'où l'élargissement en string.
      const state: string = this.ctx.state;
      if (state === 'running') {
        // Le cycle d'interruption est fini : une prochaine interruption
        // pourra à nouveau bénéficier d'une recréation.
        this.recreatedForInterrupt = false;
        return;
      }
      if (state === 'suspended') {
        void this.ctx.resume();
        return;
      }
      if (state === 'interrupted') {
        if (this.recreatedForInterrupt) {
          // Déjà recréé une fois pour cette interruption et recoupé :
          // pas d'empilement de contextes, on retente juste resume().
          void this.ctx.resume();
          return;
        }
        const fresh = this.createContext();
        if (!fresh) return;
        const dead = this.ctx;
        this.ctx = fresh;
        this.recreatedForInterrupt = true;
        try {
          void dead.close();
        } catch {
          // silencieux
        }
        if (fresh.state !== 'running') void fresh.resume();
      }
    } catch {
      // silencieux
    }
  }

  private beep(freq: number, durationMs: number): void {
    if (this.volume <= 0) return;
    this.ensureContext();
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      // Safari/iOS : le contexte peut encore être « suspended » ou
      // « interrupted » si l'OS vient de recouper la session audio (la
      // recréation du 29/12 ne s'applique qu'une fois par interruption) :
      // on tente un resume à chaque bip, le prochain sonne.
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
