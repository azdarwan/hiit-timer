import type { WorkoutConfig } from '../../types';
import type { SessionKind } from '../../types';
import { SESSION_KINDS } from '../../types';

const HISTORY_KEY = 'hiit-timer:history';
const MAX_SESSIONS = 500;

/** Une ligne de reps réalisées : exercice, round, nombre. */
export interface RepRecord {
  exercise: string;
  round: number;
  reps: number;
}

/** Séance terminée, archivée avec le jour (l'heure est inutile). */
export interface RecordedSession {
  id: string;
  /** Jour local de la séance, YYYY-MM-DD */
  day: string;
  /** Durée réelle passée dans la séance, en ms */
  realMs: number;
  /** Durée virtuelle prévue, en ms */
  totalMs: number;
  config: WorkoutConfig;
  reps: RepRecord[];
  /** Calories estimées de la séance (kcal, méthode MET). Absent = non calculé (anciennes séances). */
  kcal?: number;
  /**
   * Ressenti de la séance, 1-10 (étirements, 16/12). Absent = non noté
   * (séances circuit ou non renseignées).
   */
  feel?: number;
}

/** Jour local au format YYYY-MM-DD. */
export function today(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addSession(session: Omit<RecordedSession, 'id' | 'day'> & { day?: string }): RecordedSession {
  const full: RecordedSession = {
    id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    day: session.day ?? today(),
    realMs: session.realMs,
    totalMs: session.totalMs,
    config: session.config,
    reps: session.reps,
    ...(session.kcal !== undefined ? { kcal: session.kcal } : {}),
    ...(session.feel !== undefined ? { feel: session.feel } : {}),
  };
  const all = listSessions();
  all.push(full);
  while (all.length > MAX_SESSIONS) all.shift();
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
  } catch {
    // silencieux : le quota peut être plein, la séance reste affichée
  }
  return full;
}

export function listSessions(): RecordedSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RecordedSession[]) : [];
  } catch {
    return [];
  }
}

/**
 * Type d'une séance enregistrée (17/12) : les anciennes séances sans `kind`
 * sont des circuits. Ajouter un type à SessionKind = rien à changer ici,
 * le fallback reste « circuit ».
 */
export function sessionKind(s: RecordedSession): SessionKind {
  return s.config.kind === 'etirement' ? 'etirement' : 'circuit';
}

/** Jour local YYYY-MM-DD d'il y a `days` jours. */
function dayMinus(days: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - days);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Stats d'un type de séance (ou de « tous »). */
export interface KindStats {
  /** Nombre de séances enregistrées du type */
  sessions: number;
  /** Minutes cumulées du type (durée réelle) */
  minutesTotal: number;
  /** Minutes sur les 7 derniers jours glissants (fenêtre de charge) */
  minutes7d: number;
}

/**
 * Stats par type de séance (17/12) : le mini-dashboard de l'historique.
 * « all » agrège tout, chaque type de SESSION_KINDS a sa ligne, même vide.
 */
export function statsByKind(sessions: RecordedSession[]): Record<SessionKind | 'all', KindStats> {
  const stats = { all: { sessions: 0, minutesTotal: 0, minutes7d: 0 } } as Record<
    SessionKind | 'all',
    KindStats
  >;
  for (const k of SESSION_KINDS) stats[k] = { sessions: 0, minutesTotal: 0, minutes7d: 0 };
  const cutoff7d = dayMinus(6);
  for (const s of sessions) {
    const min = s.realMs / 60000;
    const in7d = s.day >= cutoff7d ? min : 0;
    const kind = sessionKind(s);
    stats[kind].sessions += 1;
    stats[kind].minutesTotal += min;
    stats[kind].minutes7d += in7d;
    stats.all.sessions += 1;
    stats.all.minutesTotal += min;
    stats.all.minutes7d += in7d;
  }
  return stats;
}

/**
 * Remplace les reps d'une séance enregistrée (saisie/retouche sur l'écran
 * de fin, cf. spec du 21/11/2026). Renvoie la séance mise à jour, ou null
 * si l'identifiant est inconnu.
 */
export function updateSessionReps(id: string, reps: RepRecord[]): RecordedSession | null {
  const all = listSessions();
  const index = all.findIndex((s) => s.id === id);
  if (index === -1) return null;
  all[index] = { ...all[index], reps };
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
  } catch {
    // silencieux : le quota peut être plein
  }
  return all[index];
}

/**
 * Note le ressenti (1-10) d'une séance enregistrée (étirements, 16/12).
 * Renvoie la séance mise à jour, ou null si l'identifiant est inconnu.
 */
export function updateSessionFeel(id: string, feel: number): RecordedSession | null {
  const all = listSessions();
  const index = all.findIndex((s) => s.id === id);
  if (index === -1) return null;
  all[index] = { ...all[index], feel: Math.max(1, Math.min(10, Math.round(feel))) };
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
  } catch {
    // silencieux : le quota peut être plein
  }
  return all[index];
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // silencieux
  }
}

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * CSV longue durée, séparateur ';' (Excel fr) :
 * une ligne par reps saisie, plus une ligne résumé "Séance" par séance
 * (round 0), ce qui permet de compter les séances et les minutes/semaine
 * même sans aucune saisie de reps. La colonne `type` (17/12) porte le type
 * de séance sur chaque ligne, pour filtrer/pivoter par type dans Excel.
 */
export function toCSV(sessions: RecordedSession[]): string {
  const rows: (string | number)[][] = [
    ['date', 'exercice', 'round', 'reps', 'duree_min', 'kcal', 'ressenti', 'type'],
  ];
  for (const s of [...sessions].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))) {
    // Minutes avec 1 décimale au besoin, sans '.0' superflu (25, pas 25.0)
    const minutes = String(Math.round((s.realMs / 60000) * 10) / 10);
    const kind = sessionKind(s);
    rows.push([s.day, 'Séance', 0, '', minutes, s.kcal ?? '', s.feel ?? '', kind]);
    for (const r of [...s.reps].sort((a, b) => a.exercise.localeCompare(b.exercise) || a.round - b.round)) {
      rows.push([s.day, r.exercise, r.round, r.reps, '', '', '', kind]);
    }
  }
  return rows.map((r) => r.map(csvEscape).join(';')).join('\r\n') + '\r\n';
}

/** Télécharge un CSV via le navigateur. */
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type SyncResult = { ok: true } | { ok: false; error: string };

/**
 * Envoie une séance au serveur de stockage (API PHP OVH, cf. server/).
 * Silencieusement rejeté si pas d'URL configurée.
 */
export async function syncSession(
  url: string,
  token: string,
  session: RecordedSession,
): Promise<SyncResult> {
  if (!url) return { ok: false, error: 'no-server' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Hit-Token': token },
      body: JSON.stringify({
        day: session.day,
        realMs: session.realMs,
        totalMs: session.totalMs,
        config: {
          work: session.config.work,
          rest: session.config.rest,
          exercises: session.config.exercises,
          rounds: session.config.rounds,
          longRest: session.config.longRest,
          prepare: session.config.prepare,
        },
        reps: session.reps,
        ...(session.kcal !== undefined ? { kcal: session.kcal } : {}),
      }),
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'erreur réseau' };
  }
}
