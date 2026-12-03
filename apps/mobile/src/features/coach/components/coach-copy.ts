import type { CoachSafetyFlag, CoachTopic, PlanChange } from '@fitness/core';
import type { TFunction } from 'i18next';

/** Topic and flag ids are snake_case on the wire; i18n keys are camelCase. */
const TOPIC_KEY = {
  greeting: 'greeting',
  substitution: 'substitution',
  soreness: 'soreness',
  motivation: 'motivation',
  nutrition: 'nutrition',
  sleep: 'sleep',
  short_on_time: 'shortOnTime',
  too_easy: 'tooEasy',
  too_hard: 'tooHard',
  safety: 'safety',
  fallback: 'fallback',
} as const satisfies Record<CoachTopic, string>;

const FLAG_KEY = {
  chest_pain: 'chestPain',
  injury: 'injury',
  medical: 'medical',
  extreme_diet: 'extremeDiet',
  rapid_weight_loss: 'rapidWeightLoss',
} as const satisfies Record<CoachSafetyFlag, string>;

export const topicText = (t: TFunction, topic: CoachTopic) => t(`coach.topics.${TOPIC_KEY[topic]}`);

export const safetyText = (t: TFunction, flag: CoachSafetyFlag) =>
  t(`coach.safety.${FLAG_KEY[flag]}`);

export const planChangeTitle = (t: TFunction, change: PlanChange): string => {
  switch (change.kind) {
    case 'scale_volume':
      return t(change.setsDelta < 0 ? 'coach.proposal.scaleDown' : 'coach.proposal.scaleUp');
    case 'shorter_session':
      return t('coach.proposal.shorter', { count: change.maxExercises });
    case 'adjust_rest':
      return t('coach.proposal.rest', { seconds: change.restSec });
  }
};
