import { describe, expect, it } from 'vitest';
import { STRETCH_PRESETS, applyStretchPreset, stretchPresetById } from '../modules/workout/stretchPresets';
import { buildPhases, totalDuration } from '../modules/workout/plan';

describe('Séances d\'étirement (stretchPresets, 6/12)', () => {
  it('3 séances prêtes, ids uniques, en rotation A → B → C', () => {
    expect(STRETCH_PRESETS.map((p) => p.id)).toEqual([
      'etirement-jambes',
      'etirement-epaules',
      'etirement-hanches',
    ]);
    expect(new Set(STRETCH_PRESETS.map((p) => p.id)).size).toBe(3);
  });

  it('chaque séance : type étirement, 2 passages, aucun comptage de reps', () => {
    for (const p of STRETCH_PRESETS) {
      expect(p.config.kind).toBe('etirement');
      expect(p.config.rounds).toBe(2);
      expect(p.config.exercises).toBe(p.config.exerciseDefs!.length);
      expect(p.config.exerciseDefs!.every((d) => !d.countReps)).toBe(true);
    }
  });

  it('chaque posture : nom unique, durée entière, description non vide', () => {
    for (const p of STRETCH_PRESETS) {
      const defs = p.config.exerciseDefs!;
      expect(new Set(defs.map((d) => d.name)).size).toBe(defs.length);
      for (const d of defs) {
        expect(Number.isInteger(d.durationSec)).toBe(true);
        expect(d.durationSec!).toBeGreaterThanOrEqual(15);
        expect(d.durationSec!).toBeLessThanOrEqual(120);
        expect(d.description!.length).toBeGreaterThan(10);
      }
    }
  });

  it('la durée par posture est portée par le déroulé, pas par la durée globale', () => {
    const jambes = stretchPresetById('etirement-jambes')!;
    const phases = buildPhases(jambes.config);
    const works = phases.filter((p) => p.type === 'work');
    // 11 postures × 2 passages, durées individuelles respectées
    expect(works.length).toBe(22);
    expect(works[0].duration).toBe(60); // Ischios au sol (G)
    expect(works[1].duration).toBe(60); // Ischios au sol (D)
    expect(works[2].duration).toBe(45); // Tibial antérieur
    // La somme des phases est égale à la durée totale annoncée
    expect(phases.reduce((a, p) => a + p.duration, 0)).toBe(totalDuration(jambes.config));
  });

  it('la séance A commence par ischios puis tibial (priorité post-vélo)', () => {
    const defs = stretchPresetById('etirement-jambes')!.config.exerciseDefs!;
    expect(defs[0].name).toBe('Ischios au sol (G)');
    expect(defs[1].name).toBe('Ischios au sol (D)');
    expect(defs[2].name).toBe('Tibial antérieur');
  });

  it('aucune phase de la séance étirement ne demande de reps (pas de fiche)', () => {
    for (const p of STRETCH_PRESETS) {
      expect(buildPhases(p.config).every((ph) => !ph.countReps)).toBe(true);
    }
  });

  it('applyStretchPreset recopie en profondeur : modifier ne touche pas le preset', () => {
    const p = stretchPresetById('etirement-jambes')!;
    const applied = applyStretchPreset(p);
    applied.exerciseDefs![0].name = 'Modifié';
    applied.exerciseDefs![0].description = 'Modifié';
    applied.work = 999;
    expect(stretchPresetById('etirement-jambes')!.config.work).toBe(45);
    expect(stretchPresetById('etirement-jambes')!.config.exerciseDefs![0].name).toBe('Ischios au sol (G)');
    expect(stretchPresetById('etirement-jambes')!.config.exerciseDefs![0].description).toContain('jambe gauche');
  });

  it('applyStretchPreset avec ajustements (fiche, 16/12) : durée uniforme, transition, passages', () => {
    const p = stretchPresetById('etirement-jambes')!;
    const applied = applyStretchPreset(p, { uniformDurationSec: 30, restSec: 20, rounds: 3 });
    expect(applied.work).toBe(30);
    expect(applied.rest).toBe(20);
    expect(applied.longRest).toBe(20); // pause de passage = transition
    expect(applied.rounds).toBe(3);
    expect(applied.exerciseDefs!.every((d) => d.durationSec === 30)).toBe(true);
    // le preset d'origine reste intact (ajustements jamais mémorisés)
    expect(stretchPresetById('etirement-jambes')!.config.rounds).toBe(2);
    expect(stretchPresetById('etirement-jambes')!.config.rest).toBe(15);
    expect(stretchPresetById('etirement-jambes')!.config.exerciseDefs!.some((d) => d.durationSec === 60)).toBe(true);
  });

  it('ajustements partiels : sans durée uniforme, les durées propres des postures sont gardées', () => {
    const p = stretchPresetById('etirement-jambes')!;
    const applied = applyStretchPreset(p, { restSec: 10 });
    expect(applied.exerciseDefs!.some((d) => d.durationSec === 60)).toBe(true);
    expect(applied.exerciseDefs!.some((d) => d.durationSec === 45)).toBe(true);
    expect(applied.rest).toBe(10);
    expect(applied.rounds).toBe(2); // inchangé
  });

  it('une séance étirement complète dure entre 15 et 30 minutes', () => {
    for (const p of STRETCH_PRESETS) {
      const total = totalDuration(p.config);
      expect(total).toBeGreaterThanOrEqual(15 * 60);
      expect(total).toBeLessThanOrEqual(30 * 60);
    }
  });
});
