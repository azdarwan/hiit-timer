/**
 * Exercices persos de l'utilisateur (cadré le 29/11) : nom obligatoire,
 * nom EN + muscles + description facultatifs, difficulté 1-10 obligatoire.
 * Stockés en localStorage, fusionnés dans la bibliothèque (chip « Perso »).
 */
import type { CatalogExercise } from './catalog';

const CUSTOM_KEY = 'hiit-timer:custom-exercises';

export interface CustomExercise {
  /** Identifiant stable, généré à la création. */
  id: string;
  /** Nom affiché en séance et voix (obligatoire). */
  fr: string;
  /** Nom anglais optionnel (la voix EN retombe sur le FR, comme l'i18n). */
  en?: string;
  /** Muscles facultatifs (recherche par muscles). */
  m?: string;
  /** Description facultative (fiche). */
  d?: string;
  /** Difficulté choisie 1-10 (obligatoire, décision du 29/11). */
  difficulty: number;
}

export function makeCustomId(): string {
  return `custom-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

/**
 * Valide une saisie d'exercice perso. Retourne les valeurs normalisées
 * si tout va bien, sinon la liste des champs en erreur (affichée en
 * rouge dans le formulaire).
 */
export function validateCustom(input: { fr: string; difficulty: number }): { ok: true; value: Omit<CustomExercise, 'id'> } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const fr = input.fr.trim();
  if (fr.length < 1) errors.push('fr');
  if (fr.length > 30) errors.push('fr');
  if (!Number.isInteger(input.difficulty) || input.difficulty < 1 || input.difficulty > 10) errors.push('difficulty');
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { fr, difficulty: input.difficulty } };
}

export function loadCustomExercises(): CustomExercise[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c: unknown): c is CustomExercise =>
        typeof c === 'object' && c !== null && typeof (c as CustomExercise).fr === 'string' && typeof (c as CustomExercise).difficulty === 'number',
    );
  } catch {
    return [];
  }
}

export function saveCustomExercises(list: CustomExercise[]): void {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch {
    // silencieux : quota plein, la liste reste en mémoire pour la session
  }
}

/** Ajoute ou met à jour (même id), recopié. */
export function upsertCustom(list: CustomExercise[], entry: CustomExercise): CustomExercise[] {
  const next = list.filter((c) => c.id !== entry.id).map((c) => ({ ...c }));
  next.push({ ...entry });
  return next;
}

export function removeCustom(list: CustomExercise[], id: string): CustomExercise[] {
  return list.filter((c) => c.id !== id).map((c) => ({ ...c }));
}

/** Exercice perso vu comme entrée de bibliothèque (liste plate unique). */
export function toLibraryEntry(c: CustomExercise): CatalogExercise {
  return {
    id: c.id,
    fr: c.fr,
    en: c.en ?? c.fr,
    m: c.m ?? '',
    eq: 'none',
    d: c.d ?? '',
    t: '',
    base: Math.max(1, Math.min(10, Math.round(c.difficulty))),
    custom: true,
  };
}
