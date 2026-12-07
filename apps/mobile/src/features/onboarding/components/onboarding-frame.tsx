import { Button, IconButton, ProgressBar, Screen, Stack, Text } from '@fitness/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export interface OnboardingFrameProps {
  /** 1-based; 0 hides the top bar (the welcome step). */
  stepNumber: number;
  totalSteps: number;
  onBack?: (() => void) | undefined;
  onSkip?: (() => void) | undefined;
  title?: string | undefined;
  hint?: string | undefined;
  cta: {
    label: string;
    onPress: () => void;
    isDisabled?: boolean;
    isLoading?: boolean;
    /** `secondary` when the step's main action sits in its content (Connect), e.g. "Skip for now". */
    variant?: 'primary' | 'secondary';
  };
  secondary?: { label: string; onPress: () => void } | undefined;
  /** Shown above the button, e.g. why the button is disabled or a save error. */
  footerNote?: ReactNode;
  children: ReactNode;
}

/** One onboarding step: back, progress and skip on top; one primary action in the thumb zone. */
export function OnboardingFrame({
  stepNumber,
  totalSteps,
  onBack,
  onSkip,
  title,
  hint,
  cta,
  secondary,
  footerNote,
  children,
}: OnboardingFrameProps) {
  const { t } = useTranslation();
  const stepLabel = t('onboarding.step', { current: stepNumber, total: totalSteps });
  const topBar =
    stepNumber > 0 ? (
      <Stack direction="row" align="center" gap="sm" padding="md">
        {onBack ? (
          <IconButton icon="back" accessibilityLabel={t('common.back')} onPress={onBack} />
        ) : null}
        <Stack grow>
          <ProgressBar progress={stepNumber / totalSteps} accessibilityLabel={stepLabel} />
        </Stack>
        {onSkip ? (
          <Button label={t('onboarding.skip')} variant="ghost" size="sm" onPress={onSkip} />
        ) : (
          <Text variant="label" tone="tertiary">
            {`${stepNumber}/${totalSteps}`}
          </Text>
        )}
      </Stack>
    ) : undefined;
  return (
    <Screen
      layout="focused"
      {...(topBar ? { topBar } : {})}
      footer={
        <Stack gap="sm">
          {footerNote}
          <Button
            label={cta.label}
            variant={cta.variant ?? 'primary'}
            size="lg"
            onPress={cta.onPress}
            isDisabled={cta.isDisabled ?? false}
            isLoading={cta.isLoading ?? false}
            testID="onboarding-cta"
          />
          {secondary ? (
            <Button label={secondary.label} variant="ghost" onPress={secondary.onPress} />
          ) : null}
        </Stack>
      }
    >
      <Stack gap="lg" grow>
        {title ? (
          <Stack gap="xs">
            <Text variant="stepTitle" accessibilityRole="header">
              {title}
            </Text>
            {hint ? (
              <Text variant="body" tone="tertiary">
                {hint}
              </Text>
            ) : null}
          </Stack>
        ) : null}
        {children}
      </Stack>
    </Screen>
  );
}
