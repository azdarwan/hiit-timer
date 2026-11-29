/**
 * Questionnaire d'accueil (cadré le 29/11) : ADAPTATIF, 3 questions max.
 * Q1 = auto-évaluation (débutant / intermédiaire / avancé). Débutant :
 * STOP, aucun test (zéro intimidation), preset « Découverte » proposé.
 * Intermédiaire ou avancé : Q2-Q3 = tests de mouvement (pompes,
 * tractions) pour affiner le niveau et choisir les variantes de départ.
 *
 * Le niveau ne verrouille RIEN : le choix de variante exo par exo dans
 * la fiche reste la règle (décision du 29/11). Il sert à proposer le
 * preset adapté et le filtre de difficulté par défaut de la
 * bibliothèque. De l'ouverture au premier « Démarrer » : moins de 60 s.
 */

export type SelfLevel = 'beginner' | 'intermediate' | 'advanced';

export interface OnboardingProfile {
  /** Questionnaire terminé (ne plus l'afficher). */
  done: boolean;
  /** Niveau calculé : 1 débutant, 2 intermédiaire, 3 avancé. */
  level: 1 | 2 | 3;
  /** Auto-évaluation de départ. */
  self: SelfLevel;
  /** Réponses aux tests de mouvement (pompes, tractions). */
  pushups?: number;
  pullups?: number;
}

const ONBOARDING_KEY = 'hiit-timer:onboarding';

/**
 * Niveau à partir des réponses. Débutant : 1, sans test. Intermédiaire :
 * 2, promu 3 si pompes >= 16 ET tractions >= 4. Avancé : 3, rétrogradé 2
 * si les tests contredisent franchement (pompes < 6 OU tractions 0) ;
 * tests absents (skippés) : on fait confiance à l'auto-évaluation.
 */
export function computeLevel(self: SelfLevel, pushups?: number, pullups?: number): 1 | 2 | 3 {
  if (self === 'beginner') return 1;
  if (self === 'intermediate') {
    if (pushups !== undefined && pullups !== undefined && pushups >= 16 && pullups >= 4) return 3;
    return 2;
  }
  // advanced
  if (pushups !== undefined && (pushups < 6 || (pullups !== undefined && pullups === 0))) return 2;
  return 3;
}

/** Preset conseillé pour un niveau (questionnaire d'accueil). */
export function presetForLevel(level: 1 | 2 | 3): 'decouverte' | 'scientific7' | 'avance' {
  if (level === 1) return 'decouverte';
  if (level === 2) return 'scientific7';
  return 'avance';
}

export function loadProfile(): OnboardingProfile | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    if (typeof parsed.done !== 'boolean') return null;
    return parsed as OnboardingProfile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: OnboardingProfile): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, JSON.stringify(profile));
  } catch {
    // silencieux
  }
}
