/**
 * Bibliothèque d'exercices : le catalogue v1 validé par Wandrille le
 * 29/11/2026 (canvas « Bibliothèque d'exercices Hit Timer, catalogue v1 »).
 * Périmètre : poids du corps, kettlebell, élastiques, haltères, barre.
 *
 * Familles : les variantes d'un même mouvement partagent `fam`, avec
 * `lvl` (1 = plus facile). La difficulté /10 est DÉRIVÉE de la position
 * dans la famille (décision du 29/11) ; les exercices isolés portent une
 * difficulté fixe `base`. Les exercices de la séance par défaut gardent
 * leurs noms historiques pour ne rien casser (d'où parfois un libellé
 * plus court que le canvas).
 */

export type Equipment = 'none' | 'kettlebell' | 'band' | 'dumbbell' | 'barbell';

export interface CatalogExercise {
  /** Identifiant stable (kebab, jamais réutilisé. */
  id: string;
  /** Nom affiché en séance et dans la bibliothèque (français). */
  fr: string;
  /** Nom anglais : recherche, et demain les packs de voix EN. */
  en: string;
  /** Famille de variantes (ex. pushup) ; absent = exercice isolé. */
  fam?: string;
  /** Position dans la famille, 1 = plus facile. */
  lvl?: number;
  /** Muscles principaux (texte libre FR, sert à la recherche. */
  m: string;
  /** Matériel requis. */
  eq: Equipment;
  /** Description de la fiche. */
  d: string;
  /** Tip de forme de la fiche. */
  t: string;
  /** Difficulté fixe (1-10) pour les exercices isolés. */
  base?: number;
  /** Isométrie : se pratique en durée, pas en reps. */
  timed?: boolean;
  /** Noms alternatifs historiques (séance par défaut, recherche). */
  alt?: string[];
  /** Vrai pour un exercice perso créé par l'utilisateur (fusion dans la bibliothèque). */
  custom?: boolean;
}

