import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../types';
import { strings } from '../i18n';
import {
  CATALOG,
  DEFAULT_FILTERS,
  EQUIPMENT_LABELS,
  FAMILY_LABELS,
  MUSCLE_FILTERS,
  difficultyOf,
  familyMembers,
  searchExercises,
} from '../modules/workout/catalog';
import type { CatalogExercise, Equipment, LibraryFilters } from '../modules/workout/catalog';
import {
  makeCustomId,
  removeCustom,
  toLibraryEntry,
  upsertCustom,
  validateCustom,
} from '../modules/workout/customExercises';
import type { CustomExercise } from '../modules/workout/customExercises';
import { STRETCH_PRESETS } from '../modules/workout/stretchPresets';
import type { StretchPreset } from '../modules/workout/stretchPresets';
import { totalDuration } from '../modules/workout/plan';
import { formatDuration } from '../modules/workout/plan';
import { TOUR_KEYS, loadFlag, saveFlag } from '../modules/storage/ui';

interface Props {
  lang: Lang;
  /** Ouverte depuis Ma séance : tap = cocher, tap long = fiche. */
  selectionMode: boolean;
  onExitSelection: () => void;
  onAdd: (defs: { name: string; countReps: boolean }[]) => void;
  /** Lance une séance d'étirement (un tap, sans quitter l'onglet). */
  onStartStretch: (preset: StretchPreset) => void;
  customExercises: CustomExercise[];
  onCustomChange: (list: CustomExercise[]) => void;
}

/** Abréviations de matériel pour le badge de chaque ligne. */
const EQ_SHORT: Record<Equipment, string> = {
  none: 'Corps',
  kettlebell: 'KB',
  band: 'Élas',
  dumbbell: 'Halt.',
  barbell: 'Barre',
};

/** Paliers du filtre difficulté (décision du 29/11 : note sur 10). */
const DIFF_STEPS: { label: string; value: number }[] = [
  { label: 'Toutes', value: 0 },
  { label: '≥ 4', value: 4 },
  { label: '≥ 6', value: 6 },
  { label: '≥ 8', value: 8 },
];

