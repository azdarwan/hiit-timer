import { describe, expect, it } from 'vitest';
import {
  CATALOG,
  DEFAULT_FILTERS,
  EQUIPMENT_LABELS,
  FAMILY_LABELS,
  MUSCLE_FILTERS,
  byName,
  difficultyOf,
  familyMembers,
  searchExercises,
} from '../modules/workout/catalog';
import { toLibraryEntry } from '../modules/workout/customExercises';
import { DEFAULT_EXERCISES } from '../modules/workout/exercises';

describe('Catalogue (validé le 29/11)', () => {
  it('contient les 162 exercices validés, avec ids et noms uniques', () => {
    expect(CATALOG.length).toBe(162);
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
    expect(new Set(CATALOG.map((e) => e.fr.toLowerCase())).size).toBe(CATALOG.length);
  });

  it('chaque famille : niveaux distincts triés, du plus facile au plus dur', () => {
    const fams = new Set(CATALOG.filter((e) => e.fam).map((e) => e.fam!));
    expect(fams.size).toBe(11);
    for (const fam of fams) {
      const lvls = familyMembers(fam).map((e) => e.lvl!);
      const sorted = [...lvls].sort((a, b) => a - b);
      expect(lvls).toEqual(sorted);
      expect(new Set(lvls).size).toBe(lvls.length);
      expect(lvls[0]).toBe(1);
      expect(lvls[lvls.length - 1]).toBe(lvls.length);
    }
  });

  it('famille pompes : mur (niveau 1) à une main (dernier niveau)', () => {
    const pushups = familyMembers('pushup');
    expect(pushups[0].fr).toBe('Pompes contre le mur');
    expect(pushups[pushups.length - 1].fr).toBe('Pompe à une main');
  });

  it('difficulté /10 dérivée de la position dans la famille, bornée 1-10', () => {
    // Tractions : niveau 5 sur 9 => 1 + 9*4/8 = 5.5 -> 6
    expect(difficultyOf(byName('Tractions')!)).toBe(6);
    expect(difficultyOf(byName('Rangée sous table')!)).toBe(1);
    expect(difficultyOf(byName('Tractions lestées')!)).toBe(10);
    for (const e of CATALOG) {
      const d = difficultyOf(e);
      expect(Number.isInteger(d)).toBe(true);
      expect(d).toBeGreaterThanOrEqual(1);
      expect(d).toBeLessThanOrEqual(10);
    }
  });

  it('exercices isolés : difficulté fixe déclarée', () => {
    expect(difficultyOf(byName('Curl nordique')!)).toBe(8);
    expect(difficultyOf(byName('Jumping jacks')!)).toBe(2);
  });

  it('la séance par défaut est entièrement couverte (noms + alias)', () => {
    for (const d of DEFAULT_EXERCISES) {
      expect(byName(d.name)).toBeDefined();
    }
  });

  it('isométries marquées timed (planche, chaise, hollow, gainages)', () => {
    expect(byName('Planche')!.timed).toBe(true);
    expect(byName('Chaise')!.timed).toBe(true);
    expect(byName('Hollow hold')!.timed).toBe(true);
    expect(byName('Gainage latéral (G/D)')!.timed).toBe(true);
    expect(byName('Pompes')!.timed).toBeUndefined();
  });
});

describe('Recherche et filtres de la bibliothèque', () => {
  it('recherche plein texte : nom FR, nom EN, alias, muscles', () => {
    expect(searchExercises(CATALOG, { ...DEFAULT_FILTERS, query: 'pull' }).length).toBeGreaterThan(0);
    expect(searchExercises(CATALOG, { ...DEFAULT_FILTERS, query: 'jumping' }).map((e) => e.fr)).toContain('Jumping jacks');
    expect(searchExercises(CATALOG, { ...DEFAULT_FILTERS, query: 'dips triceps' }).map((e) => e.fr)).toContain('Dips triceps');
    expect(searchExercises(CATALOG, { ...DEFAULT_FILTERS, query: 'mollets' }).length).toBeGreaterThan(3);
  });

  it('filtre matériel', () => {
    const kb = searchExercises(CATALOG, { ...DEFAULT_FILTERS, equipment: 'kettlebell' });
    expect(kb.length).toBe(20);
    expect(kb.every((e) => e.eq === 'kettlebell')).toBe(true);
  });

  it('filtre muscles (sous-chaîne sur les muscles ciblés)', () => {
    const pec = searchExercises(CATALOG, { ...DEFAULT_FILTERS, muscle: 'pec' });
    expect(pec.length).toBeGreaterThan(5);
    expect(pec.every((e) => e.m.toLowerCase().includes('pecto'))).toBe(true);
  });

  it('filtre difficulté minimale', () => {
    const hard = searchExercises(CATALOG, { ...DEFAULT_FILTERS, minDifficulty: 9 });
    expect(hard.length).toBeGreaterThan(0);
    expect(hard.every((e) => difficultyOf(e) >= 9)).toBe(true);
  });

  it('chip Perso : seuls les exercices perso', () => {
    const list = [...CATALOG, toLibraryEntry({ id: 'custom-x', fr: 'Mon exo', difficulty: 5 })];
    const only = searchExercises(list, { ...DEFAULT_FILTERS, customOnly: true });
    expect(only.map((e) => e.fr)).toEqual(['Mon exo']);
  });

  it('liste plate triée par nom FR (décision du 29/11)', () => {
    const all = searchExercises(CATALOG, DEFAULT_FILTERS);
    expect(all.length).toBe(CATALOG.length);
    const names = all.map((e) => e.fr);
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'fr'));
    expect(names).toEqual(sorted);
  });
});

describe('Métadonnées du catalogue', () => {
  it('libellés de familles et de matériel complets', () => {
    for (const e of CATALOG) {
      if (e.fam) expect(FAMILY_LABELS[e.fam]).toBeDefined();
      expect(EQUIPMENT_LABELS[e.eq]).toBeDefined();
    }
  });

  it('filtres musculaires : au moins 3 exercices par groupe proposé', () => {
    for (const mf of MUSCLE_FILTERS) {
      const hits = searchExercises(CATALOG, { ...DEFAULT_FILTERS, muscle: mf.id }).length;
      expect(hits).toBeGreaterThanOrEqual(3);
    }
  });
});