export const CATALOG: CatalogExercise[] = [
  // ── A. Poids du corps, poussée ──────────────────────────────────────
  { id: 'wall-push-up', fr: 'Pompes contre le mur', en: 'Wall push-up', fam: 'pushup', lvl: 1, m: 'pectoraux, triceps', eq: 'none', d: 'Debout face au mur, mains à hauteur d’épaule, fléchir les bras puis repousser.', t: 'Corps en ligne, pas de creux lombaire.' },
  { id: 'incline-push-up', fr: 'Pompes mains surélevées', en: 'Incline push-up', fam: 'pushup', lvl: 2, m: 'pectoraux, triceps', eq: 'none', d: 'Mains sur une chaise ou une table, corps gainé, fléchir et repousser.', t: 'Plus la surface est basse, plus c’est dur.' },
  { id: 'knee-push-up', fr: 'Pompes sur les genoux', en: 'Knee push-up', fam: 'pushup', lvl: 3, m: 'pectoraux, triceps', eq: 'none', d: 'Genoux au sol, bassin dans l’axe, fléchir les bras jusqu’à la poitrine.', t: 'Amplitude complète, poitrine près du sol.' },
  { id: 'push-up', fr: 'Pompes', en: 'Push-up', fam: 'pushup', lvl: 4, m: 'pectoraux, triceps, deltoïdes', eq: 'none', d: 'Corps tendu, bras sous les épaules, descendre jusqu’à la poitrine.', t: 'Coudes à 45° du buste, pas écartés à 90°.', alt: ['Pompes standard'] },
  { id: 'wide-push-up', fr: 'Pompes larges', en: 'Wide push-up', fam: 'pushup', lvl: 5, m: 'pectoraux (portion externe)', eq: 'none', d: 'Mains larges, une fois et demie la largeur d’épaules.', t: 'Descends jusqu’à sentir l’étirement du pectoral.' },
  { id: 'rotation-push-up', fr: 'Pompes avec rotation', en: 'Push-up with rotation', fam: 'pushup', lvl: 6, m: 'pectoraux, obliques', eq: 'none', d: 'Pompes standard puis à la montée, pivoter sur le côté, bras vers le ciel.', t: 'Le bras qui monte reste dans l’axe de l’épaule.' },
  { id: 'diamond-push-up', fr: 'Pompes diamant', en: 'Diamond push-up', fam: 'pushup', lvl: 7, m: 'triceps, pectoraux (interne)', eq: 'none', d: 'Mains jointes en diamant sous le sternum.', t: 'Descends lentement, coudes collés au corps.' },
  { id: 'decline-push-up', fr: 'Pompes pieds surélevés', en: 'Decline push-up', fam: 'pushup', lvl: 8, m: 'pectoraux hauts, deltoïdes', eq: 'none', d: 'Pieds sur une chaise, mains au sol, pompes standard.', t: 'Serre les fessiers pour éviter le dos qui s’affaisse.' },
  { id: 'clap-push-up', fr: 'Pompes claquées', en: 'Clap push-up', fam: 'pushup', lvl: 9, m: 'pectoraux, triceps, explosivité', eq: 'none', d: 'Pousser explosivement pour décoller les mains, claquer, rattraper.', t: 'Atterrissage coudes souples, jamais verrouillés.' },
  { id: 'archer-push-up', fr: 'Pompes archer', en: 'Archer push-up', fam: 'pushup', lvl: 10, m: 'pectoraux, triceps', eq: 'none', d: 'Main large fixe, l’autre bras se tend à la montée, alterner.', t: 'Garde toujours la main libre prête à soutenir.' },
  { id: 'pseudo-planche-push-up', fr: 'Pompes pseudo-planche', en: 'Pseudo-planche push-up', fam: 'pushup', lvl: 11, m: 'deltoïdes avant, pectoraux hauts', eq: 'none', d: 'Mains au niveau des hanches, coudes le long des côtes.', t: 'Épaules au-dessus des mains en haut, courte amplitude pour commencer.' },
  { id: 'spiderman-push-up', fr: 'Pompes spiderman', en: 'Spiderman push-up', fam: 'pushup', lvl: 12, m: 'pectoraux, obliques', eq: 'none', d: 'Pompes en montant le genou vers le coude du même côté.', t: 'Genou qui remonte sans rotation du bassin.' },
  { id: 'one-arm-push-up', fr: 'Pompe à une main', en: 'One-arm push-up', fam: 'pushup', lvl: 13, m: 'pectoraux, triceps, abdos', eq: 'none', d: 'Une seule main travaille, l’autre dans le dos, buste gainé.', t: 'Écarte les pieds pour la stabilité avant de les rapprocher.' },
  { id: 'bench-dips', fr: 'Dips triceps', en: 'Bench dips', fam: 'dips', lvl: 1, m: 'triceps, deltoïdes avant', eq: 'none', d: 'Mains au bord d’une chaise dans le dos, jambes fléchies devant, descendre et pousser.', t: 'Épaules basses, loin des oreilles.', alt: ['Dips sur chaise'] },
  { id: 'straight-leg-dips', fr: 'Dips jambes tendues', en: 'Straight-leg bench dips', fam: 'dips', lvl: 2, m: 'triceps, deltoïdes avant', eq: 'none', d: 'Mêmes dips sur chaise, jambes tendues, talons au sol.', t: 'Descends jusqu’à 90° de coude, pas plus bas.' },
  { id: 'parallel-bar-dips', fr: 'Dips aux barres parallèles', en: 'Parallel bar dips', fam: 'dips', lvl: 3, m: 'triceps, pectoraux bas', eq: 'none', d: 'Suspendu sur deux appuis parallèles, descendre jusqu’à 90° puis pousser.', t: 'Buste légèrement penché vers l’avant pour épargner les épaules.' },
  { id: 'pike-push-up', fr: 'Pique push-up', en: 'Pike push-up', fam: 'pike', lvl: 1, m: 'deltoïdes', eq: 'none', d: 'Hanches hautes en V inversé, front vers le sol entre les mains.', t: 'Si le dos s’arrondit, écarte un peu les mains.' },
  { id: 'elevated-pike-push-up', fr: 'Pique pieds surélevés', en: 'Elevated pike push-up', fam: 'pike', lvl: 2, m: 'deltoïdes', eq: 'none', d: 'Même pique, pieds sur une chaise, plus de charge sur les épaules.', t: 'Descends le sommet du crâne juste devant les mains.' },
  { id: 'wall-handstand-push-up', fr: 'Développé en handstand contre le mur', en: 'Wall handstand push-up', fam: 'pike', lvl: 3, m: 'deltoïdes, trapèzes', eq: 'none', d: 'Dos au mur en handstand, fléchir les bras jusqu’à la tête au sol.', t: 'Réservé aux épaules solides, colonne gainée.' },

  // ── B. Poids du corps, tirage ───────────────────────────────────────
  { id: 'table-row', fr: 'Rangée sous table', en: 'Table row', fam: 'pullup', lvl: 1, m: 'dorsaux, biceps', eq: 'none', d: 'Allongé sous une table solide, tirer la poitrine vers le bord.', t: 'Corps gainé, hanches qui ne s’affaissent pas.' },
  { id: 'ring-towel-row', fr: 'Rameur anneaux ou serviette', en: 'Ring or towel row', fam: 'pullup', lvl: 2, m: 'dorsaux, biceps', eq: 'none', d: 'Suspendu à des anneaux ou une serviette autour d’un appui, tirer le buste vers les mains.', t: 'Ajuste la difficulté en marchant les pieds plus ou moins loin.' },
  { id: 'band-assisted-pull-up', fr: 'Tractions assistées élastique', en: 'Band-assisted pull-up', fam: 'pullup', lvl: 3, m: 'dorsaux, biceps', eq: 'band', d: 'Élastique autour de la barre et d’un genou, tractions complètes aidées.', t: 'Tire à la poitrine, pas au menton, épaules basses.' },
  { id: 'negative-pull-up', fr: 'Tractions négatives', en: 'Negative pull-up', fam: 'pullup', lvl: 4, m: 'dorsaux, biceps', eq: 'none', d: 'Sauter en haut de barre puis descendre en 3 à 5 secondes contrôlées.', t: 'Freine toute la descente, c’est là que ça muscle.' },
  { id: 'pull-up', fr: 'Tractions', en: 'Pull-up', fam: 'pullup', lvl: 5, m: 'dorsaux, biceps, trapèzes', eq: 'none', d: 'Suspension prise pronation, tirer le menton au-dessus de la barre.', t: 'Serre les omoplates avant de tirer.', alt: ['Tractions standard'] },
  { id: 'chin-up', fr: 'Tractions supination', en: 'Chin-up', fam: 'pullup', lvl: 6, m: 'biceps, dorsaux', eq: 'none', d: 'Paumes vers toi, tirer jusqu’au menton.', t: 'Coudes près du corps, plus de biceps qu’en pronation.' },
  { id: 'wide-grip-pull-up', fr: 'Tractions prise large', en: 'Wide-grip pull-up', fam: 'pullup', lvl: 7, m: 'dorsaux (large)', eq: 'none', d: 'Mains larges au-delà des épaules, tirer la nuque vers la barre.', t: 'Amplitude plus courte, reste strict.' },
  { id: 'archer-pull-up', fr: 'Tractions archer', en: 'Archer pull-up', fam: 'pullup', lvl: 8, m: 'dorsaux, biceps', eq: 'none', d: 'Tirer vers une main, l’autre bras se tend sur le côté, alterner.', t: 'Préparation à la traction à une main.' },
  { id: 'weighted-pull-up', fr: 'Tractions lestées', en: 'Weighted pull-up', fam: 'pullup', lvl: 9, m: 'dorsaux, biceps', eq: 'none', d: 'Traction avec sac à dos chargé ou ceinture lestée.', t: 'Ajoute 5 kg max par palier, garde la technique.' },
  { id: 'superman', fr: 'Superman', en: 'Superman', m: 'lombaires, fessiers, dorsaux', eq: 'none', d: 'Allongé sur le ventre, lever bras et jambes ensemble, tenir 2 s.', t: 'Regarde le sol, nuque longue.', base: 2, timed: true },

  // ── C. Poids du corps, core ────────────────────────────────────────
  { id: 'knee-plank', fr: 'Planche genoux', en: 'Knee plank', fam: 'plank', lvl: 1, m: 'abdos, core', eq: 'none', d: 'Appui avant sur les genoux, corps en ligne, tenir.', t: 'Épaules empilées au-dessus des coudes.', timed: true },
  { id: 'plank', fr: 'Planche', en: 'Plank', fam: 'plank', lvl: 2, m: 'abdos, core', eq: 'none', d: 'Appui sur avant-bras et pointes de pieds, corps en ligne, tenir.', t: 'Serre fessiers et abdos, respire.', timed: true },
  { id: 'elevated-plank', fr: 'Planche pieds surélevés', en: 'Elevated plank', fam: 'plank', lvl: 3, m: 'abdos, core', eq: 'none', d: 'Pieds sur une chaise, appui avant-bras, tenir.', t: 'Ne laisse pas le bassin basculer.', timed: true },
  { id: 'shoulder-tap-plank', fr: 'Planche avec tapes d’épaules', en: 'Shoulder-tap plank', fam: 'plank', lvl: 4, m: 'core, deltoïdes', eq: 'none', d: 'Planche sur les mains, taper l’épaule opposée en alternance.', t: 'Bassin immobile, c’est le vrai test.' },
  { id: 'knee-to-elbow-plank', fr: 'Planche genou au coude', en: 'Knee-to-elbow plank', fam: 'plank', lvl: 5, m: 'obliques, core', eq: 'none', d: 'Planche sur les mains, amener le genou vers le coude du même côté.', t: 'Épaules au-dessus des poignets en continu.' },
  { id: 'plank-walk-out', fr: 'Planche rampante', en: 'Plank walk-out', fam: 'plank', lvl: 6, m: 'core, deltoïdes', eq: 'none', d: 'Debout, marcher les mains au sol jusqu’à la planche, revenir.', t: 'Jambes tendues, hanches basses.' },
  { id: 'side-plank', fr: 'Gainage latéral (G/D)', en: 'Side plank', fam: 'sideplank', lvl: 1, m: 'obliques, core', eq: 'none', d: 'Sur le côté, appui avant-bras, hanches hautes, tenir chaque côté.', t: 'Une ligne épaule-hanche-cheville, hanches qui ne retombent pas.', timed: true, alt: ['Gainage latéral gauche', 'Gainage latéral droit'] },
  { id: 'side-plank-rotation', fr: 'Gainage latéral avec rotation', en: 'Side plank rotation', fam: 'sideplank', lvl: 2, m: 'obliques, core', eq: 'none', d: 'Gainage latéral, bras vers le ciel puis passer le bras sous le buste.', t: 'La rotation vient du buste, pas du bassin.' },
  { id: 'star-side-plank', fr: 'Gainage latéral étoile', en: 'Star side plank', fam: 'sideplank', lvl: 3, m: 'obliques, fessiers moyens', eq: 'none', d: 'Gainage latéral, jambe et bras du haut levés.', t: 'Pousse le bassin haut en continu.' },
  { id: 'hollow-hold', fr: 'Hollow hold', en: 'Hollow hold', fam: 'hollow', lvl: 1, m: 'abdos', eq: 'none', d: 'Dos au sol, lombaires collés au sol, bras et jambes levés en banane.', t: 'Si le dos décolle, plie plus les genoux.', timed: true },
  { id: 'hollow-rocks', fr: 'Hollow rocks', en: 'Hollow rocks', fam: 'hollow', lvl: 2, m: 'abdos', eq: 'none', d: 'Position hollow, se balancer d’avant en arrière sans rompre.', t: 'Le mouvement part des abdos, pas des bras.' },
  { id: 'crunch', fr: 'Crunch', en: 'Crunch', fam: 'crunch', lvl: 1, m: 'abdos (haut)', eq: 'none', d: 'Dos au sol, genoux fléchis, enrouler le buste vers le bassin.', t: 'Expire fort en montant, menton non collé.' },
  { id: 'heel-touches', fr: 'Touches talons', en: 'Heel touches', fam: 'crunch', lvl: 2, m: 'obliques', eq: 'none', d: 'Buste décollé, alterner la main vers le talon du même côté.', t: 'Petits pas, épaules qui restent décollées.' },
  { id: 'reverse-crunch', fr: 'Crunch inversé', en: 'Reverse crunch', fam: 'crunch', lvl: 3, m: 'abdos (bas)', eq: 'none', d: 'Dos au sol, ramener les genoux vers la poitrine en décollant le bassin.', t: 'C’est le bassin qui monte, pas un balancement des jambes.' },
  { id: 'bicycle-crunch', fr: 'Crunch vélo', en: 'Bicycle crunch', fam: 'crunch', lvl: 4, m: 'obliques, abdos', eq: 'none', d: 'Coude opposé vers le genou, alterner en pédalant.', t: 'Étends la jambe qui ne travaille pas, lentement.' },
  { id: 'v-up', fr: 'V-up', en: 'V-up', fam: 'crunch', lvl: 5, m: 'abdos complet', eq: 'none', d: 'Dos au sol, bras et jambes tendus, se replier en V.', t: 'Plie les genoux si tu ne touches pas tes pieds.' },
  { id: 'sit-up', fr: 'Sit-up', en: 'Sit-up', fam: 'crunch', lvl: 6, m: 'abdos, fléchisseurs des hanches', eq: 'none', d: 'Genoux fléchis, monter le buste jusqu’à assis.', t: 'Roule la colonne vertèbre par vertèbre.' },
  { id: 'lying-leg-raise', fr: 'Levées de jambes couché', en: 'Lying leg raise', fam: 'legraise', lvl: 1, m: 'abdos (bas), quads', eq: 'none', d: 'Dos au sol, jambes tendues, monter à la verticale et descendre sans poser.', t: 'Lombaires collés au sol, descends moins bas si ça décolle.' },
  { id: 'hanging-knee-raise', fr: 'Levées de genoux suspendues', en: 'Hanging knee raise', fam: 'legraise', lvl: 2, m: 'abdos', eq: 'none', d: 'Suspendu à la barre, monter les genoux au bassin.', t: 'Contrôle la descente, pas de balancement.' },
  { id: 'hanging-leg-raise', fr: 'Levées de jambes suspendues', en: 'Hanging leg raise', fam: 'legraise', lvl: 3, m: 'abdos, fléchisseurs des hanches', eq: 'none', d: 'Suspendu à la barre, jambes tendues jusqu’à l’horizontale ou plus.', t: 'Monte en repoussant les épaules, genoux pliés d’abord si besoin.' },
  { id: 'russian-twist', fr: 'Twist russe', en: 'Russian twist', m: 'obliques', eq: 'none', d: 'Assis, buste incliné, jambes décollées, tourner les mains de côté en côté.', t: 'La poitrine reste ouverte, c’est le buste qui tourne.', base: 3 },
  { id: 'bird-dog', fr: 'Chien d’arrêt', en: 'Bird dog', m: 'lombaires, fessiers, core', eq: 'none', d: 'À quatre pattes, tendre bras et jambe opposés, tenir.', t: 'Hanches stables, ne bascule pas.', base: 2, timed: true },
  { id: 'cat-cow', fr: 'Cat-cow', en: 'Cat-cow', m: 'lombaires (mobilité)', eq: 'none', d: 'À quatre pattes, enchaîner dos rond et creux.', t: 'Respire en synchronisant le mouvement.', base: 1 },

  // ── D. Poids du corps, jambes et fessiers ───────────────────────────
  { id: 'bodyweight-squat', fr: 'Squat', en: 'Bodyweight squat', fam: 'squat', lvl: 1, m: 'quads, fessiers', eq: 'none', d: 'Pieds largeur d’épaules, descendre hanches sous les genoux, remonter.', t: 'Genoux dans l’axe des pieds, talons collés au sol.', alt: ['Squat standard'] },
  { id: 'sumo-squat', fr: 'Squat sumo', en: 'Sumo squat', fam: 'squat', lvl: 2, m: 'adducteurs, fessiers', eq: 'none', d: 'Prise très large, pointes ouvertes, descendre buste droit.', t: 'Pousse les genoux vers l’extérieur.' },
  { id: 'jump-squat', fr: 'Squat sauté', en: 'Jump squat', fam: 'squat', lvl: 3, m: 'quads, fessiers, explosivité', eq: 'none', d: 'Squat puis saut vertical, amortir genoux souples.', t: 'Atterrissage silencieux, en position squat.' },
  { id: 'pistol-squat', fr: 'Squat pistol', en: 'Pistol squat', fam: 'squat', lvl: 4, m: 'quads, fessiers, équilibre', eq: 'none', d: 'Une jambe tendue devant, descendre sur l’autre puis remonter.', t: 'Descends sur une chaise d’abord pour progresser.' },
  { id: 'cossack-squat', fr: 'Squat cosaque', en: 'Cossack squat', fam: 'squat', lvl: 5, m: 'adducteurs, quads', eq: 'none', d: 'Squat latéral, poids sur une jambe, l’autre jambe tendue.', t: 'Tourne le pied libre à la verticale, garde le talon au sol.' },
  { id: 'shrimp-squat', fr: 'Squat crevette', en: 'Shrimp squat', fam: 'squat', lvl: 6, m: 'quads, fessiers', eq: 'none', d: 'Une jambe tenue derrière à la main, squat sur l’autre.', t: 'Aide-toi d’un appui pour l’équilibre au début.' },
  { id: 'stationary-lunge', fr: 'Fentes', en: 'Stationary lunge', fam: 'lunge', lvl: 1, m: 'quads, fessiers', eq: 'none', d: 'Un pas en avant, descendre le genou arrière vers le sol, remonter.', t: 'Buste droit, genou avant qui ne part pas vers l’intérieur.', alt: ['Fente stationnaire', 'Fente standard'] },
  { id: 'reverse-lunge', fr: 'Fente arrière', en: 'Reverse lunge', fam: 'lunge', lvl: 2, m: 'quads, fessiers', eq: 'none', d: 'Pas en arrière, descendre, revenir, alterner les jambes.', t: 'Plus douce pour les genoux que la fente avant.' },
  { id: 'walking-lunge', fr: 'Fente marchée', en: 'Walking lunge', fam: 'lunge', lvl: 3, m: 'quads, fessiers, équilibre', eq: 'none', d: 'Enchaîner les fentes en marchant.', t: 'Pose le genou arrière près du sol sans le cogner.' },
  { id: 'lateral-lunge', fr: 'Fente latérale', en: 'Lateral lunge', fam: 'lunge', lvl: 4, m: 'adducteurs, fessiers', eq: 'none', d: 'Grand pas de côté, descendre sur la jambe qui reçoit.', t: 'Pousse la fesse en arrière, dos plat.' },
  { id: 'jump-lunge', fr: 'Fente sautée', en: 'Jump lunge', fam: 'lunge', lvl: 5, m: 'quads, fessiers, explosivité', eq: 'none', d: 'Alterner les fentes en sautant, changer de jambe en l’air.', t: 'Genoux souples à la réception, buste haut.' },
  { id: 'bulgarian-split-squat', fr: 'Squat bulgare', en: 'Bulgarian split squat', fam: 'lunge', lvl: 6, m: 'quads, fessiers', eq: 'none', d: 'Pied arrière sur une chaise, squat sur la jambe avant.', t: 'Le tibia avant reste plutôt vertical pour viser le fessier.' },
  { id: 'wall-sit', fr: 'Chaise', en: 'Wall sit', m: 'quads (isométrie)', eq: 'none', d: 'Dos au mur, cuisses parallèles au sol, tenir.', t: 'Tout le dos plaqué, respire calmement.', base: 3, timed: true, alt: ['Chaise (mur)'] },
  { id: 'step-up', fr: 'Step-up', en: 'Step-up', m: 'quads, fessiers', eq: 'none', d: 'Monter sur un banc en poussant la jambe d’appui, redescendre contrôlé.', t: 'Pousse avec le talon, pas d’élan de la jambe libre.', base: 3, alt: ['Step-up sur banc'] },
  { id: 'glute-bridge', fr: 'Pont fessier', en: 'Glute bridge', m: 'fessiers, ischios', eq: 'none', d: 'Dos au sol, genoux fléchis, monter le bassin jusqu’à l’alignement épaules-genoux.', t: 'Serre les fessiers 2 s en haut, pas le bas du dos.', base: 2 },
  { id: 'single-leg-glute-bridge', fr: 'Pont fessier une jambe', en: 'Single-leg glute bridge', m: 'fessiers, ischios', eq: 'none', d: 'Pont fessier sur une seule jambe, l’autre tendue.', t: 'Bassin parfaitement horizontal.', base: 4 },
  { id: 'elevated-hip-thrust', fr: 'Hip thrust épaules surélevées', en: 'Elevated hip thrust', m: 'fessiers', eq: 'none', d: 'Épaules sur un banc, pieds au sol, pousser le bassin en haut.', t: 'Menton rentré, côtes basses.', base: 3 },
  { id: 'nordic-curl', fr: 'Curl nordique', en: 'Nordic curl', m: 'ischios', eq: 'none', d: 'Genoux au sol, chevilles fixées, descendre le buste vers l’avant le plus lentement possible.', t: 'Amortis-toi avec les mains, remonte en poussant dessus.', base: 8 },
  { id: 'slider-hamstring-curl', fr: 'Curl ischios en glisse', en: 'Slider hamstring curl', m: 'ischios, core', eq: 'none', d: 'Dos au sol, talons sur une serviette, ramener les talons vers les fesses bassin levé.', t: 'Le bassin reste haut durant tout le mouvement.', base: 5 },
  { id: 'donkey-kick', fr: 'Donkey kick', en: 'Donkey kick', m: 'fessiers', eq: 'none', d: 'À quatre pattes, pousser le talon vers le plafond, genou fléchi.', t: 'Amplitude courte, pas de rotation du dos.', base: 2 },
  { id: 'fire-hydrant', fr: 'Fire hydrant', en: 'Fire hydrant', m: 'fessiers moyens', eq: 'none', d: 'À quatre pattes, lever le genou sur le côté à hauteur du bassin.', t: 'Reste dans le plan du corps, pas de bascule.', base: 2 },
  { id: 'calf-raise', fr: 'Extensions mollets debout', en: 'Calf raise', m: 'mollets', eq: 'none', d: 'Sur une marche, talons dans le vide, monter sur les pointes.', t: 'Amplitude complète, pause en haut.', base: 2 },
  { id: 'single-leg-calf-raise', fr: 'Extensions mollets une jambe', en: 'Single-leg calf raise', m: 'mollets', eq: 'none', d: 'Mêmes extensions sur une jambe, l’autre croisée derrière.', t: 'Tiens un appui pour l’équilibre seulement.', base: 3 },
  { id: 'tuck-jump', fr: 'Saut groupé', en: 'Tuck jump', m: 'quads, explosivité', eq: 'none', d: 'Saut vertical en ramenant les genoux à la poitrine.', t: 'Sol souple, atterrissage gainé.', base: 5 },
  { id: 'lateral-bound', fr: 'Bond latéral', en: 'Lateral bound', m: 'fessiers, adducteurs', eq: 'none', d: 'Sauter d’un pied sur l’autre sur le côté.', t: 'Rebondis souple, stabilise 1 s chaque réception.', base: 5 },
  { id: 'pogo-hops', fr: 'Pogo sauts', en: 'Pogo hops', m: 'mollets, chevilles', eq: 'none', d: 'Petits sauts répétés sur les pointes, genoux quasi tendus.', t: 'Contact au sol le plus court possible.', base: 3 },
  { id: 'jump-rope', fr: 'Corde à sauter', en: 'Jump rope', m: 'mollets, épaules, cardio', eq: 'none', d: 'Sauter à la corde, rythme régulier.', t: 'Coudes près du corps, sauts bas.', base: 3 },

  // ── E. Poids du corps, cardio et full body ──────────────────────────
  { id: 'jumping-jacks', fr: 'Jumping jacks', en: 'Jumping jacks', m: 'full body, cardio', eq: 'none', d: 'Sauter en écartant jambes et bras, revenir, rythme soutenu.', t: 'Reste sur les pointes, genoux souples.', base: 2 },
  { id: 'high-knees', fr: 'Montées de genoux', en: 'High knees', m: 'quads, cardio', eq: 'none', d: 'Courir sur place en montant les genoux à hauteur de hanches.', t: 'Buste droit, fréquence élevée.', base: 3 },
  { id: 'butt-kicks', fr: 'Talons-fessiers', en: 'Butt kicks', m: 'ischios, cardio', eq: 'none', d: 'Courir sur place en ramenant les talons aux fesses.', t: 'Cadence rapide, bassin devant.', base: 2 },
  { id: 'burpee', fr: 'Burpees', en: 'Burpee', m: 'full body, cardio', eq: 'none', d: 'Squat, saut en planche, revenir, sauter bras au ciel.', t: 'Casse le rythme si la technique se dégrade.', base: 5 },
  { id: 'burpee-push-up', fr: 'Burpees avec pompes', en: 'Burpee with push-up', m: 'full body, cardio', eq: 'none', d: 'Burpee avec une pompe en position planche.', t: 'Garde les fessiers serrés dans la pompe.', base: 6 },
  { id: 'mountain-climber', fr: 'Mountain climbers', en: 'Mountain climber', m: 'core, cardio, épaules', eq: 'none', d: 'Planche sur les mains, alterner les genoux vers la poitrine en courant.', t: 'Bassin bas et stable, pas de fesses qui montent.', base: 4 },
  { id: 'squat-thrust', fr: 'Squat thrust', en: 'Squat thrust', m: 'full body, cardio', eq: 'none', d: 'Burpee sans le saut final, du squat à la planche.', t: 'Vise la fluidité du geste.', base: 4 },
  { id: 'sprawl', fr: 'Sprawl', en: 'Sprawl', m: 'full body, cardio', eq: 'none', d: 'Squat, saut en planche, retour, sans saut ni pompe.', t: 'Version low-impact du burpee.', base: 3 },
  { id: 'bear-crawl', fr: 'Marche de l’ours', en: 'Bear crawl', m: 'core, épaules, cardio', eq: 'none', d: 'À quatre pattes genoux décollés, avancer en gardant hanches basses.', t: 'Genoux à 2 cm du sol maximum.', base: 4 },
  { id: 'crab-walk', fr: 'Marche du crabe', en: 'Crab walk', m: 'triceps, core, jambes', eq: 'none', d: 'Assis, mains derrière, hanches levées, marcher.', t: 'Pousse le sol avec les mains, épaules ouvertes.', base: 3 },
  { id: 'skater-jump', fr: 'Patineur', en: 'Skater jump', m: 'fessiers, quads, équilibre', eq: 'none', d: 'Bonds latéraux d’un pied sur l’autre, façon patinage.', t: 'Amortis en travers, buste penché avant.', base: 5 },
  { id: 'shadow-boxing', fr: 'Boxeur dans le vide', en: 'Shadow boxing', m: 'épaules, bras, cardio', eq: 'none', d: 'En garde, enchaîner directs et crochets dans le vide.', t: 'Reste sur les appuis, pivote le pied avec les coups.', base: 3 },
  { id: 'inchworm', fr: 'Ver', en: 'Inchworm', m: 'ischios, core, épaules', eq: 'none', d: 'Debout, marcher les mains au sol jambes tendues, revenir pieds vers mains.', t: 'Les genoux peuvent fléchir au retour.', base: 3 },
  { id: 'running-in-place', fr: 'Sprint sur place', en: 'Running in place', m: 'cardio, jambes', eq: 'none', d: 'Course sur place, cadence maximale, bras actifs.', t: '20 à 30 s par salve en circuit.', base: 3 },

  // ── F. Kettlebell ──────────────────────────────────────────────────
  { id: 'kb-swing', fr: 'Swing kettlebell', en: 'Kettlebell swing', m: 'fessiers, ischios, dorsaux', eq: 'kettlebell', d: 'Hinge de hanche, projeter la kettlebell à hauteur de poitrine, bras relâchés.', t: 'C’est une charnière de hanche, pas un squat.', base: 5 },
  { id: 'kb-single-arm-swing', fr: 'Swing une main', en: 'Single-arm swing', m: 'fessiers, obliques', eq: 'kettlebell', d: 'Swing d’une seule main, l’autre bras en opposition.', t: 'La kettlebell ne doit pas tirer le buste en rotation.', base: 6 },
  { id: 'kb-goblet-squat', fr: 'Goblet squat', en: 'Goblet squat', m: 'quads, fessiers, core', eq: 'kettlebell', d: 'Kettlebell tenue contre la poitrine, squat profond.', t: 'Coudes à l’intérieur des genoux en bas.', base: 4 },
  { id: 'kb-deadlift', fr: 'Soulevé de terre kettlebell', en: 'Kettlebell deadlift', m: 'fessiers, ischios, lombaires', eq: 'kettlebell', d: 'Kettlebell entre les pieds, hanches en arrière, se grandir en poussant le sol.', t: 'Dos neutre du début à la fin.', base: 4 },
  { id: 'kb-rdl', fr: 'Soulevé de terre roumain kettlebell', en: 'Kettlebell Romanian deadlift', m: 'ischios, fessiers', eq: 'kettlebell', d: 'Jambes semi-tendues, descendre la kettlebell en glissant sur les cuisses.', t: 'Pousse la fesse en arrière, arrête-toi avant l’arrondi du dos.', base: 4 },
  { id: 'kb-sumo-squat', fr: 'Squat sumo kettlebell', en: 'Kettlebell sumo squat', m: 'adducteurs, fessiers', eq: 'kettlebell', d: 'Prise large, kettlebell entre les jambes, squat profond.', t: 'Genoux vers l’extérieur, buste droit.', base: 4 },
  { id: 'kb-row', fr: 'Rameur kettlebell', en: 'Kettlebell row', m: 'dorsaux, biceps', eq: 'kettlebell', d: 'Buste penché, tirer la kettlebell vers la hanche.', t: 'Tire vers la hanche, pas vers l’épaule.', base: 3 },
  { id: 'kb-single-arm-row', fr: 'Rameur une main appui', en: 'Single-arm kettlebell row', m: 'dorsaux, biceps', eq: 'kettlebell', d: 'Appui sur un banc, rameur d’un côté, alterner.', t: 'Épaules carrées, pas de rotation.', base: 4 },
  { id: 'kb-overhead-press', fr: 'Développé militaire kettlebell', en: 'Kettlebell overhead press', m: 'deltoïdes, triceps', eq: 'kettlebell', d: 'Kettlebell à l’épaule, pousser au-dessus de la tête, coudes sous le poignet.', t: 'Gainage serré, côtes basses.', base: 4 },
  { id: 'kb-push-press', fr: 'Push press kettlebell', en: 'Kettlebell push press', m: 'deltoïdes, jambes', eq: 'kettlebell', d: 'Petite impulsion des jambes pour aider la poussée overhead.', t: 'Le bras finit la poussée, la jambe démarre.', base: 5 },
  { id: 'kb-snatch', fr: 'Arraché kettlebell', en: 'Kettlebell snatch', m: 'full body, explosivité', eq: 'kettlebell', d: 'De la swing en un mouvement, la kettlebell finit bras tendu au-dessus de la tête.', t: 'Apprends le clean avant, poignet qui encaisse.', base: 8 },
  { id: 'kb-clean-press', fr: 'Clean & press kettlebell', en: 'Kettlebell clean and press', m: 'full body', eq: 'kettlebell', d: 'Monter la kettlebell à l’épaule (clean) puis la pousser overhead.', t: 'Le clean se reçoit doucement à l’épaule.', base: 7 },
  { id: 'turkish-get-up', fr: 'Turkish get-up', en: 'Turkish get-up', m: 'full body, core', eq: 'kettlebell', d: 'Du sol à debout, kettlebell tenue bras tendu, sans jamais la lâcher.', t: 'Bouge lentement, l’œil sur la kettlebell en permanence.', base: 7 },
  { id: 'farmer-carry', fr: 'Marche du fermier', en: 'Farmer carry', m: 'trapèzes, core, grip', eq: 'kettlebell', d: 'Marcher avec une kettlebell par main, épaules hautes et dos droit.', t: 'Ne laisse pas les épaules s’enrouler.', base: 3 },
  { id: 'suitcase-carry', fr: 'Marche valise', en: 'Suitcase carry', m: 'obliques, core', eq: 'kettlebell', d: 'Une kettlebell d’un seul côté, marcher sans pencher.', t: 'Le buste reste vertical, c’est le test.', base: 4 },
  { id: 'kb-figure-8', fr: 'Figure 8', en: 'Figure-8', m: 'core, hanches', eq: 'kettlebell', d: 'Faire passer la kettlebell en huit entre et autour des jambes.', t: 'Hanches basses, dos plat.', base: 3 },
  { id: 'kb-halo', fr: 'Halo', en: 'Kettlebell halo', m: 'deltoïdes, core', eq: 'kettlebell', d: 'Tenir la kettlebell par les cornes, la faire tourner autour de la tête.', t: 'Basse intensité, parfait en échauffement d’épaules.', base: 2 },
  { id: 'kb-russian-twist', fr: 'Twist russe kettlebell', en: 'Kettlebell Russian twist', m: 'obliques', eq: 'kettlebell', d: 'Assis buste incliné, poser la kettlebell au sol de côté en côté.', t: 'Jamais au détriment du dos pour gagner en vitesse.', base: 3 },
  { id: 'kb-overhead-lunge', fr: 'Fente kettlebell overhead', en: 'Overhead lunge', m: 'jambes, core, deltoïdes', eq: 'kettlebell', d: 'Kettlebell bras tendu overhead, fentes marchées.', t: 'Bras verrouillé dans l’axe de l’oreille.', base: 6 },
  { id: 'kb-sumo-high-pull', fr: 'Tirage sumo kettlebell', en: 'Sumo deadlift high pull', m: 'dorsaux, deltoïdes, jambes', eq: 'kettlebell', d: 'Squat sumo, tirer la kettlebell vers le menton en se grandissant.', t: 'Les coudes finissent plus haut que les poignets.', base: 6 },

  // ── G. Élastiques ───────────────────────────────────────────────────
  { id: 'band-row', fr: 'Rameur élastique', en: 'Band row', m: 'dorsaux, biceps', eq: 'band', d: 'Élastique fixé devant, tirer vers le ventre coudes en arrière.', t: 'Serre les omoplates 1 s en fin de tirage.', base: 2 },
  { id: 'band-lat-pulldown', fr: 'Tirage vertical élastique', en: 'Band lat pulldown', m: 'dorsaux, biceps', eq: 'band', d: 'Élastique fixé en haut, tirer vers le haut du buste.', t: 'Poitrine ouverte, coudes qui descendent vers les poches.', base: 3 },
  { id: 'face-pull', fr: 'Face pull', en: 'Face pull', m: 'deltoïdes arrière, trapèzes', eq: 'band', d: 'Élastique à hauteur visage, tirer vers le front coudes hauts.', t: 'Rotation externe finale, poings vers l’arrière.', base: 2 },
  { id: 'band-pull-apart', fr: 'Pull-apart', en: 'Band pull-apart', m: 'deltoïdes arrière, dorsaux', eq: 'band', d: 'Bras tendus devant, écarter l’élastique de part et d’autre.', t: 'Épaules basses, sans haussements.', base: 2 },
  { id: 'band-overhead-press', fr: 'Développé élastique', en: 'Band overhead press', m: 'deltoïdes, triceps', eq: 'band', d: 'Debout sur l’élastique, pousser les poignées au-dessus de la tête.', t: 'Ne creuse pas le dos, gaine les abdos.', base: 3 },
  { id: 'band-chest-press', fr: 'Développé couché élastique', en: 'Band chest press', m: 'pectoraux, triceps', eq: 'band', d: 'Élastique dans le dos au niveau des omoplates, pousser devant.', t: 'Épaules basses et verrouillées.', base: 3 },
  { id: 'band-chest-fly', fr: 'Écarté élastique', en: 'Band chest fly', m: 'pectoraux', eq: 'band', d: 'Bras tendus, ouvrir les bras en grand contre la résistance, revenir.', t: 'Coudes légèrement fléchis, mouvement en arc.', base: 3 },
  { id: 'band-curl', fr: 'Curl biceps élastique', en: 'Band curl', m: 'biceps', eq: 'band', d: 'Debout sur l’élastique, coudes fixes, monter les poignées.', t: 'Coudes collés aux côtes.', base: 2 },
  { id: 'band-triceps-pushdown', fr: 'Extension triceps élastique', en: 'Band triceps pushdown', m: 'triceps', eq: 'band', d: 'Élastique fixé en haut, pousser vers le bas bras le long du corps.', t: 'Seuls les avant-bras bougent.', base: 2 },
  { id: 'band-overhead-triceps', fr: 'Extension triceps overhead élastique', en: 'Overhead band triceps extension', m: 'triceps', eq: 'band', d: 'Élastique dans le dos, tendre les bras au-dessus de la tête.', t: 'Coudes serrés, qui ne s’ouvrent pas.', base: 3 },
  { id: 'band-lateral-raise', fr: 'Élévation latérale élastique', en: 'Band lateral raise', m: 'deltoïdes latéraux', eq: 'band', d: 'Debout sur l’élastique, monter les bras sur les côtés à hauteur d’épaules.', t: 'Les mains montent en ligne, pas devant.', base: 3 },
  { id: 'band-external-rotation', fr: 'Rotation externe épaule', en: 'Band external rotation', m: 'coiffes des rotateurs', eq: 'band', d: 'Coude collé à 90°, pivoter l’avant-bras vers l’extérieur.', t: 'Santé d’épaule, charge légère toujours.', base: 1 },
  { id: 'pallof-press', fr: 'Pallof press', en: 'Pallof press', m: 'core anti-rotation', eq: 'band', d: 'Élastique latéral, pousser les mains devant sans laisser le buste tourner.', t: 'Respire, le buste est un rempart.', base: 3 },
  { id: 'pallof-rotation', fr: 'Rotation Pallof', en: 'Pallof rotation', m: 'obliques, core', eq: 'band', d: 'Bras tendus, pivoter le buste de côté en côté contre l’élastique latéral.', t: 'Rotation des épaules, hanches stables.', base: 4 },
  { id: 'band-squat', fr: 'Squat élastique aux genoux', en: 'Band-resisted squat', m: 'quads, fessiers moyens', eq: 'band', d: 'Élastique autour des cuisses, squat en poussant les genoux dehors.', t: 'Les genoux ne rentrent jamais vers l’intérieur.', base: 3 },
  { id: 'monster-walk', fr: 'Marche du monstre', en: 'Monster walk', m: 'fessiers moyens', eq: 'band', d: 'Élastique aux chevilles, pas latéraux larges en demi-squat.', t: 'Tension constante, pas de repos.', base: 2 },
  { id: 'clamshell', fr: 'Palourde', en: 'Clamshell', m: 'fessiers moyens', eq: 'band', d: 'Sur le côté, genoux fléchis, ouvrir le genou du haut sans basculer le bassin.', t: 'Amplitude courte, mouvement lent.', base: 1 },
  { id: 'band-glute-bridge', fr: 'Pont fessier élastique', en: 'Band glute bridge', m: 'fessiers', eq: 'band', d: 'Pont fessier, élastique autour des cuisses en poussant dehors.', t: 'Serre fort en haut.', base: 2 },
  { id: 'band-pull-through', fr: 'Tirage entre les jambes', en: 'Band pull-through', m: 'fessiers, ischios', eq: 'band', d: 'Élastique derrière entre les jambes, tirer la hanche en extension.', t: 'Dos neutre, c’est un hinge.', base: 3 },

  // ── H. Haltères ─────────────────────────────────────────────────────
  { id: 'db-shoulder-press', fr: 'Développé épaules haltères', en: 'Dumbbell shoulder press', m: 'deltoïdes, triceps', eq: 'dumbbell', d: 'Haltères aux épaules, pousser overhead en légère rotation naturelle.', t: 'Gaine le buste, pas de cambrure lombaire.', base: 4 },
  { id: 'arnold-press', fr: 'Développé Arnold', en: 'Arnold press', m: 'deltoïdes avant et latéraux', eq: 'dumbbell', d: 'Paumes vers toi au départ, pivoter en poussant au-dessus de la tête.', t: 'Rotation fluide, tempo contrôlé.', base: 5 },
  { id: 'db-floor-press', fr: 'Développé couché au sol haltères', en: 'Dumbbell floor press', m: 'pectoraux, triceps', eq: 'dumbbell', d: 'Allongé au sol, coudes posés, pousser les haltères au-dessus de la poitrine.', t: 'Version maison du couché, épargne les épaules.', base: 4 },
  { id: 'db-floor-fly', fr: 'Écarté haltères au sol', en: 'Dumbbell floor fly', m: 'pectoraux', eq: 'dumbbell', d: 'Coudes fléchis fixes, ouvrir les bras puis rattraper au-dessus.', t: 'Amplitude limitée par le sol, parfait en sécurité.', base: 3 },
  { id: 'db-lateral-raise', fr: 'Élévation latérale haltères', en: 'Dumbbell lateral raise', m: 'deltoïdes latéraux', eq: 'dumbbell', d: 'Haltères le long du corps, monter sur les côtés à hauteur d’épaules.', t: 'Charge légère, coudes au-dessus des poignets.', base: 3 },
  { id: 'db-front-raise', fr: 'Élévation frontale', en: 'Front raise', m: 'deltoïdes avant', eq: 'dumbbell', d: 'Monter un ou deux haltères devant à hauteur d’épaules.', t: 'Sans balancement du buste.', base: 2 },
  { id: 'db-reverse-fly', fr: 'Oiseau (buste penché)', en: 'Reverse fly', m: 'deltoïdes arrière, dorsaux', eq: 'dumbbell', d: 'Buste penché, bras tendus, écarter les haltères de côté.', t: 'Serre les omoplates, pas de cou.', base: 3 },
  { id: 'db-bent-over-row', fr: 'Rameur haltères buste penché', en: 'Dumbbell bent-over row', m: 'dorsaux, biceps', eq: 'dumbbell', d: 'Hanches en arrière dos plat, tirer les haltères vers le nombril.', t: 'Le dos ne s’arrondit jamais.', base: 4 },
  { id: 'db-one-arm-row', fr: 'Rameur une main appui haltère', en: 'One-arm dumbbell row', m: 'dorsaux, biceps', eq: 'dumbbell', d: 'Genou et main sur un banc, tirer l’haltère vers la hanche.', t: 'L’épaule du haut ne tourne pas.', base: 3 },
  { id: 'db-curl', fr: 'Curl biceps haltères', en: 'Dumbbell curl', m: 'biceps', eq: 'dumbbell', d: 'Coudes fixes, monter les haltères paumes vers le haut.', t: 'Descends en 2 à 3 s, pas de lancé.', base: 2 },
  { id: 'hammer-curl', fr: 'Curl marteau', en: 'Hammer curl', m: 'biceps, brachial', eq: 'dumbbell', d: 'Curl prise neutre, poings face à face.', t: 'Coudes au buste, immobiles.', base: 2 },
  { id: 'db-overhead-triceps', fr: 'Extension triceps overhead', en: 'Overhead triceps extension', m: 'triceps', eq: 'dumbbell', d: 'Haltère à deux mains au-dessus de la tête, descendre derrière la nuque, tendre.', t: 'Coudes serrés qui pointent devant.', base: 3 },
  { id: 'db-pullover', fr: 'Pullover haltère', en: 'Dumbbell pullover', m: 'dorsaux, pectoraux, grand dentelé', eq: 'dumbbell', d: 'Allongé, haltère au-dessus de la poitrine, descendre derrière la tête bras quasi tendus.', t: 'Amplitude qui reste confortable pour les épaules.', base: 3 },
  { id: 'db-shrug', fr: 'Haussements d’épaules', en: 'Shrug', m: 'trapèzes', eq: 'dumbbell', d: 'Haltères le long du corps, monter les épaules vers les oreilles.', t: 'Pause en haut, pas de rotation.', base: 2 },
  { id: 'db-squat', fr: 'Squat haltères', en: 'Dumbbell squat', m: 'quads, fessiers', eq: 'dumbbell', d: 'Haltères le long du corps, squat profond.', t: 'Descends entre les talons, dos droit.', base: 4 },
  { id: 'db-lunge', fr: 'Fente haltères', en: 'Dumbbell lunge', m: 'quads, fessiers', eq: 'dumbbell', d: 'Fentes avec haltères le long du corps.', t: 'Longue foulée pour préserver les genoux.', base: 4 },
  { id: 'db-deadlift', fr: 'Soulevé de terre haltères', en: 'Dumbbell deadlift', m: 'fessiers, ischios, lombaires', eq: 'dumbbell', d: 'Haltères devant les tibias, hinge de hanche, se grandir.', t: 'Pousse le sol avec les talons.', base: 4 },
  { id: 'db-rdl', fr: 'Soulevé de terre roumain haltères', en: 'Dumbbell Romanian deadlift', m: 'ischios, fessiers', eq: 'dumbbell', d: 'Haltères devant les cuisses, hinge en descendant le long des jambes.', t: 'Stop dès que le dos veut s’arrondir.', base: 4 },
  { id: 'db-hip-thrust', fr: 'Hip thrust haltère', en: 'Dumbbell hip thrust', m: 'fessiers', eq: 'dumbbell', d: 'Haltère sur les hanches, pont fessier lourd.', t: 'Montée en 2 s, squeeze en haut.', base: 3 },
  { id: 'db-farmer-walk', fr: 'Marche du fermier haltères', en: 'Dumbbell farmer walk', m: 'grip, core, trapèzes', eq: 'dumbbell', d: 'Marche lestée, haltères par main.', t: 'Épaules ouvertes, marche régulière.', base: 3 },

  // ── I. Barre ────────────────────────────────────────────────────────
  { id: 'back-squat', fr: 'Squat barre', en: 'Back squat', m: 'quads, fessiers, core', eq: 'barbell', d: 'Barre sur les trapèzes, squat hanches sous les genoux.', t: 'Ventre gainé, genoux vers l’extérieur.', base: 6 },
  { id: 'deadlift', fr: 'Soulevé de terre', en: 'Deadlift', m: 'fessiers, ischios, lombaires, dos', eq: 'barbell', d: 'Barre au sol contre les tibias, se grandir en poussant le sol.', t: 'La barre reste collée aux jambes.', base: 6 },
  { id: 'rdl', fr: 'Soulevé de terre roumain barre', en: 'Romanian deadlift', m: 'ischios, fessiers', eq: 'barbell', d: 'Hinge avec la barre descendant le long des cuisses, jambes semi-tendues.', t: 'Hanches en arrière, pas de squat.', base: 5 },
  { id: 'overhead-press', fr: 'Développé militaire barre', en: 'Overhead press', m: 'deltoïdes, triceps, core', eq: 'barbell', d: 'Barre aux clavicules, pousser overhead, menton esquivé au passage.', t: 'Fesses et abdos serrés, pas de cambrure.', base: 5 },
  { id: 'barbell-push-press', fr: 'Push press barre', en: 'Barbell push press', m: 'deltoïdes, jambes', eq: 'barbell', d: 'Impulsion genoux pour pousser la barre overhead.', t: 'Le dip est court, vertical.', base: 6 },
  { id: 'bench-press', fr: 'Développé couché barre', en: 'Bench press', m: 'pectoraux, triceps, deltoïdes avant', eq: 'barbell', d: 'Allongé, barre au-dessus de la poitrine, descendre au sternum et pousser.', t: 'Pieds ancrés, omoplates serrées.', base: 5 },
  { id: 'barbell-row', fr: 'Rowing barre', en: 'Barbell row', m: 'dorsaux, trapèzes', eq: 'barbell', d: 'Buste penché dos plat, tirer la barre vers le nombril.', t: 'Pas d’à-coups, contrôle le trajet.', base: 5 },
  { id: 'barbell-hip-thrust', fr: 'Hip thrust barre', en: 'Barbell hip thrust', m: 'fessiers', eq: 'barbell', d: 'Épaules sur un banc, barre sur les hanches, pousser le bassin en haut.', t: 'Menton rentré, extension complète.', base: 4 },
  { id: 'barbell-curl', fr: 'Curl barre', en: 'Barbell curl', m: 'biceps', eq: 'barbell', d: 'Barre prise supination, coudes fixes, monter à l’épaule.', t: 'Dos contre un mur pour rester strict.', base: 3 },
  { id: 'good-morning', fr: 'Good morning barre', en: 'Good morning', m: 'ischios, lombaires', eq: 'barbell', d: 'Barre sur les trapèzes, hinge de hanche buste vers le sol.', t: 'Charge légère, dos neutre en continu.', base: 5 },
];

