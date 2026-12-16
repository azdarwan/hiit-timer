import { useState } from 'react';
import type { Lang } from '../types';
import { strings } from '../i18n';
import { listSessions, clearHistory, toCSV, downloadCSV } from '../modules/storage/history';
import { formatDuration } from '../modules/workout/plan';

interface Props {
  lang: Lang;
}

/**
 * Onglet Historique (architecture à 3 onglets du 29/11) : reprend le bloc
 * historique de l'ancien écran config (compteur, export, vidage) et
 * ajoute les dernières séances pour donner un vrai onglet.
 */
export default function HistoryScreen(props: Props) {
  const { lang } = props;
  const s = strings(lang);
  const c = s.config;
  const [sessions, setSessions] = useState(() => listSessions());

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

  const last = [...sessions].reverse().slice(0, 20);

  return (
    <div className="screen history">
      <h1 className="lib-title">{s.tabs.history}</h1>

      <section className="section">
        <p className="section-hint">
          {sessions.length > 0
            ? `${sessions.length} ${sessions.length > 1 ? c.historyMany : c.historyOne}`
            : c.historyNone}
        </p>

        {last.length > 0 && (
          <ul className="history-list">
            {last.map((sess) => (
              <li className="history-item" key={sess.id}>
                <span className="history-day">{sess.day}</span>
                <span className="history-detail">
                  {formatDuration(Math.round(sess.realMs / 1000))} ·{' '}
                  {sess.config.kind === 'etirement'
                    ? `${c.historyStretch} · ${(sess.config.exerciseDefs ?? []).length} ${s.library.stretchPostures} × ${sess.config.rounds} ${s.library.stretchPassages}`
                    : `${sess.config.exercises}×{sess.config.rounds} · ${sess.config.work}/${sess.config.rest}`}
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
