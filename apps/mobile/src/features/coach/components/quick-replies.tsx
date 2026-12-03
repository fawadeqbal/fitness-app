import { Button, Stack } from '@fitness/ui';
import { ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

const QUICK_REPLIES = ['tooHard', 'tooEasy', 'shortOnTime', 'sore', 'swap'] as const;

/** Tap-to-ask chips (product plan: quick-reply chips), so typing is the last resort. */
export function QuickReplies({ onPick }: { onPick: (text: string) => void }) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={t('coach.quickReplies.label')}
      keyboardShouldPersistTaps="handled"
    >
      <Stack direction="row" gap="sm">
        {QUICK_REPLIES.map((key) => {
          const text = t(`coach.quickReplies.${key}`);
          return (
            <Button
              key={key}
              label={text}
              variant="brandSoft"
              size="sm"
              onPress={() => onPick(text)}
            />
          );
        })}
      </Stack>
    </ScrollView>
  );
}
