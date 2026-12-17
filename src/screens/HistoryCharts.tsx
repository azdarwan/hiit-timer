import type { WeekMinutes, RepsPoint, FeelPoint } from '../modules/progress/insights';
import { strings } from '../i18n';
import type { Lang } from '../types';

/**
 * Graphes de l'historique (17/12) : barres 100 % CSS, zéro dépendance,
 * offline-friendly. Trois vues : minutes par semaine (empilées par type),
 * progression d'un exercice, ressenti des étirements. Les hauteurs sont
 * des pourcentages du conteneur : responsive sans redessiner.
 */

/** YYYY-MM-DD → dd/MM compact pour les axes. */
function shortDay(day: string): string {
  return day.slice(8, 10) + '/' + day.slice(5, 7);
}

function chartValue(n: number): string {
  return String(Math.round(n * 10) / 10);
}

/** Barres empilées minutes/semaine : circuit en bas (orange), étirement au-dessus (bleu). */
export function MinutesWeekChart({ weeks, lang }: { weeks: WeekMinutes[]; lang: Lang }) {
  const s = strings(lang);
  const max = Math.max(...weeks.map((w) => w.circuit + w.etirement), 1);
  return (
    <div className="chart">
      <div className="chart-title">{s.config.progressMinutes}</div>
      <div className="chart-legend">
        <span className="chart-dot circuit" />
        <span>{s.config.historyKindCircuit}</span>
        <span className="chart-dot etirement" />
        <span>{s.config.historyKindEtirement}</span>
      </div>
      <div className="chart-bars">
        {weeks.map((w) => {
          const total = w.circuit + w.etirement;
          return (
            <div className="chart-col" key={w.startDay} title={`${w.startDay} · ${chartValue(total)} min`}>
              <span className="chart-val">{total > 0 ? chartValue(total) : ''}</span>
              <div className="chart-stack">
                {w.etirement > 0 && (
                  <div
                    className="chart-bar etirement"
                    style={{ height: `${(w.etirement / max) * 100}%` }}
                  />
                )}
                {w.circuit > 0 && (
                  <div
                    className="chart-bar circuit"
                    style={{ height: `${(w.circuit / max) * 100}%` }}
                  />
                )}
                {total === 0 && <div className="chart-bar empty" />}
              </div>
              <span className="chart-lbl">{shortDay(w.startDay)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Barres de progression d'un exercice : max reps par séance. */
export function RepsChart({ points }: { points: RepsPoint[] }) {
  const shown = points.slice(-15);
  const max = Math.max(...shown.map((p) => p.max), 1);
  return (
    <div className="chart">
      <div className="chart-bars">
        {shown.map((p, i) => (
          <div className="chart-col" key={`${p.day}-${i}`} title={`${p.day} · ${p.max}`}>
            <span className="chart-val">{p.max}</span>
            <div className="chart-stack">
              <div className="chart-bar circuit" style={{ height: `${(p.max / max) * 100}%` }} />
            </div>
            <span className="chart-lbl">{shortDay(p.day)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Barres du ressenti des étirements : échelle fixe 1-10. */
export function FeelChart({ points }: { points: FeelPoint[] }) {
  const shown = points.slice(-15);
  return (
    <div className="chart">
      <div className="chart-bars feel">
        {shown.map((p, i) => (
          <div className="chart-col" key={`${p.day}-${i}`} title={`${p.day} · ${p.feel}/10`}>
            <span className="chart-val">{p.feel}</span>
            <div className="chart-stack">
              <div className="chart-bar etirement" style={{ height: `${(p.feel / 10) * 100}%` }} />
            </div>
            <span className="chart-lbl">{shortDay(p.day)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
