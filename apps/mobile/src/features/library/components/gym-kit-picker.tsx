import { GYM_KIT_CHOICES, GYM_KIT_GROUPS, toggleGymKit, type KitItem } from '@fitness/core';
import { Button, Chip, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface GymKitPickerProps {
  /** What is ticked. */
  value: readonly KitItem[];
  onChange: (gymKit: KitItem[]) => void;
}

/** "What does your gym have?": kit in the groups people think in, ticked or not. */
export function GymKitPicker({ value, onChange }: GymKitPickerProps) {
  const { t } = useTranslation();
  const hasEverything = GYM_KIT_CHOICES.every((item) => value.includes(item));
  return (
    <Stack gap="lg">
      {GYM_KIT_GROUPS.map((group) => (
        <Stack key={group.id} gap="sm">
          <Stack gap="xxs">
            <Text variant="bodyStrong" accessibilityRole="header">
              {t(`gymLibrary.kit.groups.${group.id}`)}
            </Text>
            <Text variant="label" tone="tertiary">
              {t(`gymLibrary.kit.groupNotes.${group.id}`)}
            </Text>
          </Stack>
          <Stack direction="row" gap="sm" wrap>
            {group.kit.map((item) => (
              <Chip
                key={item}
                label={t(`library.terms.kit.${item}`)}
                isSelected={value.includes(item)}
                onPress={() => onChange(toggleGymKit(value, item))}
                testID={`gym-kit-${item}`}
              />
            ))}
          </Stack>
        </Stack>
      ))}
      {hasEverything ? null : (
        <Button
          label={t('gymLibrary.kit.tickAll')}
          variant="ghost"
          size="sm"
          onPress={() => onChange([...GYM_KIT_CHOICES])}
        />
      )}
    </Stack>
  );
}
