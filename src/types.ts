import { DEFAULT_EXERCISES } from './modules/workout/exercises';
import type { ExerciseDef } from './modules/workout/exercises';

/**
 * Type de séance (16/12) : circuit training ou étirement. Extensible (17/12) :
 * ajouter un type = l'ajouter ici + SESSION_KINDS + les libellés i18n de
 * l'historique (historyKind*). Un seul moteur, plusieurs déroulés.
 */
export type SessionKind = 'circuit' | 'etirement';

/**
 * Les types de séance connus, dans l'ordre d'affichage des filtres et stats
 * de l'historique (17/12). Ajouter un type ici le fait apparaître partout.
 */
export const SESSION_KINDS = ['circuit', 'etirement'] as const;

export interface WorkoutConfig {
  /**
   * Type de séance : circuit training (défaut, champ absent des vieilles
   * configs) ou séance d'étirement (durée propre par posture, pas de
   * reps, MET étirement). Un seul moteur, deux déroulés.
   */
  kind?: SessionKind;
  /** Durée d'un exercice, en secondes (>= 5) */
  work: number;
  /** Repos entre deux exercices, en secondes (>= 0) */
  rest: number;
  /** Nombre d'exercices par round (>= 1) */
  exercises: number;
  /** Nombre de rounds (>= 1) */
  rounds: number;
  /** Repos long entre deux rounds, en secondes (>= 0) */
  longRest: number;
  /** Préparation avant la séance, en secondes (>= 0) */
  prepare: number;
  /**
   * Définitions des exercices (nom visible, comptage des reps).
   * Alignée sur `exercises` à l'exécution : tronquée/complétée si nécessaire,
   * pour rester compatible avec les anciennes configs et favoris.
   */
  exerciseDefs?: ExerciseDef[];
}

export type Lang = 'fr' | 'en';

export interface Settings {
  lang: Lang;
  voice: boolean;
  /** Voix spécifique sélectionnée (null = choix automatique) */
  voiceName: string | null;
  beepVolume: number;
  /**
   * Bips prioritaires (16/12) : session audio « playback » au Start — les
   * bips sonnent même si l'iPhone est sur silencieux, au prix de couper
   * une musique externe en cours. Défaut : mixable (la musique gagne).
   * NB : l'écran reste TOUJOURS allumé pendant une séance (l'ancien
   * réglage keepAwake a été retiré : verrou demandé inconditionnellement,
   * désormais effectif sur iPhone grâce à iOS 18.4).
   */
  beepPriority: boolean;
  vibrate: boolean;
  /** Décompte vocal avant la fin du repos long, en secondes (0 = désactivé) */
  countdownSec: number;
  /** Prononcer le nom de l'exercice au début de chaque travail ("Pompes. Go !") */
  sayExerciseNames: boolean;
  /** Poids de l'utilisateur en kg, pour l'estimation calorique (méthode MET) */
  weightKg: number;
  /** URL du serveur de stockage (ex. https://domaine.tld/hiit/api.php). Vide = pas de synchro. */
  syncUrl: string;
  /** Jeton d'authentification du serveur de stockage */
  syncToken: string;
}

export const DEFAULT_CONFIG: WorkoutConfig = {
  work: 30,
  rest: 10,
  exercises: 15,
  rounds: 3,
  longRest: 120,
  prepare: 10,
  exerciseDefs: DEFAULT_EXERCISES,
};

export const DEFAULT_SETTINGS: Settings = {
  lang: 'fr',
  voice: true,
  voiceName: null,
  beepVolume: 0.7,
  beepPriority: false,
  vibrate: true,
  countdownSec: 10,
  sayExerciseNames: false,
  weightKg: 75,
  syncUrl: '',
  syncToken: '',
};

export const CONFIG_LIMITS = {
  work: { min: 5, step: 5 },
  rest: { min: 0, step: 5 },
  exercises: { min: 1, step: 1 },
  rounds: { min: 1, step: 1 },
  longRest: { min: 0, step: 15 },
  prepare: { min: 0, step: 5 },
} as const;

/** Bornes du décompte de fin de repos long, en secondes. */
export const COUNTDOWN_LIMITS = { min: 0, max: 30, step: 5 } as const;

/** Bornes du poids utilisateur (kg) pour l'estimation calorique. */
export const WEIGHT_LIMITS = { min: 30, max: 300, step: 1 } as const;
