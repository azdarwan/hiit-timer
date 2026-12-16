import type { Settings, WorkoutConfig } from '../types';
import { CONFIG_LIMITS, COUNTDOWN_LIMITS, WEIGHT_LIMITS } from '../types';
import { formatDuration, totalDuration } from '../modules/workout/plan';
import { DEFAULT_EXERCISES, editableDefsFor, exercisesFor, moveExercise } from '../modules/workout/exercises';
import { commitNumber, typedNumber } from '../modules/workout/numericInput';
import type { Favorite } from '../modules/storage/favorites';
import { EXERCISES_COLLAPSED_KEY, TOUR_KEYS, loadFlag, saveFlag } from '../modules/storage/ui';
import { STRETCH_PRESETS } from '../modules/workout/stretchPresets';
import type { StretchPreset } from '../modules/workout/stretchPresets';
import type { VoiceOption } from '../modules/voice/VoiceService';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { strings } from '../i18n';
import type { Strings } from '../i18n';

interface Props {
  config: WorkoutConfig;
  onConfigChange: (c: WorkoutConfig) => void;
  settings: Settings;
  onSettingsChange: (s: Settings) => void;
  voices: VoiceOption[];
  favorites: Favorite[];
  onFavoritesChange: (f: Favorite[]) => void;
  onStart: () => void;
  /**
   * Lance une séance d'étirement (6/12) : accès rapide depuis Ma séance,
   * un tap. En override : la config de circuit n'est pas écrasée.
   */
  onStartStretch: (preset: StretchPreset) => void;
  /**
   * Puce Musique (30/11) : ne jamais prendre la session audio — la
   * musique de l'utilisateur ne peut pas être coupée, bips et timer seuls.
   */
  musicMode: boolean;
  onMusicModeChange: () => void;
  /** Ouvre la bibliothèque en mode sélection pour ajouter des exercices. */
  onOpenLibrarySelection: () => void;
}

/**
 * Champs de config : les libellés viennent du dictionnaire i18n (clé = même
 * nom que le champ de WorkoutConfig), seule l'unité reste locale (format
 * de donnée, pas texte visible traduisible).
 */
const FIELDS: { key: keyof WorkoutConfig & keyof Strings['config']['fields']; unit: string }[] = [
  { key: 'work', unit: 's' },
  { key: 'rest', unit: 's' },
  { key: 'exercises', unit: '' },
  { key: 'rounds', unit: '' },
  { key: 'longRest', unit: 's' },
  { key: 'prepare', unit: 's' },
];

