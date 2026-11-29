import { describe, expect, it, beforeEach } from 'vitest';
import './localStorage.mock';
import {
  computeLevel,
  loadProfile,
  presetForLevel,
  saveProfile,
} from '../modules/workout/onboarding';

describe('Questionnaire d’accueil (cadré le 29/11)', () => {
  it('débutant : niveau 1, aucun test nécessaire', () => {
    expect(computeLevel('beginner')).toBe(1);
    expect(computeLevel('beginner', 50, 20)).toBe(1);
  });

  it('intermédiaire : niveau 2, promu 3 seulement si pompes >= 16 ET tractions >= 4', () => {
    expect(computeLevel('intermediate')).toBe(2);
    expect(computeLevel('intermediate', 10, 2)).toBe(2);
    expect(computeLevel('intermediate', 16, 4)).toBe(3);
    expect(computeLevel('intermediate', 30, 2)).toBe(2);
  });

  it('avancé : niveau 3, rétrogradé 2 si les tests contredisent franchement', () => {
    expect(computeLevel('advanced')).toBe(3);
    expect(computeLevel('advanced', 20, 8)).toBe(3);
    expect(computeLevel('advanced', 5, 1)).toBe(2);
    expect(computeLevel('advanced', 20, 0)).toBe(2);
  });

  it('preset conseillé selon le niveau', () => {
    expect(presetForLevel(1)).toBe('decouverte');
    expect(presetForLevel(2)).toBe('scientific7');
    expect(presetForLevel(3)).toBe('avance');
  });
});

describe('Profil d’accueil (stockage)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('null au premier lancement, roundtrip après enregistrement', () => {
    expect(loadProfile()).toBeNull();
    saveProfile({ done: true, level: 2, self: 'intermediate', pushups: 12, pullups: 3 });
    expect(loadProfile()).toEqual({ done: true, level: 2, self: 'intermediate', pushups: 12, pullups: 3 });
  });

  it('profil incomplet ou corrompu : null, pas de crash', () => {
    localStorage.setItem('hiit-timer:onboarding', 'nawak');
    expect(loadProfile()).toBeNull();
    localStorage.setItem('hiit-timer:onboarding', '{"self":"beginner"}');
    expect(loadProfile()).toBeNull();
  });
});
