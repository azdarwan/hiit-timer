import { describe, expect, it } from 'vitest';
import type { RepRecord, RecordedSession } from '../modules/storage/history';
import {
  weekStart,
  weeklyMinutes,
  repsProgression,
  feelSeries,
  exercisesWithReps,
  recordsByExercise,
  brokenRecords,
} from '../modules/progress/insights';

/** Jour local YYYY-MM-DD d'aujourd'hui moins n jours. */
function dayAgo(n: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

/** Session témoin : ne pas toucher aux champs utilisés par les insights. */
function mkSession(over: Partial<RecordedSession>): RecordedSession {
  return {
    id: over.day ?? 'id',
    day: '2026-12-01',
    realMs: 600000,
    totalMs: 600000,
    config: { work: 30, rest: 10, exercises: 5, rounds: 2, longRest: 60, prepare: 10 },
    reps: [],
    ...over,
  };
}

describe('Insights de l\'historique (17/12) : graphes et records', () => {
  it('weekStart : lundi de la semaine, dimanche inclus', () => {
    // 17/12/2026 = jeudi → lundi 14/12
    expect(weekStart('2026-12-17')).toBe('2026-12-14');
    // 20/12/2026 = dimanche → lundi 14/12
    expect(weekStart('2026-12-20')).toBe('2026-12-14');
    // 21/12/2026 = lundi → lui-même
    expect(weekStart('2026-12-21')).toBe('2026-12-21');
  });

  it('weeklyMinutes : minutes par type et par semaine, fenêtre de 8 semaines', () => {
    const stretchCfg = { kind: 'etirement' as const, work: 45, rest: 15, exercises: 3, rounds: 2, longRest: 15, prepare: 10 };
    const weeks = weeklyMinutes([
      mkSession({ day: dayAgo(0), realMs: 900000 }), // aujourd'hui, circuit
      mkSession({ day: dayAgo(2), realMs: 300000, config: stretchCfg }), // cette semaine, étirement
      mkSession({ day: dayAgo(28), realMs: 600000 }), // il y a 4 semaines, circuit
      mkSession({ day: dayAgo(70), realMs: 600000 }), // hors fenêtre
    ]);
    expect(weeks).toHaveLength(8);
    // dernière semaine : 15 min circuit + 5 min étirement
    const last = weeks[7]!;
    expect(last.startDay).toBe(weekStart(dayAgo(0)));
    expect(last.circuit).toBe(15);
    expect(last.etirement).toBe(5);
    // il y a 4 semaines : 10 min circuit
    const week4 = weeks[3]!;
    expect(week4.startDay).toBe(weekStart(dayAgo(28)));
    expect(week4.circuit).toBe(10);
    expect(week4.etirement).toBe(0);
    // hors fenêtre : rien nulle part (le total ne compte que le visible)
    const total = weeks.reduce((a, w) => a + w.circuit + w.etirement, 0);
    expect(total).toBe(30);
  });

  it('repsProgression : max par séance, ordre chrono, nom normalisé', () => {
    const sessions = [
      mkSession({ day: '2026-12-15', reps: [{ exercise: 'Tractions', round: 1, reps: 5 }, { exercise: 'TRACTIONS', round: 2, reps: 7 }] }),
      mkSession({ day: '2026-12-10', reps: [{ exercise: 'Tractions', round: 1, reps: 6 }] }),
      mkSession({ day: '2026-12-16', reps: [{ exercise: 'Pompes', round: 1, reps: 20 }] }),
    ];
    const points = repsProgression(sessions, 'tractions');
    expect(points).toEqual([
      { day: '2026-12-10', max: 6 },
      { day: '2026-12-15', max: 7 },
    ]);
    // exercice jamais enregistré : vide
    expect(repsProgression(sessions, 'squats')).toEqual([]);
  });

  it('feelSeries : étirements notés uniquement, ordre chrono', () => {
    const stretchCfg = { kind: 'etirement' as const, work: 45, rest: 15, exercises: 3, rounds: 2, longRest: 15, prepare: 10 };
    const sessions = [
      mkSession({ day: '2026-12-16', feel: 7, config: stretchCfg }),
      mkSession({ day: '2026-12-15', feel: 5, config: stretchCfg }),
      mkSession({ day: '2026-12-14', config: stretchCfg }), // pas notée
      mkSession({ day: '2026-12-13', feel: 3 }), // circuit noté : ignoré
    ];
    expect(feelSeries(sessions)).toEqual([
      { day: '2026-12-15', feel: 5 },
      { day: '2026-12-16', feel: 7 },
    ]);
  });

  it('exercisesWithReps : distinct par nom normalisé, trié', () => {
    const sessions = [
      mkSession({ reps: [{ exercise: 'Tractions', round: 1, reps: 5 }] }),
      mkSession({ reps: [{ exercise: 'Pompes', round: 1, reps: 20 }] }),
      mkSession({ reps: [{ exercise: ' tractions ', round: 1, reps: 6 }] }),
    ];
    expect(exercisesWithReps(sessions)).toEqual(['Pompes', 'Tractions']);
  });

  it('recordsByExercise : max en un round ET max sur la séance, par exercice', () => {
    const sessions = [
      // séance 1 : Tractions 5+5 = 10 sur la séance, record round 5
      mkSession({ day: '2026-12-10', reps: [{ exercise: 'Tractions', round: 1, reps: 5 }, { exercise: 'Tractions', round: 2, reps: 5 }] }),
      // séance 2 : Tractions 6 (nouveau record round), total 6 (pas mieux que 10)
      mkSession({ day: '2026-12-15', reps: [{ exercise: 'Tractions', round: 1, reps: 6 }, { exercise: 'Pompes', round: 1, reps: 20 }] }),
    ];
    const records = recordsByExercise(sessions);
    const tractions = records.find((r) => r.key === 'tractions');
    expect(tractions?.maxRound).toBe(6);
    expect(tractions?.maxRoundDay).toBe('2026-12-15');
    expect(tractions?.maxTotal).toBe(10);
    expect(tractions?.maxTotalDay).toBe('2026-12-10');
    const pompes = records.find((r) => r.key === 'pompes');
    expect(pompes?.maxRound).toBe(20);
    expect(pompes?.maxTotal).toBe(20);
  });

  it('brokenRecords : records battus vs historique précédent, strictement meilleurs', () => {
    const prev = [
      mkSession({ day: '2026-12-10', reps: [{ exercise: 'Tractions', round: 1, reps: 6 }, { exercise: 'Tractions', round: 2, reps: 4 }] }),
    ];
    // record round (7 > 6) + record séance (12 > 10)
    const beat: RepRecord[] = [
      { exercise: 'Tractions', round: 1, reps: 7 },
      { exercise: 'Tractions', round: 2, reps: 5 },
    ];
    const broken = brokenRecords(prev, beat);
    expect(broken).toHaveLength(1);
    expect(broken[0]!.round).toEqual({ value: 7, prev: 6 });
    expect(broken[0]!.total).toEqual({ value: 12, prev: 10 });
    // record round seul (8 > 6) mais volume inférieur (8 < 10)
    const roundOnly = brokenRecords(prev, [{ exercise: 'Tractions', round: 1, reps: 8 }]);
    expect(roundOnly).toHaveLength(1);
    expect(roundOnly[0]!.round).toEqual({ value: 8, prev: 6 });
    expect(roundOnly[0]!.total).toBeNull();
    // égaux au record : rien ne tombe
    expect(brokenRecords(prev, [{ exercise: 'Tractions', round: 1, reps: 6 }])).toEqual([]);
    // exercice jamais enregistré : découverte, pas un record battu
    expect(brokenRecords(prev, [{ exercise: 'Pompes', round: 1, reps: 50 }])).toEqual([]);
    // historique vide : idem, rien à battre
    expect(brokenRecords([], beat)).toEqual([]);
  });
});