export default function ConfigScreen(props: Props) {
  const { config, onConfigChange, settings, onSettingsChange, favorites, voices } = props;
  /** Liste d'exercices repliée : état mémorisé entre les visites (décision du 29/11). */
  const [collapsed, setCollapsed] = useState(() => loadFlag(EXERCISES_COLLAPSED_KEY, false));
  /** Product tour : bulle de l'écran Ma séance affichée une seule fois. */
  const [tourSeen, setTourSeen] = useState(() => loadFlag(TOUR_KEYS.workout, false));
  useEffect(() => {
    if (tourSeen) saveFlag(TOUR_KEYS.workout, true);
  }, [tourSeen]);
  const s = strings(settings.lang);
  const c = s.config;
  const total = totalDuration(config);
  const defs = exercisesFor(config);
  const shownCount = defs.length;

  /** Glisser-déposer : source de vérité dans un ref (pas de closure périmée en cours de geste), l'état ne sert qu'au visuel. */
  const dragRef = useRef<{ index: number; startY: number; rowH: number; dy: number } | null>(null);
  const [dragShift, setDragShift] = useState<{ index: number; dy: number } | null>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  const setField = (key: keyof WorkoutConfig, value: number) => {
    const { min } = CONFIG_LIMITS[key as keyof typeof CONFIG_LIMITS];
    if (!Number.isFinite(value) || value < min) value = min;
    onConfigChange({ ...config, [key]: value });
    purgeDraft(String(key));
  };

  /**
   * Saisie clavier des champs numériques (bug du 24/11 : les bornes
   * s'appliquaient à chaque frappe, « 9 » pour 92 kg partait
   * immédiatement en 30, puis « 309 » en 300). Une frappe hors bornes
   * reste en BROUILLON affichée telle quelle, seule une valeur déjà
   * valide s'applique en direct ; les bornes ne s'appliquent qu'à la
   * sortie du champ (cf. numericInput.ts).
   */
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const purgeDraft = (key: string) =>
    setDrafts((d) => {
      if (!(key in d)) return d;
      const next = { ...d };
      delete next[key];
      return next;
    });

  /** Frappe : applique si déjà dans les bornes, sinon garde en brouillon tel quel. */
  const typeNumber = (key: string, raw: string, min: number, max: number, apply: (n: number) => void) => {
    const { value } = typedNumber(raw, min, max);
    if (value !== null) {
      apply(value);
      purgeDraft(key);
    } else {
      setDrafts((d) => ({ ...d, [key]: raw }));
    }
  };

  /** Sortie de champ : clamp dans les bornes ; champ vidé = repli sur la valeur courante. */
  const blurNumber = (
    key: string,
    raw: string,
    min: number,
    max: number,
    fallback: number,
    apply: (n: number) => void,
  ) => {
    if (raw !== '') apply(commitNumber(raw, min, max, fallback));
    purgeDraft(key);
  };

  /** Affichage d'un champ numérique : brouillon de frappe ou valeur courante. */
  const shownNumber = (key: string, current: number) => (key in drafts ? drafts[key] : String(current));

  /** Met à jour la définition d'un exercice (nom ou comptage de reps), SANS tronquer la liste sauvegardée. */
  const setExercise = (index: number, patch: Partial<{ name: string; countReps: boolean }>) => {
    const base = editableDefsFor(config);
    const next = base.map((d, i) => (i === index ? { ...d, ...patch } : d));
    onConfigChange({ ...config, exerciseDefs: next });
  };

  /** Réordonne la liste complète à partir d'un déplacement visible. */
  const commitMove = (from: number, to: number) => {
    const base = editableDefsFor(config);
    const lastShown = shownCount - 1;
    const target = Math.max(0, Math.min(lastShown, to));
    onConfigChange({ ...config, exerciseDefs: moveExercise(base, from, target) });
  };

  const startDrag = (index: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const row = rowRefs.current[index];
    // hauteur + gap (8px dans .exercise-list) = pas d'un cran
    const rowH = (row?.offsetHeight ?? 56) + 8;
    dragRef.current = { index, startY: e.clientY, rowH, dy: 0 };
    setDragShift({ index, dy: 0 });
  };

  const moveDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d) return;
    d.dy = e.clientY - d.startY;
    setDragShift({ index: d.index, dy: d.dy });
  };

  const endDrag = () => {
    const d = dragRef.current;
    dragRef.current = null;
    setDragShift(null);
    if (!d) return;
    const offset = d.rowH > 0 ? Math.round(d.dy / d.rowH) : 0;
    if (offset !== 0) commitMove(d.index, d.index + offset);
  };

  /** Remet exactement la séance par défaut validée (un coup de tampon sur n'importe quel historique localStorage). */
  const resetDefaults = () => {
    if (window.confirm(c.resetDefaultsConfirm)) {
      onConfigChange({ ...config, exerciseDefs: DEFAULT_EXERCISES.map((d) => ({ ...d })) });
    }
  };

  const setCountdown = (value: number) => {
    if (!Number.isFinite(value)) value = COUNTDOWN_LIMITS.min;
    onSettingsChange({
      ...settings,
      countdownSec: Math.min(COUNTDOWN_LIMITS.max, Math.max(COUNTDOWN_LIMITS.min, value)),
    });
    purgeDraft('countdown');
  };

  /** Poids utilisateur (kg) : unique donnée nécessaire aux calories (MET). */
  const setWeight = (value: number) => {
    if (!Number.isFinite(value)) value = WEIGHT_LIMITS.min;
    onSettingsChange({
      ...settings,
      weightKg: Math.min(WEIGHT_LIMITS.max, Math.max(WEIGHT_LIMITS.min, value)),
    });
    purgeDraft('weight');
  };

  const saveFavorite = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = favorites.filter((f) => f.name !== trimmed);
    next.push({ name: trimmed, config });
    props.onFavoritesChange(next);
  };

  /** Replie/déplie la liste d'exercices, état mémorisé. */
  const toggleCollapsed = () => {
    setCollapsed((v) => {
      saveFlag(EXERCISES_COLLAPSED_KEY, !v);
      return !v;
    });
  };

  /** Retire un exercice de la séance (bouton − de la ligne). */
  const removeExercise = (index: number) => {
    const base = editableDefsFor(config);
    if (base.length <= 1) return;
    const next = base.filter((_, i) => i !== index);
    onConfigChange({ ...config, exerciseDefs: next, exercises: Math.max(1, next.length) });
  };

  return (
    <div className="screen config">
      <div className="total-duration">
        <div className="total-label">{c.totalDuration}</div>
        <div className="total-value">{formatDuration(total)}</div>
      </div>

      <div className="fields">
        {FIELDS.map((f) => {
          const { min, step } = CONFIG_LIMITS[f.key as keyof typeof CONFIG_LIMITS];
          const label = c.fields[f.key];
          const value = config[f.key] as number;
          return (
            <div className="stepper" key={f.key}>
              <div className="stepper-label">
                {label}
                {f.unit && <span className="stepper-unit"> ({f.unit})</span>}
              </div>
              <div className="stepper-row">
                <button className="step-btn" onClick={() => setField(f.key, value - step)} aria-label={`${c.less} ${label}`}>
                  −
                </button>
                <input
                  className="step-input"
                  type="number"
                  inputMode="numeric"
                  min={min}
                  value={shownNumber(String(f.key), value)}
                  onChange={(e) =>
                    typeNumber(String(f.key), e.target.value, min, Infinity, (n) => setField(f.key, n))
                  }
                  onBlur={(e) =>
                    blurNumber(String(f.key), e.currentTarget.value, min, Infinity, value, (n) => setField(f.key, n))
                  }
                />
                <button className="step-btn" onClick={() => setField(f.key, value + step)} aria-label={`${c.plus} ${label}`}>
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn primary start-btn" onClick={props.onStart}>
        {s.common.start}
      </button>

      <div className="music-mode">
        <button
          type="button"
          className={`music-chip${props.musicMode ? ' on' : ''}`}
          aria-pressed={props.musicMode}
          onClick={props.onMusicModeChange}
        >
          🎵 {c.musicModeLabel}
        </button>
        {props.musicMode && <span className="music-hint">{c.musicModeHint}</span>}
      </div>

      <div className="stretch-quick">
        <span className="stretch-quick-label">🧘 {c.stretchQuickLabel}</span>
        <div className="stretch-quick-chips">
          {STRETCH_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="stretch-chip"
              onClick={() => props.onStartStretch(p)}
              aria-label={`${c.stretchQuickLaunch} ${p.fr}`}
            >
              {p.fr}
            </button>
          ))}
        </div>
      </div>

      <section className="section">
        <button type="button" className="section-toggle" onClick={toggleCollapsed} aria-expanded={!collapsed}>
          <span className="section-toggle-title">
            {c.exercisesRepsTitle} <span className="section-count">({shownCount})</span>
          </span>
          <span className="toggle-arrow" aria-hidden="true">{collapsed ? '▾' : '▴'}</span>
        </button>
        {!collapsed && (
          <>
            <p className="section-hint">{c.exercisesRepsHint}</p>
            <ul className="exercise-list">
          {defs.map((def, i) => {
            const dragging = dragShift && dragShift.index === i;
            const style = dragging ? { transform: `translateY(${dragShift!.dy}px)` } : undefined;
            return (
              <li
                className={`exercise-row${dragging ? ' dragging' : ''}`}
                key={i}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                style={style}
              >
                <button
                  type="button"
                  className="exercise-handle"
                  aria-label={`${c.dragHandlePrefix} ${def.name}`}
                  onPointerDown={startDrag(i)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                >
                  ⠿
                </button>
                <span className="exercise-index">{i + 1}</span>
              <input
                className="exercise-name"
                type="text"
                value={def.name}
                maxLength={30}
                aria-label={`${c.exerciseName} ${i + 1}`}
                onChange={(e) => setExercise(i, { name: e.target.value })}
              />
              <label className="exercise-reps">
                <input
                  type="checkbox"
                  checked={def.countReps}
                  aria-label={`${c.countReps} ${def.name}`}
                  onChange={(e) => setExercise(i, { countReps: e.target.checked })}
                />
                {c.reps}
              </label>
              <button
                type="button"
                className="exercise-remove"
                aria-label={`${c.removeExercisePrefix} ${def.name}`}
                onClick={() => removeExercise(i)}
              >
                −
              </button>
            </li>
            );
          })}
            </ul>
          </>
        )}
        <div className="exercise-actions">
          <button className="btn ghost" onClick={resetDefaults}>{c.resetDefaults}</button>
          <button className="btn primary" onClick={props.onOpenLibrarySelection}>{c.addExercise}</button>
        </div>
        {!tourSeen && (
          <div className="tour-bubble">
            <p>{s.tour.workout}</p>
            <button className="btn primary small" onClick={() => setTourSeen(true)}>{s.tour.gotIt}</button>
          </div>
        )}
      </section>

      <section className="section">
        <h2>{c.favorites}</h2>
        <form
          className="fav-form"
          onSubmit={(e) => {
            e.preventDefault();
            const input = (e.currentTarget.elements.namedItem('favName') as HTMLInputElement) ?? null;
            if (input) {
              saveFavorite(input.value);
              input.value = '';
            }
          }}
        >
          <input className="fav-input" name="favName" placeholder={c.favoriteNamePlaceholder} maxLength={40} />
          <button className="btn ghost" type="submit">{s.common.save}</button>
        </form>
        <ul className="fav-list">
          {favorites.map((f) => (
            <li className="fav-item" key={f.name}>
              <button className="fav-load" onClick={() => onConfigChange(f.config)}>
                <span className="fav-name">{f.name}</span>
                <span className="fav-detail">
                  {formatDuration(totalDuration(f.config))} · {f.config.exercises}×{f.config.rounds} · {f.config.work}/{f.config.rest}
                </span>
              </button>
              <button
                className="fav-delete"
                aria-label={`${c.deleteFavoritePrefix} ${f.name}`}
                onClick={() => {
                  if (window.confirm(`${c.deleteFavoritePrefix} « ${f.name} » ?`)) {
                    props.onFavoritesChange(favorites.filter((x) => x.name !== f.name));
                  }
                }}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{c.settings}</h2>
        <label className="setting-row">
          <span>{c.language}</span>
          <select
            value={settings.lang}
            onChange={(e) => onSettingsChange({ ...settings, lang: e.target.value as Settings['lang'] })}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </label>
        {voices.length > 0 && (
          <label className="setting-row">
            <span>{c.voice}</span>
            <select
              value={settings.voiceName ?? ''}
              onChange={(e) => onSettingsChange({ ...settings, voiceName: e.target.value || null })}
            >
              <option value="">{c.autoVoice}</option>
              {voices.map((v) => (
                <option key={v.name} value={v.name}>{v.name}</option>
              ))}
            </select>
          </label>
        )}
        <label className="setting-row">
          <span>{c.voiceAnnouncements}</span>
          <input
            type="checkbox"
            checked={settings.voice}
            onChange={(e) => onSettingsChange({ ...settings, voice: e.target.checked })}
          />
        </label>
        <label className="setting-row">
          <span>{c.sayExerciseNames}</span>
          <input
            type="checkbox"
            checked={settings.sayExerciseNames}
            onChange={(e) => onSettingsChange({ ...settings, sayExerciseNames: e.target.checked })}
          />
        </label>
        <label className="setting-row">
          <span>{c.beepVolume}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.beepVolume}
            onChange={(e) => onSettingsChange({ ...settings, beepVolume: Number(e.target.value) })}
          />
        </label>
        <label className="setting-row">
          <span>{c.beepPriority}</span>
          <input
            type="checkbox"
            checked={settings.beepPriority}
            onChange={(e) => onSettingsChange({ ...settings, beepPriority: e.target.checked })}
          />
        </label>
        <p className="section-hint">{c.beepPriorityHint}</p>
        <div className="setting-row">
          <span>{c.countdownEndPause}</span>
          <div className="stepper-row setting-stepper">
            <button className="step-btn" onClick={() => setCountdown(settings.countdownSec - COUNTDOWN_LIMITS.step)} aria-label={c.lessCountdown}>
              −
            </button>
            <input
              className="step-input"
              type="number"
              inputMode="numeric"
              min={COUNTDOWN_LIMITS.min}
              max={COUNTDOWN_LIMITS.max}
              value={shownNumber('countdown', settings.countdownSec)}
              onChange={(e) =>
                typeNumber('countdown', e.target.value, COUNTDOWN_LIMITS.min, COUNTDOWN_LIMITS.max, (n) => setCountdown(n))
              }
              onBlur={(e) =>
                blurNumber('countdown', e.currentTarget.value, COUNTDOWN_LIMITS.min, COUNTDOWN_LIMITS.max, settings.countdownSec, (n) => setCountdown(n))
              }
            />
            <button className="step-btn" onClick={() => setCountdown(settings.countdownSec + COUNTDOWN_LIMITS.step)} aria-label={c.plusCountdown}>
              +
            </button>
          </div>
        </div>
        <p className="section-hint">{c.countdownHint}</p>
        <div className="setting-row">
          <span>{c.weight}</span>
          <div className="stepper-row setting-stepper">
            <button className="step-btn" onClick={() => setWeight(settings.weightKg - WEIGHT_LIMITS.step)} aria-label={c.lessWeight}>
              −
            </button>
            <input
              className="step-input"
              type="number"
              inputMode="numeric"
              min={WEIGHT_LIMITS.min}
              max={WEIGHT_LIMITS.max}
              value={shownNumber('weight', settings.weightKg)}
              onChange={(e) =>
                typeNumber('weight', e.target.value, WEIGHT_LIMITS.min, WEIGHT_LIMITS.max, (n) => setWeight(n))
              }
              onBlur={(e) =>
                blurNumber('weight', e.currentTarget.value, WEIGHT_LIMITS.min, WEIGHT_LIMITS.max, settings.weightKg, (n) => setWeight(n))
              }
            />
            <button className="step-btn" onClick={() => setWeight(settings.weightKg + WEIGHT_LIMITS.step)} aria-label={c.plusWeight}>
              +
            </button>
          </div>
        </div>
        <p className="section-hint">{c.weightHint}</p>
        <label className="setting-row">
          <span>{c.vibrate}</span>
          <input
            type="checkbox"
            checked={settings.vibrate}
            onChange={(e) => onSettingsChange({ ...settings, vibrate: e.target.checked })}
          />
        </label>
      </section>

      <section className="section">
        <h2>{c.syncTitle}</h2>
        <p className="section-hint">{c.syncHint}</p>
        <label className="setting-row">
          <span>{c.syncUrl}</span>
          <input
            type="url"
            className="sync-input"
            placeholder={c.syncUrlPlaceholder}
            value={settings.syncUrl}
            onChange={(e) => onSettingsChange({ ...settings, syncUrl: e.target.value.trim() })}
          />
        </label>
        <label className="setting-row">
          <span>{c.syncToken}</span>
          <input
            type="text"
            className="sync-input"
            placeholder={c.syncTokenPlaceholder}
            value={settings.syncToken}
            onChange={(e) => onSettingsChange({ ...settings, syncToken: e.target.value.trim() })}
          />
        </label>
      </section>
    </div>
  );
}
