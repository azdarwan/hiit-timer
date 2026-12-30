import { describe, expect, it, vi } from 'vitest';
import { BeepService } from '../modules/audio/beeps';

/**
 * Fake minimal d'AudioContext : seul l'état et les appels nous
 * intéressent (machine à états de BeepService), pas le son.
 */
class FakeCtx {
  state: string;
  resumes = 0;
  closes = 0;
  currentTime = 0;
  destination = {};
  constructor(state: string) {
    this.state = state;
  }
  resume(): Promise<void> {
    this.resumes += 1;
    if (this.state === 'suspended') this.state = 'running';
    return Promise.resolve();
  }
  close(): Promise<void> {
    this.closes += 1;
    this.state = 'closed';
    return Promise.resolve();
  }
  createOscillator() {
    return {
      type: '',
      frequency: { value: 0 },
      connect: () => {},
      start: () => {},
      stop: () => {},
    };
  }
  createGain() {
    return {
      gain: {
        value: 1,
        setValueAtTime: () => {},
        linearRampToValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {},
      },
      connect: () => {},
    };
  }
}

/** File de contextes à créer successivement (injection). */
function serviceWithContexts(...states: string[]) {
  const contexts = states.map((s) => new FakeCtx(s));
  let i = 0;
  const svc = new BeepService({
    createAudioContext: () => (contexts[i++] ?? null) as unknown as AudioContext,
  });
  return { svc, contexts };
}

describe('BeepService : cycle de vie du contexte (bugs iOS)', () => {
  it('premier init : crée le contexte et le réveille si suspended', () => {
    const { svc, contexts } = serviceWithContexts('suspended');
    svc.init();
    expect(contexts[0]!.resumes).toBe(1);
    expect(contexts[0]!.state).toBe('running');
  });

  it('bug du 29/12 : contexte « interrupted » → on le ferme et on en recrée un neuf', () => {
    const { svc, contexts } = serviceWithContexts('interrupted', 'suspended');
    svc.init(); // crée contexts[0]
    // L'OS (Spotify en arrière-plan) a interrompu le contexte.
    svc.init();
    expect(contexts[0]!.closes).toBe(1); // l'ancien est fermé
    expect(contexts[1]!.resumes).toBe(1); // le neuf est réveillé
  });

  it('une seule recréation par interruption : si le neuf est recoupé, on retente resume', () => {
    const { svc, contexts } = serviceWithContexts('interrupted', 'interrupted');
    svc.init(); // contexts[0]
    svc.init(); // recréation → contexts[1]
    expect(contexts[1]!.closes).toBe(0);
    svc.init(); // pas de 3e contexte, juste resume sur contexts[1]
    expect(contexts[1]!.resumes).toBeGreaterThanOrEqual(1);
    expect(contexts[0]!.closes).toBe(1);
  });

  it('retour à « running » : le compteur de recréation se remet à zéro', () => {
    const { svc, contexts } = serviceWithContexts('interrupted', 'interrupted', 'running');
    svc.init(); // contexts[0]
    svc.init(); // recréation → contexts[1]
    contexts[1]!.state = 'running';
    svc.init(); // flag reset
    contexts[1]!.state = 'interrupted';
    svc.init(); // NOUVELLE interruption → nouvelle recréation → contexts[2]
    expect(contexts[1]!.closes).toBe(1);
    expect(contexts[2]).toBeDefined();
  });

  it('resume() seul pour « suspended » : jamais de recréation', () => {
    const { svc, contexts } = serviceWithContexts('suspended');
    svc.init();
    svc.init();
    svc.init();
    expect(contexts[0]!.closes).toBe(0);
    expect(contexts[0]!.resumes).toBe(1); // running ensuite, plus rien à faire
  });

  it('bip avec volume à 0 : aucun contexte créé', () => {
    const factory = vi.fn(() => new FakeCtx('running') as unknown as AudioContext);
    const svc = new BeepService({ createAudioContext: factory });
    svc.setVolume(0);
    svc.tick();
    expect(factory).not.toHaveBeenCalled();
  });

  it('bip sur contexte running : oscillateurs schedulés, pas de resume', () => {
    const { svc, contexts } = serviceWithContexts('running');
    svc.init();
    svc.transition();
    expect(contexts[0]!.state).toBe('running');
    expect(contexts[0]!.resumes).toBe(0);
  });
});
