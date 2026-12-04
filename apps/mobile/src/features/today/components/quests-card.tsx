import type { Quest, QuestId } from '@fitness/core';
import { QuestRow, SectionHeader, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface QuestsCardProps {
  quests: readonly Quest[];
  onOpen: (quest: QuestId) => void;
}

/** Small daily wins, derived from what was logged. Done ones show a tick and the word "Done". */
export function QuestsCard({ quests, onOpen }: QuestsCardProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="xs">
      <SectionHeader title={t('todayExtras.quests.title')} />
      <Stack gap="sm">
        {quests.map((quest) => (
          <QuestRow
            key={quest.id}
            title={t(`todayExtras.quests.${quest.id}`)}
            reward={t('todayExtras.quests.xp', { xp: quest.xp })}
            isDone={quest.isDone}
            stateLabel={
              quest.isDone ? t('todayExtras.quests.done') : t('todayExtras.quests.notDone')
            }
            {...(quest.isDone ? {} : { onPress: () => onOpen(quest.id) })}
            testID={`quest-${quest.id}`}
          />
        ))}
      </Stack>
    </Stack>
  );
}
