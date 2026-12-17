import { useCallback, useEffect, useRef, useState } from 'react';
import type { EngineSnapshot } from './modules/timer/engine';
import type { Settings, WorkoutConfig, Lang } from './types';
import { loadConfig, loadSettings, saveConfig, saveSettings } from './modules/storage/settings';
import { loadFavorites, saveFavorites, type Favorite } from './modules/storage/favorites';
import { loadSession, clearSession, type SavedSession } from './modules/storage/session';
import { addSession, listSessions, syncSession, updateSessionReps, updateSessionFeel, type RecordedSession, type RepRecord, type SyncResult } from './modules/storage/history';
import { buildPhases } from './modules/workout/plan';
import { estimateCalories } from './modules/workout/calories';
import { normalizeName } from './modules/workout/exercises';
import { applyStretchPreset } from './modules/workout/stretchPresets';
import type { StretchPreset, StretchOverrides } from './modules/workout/stretchPresets';
import { brokenRecords, type BrokenRecord } from './modules/progress/insights';
import { TtsVoiceService } from './modules/voice/VoiceService';
import type { VoiceService } from './modules/voice/VoiceService';
import { BeepService } from './modules/audio/beeps';
import { BackgroundAudio } from './modules/audio/backgroundAudio';
import { WakeLockManager } from './modules/wakelock/wakelock';
import { strings } from './i18n';
import { SessionController } from './controller/SessionController';
import ConfigScreen from './screens/ConfigScreen';
import SessionScreen from './screens/SessionScreen';
import RepsEntryScreen from './screens/RepsEntryScreen';
import DoneScreen from './screens/DoneScreen';
import LibraryScreen from './screens/LibraryScreen';
import HistoryScreen from './screens/HistoryScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import { missingRepsEntries } from './modules/workout/reps';
import { loadProfile, saveProfile } from './modules/workout/onboarding';
import type { OnboardingProfile } from './modules/workout/onboarding';
import { loadCustomExercises, saveCustomExercises } from './modules/workout/customExercises';
import type { CustomExercise } from './modules/workout/customExercises';
import { MUSIC_MODE_KEY, loadFlag, saveFlag } from './modules/storage/ui';

type Screen = 'config' | 'session' | 'repsEntry' | 'done';

/** Onglets principaux (architecture du 29/11 : Ma séance / Bibliothèque / Historique). */
type Tab = 'workout' | 'library' | 'history';

function readSimSpeed(): number {
  try {
    const raw = new URLSearchParams(window.location.search).get('sim');
    const v = raw ? Number.parseFloat(raw) : NaN;
    return Number.isFinite(v) && v > 0 ? v : 1;
  } catch {
    return 1;
  }
}

