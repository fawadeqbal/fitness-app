import type { Quest, QuestId } from '@fitness/core';
import { ListGroup, ListRow, Pill, SectionHeader, Stack } from '@fitness/ui';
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
      <ListGroup>
        {quests.map((quest) => (
          <ListRow
            key={quest.id}
            isFlat
            title={t(`todayExtras.quests.${quest.id}`)}
            subtitle={quest.isDone ? t('todayExtras.quests.done') : t('todayExtras.quests.notDone')}
            icon={quest.isDone ? 'checkCircle' : 'goal'}
            iconTone={quest.isDone ? 'success' : 'tertiary'}
            isIconFilled={quest.isDone}
            trailing={<Pill tone="xp">{t('todayExtras.quests.xp', { xp: quest.xp })}</Pill>}
            {...(quest.isDone ? {} : { onPress: () => onOpen(quest.id) })}
            testID={`quest-${quest.id}`}
          />
        ))}
      </ListGroup>
    </Stack>
  );
}
