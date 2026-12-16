/**
 * Séances d'étirement prêtes (6/12/2026) : un type de séance à part entière
 * à côté du circuit training. Moteur de timer identique (phases), mais :
 * - chaque posture porte SA durée (durationSec), pas une durée globale ;
 * - la description de la posture s'affiche sur l'écran séance ;
 * - aucun comptage de reps (pas de fiche, pas de pavé) ;
 * - MET étirement (≈ 2,3) dans les calories.
 *
 * Les 3 séances tournent en rotation A → B → C sur 7 jours (gérée
 * manuellement par Wandrille, coach triathlon) :
 * - A jambes (ischios et tibial en tête, priorité post-vélo) ;
 * - B épaules, cervicales, haut du dos (deltoïdes post-natation) ;
 * - C hanches, dos, chevilles.
 *
 * Contenu de séance validé le 6/12/2026. Les descriptions vivent ici en
 * français, comme les noms d'exercices : c'est du contenu, pas des libellés
 * d'écran (pas de clés i18n). Les postures ne référencent PAS le catalogue
 * des 162 exercices : la bibliothèque circuit reste 100 % circuit training
 * (positionnement produit), les postures vivent dans ce module.
 *
 * Règles de coaching portées par le contenu : intensité 5-6/10, jamais de
 * douleur, 4/10 sur un muscle récemment cramponné, respiration ventrale,
 * aucun rebond. Unilatéral = deux entrées gauche/droite (même pattern que
 * le gainage latéral), donc chaque côté a sa propre annonce et son temps.
 */
import type { WorkoutConfig } from '../../types';

/** Une séance d'étirement prête : id, nom, ligne de contexte, config complète. */
export interface StretchPreset {
  id: string;
  /** Nom affiché. */
  fr: string;
  /** Une ligne de contexte pour la carte de lancement. */
  desc: string;
  config: WorkoutConfig;
}

/**
 * Socle commun des séances d'étirement : 2 passages, 15 s de transition
 * entre postures, 15 s de pause entre passages, 10 s de préparation.
 */
function stretchBase(): WorkoutConfig {
  return {
    kind: 'etirement',
    work: 45,
    rest: 15,
    exercises: 0,
    rounds: 2,
    longRest: 15,
    prepare: 10,
    exerciseDefs: [],
  };
}