/** Instantané des reps du contrôleur, pour affichage temps réel. */
function controllerReps(controller: SessionController): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of buildPhases(controller.workoutConfig)) {
    if (p.type !== 'work' || !p.countReps) continue;
    const v = controller.getReps(p.exerciseName, p.round);
    if (v > 0) out[`${p.round}:${normalizeName(p.exerciseName)}`] = v;
  }
  return out;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('config');
  const [tab, setTab] = useState<Tab>('workout');
  const [selectionMode, setSelectionMode] = useState(false);
  /**
   * Puce Musique (30/11) : l'appli ne prend JAMAIS la session audio —
   * pas même le déblocage de la boucle — la musique de l'utilisateur ne
   * peut plus être coupée. Bips mixables (transient) + timer exact ;
   * la voix se tait (elle est exclusive par nature). Mémorisée entre les
   * séances (localStorage). Le ref garde la valeur à jour pour les
   * closures longues (isVoiceMuted du contrôleur, initAudio).
   */
  const [musicMode, setMusicMode] = useState(() => loadFlag(MUSIC_MODE_KEY, false));
  const musicModeRef = useRef(musicMode);
  useEffect(() => {
    musicModeRef.current = musicMode;
    saveFlag(MUSIC_MODE_KEY, musicMode);
  }, [musicMode]);
  const toggleMusicMode = useCallback(() => setMusicMode((v) => !v), []);
  const [profile, setProfile] = useState<OnboardingProfile | null>(() => loadProfile());
  const [customExercises, setCustomExercises] = useState<CustomExercise[]>(() => loadCustomExercises());
  const [config, setConfig] = useState<WorkoutConfig>(() => loadConfig());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [favorites, setFavorites] = useState<Favorite[]>(() => loadFavorites());
  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null);
  const [savedSession, setSavedSession] = useState<SavedSession | null>(null);
  const [doneInfo, setDoneInfo] = useState<{ realMs: number; totalMs: number } | null>(null);
  const [doneSession, setDoneSession] = useState<RecordedSession | null>(null);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [reps, setReps] = useState<Record<string, number>>({});
  const [, setVoicesTick] = useState(0);
  /**
   * Records (PRs) battus par la séance qui vient de finir (17/12) :
   * calculés AVANT l'ajout au bilan (la séance elle-même ne doit pas
   * être comparée à elle-même), affichés en toast sur l'écran de fin.
   */
  const [newRecords, setNewRecords] = useState<BrokenRecord[]>([]);
  /**
   * Fin de séance en attente de saisie (demande du 23/11) : quand il
   * manque des reps (en général le dernier round, sans pause longue
   * derrière lui), l'écran de saisie au pavé numérique s'intercale AVANT
   * le récapitulatif. La séance y est enregistrée à la validation.
   */
  const [pendingEntry, setPendingEntry] = useState<{
    realMs: number;
    totalMs: number;
    config: WorkoutConfig;
    records: RepRecord[];
  } | null>(null);

  const controllerRef = useRef<SessionController | null>(null);
  /**
   * Rewarm TTS en attente (bug iOS du 24/11 : file muette après un
   * arrière-plan interrompu par une autre source audio). Le purge/relance
   * ne se fait plus À CHAQUE retour sur l'appli mais JUSTE AVANT la
   * prochaine annonce (cf. sessionVoice dans createController) : à voix
   * inaudible, session exclusive quand même — le faire au retour coupait
   * la musique sans qu'aucune annonce ne suive (bug du 30/11).
   */
  const rewarmPendingRef = useRef(false);
  const voiceRef = useRef(new TtsVoiceService());
  const beepsRef = useRef(new BeepService());
  const bgAudioRef = useRef(new BackgroundAudio());
  const wakeLockRef = useRef(new WakeLockManager());
  const simSpeed = useRef(readSimSpeed()).current;

  useEffect(() => {
    setSavedSession(loadSession());
  }, []);

  useEffect(() => {
    saveSettings(settings);
    beepsRef.current.setVolume(settings.beepVolume);
    voiceRef.current.setLang(settings.lang);
    voiceRef.current.setVoiceName(settings.voiceName);
    voiceRef.current.setEnabled(settings.voice);
    controllerRef.current?.updateSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveConfig(config);
  }, [config]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveCustomExercises(customExercises);
  }, [customExercises]);

  // Le timer ne se met JAMAIS en pause quand l'appli passe en arrière-plan
  // (backlog n°5) : le moteur est ancré sur des timestamps réels, il reste
  // exact. La session audio de lecture ne vit qu'en ARRIÈRE-PLAN
  // (BackgroundAudio, cf. backgroundAudio.ts) : au premier plan elle cède
  // toujours la place, revenir sur l'appli ne coupe jamais la musique de
  // l'utilisateur. Si l'OS fige quand même tout (gel total), l'arriéré
  // d'annonces est rattrapé au premier tick de retour en une seule
  // annonce d'état, pas une rafale (SessionController). On ré-acquiert
  // simplement le wake lock au retour sur l'appli.
  useEffect(() => {
    const onVisibility = () => {
      const visible = document.visibilityState === 'visible';
      if (visible) {
        wakeLockRef.current.reacquire();
        // Bug iOS du 24/11 : après un arrière-plan interrompu par une
        // autre source audio (Spotify…), la file TTS reste muette, pause
        // et play ne réveillent rien. On marque le rewarm PENDING : il
        // s'exécutera juste avant la prochaine annonce (sessionVoice),
        // la consolidation (SessionController) dit alors où on en est.
        if (controllerRef.current) rewarmPendingRef.current = true;
        // WebKit peut aussi laisser l'AudioContext des bips en
        // « interrupted » après le relais d'une autre source : resume
        // idempotent au retour (bug du 1/12).
        if (controllerRef.current) beepsRef.current.init();
      }
      bgAudioRef.current.onAppVisibility(visible);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Les voix TTS arrivent de façon asynchrone : on rafraîchit les réglages.
  useEffect(() => {
    const upd = () => setVoicesTick((t) => t + 1);
    voiceRef.current.onVoicesChanged(upd);
    return () => voiceRef.current.offVoicesChanged(upd);
  }, []);

  const createController = useCallback(
    (onFinish: (realMs: number, totalMs: number, repRecords: RepRecord[]) => void) => {
      /**
       * Voix de la séance : le rewarm (purge + utterance inaudible qui
       * réveille le TTS d'iOS) part JUSTE AVANT la première annonce qui
       * suit un retour au premier plan — jamais au retour lui-même.
       * L'utterance de réveil prend une session audio exclusive : jouée
       * à chaque retour, elle coupait la musique pour un simple coup
       * d'œil à l'appli, sans qu'aucune annonce ne suive (bug du 30/11).
       * Sans annonce due, plus aucun son ne part du tout.
       */
      const sessionVoice: VoiceService = {
        init: () => voiceRef.current.init(),
        rewarm: () => voiceRef.current.rewarm(),
        setLang: (l: Lang) => voiceRef.current.setLang(l),
        setEnabled: (e: boolean) => voiceRef.current.setEnabled(e),
        cancel: () => voiceRef.current.cancel(),
        speak: (text: string) => {
          if (rewarmPendingRef.current) {
            rewarmPendingRef.current = false;
            voiceRef.current.rewarm();
          }
          voiceRef.current.speak(text);
        },
      };
      return new SessionController({
        voice: sessionVoice,
        beeps: beepsRef.current,
        settings,
        wakeLock: wakeLockRef.current,
        clock: simSpeed !== 1 ? makeSimClock(simSpeed) : undefined,
        // Musique externe + appli cachée : voix muette, bips mixables à la
        // place (arbitrage du 24/11, cf. backgroundAudio.ts). Puce Musique :
        // la voix se tait partout (le TTS iOS est exclusif, zéro coupe).
        isVoiceMuted: () => musicModeRef.current || bgAudioRef.current.isVoiceMuted(),
        onSnapshot: (s) => {
          setSnapshot(s);
          const controller = controllerRef.current;
          if (controller) setReps(controllerReps(controller));
        },
        onFinish,
      });
    },
    [settings, simSpeed],
  );

  const initAudio = useCallback(() => {
    // Session MIXABLE déclarée AVANT toute création de contexte audio :
    // les bips doivent passer par-dessus une musique externe, dans tous
    // les modes (sans ça, iOS laisse l'AudioContext interrompu par
    // Spotify, bug du 1/12 : aucun bip en puce Musique). Réglage
    // « bips prioritaires » (16/12) : session playback à la place — les
    // bips ignorent le bouton silencieux, au prix de couper une musique
    // en cours (opt-in, cf. backgroundAudio.ts).
    if (settings.beepPriority) bgAudioRef.current.declarePlayback();
    else bgAudioRef.current.declareMixable();
    beepsRef.current.init();
    beepsRef.current.setVolume(settings.beepVolume);
    voiceRef.current.init();
    voiceRef.current.setLang(settings.lang);
    voiceRef.current.setVoiceName(settings.voiceName);
    voiceRef.current.setEnabled(settings.voice);
    // Session audio « playback » : garde l'appli vivante en arrière-plan
    // (doit partir d'un geste utilisateur, cf. backgroundAudio.ts). Si une
    // musique externe prend le relais, elle gagne : bips seuls alors.
    // Puce Musique : pas de boucle du tout — bips et timer seuls, la
    // musique de l'utilisateur ne peut pas être coupée (30/11).
    if (musicModeRef.current) return;
    bgAudioRef.current.start(strings(settings.lang).session.inProgressTitle);
  }, [settings]);

  const recordSession = useCallback(
    (realMs: number, totalMs: number, repRecords: RepRecord[]) => {
      const controllerCfg = controllerRef.current?.workoutConfig;
      controllerRef.current = null;
      const cfg = controllerCfg ?? config;
      // Records battus : comparés à l'historique AVANT l'ajout de la
      // séance (17/12), pour le toast de l'écran de fin.
      const records = brokenRecords(listSessions(), repRecords);
      const recorded = addSession({
        realMs,
        totalMs,
        config: cfg,
        reps: repRecords,
        kcal: estimateCalories(cfg, settings.weightKg),
      });
      setNewRecords(records);
      setDoneSession(recorded);
      setSyncResult(null);
      if (settings.syncUrl) {
        void syncSession(settings.syncUrl, settings.syncToken, recorded).then(setSyncResult);
      }
    },
    [config, settings.syncUrl, settings.syncToken, settings.weightKg],
  );

  /**
   * Fin de séance (redesign du 23/11) : si des reps manquent (en général
   * le dernier round, pas de pause longue derrière lui), l'écran de
   * saisie au pavé numérique s'intercale AVANT le récapitulatif, avec les
   * records de la séance ; la séance est enregistrée à sa validation.
   * Sinon (rien ne manque), récap direct comme avant.
   */
  const finishFlow = useCallback(
    (realMs: number, totalMs: number, repRecords: RepRecord[]) => {
      bgAudioRef.current.stop();
      const cfg = controllerRef.current?.workoutConfig ?? config;
      if (missingRepsEntries(cfg, repRecords).length === 0) {
        recordSession(realMs, totalMs, repRecords);
        setDoneInfo({ realMs, totalMs });
        setScreen('done');
        return;
      }
      setPendingEntry({ realMs, totalMs, config: cfg, records: repRecords });
      setSnapshot(null);
      setScreen('repsEntry');
    },
    [config, recordSession],
  );

  const startSession = useCallback((override?: WorkoutConfig) => {
    const cfg = override ?? config;
    initAudio();
    setNewRecords([]);
    const controller = createController((realMs, totalMs, repRecords) => {
      finishFlow(realMs, totalMs, repRecords);
    });
    controllerRef.current = controller;
    controller.start(cfg);
    setSnapshot(null);
    setReps({});
    setScreen('session');
  }, [config, createController, initAudio, finishFlow]);

  /**
   * Séance d'étirement (6/12) : lancée depuis la bibliothèque ou les puces
   * de Ma séance, en override — la config de circuit de l'utilisateur
   * n'est PAS écrasée, elle reste telle quelle à « Ma séance ».
   */
  const startStretch = useCallback(
    (preset: StretchPreset, overrides?: StretchOverrides) => {
      startSession(applyStretchPreset(preset, overrides));
    },
    [startSession],
  );

  /**
   * Ajout d'exercices depuis la bibliothèque (sélection multiple ou fiche) :
   * insérés en FIN de liste (décision du 29/11, le drag repositionne), le
   * compteur d'exercices grandit pour que les nouveaux restent visibles.
   */
  const addFromLibrary = useCallback((defs: { name: string; countReps: boolean }[]) => {
    setConfig((c) => {
      const merged = [...(c.exerciseDefs ?? []).map((d) => ({ ...d })), ...defs.map((d) => ({ ...d }))];
      const n = Math.max(c.exercises, merged.length);
      while (merged.length < n) {
        merged.push({ name: `Exercice ${merged.length + 1}`, countReps: false });
      }
      return { ...c, exercises: n, exerciseDefs: merged };
    });
    // Retour direct à Ma séance : l'utilisateur voit sa liste enrichie.
    setSelectionMode(false);
    setTab('workout');
  }, []);

  /** Fin du questionnaire d'accueil : profil enregistré, preset appliqué si demandé. */
  const onboardingDone = useCallback((p: OnboardingProfile, presetConfig: WorkoutConfig | null) => {
    saveProfile(p);
    setProfile(p);
    if (presetConfig) {
      startSession(presetConfig);
    }
  }, [startSession]);

  const resumeSavedSession = useCallback(() => {
    const saved = savedSession;
    if (!saved) return;
    initAudio();
    const controller = createController((realMs, totalMs, repRecords) => {
      finishFlow(realMs, totalMs, repRecords);
    });
    controllerRef.current = controller;
    controller.restore(saved);
    setSavedSession(null);
    setScreen('session');
  }, [savedSession, createController, initAudio, finishFlow]);

  const discardSavedSession = useCallback(() => {
    clearSession();
    setSavedSession(null);
  }, []);

  const exitSession = useCallback(() => {
    controllerRef.current?.terminate();
    controllerRef.current = null;
    bgAudioRef.current.stop();
    setSnapshot(null);
    setSavedSession(null);
    setPendingEntry(null);
    setScreen('config');
  }, []);

  const retrySync = useCallback(async () => {
    if (!doneSession) return;
    const res = await syncSession(settings.syncUrl, settings.syncToken, doneSession);
    setSyncResult(res);
  }, [doneSession, settings.syncUrl, settings.syncToken]);

  /**
   * Retouche des reps sur l'écran de fin (spec du 21/11, récap éditable,
   * tous rounds) : met à jour la séance en mémoire ET dans l'historique
   * local. Une valeur à 0 retire la ligne (non saisi ≠ zéro). La synchro
   * précédente devient obsolète.
   */
  const setDoneReps = useCallback((name: string, round: number, value: number) => {
    setDoneSession((prev) => {
      if (!prev) return prev;
      const v = Math.max(0, Math.min(999, Math.round(value)));
      const norm = normalizeName(name);
      const others = prev.reps.filter((r) => !(r.round === round && normalizeName(r.exercise) === norm));
      const reps = v > 0
        ? [...others, { exercise: name, round, reps: v }].sort((a, b) => a.round - b.round || a.exercise.localeCompare(b.exercise))
        : others;
      updateSessionReps(prev.id, reps);
      return { ...prev, reps };
    });
    setSyncResult(null);
  }, []);

  /**
   * Ressenti de la séance d'étirement (16/12) : note 1-10 saisie sur
   * l'écran de fin, stockée dans l'historique local. Comme pour les
   * reps, une synchro déjà partie devient obsolète (Renvoyer).
   */
  const setDoneFeel = useCallback((feel: number) => {
    setDoneSession((prev) => {
      if (!prev) return prev;
      const updated = updateSessionFeel(prev.id, feel);
      return updated ?? { ...prev, feel };
    });
    setSyncResult(null);
  }, []);

  if (screen === 'session' && snapshot) {
    return (
      <SessionScreen
        snapshot={snapshot}
        config={controllerRef.current?.workoutConfig ?? config}
        lang={settings.lang}
        reps={reps}
        onSetReps={(name, round, value) => {
          const controller = controllerRef.current;
          if (!controller) return;
          controller.setReps(name, round, value);
          setReps(controllerReps(controller));
        }}
        onResume={() => controllerRef.current?.resume()}
        onPause={() => controllerRef.current?.pause()}
        onSkip={() => controllerRef.current?.skip()}
        onExit={exitSession}
        simSpeed={simSpeed}
      />
    );
  }

  if (screen === 'repsEntry' && pendingEntry) {
    return (
      <RepsEntryScreen
        lang={settings.lang}
        config={pendingEntry.config}
        records={pendingEntry.records}
        onComplete={(merged) => {
          recordSession(pendingEntry.realMs, pendingEntry.totalMs, merged);
          setDoneInfo({ realMs: pendingEntry.realMs, totalMs: pendingEntry.totalMs });
          setPendingEntry(null);
          setScreen('done');
        }}
      />
    );
  }

  if (screen === 'done' && doneInfo) {
    return (
      <DoneScreen
        realMs={doneInfo.realMs}
        totalMs={doneInfo.totalMs}
        lang={settings.lang}
        session={doneSession}
        records={newRecords}
        syncResult={syncResult}
        syncConfigured={Boolean(settings.syncUrl)}
        onRetrySync={retrySync}
        onSetReps={setDoneReps}
        onSetFeel={setDoneFeel}
        onBack={exitSession}
      />
    );
  }

  // Questionnaire d'accueil : uniquement au tout premier lancement
  // (ou après un effacement du stockage local).
  if (!profile) {
    return (
      <OnboardingScreen
        lang={settings.lang}
        onDone={onboardingDone}
      />
    );
  }

  return (
    <div className="app-tabs">
      {savedSession && (
        <div className="resume-banner">
          <div className="resume-text">{strings(settings.lang).config.sessionInProgress}</div>
          <div className="resume-actions">
            <button className="btn primary" onClick={resumeSavedSession}>{strings(settings.lang).common.resume}</button>
            <button className="btn ghost" onClick={discardSavedSession}>{strings(settings.lang).common.ignore}</button>
          </div>
        </div>
      )}

      {tab === 'workout' && (
        <ConfigScreen
          config={config}
          onConfigChange={setConfig}
          settings={settings}
          onSettingsChange={setSettings}
          voices={voiceRef.current.listVoices(settings.lang)}
          favorites={favorites}
          onFavoritesChange={setFavorites}
          onStart={() => startSession()}
          onStartStretch={startStretch}
          musicMode={musicMode}
          onMusicModeChange={toggleMusicMode}
          onOpenLibrarySelection={() => {
            setSelectionMode(true);
            setTab('library');
          }}
        />
      )}

      {tab === 'library' && (
        <LibraryScreen
          lang={settings.lang}
          selectionMode={selectionMode}
          onExitSelection={() => setSelectionMode(false)}
          onAdd={addFromLibrary}
          onStartStretch={startStretch}
          customExercises={customExercises}
          onCustomChange={setCustomExercises}
        />
      )}

      {tab === 'history' && <HistoryScreen lang={settings.lang} />}

      <nav className="tabbar">
        <button
          type="button"
          className={`tabbtn${tab === 'workout' ? ' active' : ''}`}
          onClick={() => {
            setSelectionMode(false);
            setTab('workout');
          }}
        >
          {strings(settings.lang).tabs.workout}
        </button>
        <button
          type="button"
          className={`tabbtn${tab === 'library' ? ' active' : ''}`}
          onClick={() => {
            setSelectionMode(false);
            setTab('library');
          }}
        >
          {strings(settings.lang).tabs.library}
        </button>
        <button
          type="button"
          className={`tabbtn${tab === 'history' ? ' active' : ''}`}
          onClick={() => {
            setSelectionMode(false);
            setTab('history');
          }}
        >
          {strings(settings.lang).tabs.history}
        </button>
      </nav>
    </div>
  );
}

function makeSimClock(speed: number): () => number {
  const t0 = Date.now();
  return () => (Date.now() - t0) * speed;
}
