import { BottomSheet, ListRow } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import type { SheetAction } from '../hooks/use-item-menu';

interface ActionsSheetProps {
  title: string | null;
  actions: readonly SheetAction[];
  onClose: () => void;
}

/** An iPhone-style action sheet: one row per action, the destructive one last and in red. */
export function ActionsSheet({ title, actions, onClose }: ActionsSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      isOpen={title !== null}
      title={title ?? ''}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      {actions.map((action) => (
        <ListRow
          key={action.key}
          title={action.label}
          icon={action.icon}
          {...(action.isDestructive ? { isDestructive: true } : {})}
          testID={`action-${action.key}`}
          onPress={() => {
            onClose();
            action.onPress();
          }}
        />
      ))}
    </BottomSheet>
  );
}
