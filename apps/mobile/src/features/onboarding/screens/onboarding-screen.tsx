import { GYM_KIT_CHOICES, latestWeightKg, type TrainingProfile } from '@fitness/core';
import { ErrorState, Screen, Skeleton, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GymKitPicker } from '@/features/library';
import { useTrainingProfile } from '@/features/plan';
import { useWeights } from '@/features/progress';
import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';
import { useRepositories } from '@/providers/repositories';

import { AboutStep } from '../components/about-step';
import { DevicesStep } from '../components/devices-step';
import { ExperienceStep } from '../components/experience-step';
import { FirstWin } from '../components/first-win';
import { FoodStep } from '../components/food-step';
import { GoalStep } from '../components/goal-step';
import { LimitsStep } from '../components/limits-step';
import { OnboardingFrame } from '../components/onboarding-frame';
import { PlanReveal } from '../components/plan-reveal';
import { ScheduleStep } from '../components/schedule-step';
import { Welcome } from '../components/welcome';
import { useCompleteOnboarding } from '../hooks/use-complete-onboarding';
import { fromProfile, nameSchema, START_ANSWERS, toProfile, type Answers } from '../model/answers';

type StepId =
  | 'welcome'
  | 'goal'
  | 'about'
  | 'experience'
  | 'gym'
  | 'schedule'
  | 'limits'
  | 'food'
  | 'devices'
  | 'reveal';
const STEPS: readonly StepId[] = [
  'welcome',
  'goal',
  'about',
  'experience',
  'gym',
  'schedule',
  'limits',
  'food',
  'devices',
  'reveal',
];
/** Steps after Experience can be skipped (keeping the defaults): the coach asks later, in context. */
const SKIPPABLE: ReadonlySet<StepId> = new Set(['gym', 'schedule', 'limits', 'food', 'devices']);
/** The gym kit question only matters to people who train at a gym. */
const stepsFor = (answers: Answers): readonly StepId[] =>
  answers.place === 'home' ? STEPS.filter((step) => step !== 'gym') : STEPS;

const isReady = (step: StepId, answers: Answers): boolean => {
  if (step === 'goal') return answers.goal !== null;
  if (step === 'about') return nameSchema.safeParse(answers.name).success;
  if (step === 'schedule') return answers.trainingDays.length > 0;
  return true;
};

/**
 * Onboarding as a small state machine: one question per step, Back always works, and it ends
 * with the plan and a first win. With `mode="edit"` it reopens the saved answers.
 */
export function OnboardingScreen({ mode }: { mode: 'create' | 'edit' }) {
  const { t } = useTranslation();
  const profile = useTrainingProfile();
  const weights = useWeights();
  if (mode === 'edit' && (profile.isPending || weights.isPending)) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={6} />
      </Screen>
    );
  }
  if (mode === 'edit' && profile.isError) {
    return (
      <Screen>
        <ErrorState
          message={t('errors.unknown')}
          retryLabel={t('common.retry')}
          onRetry={() => void profile.refetch()}
        />
      </Screen>
    );
  }
  const existing = profile.data ?? null;
  const initial = existing
    ? fromProfile(existing, latestWeightKg(weights.data ?? []), now())
    : START_ANSWERS;
  return <OnboardingFlow mode={mode} existing={existing} initial={initial} />;
}

interface FlowProps {
  mode: 'create' | 'edit';
  existing: TrainingProfile | null;
  initial: Answers;
}

