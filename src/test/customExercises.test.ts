import { describe, expect, it, beforeEach } from 'vitest';
import './localStorage.mock';
import {
  loadCustomExercises,
  makeCustomId,
  removeCustom,
  saveCustomExercises,
  toLibraryEntry,
  upsertCustom,
  validateCustom,
  type CustomExercise,
} from '../modules/workout/customExercises';

describe('Exercices persos (cadré le 29/11)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validation : nom obligatoire (1-30 caractères), difficulté 1-10 obligatoire', () => {
    expect(validateCustom({ fr: 'Traction lestée sable', difficulty: 7 })).toEqual({
      ok: true,
      value: { fr: 'Traction lestée sable', difficulty: 7 },
    });
    expect(validateCustom({ fr: '   ', difficulty: 5 }).ok).toBe(false);
    expect(validateCustom({ fr: 'X'.repeat(31), difficulty: 5 }).ok).toBe(false);
    expect(validateCustom({ fr: 'Ok', difficulty: 0 }).ok).toBe(false);
    expect(validateCustom({ fr: 'Ok', difficulty: 11 }).ok).toBe(false);
    expect(validateCustom({ fr: 'Ok', difficulty: 2.5 }).ok).toBe(false);
  });

  it('stockage : vide au départ, roundtrip, données corrompues ignorées', () => {
    expect(loadCustomExercises()).toEqual([]);
    saveCustomExercises([{ id: 'custom-1', fr: 'Mon exo', difficulty: 4 }]);
    expect(loadCustomExercises()).toEqual([{ id: 'custom-1', fr: 'Mon exo', difficulty: 4 }]);
    localStorage.setItem('hiit-timer:custom-exercises', '[{"fr":"pasdid"}]');
    expect(loadCustomExercises()).toEqual([]);
    localStorage.setItem('hiit-timer:custom-exercises', 'pasdujson');
    expect(loadCustomExercises()).toEqual([]);
  });

  it('upsert ajoute puis met à jour sans doublon ; remove retire', () => {
    const a: CustomExercise = { id: makeCustomId(), fr: 'Exo A', difficulty: 3 };
    const b: CustomExercise = { id: makeCustomId(), fr: 'Exo B', difficulty: 6 };
    let list = upsertCustom([], a);
    list = upsertCustom(list, b);
    expect(list.map((c) => c.fr)).toEqual(['Exo A', 'Exo B']);
    list = upsertCustom(list, { ...a, difficulty: 9 });
    expect(list.filter((c) => c.id === a.id)).toEqual([{ ...a, difficulty: 9 }]);
    expect(list.length).toBe(2);
    list = removeCustom(list, a.id);
    expect(list.map((c) => c.fr)).toEqual(['Exo B']);
  });

  it('entrée de bibliothèque : marquée custom, difficulté clampée, champs vides par défaut', () => {
    const entry = toLibraryEntry({ id: 'custom-9', fr: 'Mon exo', en: 'My exo', m: 'biceps', d: 'Desc', difficulty: 42 });
    expect(entry.custom).toBe(true);
    expect(entry.base).toBe(10);
    expect(entry.fr).toBe('Mon exo');
    expect(entry.en).toBe('My exo');
    const minimal = toLibraryEntry({ id: 'custom-10', fr: 'Autre', difficulty: 1 });
    expect(minimal.m).toBe('');
    expect(minimal.d).toBe('');
    expect(minimal.t).toBe('');
    expect(minimal.en).toBe('Autre');
  });
});
