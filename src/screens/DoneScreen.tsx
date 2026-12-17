import { useState } from 'react';
import { formatDuration } from '../modules/workout/plan';
import { exercisesFor, normalizeName } from '../modules/workout/exercises';
import { toCSV, downloadCSV, type RecordedSession, type SyncResult } from '../modules/storage/history';
import type { BrokenRecord } from '../modules/progress/insights';
import type { Lang } from '../types';
import { strings } from '../i18n';

interface Props {
  realMs: number;
  totalMs: number;
  lang: Lang;
  session: RecordedSession | null;
  /** Records (PRs) battus par cette séance (17/12), pour le toast de fin. */
  records: BrokenRecord[];
  syncResult: SyncResult | null;
  syncConfigured: boolean;
  onRetrySync: () => void;
  /** Modifie les reps de la séance enregistrée (récap éditable, tous rounds). */
  onSetReps: (name: string, round: number, value: number) => void;
  /** Note le ressenti 1-10 de la séance (étirements, 16/12). */
  onSetFeel: (feel: number) => void;
  onBack: () => void;
}

export default function DoneScreen(props: Props) {
  const { session } = props;
  const s = strings(props.lang);
  // Cellule sélectionnée du récap (steppers −/+ inline, spec 21/11/2026).
  const [editCell, setEditCell] = useState<{ name: string; round: number } | null>(null);

  // Récap complet : lignes = exercices "reps", colonnes = R1..Rn, + total.
  const rounds = session?.config.rounds ?? 0;
  const defs = session ? exercisesFor(session.config).filter((d) => d.countReps) : [];
  const values = new Map<string, number>();
  for (const r of session?.reps ?? []) {
    values.set(`${r.round}:${normalizeName(r.exercise)}`, r.reps);
  }
  const valueOf = (name: string, round: number) => values.get(`${round}:${normalizeName(name)}`) ?? 0;
  const totalOf = (name: string) => {
    let total = 0;
    for (let rd = 1; rd <= rounds; rd++) total += valueOf(name, rd);
    return total;
  };

  const exportSession = () => {
    if (!session) return;
    downloadCSV(toCSV([session]), `hiit-${session.day}.csv`);
  };

  return (
    <div className="screen done">
      <div className="done-title">{s.done.title}</div>
      <div className="done-sub">{s.done.bravo}</div>

      {props.records.length > 0 && (
        <div className="record-toast" data-testid="record-toast">
          <div className="record-toast-title">{s.done.recordTitle}</div>
          {props.records.map((r) => (
            <div className="record-toast-line" key={r.key}>
              <span className="record-toast-name">{r.name}</span>
              {r.round && (
                <span>
                  {`${r.round.value} ${s.done.recordRound} (${s.done.recordPrev} ${r.round.prev})`}
                </span>
              )}
              {r.round && r.total && <span className="record-toast-sep">·</span>}
              {r.total && (
                <span>
                  {`${r.total.value} ${s.done.recordTotal} (${s.done.recordPrev} ${r.total.prev})`}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="done-stats">
        <div className="done-stat">
          <span className="done-stat-label">{s.done.realTime}</span>
          <span className="done-stat-value">{formatDuration(props.realMs / 1000)}</span>
        </div>
        <div className="done-stat">
          <span className="done-stat-label">{s.done.plannedTime}</span>
          <span className="done-stat-value">{formatDuration(props.totalMs / 1000)}</span>
        </div>
        {session && session.kcal !== undefined && (
          <div className="done-stat">
            <span className="done-stat-label">{s.done.calories}</span>
            <span className="done-stat-value">{`${session.kcal} ${s.done.kcalUnit}`}</span>
          </div>
        )}
      </div>

      {session && session.config.kind === 'etirement' && (
        <section className="section done-feel" data-testid="done-feel">
          <h2>{s.done.feelTitle}</h2>
          <p className="section-hint">{s.done.feelHint}</p>
          <div className="feel-chips">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={`feel-chip${session.feel === n ? ' current' : ''}`}
                aria-label={`${s.done.feelTitle} ${n}`}
                onClick={() => props.onSetFeel(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </section>
      )}

      {defs.length > 0 && rounds > 0 && (
        <section className="section done-reps" data-testid="reps-recap">
          <h2>{s.done.repsTitle}</h2>
          <p className="section-hint">{s.done.repsHint}</p>
          <table className="recap-table">
            <thead>
              <tr>
                <th aria-label={s.done.exerciseHeader}></th>
                {Array.from({ length: rounds }, (_, i) => (
                  <th key={i}>{`R${i + 1}`}</th>
                ))}
                <th>{s.done.total}</th>
              </tr>
            </thead>
            <tbody>
              {defs.map((d) => (
                <tr key={d.name}>
                  <th className="recap-name">{d.name}</th>
                  {Array.from({ length: rounds }, (_, i) => {
                    const round = i + 1;
                    const value = valueOf(d.name, round);
                    const selected = editCell?.name === d.name && editCell?.round === round;
                    return selected ? (
                      <td className="recap-cell selected" key={round}>
                        <div className="reps-row">
                          <button
                            className="reps-btn"
                            aria-label={`${s.done.lessOf} ${d.name} ${round}`}
                            onClick={() => props.onSetReps(d.name, round, Math.max(0, value - 1))}
                          >
                            −
                          </button>
                          <div className="reps-value">{value || ''}</div>
                          <button
                            className="reps-btn"
                            aria-label={`${s.done.plusOf} ${d.name} ${round}`}
                            onClick={() => props.onSetReps(d.name, round, value + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                    ) : (
                      <td className="recap-cell" key={round}>
                        <button
                          className="recap-tap"
                          aria-label={`${s.done.repsOf} ${d.name} ${round}`}
                          onClick={() => setEditCell({ name: d.name, round })}
                        >
                          {value || s.done.notEntered}
                        </button>
                      </td>
                    );
                  })}
                  <td className="recap-total">{totalOf(d.name) || s.done.notEntered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {session && (
        <div className="done-actions">
          <button className="btn ghost" onClick={exportSession}>{s.done.exportCsv}</button>
          {props.syncConfigured && props.syncResult?.ok && <span className="sync-ok">{s.done.syncOk}</span>}
          {props.syncConfigured && props.syncResult && !props.syncResult.ok && (
            <span className="sync-err">
              {`${s.done.syncFailed} (${props.syncResult.error})`}
              <button className="btn ghost small" onClick={props.onRetrySync}>{s.done.retry}</button>
            </span>
          )}
          {props.syncConfigured && !props.syncResult && (
            <span className="sync-err">
              {s.done.syncStale}
              <button className="btn ghost small" onClick={props.onRetrySync}>{s.done.resend}</button>
            </span>
          )}
        </div>
      )}

      <button className="btn primary big" onClick={props.onBack}>{s.done.validate}</button>
    </div>
  );
}
