import { describe, expect, it, beforeEach } from 'vitest';
import './localStorage.mock';
import {
  addSession,
  listSessions,
  clearHistory,
  toCSV,
  updateSessionReps,
  updateSessionFeel,
  sessionKind,
  statsByKind,
} from '../modules/storage/history';
import { DEFAULT_CONFIG } from '../types';

/** Jour local YYYY-MM-DD d'il y a n jours (pour la fenêtre glissante). */
function dayAgo(n: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

describe('Historique des séances', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stocke les séances avec le jour, sans l\'heure', () => {
    addSession({ realMs: 2020000, totalMs: 2020000, config: DEFAULT_CONFIG, day: '2026-11-19', reps: [] });
    addSession({
      realMs: 1500000, totalMs: 2020000, config: DEFAULT_CONFIG, day: '2026-11-20',
      reps: [{ exercise: 'Pompes', round: 1, reps: 14 }],
      kcal: 260,
    });
    const all = listSessions();
    expect(all.map((s) => s.day)).toEqual(['2026-11-19', '2026-11-20']);
    expect(all[1].reps).toEqual([{ exercise: 'Pompes', round: 1, reps: 14 }]);
    expect(all[1].kcal).toBe(260);
    expect(all[0].kcal).toBeUndefined();
    // pas d'heure stockée : le jour est jour-jour
    expect(all[0]).not.toHaveProperty('hour');
    clearHistory();
    expect(listSessions()).toEqual([]);
  });

  it('exporte un CSV lisible par Excel fr : résumé par séance + lignes par exercice/round', () => {
    addSession({
      realMs: 2020000, totalMs: 2020000, config: DEFAULT_CONFIG, day: '2026-11-19',
      reps: [
        { exercise: 'Pompes', round: 1, reps: 14 },
        { exercise: 'Pompes', round: 2, reps: 12 },
        { exercise: 'Tractions', round: 1, reps: 6 },
      ],
    });
    addSession({ realMs: 1500000, totalMs: 2020000, config: DEFAULT_CONFIG, day: '2026-11-20', reps: [], kcal: 255 });
    const csv = toCSV(listSessions());
    const lines = csv.split('\r\n').filter(Boolean);
    expect(lines[0]).toBe('date;exercice;round;reps;duree_min;kcal;ressenti;type');
    // ligne résumé de la 1re séance (permet de compter séances et minutes/semaine)
    expect(lines[1]).toBe('2026-11-19;Séance;0;;33.7;;;circuit');
    expect(lines).toContain('2026-11-19;Pompes;1;14;;;;circuit');
    expect(lines).toContain('2026-11-19;Pompes;2;12;;;;circuit');
    expect(lines).toContain('2026-11-19;Tractions;1;6;;;;circuit');
    // séance sans reps : juste sa ligne résumé (25 min), avec ses calories
    expect(lines[5]).toBe('2026-11-20;Séance;0;;25;255;;circuit');
  });

  it('met à jour les reps d\'une séance enregistrée (écran de fin, récap éditable)', () => {
    const first = addSession({
      realMs: 2020000, totalMs: 2020000, config: DEFAULT_CONFIG, day: '2026-11-20',
      reps: [{ exercise: 'Pompes', round: 1, reps: 14 }],
    });
    addSession({ realMs: 1500000, totalMs: 2020000, config: DEFAULT_CONFIG, day: '2026-11-20', reps: [] });

    // Retouche : remplace les reps du dernier round, garde le reste.
    const reps = [
      { exercise: 'Pompes', round: 1, reps: 14 },
      { exercise: 'Pompes', round: 3, reps: 11 },
      { exercise: 'Tractions', round: 3, reps: 6 },
    ];
    const updated = updateSessionReps(first.id, reps);
    expect(updated?.reps).toEqual(reps);

    const all = listSessions();
    expect(all).toHaveLength(2);
    expect(all[0].reps).toEqual(reps);
    // l'autre séance est intacte
    expect(all[1].reps).toEqual([]);
    // identifiant inconnu : rien ne change, renvoie null
    expect(updateSessionReps('inconnu', [])).toBeNull();
    expect(listSessions()).toHaveLength(2);
  });

  it('note le ressenti 1-10 d\u2019une séance (étirements, 16/12) et l\'exporte', () => {
    const first = addSession({
      realMs: 1200000, totalMs: 1435000, config: DEFAULT_CONFIG, day: '2026-12-16', reps: [],
    });
    expect(first.feel).toBeUndefined(); // pas noté à l'enregistrement
    const updated = updateSessionFeel(first.id, 7);
    expect(updated?.feel).toBe(7);
    expect(listSessions()[0].feel).toBe(7);
    // correction possible (re-tap sur l'écran de fin)
    expect(updateSessionFeel(first.id, 5)?.feel).toBe(5);
    // le ressenti part dans le CSV (colonne ressenti de la ligne résumé)
    const csv5 = toCSV(listSessions());
    expect(csv5.split('\r\n')[0]).toContain('ressenti');
    expect(csv5).toContain('2026-12-16;Séance;0;;20;;5;circuit');
    // bornes : hors 1-10, ramené dans l'échelle
    expect(updateSessionFeel(first.id, 99)?.feel).toBe(10);
    expect(toCSV(listSessions())).toContain('2026-12-16;Séance;0;;20;;10;circuit');
    expect(updateSessionFeel('inconnu', 5)).toBeNull();
  });

  it('sépare l\u2019historique par type (17/12) : sessionKind, stats 7 jours glissants, colonne CSV', () => {
    // anciennes séances sans kind = circuit (compatibilité)
    const old = addSession({
      realMs: 600000, totalMs: 600000, config: DEFAULT_CONFIG, day: dayAgo(8), reps: [],
    });
    expect(sessionKind(old)).toBe('circuit');
    // séance d'étirement hier, avec ressenti
    const stretch = addSession({
      realMs: 900000, totalMs: 900000,
      config: { ...DEFAULT_CONFIG, kind: 'etirement', exercises: 3, exerciseDefs: [] },
      day: dayAgo(1), reps: [],
    });
    updateSessionFeel(stretch.id, 7);
    expect(sessionKind(stretch)).toBe('etirement');
    // circuit aujourd'hui
    addSession({ realMs: 1500000, totalMs: 1500000, config: DEFAULT_CONFIG, day: dayAgo(0), reps: [] });

    const stats = statsByKind(listSessions());
    expect(stats.circuit.sessions).toBe(2);
    expect(stats.circuit.minutesTotal).toBe(35);
    // la séance d'il y a 8 jours est hors de la fenêtre glissante
    expect(stats.circuit.minutes7d).toBe(25);
    expect(stats.etirement.sessions).toBe(1);
    expect(stats.etirement.minutes7d).toBe(15);
    expect(stats.all.sessions).toBe(3);
    expect(stats.all.minutes7d).toBe(40);

    // le CSV porte le type sur chaque ligne (filtrage/pivot Excel par type)
    const csv = toCSV(listSessions());
    const lines = csv.split('\r\n').filter(Boolean);
    expect(lines[0]).toBe('date;exercice;round;reps;duree_min;kcal;ressenti;type');
    expect(csv).toContain(';etirement');
    // tri par jour : la séance d'il y a 8 jours (circuit) vient en premier
    expect(lines[1]).toBe(dayAgo(8) + ';Séance;0;;10;;;circuit');
    // la ligne résumé de l'étirement porte son type et son ressenti
    expect(lines).toContain(dayAgo(1) + ';Séance;0;;15;;7;etirement');
  });
});