/** Libellés des familles (sélecteur de variantes dans la fiche). */
export const FAMILY_LABELS: Record<string, string> = {
  pushup: 'Pompes',
  dips: 'Dips',
  pike: 'Poussée verticale',
  pullup: 'Tractions',
  plank: 'Planche',
  sideplank: 'Gainage latéral',
  hollow: 'Hollow',
  crunch: 'Crunch',
  legraise: 'Levées de jambes',
  squat: 'Squat',
  lunge: 'Fentes',
};

/** Membres d'une famille, triés du plus facile au plus dur. */
export function familyMembers(fam: string): CatalogExercise[] {
  return CATALOG.filter((e) => e.fam === fam).sort((a, b) => (a.lvl ?? 0) - (b.lvl ?? 0));
}

/**
 * Difficulté /10 d'un exercice (décision du 29/11 : NOTE sur 10, pas de
 * badge). Dérivée de la position dans la famille (niveau k sur n :
 * 1 + 9 × (k−1)/(n−1), arrondi), ou valeur fixe `base` pour les isolés.
 */
export function difficultyOf(ex: CatalogExercise): number {
  if (!ex.fam) {
    return Math.max(1, Math.min(10, ex.base ?? 5));
  }
  const n = familyMembers(ex.fam).length;
  if (n <= 1) return Math.max(1, Math.min(10, ex.base ?? 5));
  const v = 1 + (9 * ((ex.lvl ?? 1) - 1)) / (n - 1);
  return Math.max(1, Math.min(10, Math.round(v)));
}

