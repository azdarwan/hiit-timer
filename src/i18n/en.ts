import type { Strings, DeepPartial } from './index';

/**
 * Surcharge anglaise : PARTIELLE volontairement. Le français est la base,
 * toute clé absente ici retombe sur la valeur française (mécanisme de
 * fallback dans strings()). Compléter ce fichier = traduire l'appli, sans
 * toucher aux écrans. Règle : ne traduire que ce qui est relu par un vrai
 * locuteur, au moment où une audience non francophone est visée.
 */
export const en: DeepPartial<Strings> = {
  cues: {
    prepare: 'Get ready',
    go: 'Go !',
    rest: 'Rest',
    roundEnd: 'End of round, rest',
    half: 'Halfway',
    done: 'Workout complete, well done !',
  },
  common: {
    start: 'Start',
    resume: 'Resume',
    pause: 'Pause',
    skip: 'Skip',
    finish: 'Finish',
    cancel: 'Cancel',
    ignore: 'Dismiss',
    save: 'Save',
    next: 'Next',
    validate: 'Confirm',
    backspace: 'Delete digit',
    clear: 'Clear',
  },
  session: {
    round: 'Round',
    preparation: 'Get ready',
    rest: 'Rest',
    longRest: 'Long rest',
    paused: 'Paused',
    inProgressTitle: 'Workout in progress',
    remaining: 'Remaining\u00A0:',
    repsReopen: 'Edit this round\u2019s reps',
    entryTitle: 'Rep entry',
    entryHint:
      'Fill in what is missing (usually the last round, no long rest after it): the full summary comes right after, still editable before export.',
  },
  tabs: {
    workout: 'My workout',
    library: 'Library',
    history: 'History',
  },
  library: {
    searchPlaceholder: 'Search (name, muscle...)',
    filterAll: 'All',
    filterEquipment: 'Equipment',
    filterMuscle: 'Muscles',
    filterDifficulty: 'Difficulty',
    customChip: 'My exercises',
    addToSession: 'Add to my workout',
    stretchTitle: 'Stretching',
    stretchLaunch: 'Start',
    stretchDurLabel: 'Posture duration',
    stretchDurPreset: 'Preset',
    stretchRestLabel: 'Transition',
    stretchRoundsLabel: 'Passes',
    stretchPostures: 'postures',
    stretchPassages: 'passes',
    stretchTotalLabel: 'Total:',
    stretchFicheLaunch: 'Start the session',
    stretchLess: 'Decrease',
    stretchPlus: 'Increase',
  },
  onboarding: {
    welcome: 'Welcome to Hit Timer!',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    readyStart: 'Start the workout',
    readyExplore: 'Explore first',
  },
  config: {
    musicModeLabel: 'Music',
    musicModeHint: 'Your music will never be interrupted: beeps and timer only, voice muted.',
    stretchQuickLabel: 'Stretching',
    stretchQuickLaunch: 'Start:',
    beepPriority: 'Priority beeps (silent mode)',
    historyStretch: 'Stretching',
  },
  tour: {
    workout: 'Your settings and workout live here. The list collapses to see everything at a glance, and the + button opens the library.',
    library: 'All exercises here: search by name or muscle, open a card to pick your variant.',
    gotIt: 'Got it',
  },
};
