import type { RecordedSession, RepRecord } from '../storage/history';
import { sessionKind } from '../storage/history';
import { normalizeName } from '../workout/exercises';

/**
 * Insights de l'historique (17/12) : les données brutes existent déjà
 * (history.ts), ce module les agrège pour les graphes et les records.
 * Pur et synchrone : tout est calculé depuis la liste des sessions,
 * testable sans localStorage.
 *
 * Graphes : minutes par semaine (barres empilées par type), progression
 * d'un exercice (max reps par séance), ressenti des étirements.
 * Records (PR) : max reps EN UN ROUND et max reps SUR LA SÉANCE, par
 * exercice, rattachés au nom normalisé (comme les reps).
 */

/** Jour YYYY-MM-DD → Date locale à midi (évite les pièges DST/minuit). */
function dayToDate(day: string): Date {
  return new Date(day + 'T12:00:00');
}

/** Date → jour YYYY-MM-DD local. */
function dateToDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

/** Lundi de la semaine d'un jour YYYY-MM-DD (semaines françaises). */
export function weekStart(day: string): string {
  const d = dayToDate(day);
  const dow = d.getDay(); // 0 = dimanche
  d.setDate(d.getDate() - ((dow + 6) % 7));
  return dateToDay(d);
}

/** Une semaine de minutes, par type de séance. */
export interface WeekMinutes {
  /** Lundi de la semaine, YYYY-MM-DD */
  startDay: string;
  /** Minutes circuit (durée réelle) */
  circuit: number;
  /** Minutes étirement (durée réelle) */
  etirement: number;
}

/**
 * Minutes par semaine sur les `weeks` dernières semaines (défaut 8),
 * chaque semaine commençant lundi. Les séances sans round complet
 * (fin manuelle) comptent pour leur durée réelle, comme partout.
 */
export function weeklyMinutes(sessions: RecordedSession[], weeks = 8): WeekMinutes[] {
  const thisMonday = weekStart(dateToDay(new Date()));
  const out: WeekMinutes[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const d = dayToDate(thisMonday);
    d.setDate(d.getDate() - i * 7);
    out.push({ startDay: dateToDay(d), circuit: 0, etirement: 0 });
  }
  const first = out[0]?.startDay ?? '';
  for (const s of sessions) {
    if (s.day < first) continue; // hors fenêtre
    const bucket = out.find((w) => w.startDay === weekStart(s.day));
    if (!bucket) continue;
    const min = s.realMs / 60000;
    if (sessionKind(s) === 'etirement') bucket.etirement += min;
    else bucket.circuit += min;
  }
  return out;
}

/** Un point de progression : max reps d'un exercice pour une séance. */
export interface RepsPoint {
  day: string;
  /** Meilleur round de l'exercice pendant cette séance */
  max: number;
}

/**
 * Progression d'un exercice (par nom normalisé) : une valeur par séance
 * qui l'a enregistré, dans l'ordre chronologique. Le « max de la séance »
 * donne une série propre, round par round serait trop bruité.
 */
export function repsProgression(sessions: RecordedSession[], exercise: string): RepsPoint[] {
  const key = normalizeName(exercise);
  const points: RepsPoint[] = [];
  for (const s of [...sessions].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))) {
    let max = 0;
    for (const r of s.reps) {
      if (normalizeName(r.exercise) === key) max = Math.max(max, r.reps);
    }
    if (max > 0) points.push({ day: s.day, max });
  }
  return points;
}

/** Un point de ressenti (séance d'étirement notée). */
export interface FeelPoint {
  day: string;
  feel: number;
}

/** Ressenti des séances d'étirement notées, dans l'ordre chronologique. */
export function feelSeries(sessions: RecordedSession[]): FeelPoint[] {
  return sessions
    .filter((s) => s.feel !== undefined && sessionKind(s) === 'etirement')
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
    .map((s) => ({ day: s.day, feel: s.feel! }));
}