export default function LibraryScreen(props: Props) {
  const { lang, selectionMode, customExercises, onCustomChange } = props;
  const s = strings(lang);
  const t = s.library;

  const [filters, setFilters] = useState<LibraryFilters>({ ...DEFAULT_FILTERS });
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<CatalogExercise | null>(null);
  const [repsChoice, setRepsChoice] = useState(false);
  const [customForm, setCustomForm] = useState<{ editing: CustomExercise | null; fr: string; en: string; m: string; d: string; difficulty: number; error: boolean } | null>(null);
  const [tourSeen, setTourSeen] = useState(() => loadFlag(TOUR_KEYS.library, false));

  useEffect(() => {
    if (tourSeen) saveFlag(TOUR_KEYS.library, true);
  }, [tourSeen]);

  /** Liste fusionnée : catalogue + exercices persos, filtrée et triée par nom. */
  const merged = useMemo(
    () => [...CATALOG, ...customExercises.map(toLibraryEntry)],
    [customExercises],
  );
  const results = useMemo(() => searchExercises(merged, filters), [merged, filters]);

  // Appui long (fiche) vs tap court (cocher en mode sélection, fiche sinon).
  const pressTimer = useRef<number | null>(null);
  const longFired = useRef(false);
  const startPress = (ex: CatalogExercise) => {
    longFired.current = false;
    pressTimer.current = window.setTimeout(() => {
      longFired.current = true;
      openDetail(ex);
    }, 450);
  };
  const endPress = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const openDetail = (ex: CatalogExercise) => {
    setDetail(ex);
    setRepsChoice(false);
  };

  const tapRow = (ex: CatalogExercise) => {
    if (longFired.current) {
      longFired.current = false;
      return;
    }
    if (selectionMode) {
      setChecked((prev) => {
        const next = new Set(prev);
        if (next.has(ex.id)) next.delete(ex.id);
        else next.add(ex.id);
        return next;
      });
      return;
    }
    openDetail(ex);
  };

  const checkedExercises = useMemo(
    () => merged.filter((e) => checked.has(e.id)),
    [merged, checked],
  );

  const confirmSelection = () => {
    if (checkedExercises.length === 0) return;
    props.onAdd(checkedExercises.map((e) => ({ name: e.fr, countReps: false })));
    setChecked(new Set());
    props.onExitSelection();
  };

  const addFromDetail = () => {
    if (!detail) return;
    props.onAdd([{ name: detail.fr, countReps: repsChoice }]);
    setDetail(null);
  };

  const submitCustom = () => {
    if (!customForm) return;
    const res = validateCustom({ fr: customForm.fr, difficulty: customForm.difficulty });
    if (!res.ok) {
      setCustomForm({ ...customForm, error: true });
      return;
    }
    const entry: CustomExercise = {
      id: customForm.editing?.id ?? makeCustomId(),
      fr: res.value.fr,
      difficulty: res.value.difficulty,
      ...(customForm.en.trim() ? { en: customForm.en.trim() } : {}),
      ...(customForm.m.trim() ? { m: customForm.m.trim() } : {}),
      ...(customForm.d.trim() ? { d: customForm.d.trim() } : {}),
    };
    onCustomChange(upsertCustom(customExercises, entry));
    setCustomForm(null);
  };

  const deleteCustom = (ex: CatalogExercise) => {
    if (!window.confirm(t.customDeleteConfirm)) return;
    onCustomChange(removeCustom(customExercises, ex.id));
    setDetail(null);
  };

  const openCustomForm = (editing: CustomExercise | null) => {
    setCustomForm({
      editing,
      fr: editing?.fr ?? '',
      en: editing?.en ?? '',
      m: editing?.m ?? '',
      d: editing?.d ?? '',
      difficulty: editing?.difficulty ?? 5,
      error: false,
    });
  };

  const chip = (active: boolean) => `lib-chip${active ? ' active' : ''}`;

  return (
    <div className="screen library">
      <h1 className="lib-title">{s.tabs.library}</h1>

      {selectionMode && (
        <div className="lib-selection-bar">
          <div className="lib-selection-text">
            <strong>{t.selectionTitle}</strong>
            <span>{checkedExercises.length > 0 ? `${checkedExercises.length} ${t.selectionAdd}` : t.selectionEmpty}</span>
          </div>
          <button className="btn ghost small" onClick={props.onExitSelection}>{s.common.cancel}</button>
          <button className="btn primary" onClick={confirmSelection} disabled={checkedExercises.length === 0}>
            {t.selectionAdd}
          </button>
        </div>
      )}

      {!selectionMode && (
        <section className="lib-stretch">
          <h2 className="lib-stretch-title">🧘 {t.stretchTitle}</h2>
          <ul className="stretch-list">
            {STRETCH_PRESETS.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="stretch-row"
                  onClick={() => props.onStartStretch(p)}
                >
                  <span className="stretch-row-main">
                    <span className="stretch-row-name">{p.fr}</span>
                    <span className="stretch-row-desc">{p.desc}</span>
                  </span>
                  <span className="stretch-row-side">
                    <span className="stretch-row-duration">{formatDuration(totalDuration(p.config))}</span>
                    <span className="stretch-row-launch">{t.stretchLaunch}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <input
        className="lib-search"
        type="search"
        placeholder={t.searchPlaceholder}
        value={filters.query}
        onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
      />

      <div className="lib-filters">
        <select
          aria-label={t.filterEquipment}
          value={filters.equipment}
          onChange={(e) => setFilters((f) => ({ ...f, equipment: e.target.value as Equipment | 'all' }))}
        >
          <option value="all">{t.filterEquipment} : {t.filterAll}</option>
          {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((eq) => (
            <option key={eq} value={eq}>{t.filterEquipment} : {EQUIPMENT_LABELS[eq]}</option>
          ))}
        </select>
        <select
          aria-label={t.filterMuscle}
          value={filters.muscle}
          onChange={(e) => setFilters((f) => ({ ...f, muscle: e.target.value }))}
        >
          <option value="all">{t.filterMuscle} : {t.filterAll}</option>
          {MUSCLE_FILTERS.map((mf) => (
            <option key={mf.id} value={mf.id}>{mf.label}</option>
          ))}
        </select>
        <select
          aria-label={t.filterDifficulty}
          value={filters.minDifficulty}
          onChange={(e) => setFilters((f) => ({ ...f, minDifficulty: Number(e.target.value) }))}
        >
          {DIFF_STEPS.map((d) => (
            <option key={d.value} value={d.value}>{t.filterDifficulty} : {d.label}</option>
          ))}
        </select>
        <button
          type="button"
          className={chip(filters.customOnly)}
          onClick={() => setFilters((f) => ({ ...f, customOnly: !f.customOnly }))}
        >
          {t.customChip}
        </button>
      </div>

      <p className="lib-count">
        {results.length} {t.resultsCount}
        {filters.customOnly && <span className="lib-custom-hint"> · {t.customChip}</span>}
      </p>

      {results.length === 0 ? (
        <p className="lib-empty">{t.empty}</p>
      ) : (
        <ul className="lib-list">
          {results.map((ex) => (
            <li key={ex.id}>
              <button
                type="button"
                className={`lib-row${checked.has(ex.id) ? ' checked' : ''}`}
                onClick={() => tapRow(ex)}
                onPointerDown={() => startPress(ex)}
                onPointerUp={endPress}
                onPointerLeave={endPress}
                onPointerCancel={endPress}
              >
                {selectionMode && <span className="lib-check" aria-hidden>{checked.has(ex.id) ? '☑' : '☐'}</span>}
                <span className="lib-row-name">
                  {ex.fr}
                  {ex.custom && <span className="lib-custom-tag"> · {t.customLabel}</span>}
                </span>
                <span className="lib-row-meta">
                  <span className="lib-eq">{EQ_SHORT[ex.eq]}</span>
                  <span className={`lib-diff d${difficultyOf(ex)}`}>{difficultyOf(ex)}{t.difficultyUnit}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button className="btn ghost lib-create" onClick={() => openCustomForm(null)}>
        {t.customCreate}
      </button>

      {detail && (
        <div className="fiche-overlay" role="dialog" aria-modal="true">
          <div className="fiche">
            <div className="fiche-header">
              <div>
                <h2 className="fiche-name">{detail.fr}</h2>
                <p className="fiche-en">{detail.en}</p>
              </div>
              <button className="btn ghost small" onClick={() => setDetail(null)} aria-label={t.close}>✕</button>
            </div>

            <div className="fiche-badges">
              <span className={`lib-diff d${difficultyOf(detail)}`}>
                {difficultyOf(detail)}{t.difficultyUnit}
              </span>
              <span className="fiche-eq">{EQUIPMENT_LABELS[detail.eq]}</span>
              {detail.timed && <span className="fiche-timed">{t.timedLabel}</span>}
              {detail.custom && <span className="fiche-timed">{t.customLabel}</span>}
            </div>

            {detail.m && (
              <p className="fiche-muscles"><strong>{t.musclesLabel} :</strong> {detail.m}</p>
            )}
            {detail.d && <p className="fiche-desc">{detail.d}</p>}
            {detail.t && <p className="fiche-tip">💡 {t.tipLabel} : {detail.t}</p>}

            {detail.fam && (
              <div className="fiche-variants">
                <div className="fiche-variants-title">{t.variantTitle} · {FAMILY_LABELS[detail.fam]}</div>
                <p className="fiche-variants-hint">{t.variantHint}</p>
                <div className="fiche-variants-list">
                  {familyMembers(detail.fam).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`variant-btn${v.id === detail.id ? ' current' : ''}`}
                      onClick={() => setDetail(v)}
                    >
                      <span className="variant-name">{v.fr}</span>
                      <span className={`lib-diff d${difficultyOf(v)}`}>{difficultyOf(v)}{t.difficultyUnit}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {detail.custom ? (
              <div className="fiche-actions">
                <button className="btn ghost" onClick={() => {
                  const editing = customExercises.find((c) => c.id === detail.id) ?? null;
                  setDetail(null);
                  openCustomForm(editing);
                }}>{t.customEdit}</button>
                <button className="btn danger" onClick={() => deleteCustom(detail)}>{t.customDelete}</button>
              </div>
            ) : (
              <div className="fiche-actions">
                <label className="fiche-reps">
                  <input
                    type="checkbox"
                    checked={repsChoice}
                    onChange={(e) => setRepsChoice(e.target.checked)}
                  />
                  {t.countRepsQuestion}
                </label>
                <button className="btn primary" onClick={addFromDetail}>{t.addToSession}</button>
              </div>
            )}
          </div>
        </div>
      )}

      {customForm && (
        <div className="fiche-overlay" role="dialog" aria-modal="true">
          <div className="fiche custom-form">
            <div className="fiche-header">
              <h2 className="fiche-name">{customForm.editing ? t.customEdit : t.customCreate}</h2>
              <button className="btn ghost small" onClick={() => setCustomForm(null)} aria-label={t.close}>✕</button>
            </div>
            <label className="custom-field">
              {t.customName}
              <input
                type="text"
                maxLength={30}
                value={customForm.fr}
                className={customForm.error && customForm.fr.trim() === '' ? 'invalid' : ''}
                onChange={(e) => setCustomForm((f) => (f ? { ...f, fr: e.target.value, error: false } : f))}
              />
            </label>
            <label className="custom-field">
              {t.customNameEn}
              <input
                type="text"
                maxLength={30}
                value={customForm.en}
                onChange={(e) => setCustomForm((f) => (f ? { ...f, en: e.target.value } : f))}
              />
            </label>
            <label className="custom-field">
              {t.customMuscles}
              <input
                type="text"
                maxLength={60}
                value={customForm.m}
                onChange={(e) => setCustomForm((f) => (f ? { ...f, m: e.target.value } : f))}
              />
            </label>
            <label className="custom-field">
              {t.customDesc}
              <textarea
                rows={3}
                maxLength={200}
                value={customForm.d}
                onChange={(e) => setCustomForm((f) => (f ? { ...f, d: e.target.value } : f))}
              />
            </label>
            <div className="custom-field">
              {t.customDifficulty} : <strong>{customForm.difficulty}</strong>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={customForm.difficulty}
                onChange={(e) => setCustomForm((f) => (f ? { ...f, difficulty: Number(e.target.value) } : f))}
              />
            </div>
            <div className="fiche-actions">
              <button className="btn ghost" onClick={() => setCustomForm(null)}>{s.common.cancel}</button>
              <button className="btn primary" onClick={submitCustom}>{s.common.save}</button>
            </div>
          </div>
        </div>
      )}

      {!tourSeen && (
        <div className="tour-bubble">
          <p>{s.tour.library}</p>
          <button className="btn primary small" onClick={() => setTourSeen(true)}>{s.tour.gotIt}</button>
        </div>
      )}
    </div>
  );
}

