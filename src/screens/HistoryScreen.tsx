import { useState } from 'react';
import type { Lang, SessionKind } from '../types';
import { SESSION_KINDS } from '../types';
import { strings } from '../i18n';
import {
  listSessions,
  clearHistory,
  toCSV,
  downloadCSV,
  sessionKind,
  statsByKind,
} from '../modules/storage/history';
import {
  weeklyMinutes,
  repsProgression,
  feelSeries,
  exercisesWithReps,
  recordsByExercise,
} from '../modules/progress/insights';
import { normalizeName } from '../modules/workout/exercises';
import { formatDuration } from '../modules/workout/plan';
import { MinutesWeekChart, RepsChart, FeelChart } from './HistoryCharts';

interface Props {
  lang: Lang;
}

/** Filtre de l'historique : tous types, ou un type précis (17/12). */
type HistoryFilter = SessionKind | 'all';

/**
 * Onglet Historique (architecture à 3 onglets du 29/11) : reprend le bloc
 * historique de l'ancien écran config (compteur, export, vidage) et
 * ajoute les dernières séances pour donner un vrai onglet.
 * 17/12 : historique PAR TYPE (puces de filtre + stats) + graphes
 * (minutes/semaine, progression d'un exercice, ressenti) + records (PRs).
 * Les types vivent dans SESSION_KINDS : en ajouter un = l'étendre.
 */
export default function HistoryScreen(props: Props) {
  const { lang } = props;
  const s = strings(lang);
  const c = s.config;
  const [sessions, setSessions] = useState(() => listSessions());
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [picked, setPicked] = useState('');

  /** Libellés des types : à étendre en même temps que SESSION_KINDS. */
  const kindLabels: Record<SessionKind, string> = {
    circuit: c.historyKindCircuit,
    etirement: c.historyKindEtirement,
  };

  const exportHistory = () => {
    if (sessions.length === 0) return;
    downloadCSV(toCSV(sessions), 'hiit-historique.csv');
  };

  const wipeHistory = () => {
    if (window.confirm(c.wipeConfirm)) {
      clearHistory();
      setSessions([]);
    }
  };

  const filtered =
    filter === 'all' ? sessions : sessions.filter((sess) => sessionKind(sess) === filter);
  const last = [...filtered].reverse().slice(0, 20);
  const stats = statsByKind(sessions);

  // Graphes et records (17/12) : toujours sur TOUT l'historique, pas
  // seulement la liste filtrée — la progression ne dépend pas du filtre.
  const weeks = weeklyMinutes(sessions);
  const repsExercises = exercisesWithReps(sessions);
  const currentExercise =
    repsExercises.find((name) => normalizeName(name) === picked) ?? repsExercises[0] ?? '';
  const progression = currentExercise ? repsProgression(sessions, currentExercise) : [];
  const feels = feelSeries(sessions);
  const records = recordsByExercise(sessions);
  const hasProgress = weeks.some((w) => w.circuit + w.etirement > 0);

  return (
    <div className="screen history">
      <h1 className="lib-title">{s.tabs.history}</h1>

      <section className="section">
        <p className="section-hint">
          {sessions.length > 0
            ? `${sessions.length} ${sessions.length > 1 ? c.historyMany : c.historyOne}`
            : c.historyNone}
        </p>

        {sessions.length > 0 && (
          <>
            <div className="history-filters" aria-label={c.historyFilterLabel}>
              {(['all', ...SESSION_KINDS] as HistoryFilter[]).map((f) => (
                <button
                  key={f}
                  className={'lib-chip history-filter-chip' + (filter === f ? ' active' : '')}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? c.historyFilterAll : kindLabels[f]}
                </button>
              ))}
            </div>

            <div className="history-stats">
              {SESSION_KINDS.filter((k) => stats[k].sessions > 0).map((k) => {
                const st = stats[k];
                return (
                  <div className="history-stat" key={k}>
                    <span className="history-stat-kind">{kindLabels[k]}</span>
                    <span className="history-stat-n">
                      {`${st.sessions} ${
                        st.sessions > 1 ? c.historyStatSessions : c.historyStatSession
                      }`}
                    </span>
                    <span className="history-stat-min">
                      {`${Math.round(st.minutes7d)} ${c.historyStatMin7}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {hasProgress && (
          <section className="section history-progress" data-testid="progress">
            <h2>{c.progressTitle}</h2>
            <MinutesWeekChart weeks={weeks} lang={lang} />
            {repsExercises.length > 0 && (
              <>
                <label className="progress-pick">
                  <span>{c.progressRepsPick}</span>
                  <select
                    value={currentExercise}
                    onChange={(e) => setPicked(normalizeName(e.target.value))}
                  >
                    {repsExercises.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <RepsChart points={progression} />
              </>
            )}
            {feels.length > 0 && (
              <>
                <div className="chart-title">{c.progressFeel}</div>
                <FeelChart points={feels} />
              </>
            )}
          </section>
        )}

        {records.length > 0 && (
          <section className="section history-records" data-testid="records">
            <h2>{c.recordsTitle}</h2>
            <ul className="records-list">
              {records.map((r) => (
                <li className="records-item" key={r.key}>
                  <span className="records-name">{r.name}</span>
                  <span className="records-detail">
                    {`${r.maxRound} ${c.historyRecordRound}`}
                    {' · '}
                    {`${r.maxTotal} ${c.historyRecordTotal}`}
                  </span>
                  <span className="records-day">{r.maxTotalDay}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {last.length > 0 && (
          <ul className="history-list">
            {last.map((sess) => (
              <li className="history-item" key={sess.id}>
                <span className="history-day">{sess.day}</span>
                <span className="history-detail">
                  {formatDuration(Math.round(sess.realMs / 1000))} ·{' '}
                  {sess.config.kind === 'etirement'
                    ? `${c.historyStretch} · ${(sess.config.exerciseDefs ?? []).length} ${s.library.stretchPostures} × ${sess.config.rounds} ${s.library.stretchPassages}`
                    : `${sess.config.exercises}×${sess.config.rounds} · ${sess.config.work}/${sess.config.rest}`}
                  {sess.kcal !== undefined ? ` · ${Math.round(sess.kcal)} ${s.done.kcalUnit}` : ''}
                  {sess.feel !== undefined ? ` · ${s.done.feelShort} ${sess.feel}/10` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="history-actions">
          <button className="btn ghost" onClick={exportHistory} disabled={sessions.length === 0}>
            {c.historyExport}
          </button>
          <button className="btn ghost" onClick={wipeHistory} disabled={sessions.length === 0}>
            {c.historyWipe}
          </button>
        </div>
      </section>
    </div>
  );
}
