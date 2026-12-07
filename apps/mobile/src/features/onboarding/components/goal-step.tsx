import { FITNESS_GOALS, type FitnessGoal } from '@fitness/core';
import { ChoiceTile, Stack, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const GOAL_ICON: Readonly<Record<FitnessGoal, IconName>> = {
  loseFat: 'streak',
  buildMuscle: 'train',
  getFit: 'move',
  feelBetter: 'mindful',
  event: 'trophy',
};

interface GoalStepProps {
  value: FitnessGoal | null;
  onChange: (goal: FitnessGoal) => void;
}

/** One goal that shapes the plan, calories and the coach's advice. */
export function GoalStep({ value, onChange }: GoalStepProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="sm" accessibilityRole="radiogroup" accessibilityLabel={t('onboarding.goal.title')}>
      {FITNESS_GOALS.map((goal) => (
        <ChoiceTile
          key={goal}
          title={t(`onboarding.goal.options.${goal}.title`)}
          subtitle={t(`onboarding.goal.options.${goal}.note`)}
          icon={GOAL_ICON[goal]}
          isSelected={value === goal}
          onPress={() => onChange(goal)}
          layout="row"
          testID={`goal-${goal}`}
        />
      ))}
    </Stack>
  );
}