/** Les 3 séances d'étirement, en rotation A → B → C. */
export const STRETCH_PRESETS: StretchPreset[] = [
  {
    id: 'etirement-jambes',
    fr: 'Jambes',
    desc: 'Ischios et tibial en priorité, post-vélo.',
    config: {
      ...stretchBase(),
      exercises: 11,
      exerciseDefs: [
        {
          name: 'Ischios au sol (G)', countReps: false, durationSec: 60,
          description: 'Allongé sur le dos, jambe gauche tendue vers le plafond, serviette ou sangle sous la voûte plantaire. Genou légèrement fléchi si besoin. On tire doucement, bassin au sol.',
        },
        {
          name: 'Ischios au sol (D)', countReps: false, durationSec: 60,
          description: 'Pareil, jambe droite. Muscle à crampes : intensité 4/10 si ça tire.',
        },
        {
          name: 'Tibial antérieur', countReps: false, durationSec: 45,
          description: 'Assis sur les talons, pointes de pieds repliées sous le corps, mains sur les cuisses, buste droit. Tout doux : muscle qui vient de forcer.',
        },
        {
          name: 'Mollet genou tendu (G)', countReps: false, durationSec: 45,
          description: 'Avant-pied gauche sur une marche, talon vers le bas, jambe tendue.',
        },
        {
          name: 'Mollet genou tendu (D)', countReps: false, durationSec: 45,
          description: 'Pareil, jambe droite.',
        },
        {
          name: 'Mollet genou plié (G)', countReps: false, durationSec: 45,
          description: 'Même position, genou fléchi : cible le soléaire, plus profond.',
        },
        {
          name: 'Mollet genou plié (D)', countReps: false, durationSec: 45,
          description: 'Pareil, côté droit.',
        },
        {
          name: 'Quadriceps (G)', countReps: false, durationSec: 45,
          description: 'Debout, talon gauche vers la fesse, bassin basculé vers l\'arrière, genoux qui restent alignés.',
        },
        {
          name: 'Quadriceps (D)', countReps: false, durationSec: 45,
          description: 'Pareil, côté droit.',
        },
        {
          name: 'Figure 4 (G)', countReps: false, durationSec: 60,
          description: 'Allongé, cheville droite posée sur la cuisse gauche, on tire la cuisse gauche vers la poitrine. Ouvre le fessier profond.',
        },
        {
          name: 'Figure 4 (D)', countReps: false, durationSec: 60,
          description: 'Pareil en miroir.',
        },
      ],
    },
  },
  {
    id: 'etirement-epaules',
    fr: 'Épaules & haut du dos',
    desc: 'Deltoïdes, trapèzes et dos thoracique, post-natation.',
    config: {
      ...stretchBase(),
      exercises: 9,
      exerciseDefs: [
        {
          name: 'Écarté coude fléchi (porte)', countReps: false, durationSec: 45,
          description: 'Avant-bras posés verticalement de part et d\'autre d\'un encadrement de porte, un pas en avant, poitrine ouverte. Deltoïdes antérieurs et pectoraux.',
        },
        {
          name: 'Deltoïde postérieur (G)', countReps: false, durationSec: 45,
          description: 'Bras droit tendu en travers de la poitrine, main gauche au-dessus du coude droit, on tire doucement.',
        },
        {
          name: 'Deltoïde postérieur (D)', countReps: false, durationSec: 45,
          description: 'Pareil en miroir.',
        },
        {
          name: 'Oreille-épaule (G)', countReps: false, durationSec: 45,
          description: 'Tête inclinée, oreille gauche vers l\'épaule, main légère sur la tempe droite, épaule droite qui reste basse. Trapèze supérieur.',
        },
        {
          name: 'Oreille-épaule (D)', countReps: false, durationSec: 45,
          description: 'Pareil en miroir.',
        },
        {
          name: 'Chin tuck (menton rentré)', countReps: false, durationSec: 45,
          description: 'Debout ou assis, dos droit, menton rentré (double menton léger), nuque qui s\'allonge vers l\'arrière et le haut. Tenir relâché, respirer.',
        },
        {
          name: 'Aiguille (G)', countReps: false, durationSec: 60,
          description: 'À quatre pattes, bras gauche passé sous le buste vers la droite, épaule gauche vers le sol, joue vers le sol. Dos thoracique et deltoïde postérieur.',
        },
        {
          name: 'Aiguille (D)', countReps: false, durationSec: 60,
          description: 'Pareil en miroir.',
        },
        {
          name: 'Bras de l\'aigle', countReps: false, durationSec: 45,
          description: 'Bras enroulés l\'un sur l\'autre, coudes à hauteur des épaules, avant-bras verticaux, poitrine ouverte, menton rentré.',
        },
      ],
    },
  },
  {
    id: 'etirement-hanches',
    fr: 'Hanches, dos & chevilles',
    desc: 'Ouverture des hanches, dos et mobilité des chevilles.',
    config: {
      ...stretchBase(),
      exercises: 10,
      exerciseDefs: [
        {
          name: 'Assis sur les talons', countReps: false, durationSec: 45,
          description: 'Genoux au sol, bassin sur les talons, buste droit, mains sur les cuisses. Respiration ventre.',
        },
        {
          name: 'Rotations de cheville (G)', countReps: false, durationSec: 30,
          description: 'Assis, pied gauche levé, 15-20 grands cercles lents dans chaque sens.',
        },
        {
          name: 'Rotations de cheville (D)', countReps: false, durationSec: 30,
          description: 'Pareil, pied droit.',
        },
        {
          name: 'Papillon', countReps: false, durationSec: 60,
          description: 'Assis, plantes des pieds jointes, genoux vers le sol, dos droit, buste penché en avant depuis les hanches. Adducteurs.',
        },
        {
          name: 'Pigeon (G)', countReps: false, durationSec: 60,
          description: 'Hanche gauche à 90° devant soi, jambe droite derrière, bassin d\'équerre, buste droit ou penché en avant. Fessier profond.',
        },
        {
          name: 'Pigeon (D)', countReps: false, durationSec: 60,
          description: 'Pareil en miroir.',
        },
        {
          name: 'Enfant + bras latéral (G)', countReps: false, durationSec: 45,
          description: 'Assis sur les talons, buste penché en avant, bras marchant au sol vers la gauche. Chaîne latérale du dos.',
        },
        {
          name: 'Enfant + bras latéral (D)', countReps: false, durationSec: 45,
          description: 'Pareil, bras vers la droite.',
        },
        {
          name: 'Twist allongé (G)', countReps: false, durationSec: 45,
          description: 'Allongé sur le dos, genoux pliés tombés vers la gauche, épaules collées au sol, bras en croix.',
        },
        {
          name: 'Twist allongé (D)', countReps: false, durationSec: 45,
          description: 'Pareil, genoux vers la droite.',
        },
      ],
    },
  },
];

/**
 * Ajustements demandés depuis la fiche séance (16/12) : appliqués AU
 * LANCEMENT uniquement, jamais mémorisés — la séance reste un preset, la
 * config de circuit de l'utilisateur n'est jamais écrasée.
 */
export interface StretchOverrides {
  /** Durée UNIFORME de toutes les postures (null = durées prévues par posture). */
  uniformDurationSec?: number | null;
  /** Transition entre postures (appliquée aussi à la pause de passage). */
  restSec?: number;
  /** Nombre de passages. */
  rounds?: number;
}

/**
 * Un preset étirement appliqué = une config complète, recopiée en
 * profondeur, avec les ajustements éventuels de la fiche (16/12).
 */
export function applyStretchPreset(preset: StretchPreset, overrides?: StretchOverrides): WorkoutConfig {
  const defs = (preset.config.exerciseDefs ?? []).map((d) => ({ ...d }));
  const config: WorkoutConfig = { ...preset.config, exerciseDefs: defs };
  if (!overrides) return config;
  const dur = overrides.uniformDurationSec;
  if (dur != null && dur > 0) {
    config.exerciseDefs = defs.map((d) => ({ ...d, durationSec: dur }));
    config.work = dur;
  }
  const rest = overrides.restSec;
  if (rest != null && rest >= 0) {
    config.rest = rest;
    config.longRest = rest;
  }
  const rounds = overrides.rounds;
  if (rounds != null && rounds >= 1) {
    config.rounds = rounds;
  }
  return config;
}

/** Séance d'étirement par id. */
export function stretchPresetById(id: string): StretchPreset | undefined {
  return STRETCH_PRESETS.find((p) => p.id === id);
}

