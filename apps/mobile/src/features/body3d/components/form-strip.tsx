import type { FormMistakeId } from '@fitness/body3d';
import { Chip, Stack, Text } from '@fitness/ui';
import { ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

interface FormStripProps {
  /** The mistakes the current move can act out. */
  mistakes: readonly FormMistakeId[];
  /** The one shown, or null for good form. */
  value: FormMistakeId | null;
  onChange: (mistake: FormMistakeId | null) => void;
}

/**
 * Good form, then each common mistake: picking one makes the 3D body do the move that way, so
 * the person can compare the two. The line under it says in words which one is showing.
 */
export function FormStrip({ mistakes, value, onChange }: FormStripProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="xs">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityLabel={t('body3d.form.label')}
      >
        <Stack direction="row" gap="sm">
          <Chip
            label={t('body3d.form.good')}
            isSelected={value === null}
            onPress={() => onChange(null)}
            testID="form-good"
          />
          {mistakes.map((id) => (
            <Chip
              key={id}
              label={t(`body3d.form.mistakes.${id}`)}
              isSelected={value === id}
              onPress={() => onChange(id)}
              testID={`form-${id}`}
            />
          ))}
        </Stack>
      </ScrollView>
      <Text variant="label" tone="secondary" accessibilityLiveRegion="polite">
        {value
          ? t('body3d.form.showingMistake', { name: t(`body3d.form.mistakes.${value}`) })
          : t('body3d.form.showingGood')}
      </Text>
    </Stack>
  );
}
