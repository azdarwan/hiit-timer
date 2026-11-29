/**
 * Séances prêtes (presets), cadrées le 29/11 : 8 séances variées au
 * lancement, modifiables (un preset n'est qu'un point de départ). Les
 * noms d'exercices référencent le catalogue (test de validité), y
 * compris la séance par défaut historique (Scientific 7) qui devient le
 * preset intermédiaire SANS changer d'un poil ses réglages.
 */
import type { WorkoutConfig } from '../../types';
import type { ExerciseDef } from './exercises';
import { DEFAULT_CONFIG } from '../../types';
import { DEFAULT_EXERCISES } from './exercises';
import { byName } from './catalog';

export interface Preset {
  id: string;
  /** Nom affiché. */
  fr: string;
  /** Une ligne de contexte pour l'écran d'accueil. */
  desc: string;
  /** Niveau cible (1 débutant, 2 intermédiaire, 3 avancé). */
  level: 1 | 2 | 3;
  config: WorkoutConfig;
}

/** Les 8 séances prêtes, triées du plus accessible au plus costaud. */
export const PRESETS: Preset[] = [
  {
    id: 'decouverte',
    fr: 'Découverte',
    desc: '8 exercices doux, 2 rounds, 20 s de travail. Pour découvrir ou reprendre doucement.',
    level: 1,
    config: {
      work: 20,
      rest: 15,
      exercises: 8,
      rounds: 2,
      longRest: 60,
      prepare: 10,
      exerciseDefs: [
        { name: 'Jumping jacks', countReps: false },
        { name: 'Pompes contre le mur', countReps: true },
        { name: 'Chaise', countReps: false },
        { name: 'Step-up', countReps: false },
        { name: 'Crunch', countReps: false },
        { name: 'Pont fessier', countReps: false },
        { name: 'Planche genoux', countReps: false },
        { name: 'Gainage latéral (G/D)', countReps: false },
      ],
    },
  },
  {
    id: 'scientific7',
    fr: 'Scientific 7',
    desc: 'La séance d’origine de l’appli : 15 exercices full body, 3 rounds, 30/10.',
    level: 2,
    config: { ...DEFAULT_CONFIG, exerciseDefs: DEFAULT_EXERCISES.map((d) => ({ ...d })) },
  },
  {
    id: 'intermediaire',
    fr: 'Full body intermédiaire',
    desc: '10 exercices équilibrés, 3 rounds, 30/10. Le classique du circuit.',
    level: 2,
    config: {
      work: 30,
      rest: 10,
      exercises: 10,
      rounds: 3,
      longRest: 90,
      prepare: 10,
      exerciseDefs: [
        { name: 'Jumping jacks', countReps: false },
        { name: 'Squat', countReps: false },
        { name: 'Pompes', countReps: true },
        { name: 'Tractions', countReps: true },
        { name: 'Chaise', countReps: false },
        { name: 'Crunch', countReps: false },
        { name: 'Fentes', countReps: false },
        { name: 'Pont fessier', countReps: false },
        { name: 'Dips triceps', countReps: true },
        { name: 'Planche', countReps: false },
      ],
    },
  },
  {
    id: 'core',
    fr: 'Core focus',
    desc: '10 exercices de gainage et d’abdos, 3 rounds, 30/10.',
    level: 2,
    config: {
      work: 30,
      rest: 10,
      exercises: 10,
      rounds: 3,
      longRest: 60,
      prepare: 5,
      exerciseDefs: [
        { name: 'Crunch', countReps: false },
        { name: 'Planche', countReps: false },
        { name: 'Hollow hold', countReps: false },
        { name: 'Crunch vélo', countReps: false },
        { name: 'Levées de jambes couché', countReps: false },
        { name: 'Gainage latéral (G/D)', countReps: false },
        { name: 'Twist russe', countReps: false },
        { name: 'Chien d’arrêt', countReps: false },
        { name: 'Crunch inversé', countReps: false },
        { name: 'Planche avec tapes d’épaules', countReps: false },
      ],
    },
  },
  {
    id: 'kettlebell',
    fr: 'Kettlebell express',
    desc: '8 exercices kettlebell, 3 rounds, 40/20. Full body avec une seule kettlebell.',
    level: 2,
    config: {
      work: 40,
      rest: 20,
      exercises: 8,
      rounds: 3,
      longRest: 90,
      prepare: 10,
      exerciseDefs: [
        { name: 'Swing kettlebell', countReps: true },
        { name: 'Goblet squat', countReps: true },
        { name: 'Rameur kettlebell', countReps: true },
        { name: 'Développé militaire kettlebell', countReps: true },
        { name: 'Soulevé de terre kettlebell', countReps: true },
        { name: 'Marche du fermier', countReps: false },
        { name: 'Swing une main', countReps: true },
        { name: 'Turkish get-up', countReps: false },
      ],
    },
  },
  {
    id: 'cardio',
    fr: 'Cardio HIIT',
    desc: '10 exercices cardio, 3 rounds, 30/15. Le cœur d’abord.',
    level: 2,
    config: {
      work: 30,
      rest: 15,
      exercises: 10,
      rounds: 3,
      longRest: 60,
      prepare: 5,
      exerciseDefs: [
        { name: 'Jumping jacks', countReps: false },
        { name: 'Montées de genoux', countReps: false },
        { name: 'Burpees', countReps: false },
        { name: 'Mountain climbers', countReps: false },
        { name: 'Saut groupé', countReps: false },
        { name: 'Patineur', countReps: false },
        { name: 'Squat sauté', countReps: false },
        { name: 'Talons-fessiers', countReps: false },
        { name: 'Boxeur dans le vide', countReps: false },
        { name: 'Squat thrust', countReps: false },
      ],
    },
  },
  {
    id: 'jambes',
    fr: 'Jambes & fessiers',
    desc: '10 exercices bas du corps, 3 rounds, 35/15.',
    level: 2,
    config: {
      work: 35,
      rest: 15,
      exercises: 10,
      rounds: 3,
      longRest: 90,
      prepare: 5,
      exerciseDefs: [
        { name: 'Squat', countReps: false },
        { name: 'Fentes', countReps: false },
        { name: 'Squat bulgare', countReps: false },
        { name: 'Pont fessier', countReps: false },
        { name: 'Step-up', countReps: false },
        { name: 'Chaise', countReps: false },
        { name: 'Extensions mollets debout', countReps: false },
        { name: 'Donkey kick', countReps: false },
        { name: 'Curl nordique', countReps: false },
        { name: 'Squat sumo', countReps: false },
      ],
    },
  },
  {
    id: 'avance',
    fr: 'Full body avancé',
    desc: '10 exercices costauds, 4 rounds, 40/15. Variantes difficiles.',
    level: 3,
    config: {
      work: 40,
      rest: 15,
      exercises: 10,
      rounds: 4,
      longRest: 120,
      prepare: 10,
      exerciseDefs: [
        { name: 'Jumping jacks', countReps: false },
        { name: 'Pompes pieds surélevés', countReps: true },
        { name: 'Tractions', countReps: true },
        { name: 'Squat bulgare', countReps: true },
        { name: 'Burpees avec pompes', countReps: false },
        { name: 'Curl nordique', countReps: false },
        { name: 'Pompes diamant', countReps: true },
        { name: 'Planche pieds surélevés', countReps: false },
        { name: 'Fente sautée', countReps: false },
        { name: 'Crunch vélo', countReps: false },
      ],
    },
  },
];

/** Un preset appliqué = une config complète, recopiée (jamais partagée). */
export function applyPreset(preset: Preset): WorkoutConfig {
  return {
    ...preset.config,
    exerciseDefs: (preset.config.exerciseDefs ?? []).map((d: ExerciseDef) => ({ ...d })),
  };
}

/** Preset conseillé pour un niveau (questionnaire d’accueil). */
export function presetById(id: string): Preset | undefined {
  return PRESETS.find((p) => p.id === id);
}

/** Vérification interne (test) : chaque preset référence le catalogue. */
export function presetUnknownExercises(preset: Preset): string[] {
  return (preset.config.exerciseDefs ?? [])
    .map((d) => d.name)
    .filter((n) => !byName(n));
}
