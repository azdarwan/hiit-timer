import { describe, expect, it } from 'vitest';
import { PRESETS, applyPreset, presetById, presetUnknownExercises } from '../modules/workout/presets';
import { DEFAULT_CONFIG } from '../types';
import { DEFAULT_EXERCISES } from '../modules/workout/exercises';

describe('Séances prêtes (presets, cadrées le 29/11)', () => {
  it('8 séances prêtes, ids uniques', () => {
    expect(PRESETS.length).toBe(8);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(8);
  });

  it('chaque preset référence uniquement des exercices du catalogue', () => {
    for (const p of PRESETS) {
      expect(presetUnknownExercises(p)).toEqual([]);
    }
  });

  it('chaque preset : le nombre d’exercices correspond à la liste', () => {
    for (const p of PRESETS) {
      expect(p.config.exercises).toBe(p.config.exerciseDefs!.length);
    }
  });

  it('Scientific 7 = la séance par défaut actuelle, au réglage près', () => {
    const sci = presetById('scientific7')!;
    expect(sci.config).toEqual({ ...DEFAULT_CONFIG, exerciseDefs: DEFAULT_EXERCISES });
  });

  it('presets par niveau : découverte (1), scientific7 (2), avancé (3)', () => {
    const byLevel = (l: 1 | 2 | 3) => PRESETS.filter((p) => p.level === l).map((p) => p.id);
    expect(byLevel(1)).toEqual(['decouverte']);
    expect(byLevel(3)).toEqual(['avance']);
    expect(byLevel(2).length).toBe(6);
  });

  it('applyPreset recopie la config : la modifier ne touche pas le preset', () => {
    const sci = presetById('scientific7')!;
    const applied = applyPreset(sci);
    applied.exerciseDefs![0].name = 'Modifié';
    applied.work = 99;
    expect(presetById('scientific7')!.config.work).toBe(30);
    expect(presetById('scientific7')!.config.exerciseDefs![0].name).toBe('Jumping jacks');
  });
});
