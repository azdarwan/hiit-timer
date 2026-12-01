/**
 * Petits états d'interface persistés (localStorage) : liste d'exercices
 * repliée/dépliée (décision du 29/11 : état mémorisé), bulles du
 * product tour vues. Booléens simples, silencieux si le quota refuse.
 */

export function loadFlag(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === '1';
  } catch {
    return fallback;
  }
}

export function saveFlag(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // silencieux
  }
}

/** Clé de l'état replié de la liste d'exercices de l'écran Ma séance. */
export const EXERCISES_COLLAPSED_KEY = 'hiit-timer:exercises-collapsed';

/** Puce Musique (30/11) : l'appli ne prend jamais la session audio de l'utilisateur. */
export const MUSIC_MODE_KEY = 'hiit-timer:music-mode';

/** Bulles du product tour (une clé par écran, vues = plus affichées). */
export const TOUR_KEYS = {
  workout: 'hiit-timer:tour-workout',
  library: 'hiit-timer:tour-library',
} as const;