function OnboardingFlow({ mode, existing, initial }: FlowProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { userId } = useRepositories();
  const [answers, setAnswers] = useState<Answers>(initial);
  const [index, setIndex] = useState(mode === 'edit' ? 1 : 0);
  const [isFirstWin, setIsFirstWin] = useState(false);
  const complete = useCompleteOnboarding(existing);
  const update = (patch: Partial<Answers>) => setAnswers((prev) => ({ ...prev, ...patch }));
  const steps = stepsFor(answers);
  const lastStep = steps.length - 1;
  const step = steps[index] ?? 'welcome';

  if (isFirstWin) {
    return (
      <FirstWin
        onStart={() =>
          router.replace({ pathname: '/workout/[planId]', params: { planId: 'starter' } })
        }
        onLater={() => router.replace('/')}
      />
    );
  }

  const at = now();
  const today = localIsoDate(at);
  const previewProfile = toProfile(answers, { userId, today, now: at, existing });
  const next = () => setIndex((current) => Math.min(lastStep, current + 1));
  /** Skipping keeps the defaults, so a plan never ends up with no training days. */
  const skip = () => {
    if (answers.trainingDays.length === 0)
      update({ trainingDays: [...START_ANSWERS.trainingDays] });
    next();
  };
  const back = () => (index <= (mode === 'edit' ? 1 : 0) ? router.back() : setIndex(index - 1));
  const finish = () =>
    complete.mutate(answers, {
      onSuccess: () => (mode === 'edit' ? router.back() : setIsFirstWin(true)),
    });

  const frame = {
    stepNumber: index,
    totalSteps: lastStep,
    onBack: index > 0 ? back : undefined,
    onSkip: SKIPPABLE.has(step) ? skip : undefined,
  };
  const cta = {
    label: t('onboarding.continue'),
    onPress: next,
    isDisabled: !isReady(step, answers),
  };

  switch (step) {
    case 'welcome':
      return (
        <OnboardingFrame {...frame} cta={{ label: t('onboarding.welcome.cta'), onPress: next }}>
          <Welcome />
        </OnboardingFrame>
      );
    case 'goal':
      return (
        <OnboardingFrame
          {...frame}
          title={t('onboarding.goal.title')}
          hint={t('onboarding.goal.hint')}
          cta={cta}
        >
          <GoalStep value={answers.goal} onChange={(goal) => update({ goal })} />
        </OnboardingFrame>
      );
    case 'about':
      return (
        <OnboardingFrame
          {...frame}
          title={t('onboarding.about.title')}
          hint={t('onboarding.about.hint')}
          cta={cta}
        >
          <AboutStep answers={answers} onChange={update} />
        </OnboardingFrame>
      );
    case 'experience':
      return (
        <OnboardingFrame {...frame} title={t('onboarding.experience.title')} cta={cta}>
          <ExperienceStep answers={answers} onChange={update} />
        </OnboardingFrame>
      );
    case 'gym':
      return (
        <OnboardingFrame
          {...frame}
          title={t('gymLibrary.kit.title')}
          hint={t('gymLibrary.kit.hint')}
          cta={{
            ...cta,
            // Continuing without changes means "my gym has all of it", said out loud.
            onPress: () => {
              update({ gymKit: answers.gymKit ?? [...GYM_KIT_CHOICES] });
              next();
            },
          }}
        >
          <GymKitPicker
            value={answers.gymKit ?? GYM_KIT_CHOICES}
            onChange={(gymKit) => update({ gymKit })}
          />
        </OnboardingFrame>
      );
    case 'schedule':
      return (
        <OnboardingFrame {...frame} title={t('onboarding.schedule.title')} cta={cta}>
          <ScheduleStep answers={answers} onChange={update} />
        </OnboardingFrame>
      );
    case 'limits':
      return (
        <OnboardingFrame
          {...frame}
          title={t('onboarding.limits.title')}
          hint={t('onboarding.limits.hint')}
          cta={cta}
        >
          <LimitsStep answers={answers} onChange={update} />
        </OnboardingFrame>
      );
    case 'food':
      return (
        <OnboardingFrame
          {...frame}
          title={t('onboarding.food.title')}
          hint={t('onboarding.food.hint')}
          cta={cta}
        >
          <FoodStep answers={answers} onChange={update} />
        </OnboardingFrame>
      );
    case 'devices':
      return (
        <OnboardingFrame
          {...frame}
          title={t('onboarding.devices.title')}
          hint={t('onboarding.devices.hint')}
          cta={cta}
        >
          <DevicesStep answers={answers} onChange={update} />
        </OnboardingFrame>
      );
    case 'reveal':
      return (
        <OnboardingFrame
          {...frame}
          title={t('onboarding.reveal.title')}
          cta={{
            label: mode === 'edit' ? t('onboarding.edit.save') : t('onboarding.reveal.cta'),
            onPress: finish,
            isLoading: complete.isPending,
          }}
          footerNote={
            complete.isError ? (
              <Text variant="label" tone="danger" accessibilityRole="alert">
                {t('onboarding.reveal.saveError')}
              </Text>
            ) : null
          }
        >
          <PlanReveal answers={answers} profile={previewProfile} today={today} />
        </OnboardingFrame>
      );
  }
}
