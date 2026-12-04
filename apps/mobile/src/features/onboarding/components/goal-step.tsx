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
  const pairs: FitnessGoal[][] = [];
  for (let index = 0; index < FITNESS_GOALS.length; index += 2) {
    pairs.push(FITNESS_GOALS.slice(index, index + 2));
  }
  return (
    <Stack gap="md" accessibilityRole="radiogroup" accessibilityLabel={t('onboarding.goal.title')}>
      {pairs.map((pair) => (
        <Stack key={pair.join()} direction="row" gap="md">
          {pair.map((goal) => (
            <Stack key={goal} isEqual>
              <ChoiceTile
                title={t(`onboarding.goal.options.${goal}.title`)}
                subtitle={t(`onboarding.goal.options.${goal}.note`)}
                icon={GOAL_ICON[goal]}
                isSelected={value === goal}
                onPress={() => onChange(goal)}
                layout={pair.length === 1 ? 'wide' : 'tile'}
                testID={`goal-${goal}`}
              />
            </Stack>
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