/** Les exercices qui ont au moins une rep enregistrée, triés par nom. */
export function exercisesWithReps(sessions: RecordedSession[]): string[] {
  const names = new Map<string, string>();
  for (const s of sessions) {
    for (const r of s.reps) {
      const key = normalizeName(r.exercise);
      if (!names.has(key)) names.set(key, r.exercise);
    }
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b));
}

/** Les records d'un exercice (PRs, 17/12). */
export interface ExerciseRecord {
  /** Nom d'affichage (premier rencontré) */
  name: string;
  /** Nom normalisé, clé de regroupement */
  key: string;
  /** Max reps en UN round */
  maxRound: number;
  /** Jour du record round */
  maxRoundDay: string;
  /** Max reps sur UNE séance (somme des rounds) */
  maxTotal: number;
  /** Jour du record séance */
  maxTotalDay: string;
}

/**
 * Records par exercice : max en un round et max sur la séance. Les deux
 * définitions vivent côte à côte (choix du 17/12) : le round mesure
 * l'intensité, la séance mesure le volume.
 */
export function recordsByExercise(sessions: RecordedSession[]): ExerciseRecord[] {
  const map = new Map<string, ExerciseRecord>();
  for (const s of [...sessions].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))) {
    const totals = new Map<string, number>();
    for (const r of s.reps) {
      const key = normalizeName(r.exercise);
      const rec = map.get(key) ?? {
        name: r.exercise,
        key,
        maxRound: 0,
        maxRoundDay: s.day,
        maxTotal: 0,
        maxTotalDay: s.day,
      };
      if (r.reps > rec.maxRound) {
        rec.maxRound = r.reps;
        rec.maxRoundDay = s.day;
      }
      totals.set(key, (totals.get(key) ?? 0) + r.reps);
      map.set(key, rec);
    }
    for (const [key, total] of totals) {
      const rec = map.get(key);
      if (rec && total > rec.maxTotal) {
        rec.maxTotal = total;
        rec.maxTotalDay = s.day;
      }
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Un record battu par la séance qui vient de se terminer. */
export interface BrokenRecord {
  /** Nom d'affichage */
  name: string;
  /** Nom normalisé */
  key: string;
  /** Record round battu (null si pas battu) */
  round: { value: number; prev: number } | null;
  /** Record séance battu (null si pas battu) */
  total: { value: number; prev: number } | null;
}

/**
 * Records battus par une séance, comparés aux sessions PRÉCÉDENTES
 * (l'appelant passe l'historique AVANT l'enregistrement de la séance).
 * Un record n'est battu que STRICTEMENT meilleur, et seulement si
 * l'exercice avait déjà un record : la première fois qu'un exercice
 * est enregistré, ce n'est pas un record battu, c'est une découverte.
 */
export function brokenRecords(
  prev: RecordedSession[],
  reps: RepRecord[],
): BrokenRecord[] {
  const prevRecords = new Map(recordsByExercise(prev).map((r) => [r.key, r]));
  const curRound = new Map<string, { name: string; value: number }>();
  const curTotal = new Map<string, { name: string; value: number }>();
  for (const r of reps) {
    const key = normalizeName(r.exercise);
    const round = curRound.get(key);
    if (!round) curRound.set(key, { name: r.exercise, value: r.reps });
    else round.value = Math.max(round.value, r.reps);
    const total = curTotal.get(key);
    if (!total) curTotal.set(key, { name: r.exercise, value: r.reps });
    else total.value += r.reps;
  }
  const out: BrokenRecord[] = [];
  for (const [key, round] of curRound) {
    const prevRec = prevRecords.get(key);
    if (!prevRec) continue; // premier enregistrement : pas un record battu
    const total = curTotal.get(key)!;
    const broken: BrokenRecord = { name: round.name, key, round: null, total: null };
    if (round.value > prevRec.maxRound) {
      broken.round = { value: round.value, prev: prevRec.maxRound };
    }
    if (total.value > prevRec.maxTotal) {
      broken.total = { value: total.value, prev: prevRec.maxTotal };
    }
    if (broken.round || broken.total) out.push(broken);
  }
  return out;
}
