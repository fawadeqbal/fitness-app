import { useState, type ReactNode } from 'react';

import { GhostButton, IconButton, PrimaryButton, TextButton } from '../../ui/button';
import { Icon } from '../../ui/icon';
import { Meter } from '../../ui/ring';
import { useApp } from '../store';
import { AboutYou, Devices, Experience, Food, Goal, Limits, PlanReveal, Schedule, START_ANSWERS, Welcome, type Answers } from './steps';

interface Step {
  title?: string;
  hint?: string;
  body: (a: Answers, set: (p: Partial<Answers>) => void) => ReactNode;
  cta: string;
  /** Steps after "Experience" can be skipped; the coach asks later, in context. */
  skippable?: boolean;
  isReady?: (a: Answers) => boolean;
}

const STEPS: Step[] = [
  { body: () => <Welcome />, cta: "Let's go" },
  { title: 'What brings you here?', hint: 'Pick the one that matters most right now.', body: (a, set) => <Goal a={a} set={set} />, cta: 'Continue', isReady: (a) => !!a.goal },
  { title: 'A bit about you', hint: 'Used for your calorie and training targets. Never shared.', body: (a, set) => <AboutYou a={a} set={set} />, cta: 'Continue' },
  { title: 'Experience and equipment', body: (a, set) => <Experience a={a} set={set} />, cta: 'Continue' },
  { title: 'When can you train?', body: (a, set) => <Schedule a={a} set={set} />, cta: 'Continue', skippable: true, isReady: (a) => a.days.length > 0 },
  { title: 'Focus areas and limits', hint: 'Tap the body. Mark what you want to grow, and anything sore or injured.', body: (a, set) => <Limits a={a} set={set} />, cta: 'Continue', skippable: true },
  { title: 'Food style', hint: 'Optional. You can change this any time.', body: (a, set) => <Food a={a} set={set} />, cta: 'Continue', skippable: true },
  { title: 'Connect your devices', hint: 'Optional. Steps and sleep fill in by themselves.', body: (a, set) => <Devices a={a} set={set} />, cta: 'Continue', skippable: true },
  { title: 'Your 4-week plan is ready', body: (a) => <PlanReveal a={a} />, cta: 'Looks good' },
];

/** Onboarding as a small state machine: one step at a time, Back always works, it ends with a first win. */
export function Onboarding() {
  const { set: setApp, push } = useApp();
  const [i, setI] = useState(0);
  const [a, setA] = useState<Answers>(START_ANSWERS);
  const [firstWin, setFirstWin] = useState(false);
  const step = STEPS[i] ?? STEPS[0]!;
  const set = (p: Partial<Answers>) => setA((prev) => ({ ...prev, ...p }));
  const next = () => (i < STEPS.length - 1 ? setI(i + 1) : setFirstWin(true));
  const finish = (start: boolean) => {
    setApp({ stage: 'app', tab: 'today', stack: [], goal: a.goal || 'Get fit' });
    if (start) push({ name: 'player', starter: true });
  };

  if (firstWin) {
    return (
      <div className="flex h-full animate-rise flex-col px-6 pb-6">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <span className="flex size-28 items-center justify-center rounded-full bg-move-soft text-on-move-soft">
            <Icon name="bolt" size={56} fill />
          </span>
          <h1 className="mt-6 text-[28px] text-ink">Let's get your first win</h1>
          <p className="mt-2 max-w-xs text-ink-2">A 5-minute starter, right now. No equipment. You'll earn your first badge and day 1 of your streak.</p>
          <div className="mt-6 w-full rounded-lg border border-line-soft bg-surface p-4 text-start">
            <p className="text-sm font-semibold text-ink-3">Try Pro free for 7 days</p>
            <p className="mt-1 text-[15px] text-ink">The AI coach, photo meal logging and plans that adapt every week. Cancel any time.</p>
          </div>
        </div>
        <PrimaryButton label="Start 5-minute starter" icon="play_arrow" onClick={() => finish(true)} />
        <TextButton className="mt-2 w-full" onClick={() => finish(false)}>
          Maybe later, show me around
        </TextButton>
      </div>
    );
  }

  const ready = step.isReady ? step.isReady(a) : true;
  return (
    <div className="flex h-full flex-col">
      {i > 0 ? (
        <div className="flex shrink-0 items-center gap-2 px-3 pb-2">
          <IconButton icon="arrow_back" label="Back" onClick={() => setI(i - 1)} />
          <div className="flex-1 px-2">
            <Meter value={i / (STEPS.length - 1)} color="var(--c-brand)" label={`Step ${i} of ${STEPS.length - 1}`} />
          </div>
          {step.skippable ? (
            <TextButton onClick={next}>Skip</TextButton>
          ) : (
            <span className="w-16 text-end text-sm text-ink-3 tabular">
              {i}/{STEPS.length - 1}
            </span>
          )}
        </div>
      ) : null}
      <div key={i} className="no-scrollbar min-h-0 flex-1 animate-rise overflow-y-auto px-6 pb-4">
        {step.title ? <h1 className="mt-2 text-[26px] leading-tight text-ink">{step.title}</h1> : null}
        {step.hint ? <p className="mt-1 mb-5 text-ink-3">{step.hint}</p> : step.title ? <div className="mb-5" /> : null}
        {step.body(a, set)}
      </div>
      <div className="shrink-0 px-6 pt-2 pb-6">
        <PrimaryButton label={step.cta} onClick={next} disabled={!ready} />
        {i === 0 ? <GhostButton label="I already have an account" expand className="mt-3 border-transparent bg-transparent" onClick={() => finish(false)} /> : null}
      </div>
    </div>
  );
}