/** Exercice du catalogue par nom FR ou alias (les séances stockent des noms). */
export function byName(name: string): CatalogExercise | undefined {
  const n = name.trim().toLowerCase();
  return CATALOG.find((e) => e.fr.toLowerCase() === n || (e.alt ?? []).some((a) => a.toLowerCase() === n));
}

/** Filtres de la bibliothèque (liste plate triée par nom, décision du 29/11). */
export interface LibraryFilters {
  query: string;
  equipment: Equipment | 'all';
  muscle: string;
  minDifficulty: number;
  customOnly: boolean;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  query: '',
  equipment: 'all',
  muscle: 'all',
  minDifficulty: 0,
  customOnly: false,
};

/** Groupes musculaires proposés au filtre (match par sous-chaîne sur les muscles). */
export const MUSCLE_FILTERS: { id: string; label: string; match: string }[] = [
  { id: 'pec', label: 'Pectoraux', match: 'pecto' },
  { id: 'dos', label: 'Dos', match: 'dorsaux' },
  { id: 'epaules', label: 'Épaules', match: 'delto' },
  { id: 'biceps', label: 'Biceps', match: 'biceps' },
  { id: 'triceps', label: 'Triceps', match: 'triceps' },
  { id: 'abdos', label: 'Abdos / core', match: 'abd' },
  { id: 'obliques', label: 'Obliques', match: 'obliq' },
  { id: 'lombaires', label: 'Lombaires', match: 'lombair' },
  { id: 'fessiers', label: 'Fessiers', match: 'fessier' },
  { id: 'quads', label: 'Quadriceps', match: 'quads' },
  { id: 'ischios', label: 'Ischios', match: 'ischio' },
  { id: 'adducteurs', label: 'Adducteurs', match: 'adduct' },
  { id: 'mollets', label: 'Mollets', match: 'moll' },
];

/** Libellés de matériel (chips de filtre + badge de liste). */
export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  none: 'Poids du corps',
  kettlebell: 'Kettlebell',
  band: 'Élastique',
  dumbbell: 'Haltères',
  barbell: 'Barre',
};

/**
 * Recherche + filtres sur une liste d'exercices (catalogue, exos persos
 * fusionnés). Le texte cherche dans le nom FR, le nom EN, les alias et
 * les muscles. Résultat trié par nom FR, comme une liste plate.
 */
export function searchExercises(list: CatalogExercise[], filters: LibraryFilters): CatalogExercise[] {
  const q = filters.query.trim().toLowerCase();
  const muscle = MUSCLE_FILTERS.find((mf) => mf.id === filters.muscle);
  return list
    .filter((e) => {
      if (filters.customOnly && !e.custom) return false;
      if (filters.equipment !== 'all' && e.eq !== filters.equipment) return false;
      if (muscle && !e.m.toLowerCase().includes(muscle.match)) return false;
      if (filters.minDifficulty > 0 && difficultyOf(e) < filters.minDifficulty) return false;
      if (q) {
        const hay = [e.fr, e.en, e.m, ...(e.alt ?? [])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => a.fr.localeCompare(b.fr, 'fr'));
}
