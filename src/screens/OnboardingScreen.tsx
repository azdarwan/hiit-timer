import { useState } from 'react';
import type { Lang } from '../types';
import { strings } from '../i18n';
import { computeLevel, presetForLevel } from '../modules/workout/onboarding';
import type { OnboardingProfile, SelfLevel } from '../modules/workout/onboarding';
import { applyPreset, presetById } from '../modules/workout/presets';
import { formatDuration, totalDuration } from '../modules/workout/plan';

interface Props {
  lang: Lang;
  onDone: (profile: OnboardingProfile, presetConfig: ReturnType<typeof applyPreset> | null) => void;
}

/**
 * Questionnaire d'accueil (cadré le 29/11) : adaptatif, 3 questions max.
 * Débutant : aucune question de plus, direct à la séance proposée.
 * Intermédiaire / avancé : deux mini-tests (pompes, tractions) pour
 * affiner le niveau. De l'ouverture au premier Start : moins de 60 s.
 */
const PUSHUP_STEPS: { label: string; value: number }[] = [
  { label: '0 à 5', value: 3 },
  { label: '6 à 15', value: 10 },
  { label: '16 à 30', value: 20 },
  { label: 'Plus de 30', value: 35 },
];

const PULLUP_STEPS: { label: string; value: number }[] = [
  { label: 'Aucune', value: 0 },
  { label: '1 à 3', value: 2 },
  { label: '4 à 8', value: 6 },
  { label: 'Plus de 8', value: 10 },
];

type Step = 'self' | 'tests' | 'ready';

export default function OnboardingScreen(props: Props) {
  const { lang } = props;
  const s = strings(lang);
  const o = s.onboarding;

  const [step, setStep] = useState<Step>('self');
  const [self, setSelf] = useState<SelfLevel | null>(null);
  const [pushups, setPushups] = useState<number | null>(null);
  const [pullups, setPullups] = useState<number | null>(null);

  const level = self ? computeLevel(self, pushups ?? undefined, pullups ?? undefined) : 2;
  const preset = presetById(presetForLevel(level));

  const chooseSelf = (value: SelfLevel) => {
    setSelf(value);
    if (value === 'beginner') {
      setStep('ready');
    } else {
      setStep('tests');
    }
  };

  const finishTests = (p: number | null, q: number | null) => {
    if (p !== null) setPushups(p);
    if (q !== null) setPullups(q);
    setStep('ready');
  };

  const done = (start: boolean) => {
    const profile: OnboardingProfile = {
      done: true,
      level,
      self: self ?? 'intermediate',
      ...(pushups !== null ? { pushups } : {}),
      ...(pullups !== null ? { pullups } : {}),
    };
    props.onDone(profile, start && preset ? applyPreset(preset) : null);
  };

  return (
    <div className="screen onboarding">
      {step === 'self' && (
        <div className="onb-card">
          <h1 className="onb-title">{o.welcome}</h1>
          <p className="onb-hint">{o.welcomeHint}</p>
          <h2 className="onb-subtitle">{o.selfTitle}</h2>
          <div className="onb-choices">
            <button className="btn primary big onb-choice" onClick={() => chooseSelf('beginner')}>{o.beginner}</button>
            <button className="btn primary big onb-choice" onClick={() => chooseSelf('intermediate')}>{o.intermediate}</button>
            <button className="btn primary big onb-choice" onClick={() => chooseSelf('advanced')}>{o.advanced}</button>
          </div>
        </div>
      )}

      {step === 'tests' && (
        <div className="onb-card">
          <h1 className="onb-title">{o.testsTitle}</h1>
          <h2 className="onb-subtitle">{o.pushupsQ}</h2>
          <div className="onb-choices">
            {PUSHUP_STEPS.map((p) => (
              <button
                key={p.value}
                className={`btn ghost onb-choice${pushups === p.value ? ' selected' : ''}`}
                onClick={() => setPushups(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <h2 className="onb-subtitle">{o.pullupsQ}</h2>
          <div className="onb-choices">
            {PULLUP_STEPS.map((p) => (
              <button
                key={p.value}
                className={`btn ghost onb-choice${pullups === p.value ? ' selected' : ''}`}
                onClick={() => setPullups(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="onb-actions">
            <button className="btn ghost" onClick={() => finishTests(null, null)}>{o.testsSkip}</button>
            <button className="btn primary" onClick={() => finishTests(pushups, pullups)} disabled={pushups === null}>
              {s.common.next}
            </button>
          </div>
        </div>
      )}

      {step === 'ready' && preset && (
        <div className="onb-card">
          <h1 className="onb-title">{o.readyTitle}</h1>
          <p className="onb-hint">{o.readyHint}</p>
          <div className="onb-preset">
            <h2 className="onb-preset-name">{preset.fr}</h2>
            <p className="onb-preset-desc">{preset.desc}</p>
            <p className="onb-preset-detail">
              {preset.config.exercises} exercices · {preset.config.rounds} rounds ·{' '}
              {preset.config.work}/{preset.config.rest} · {formatDuration(totalDuration(preset.config))}
            </p>
          </div>
          <p className="onb-hint">{o.presetReplaces}</p>
          <div className="onb-actions">
            <button className="btn ghost" onClick={() => done(false)}>{o.readyExplore}</button>
            <button className="btn primary big" onClick={() => done(true)}>{o.readyStart}</button>
          </div>
        </div>
      )}
    </div>
  );
}
