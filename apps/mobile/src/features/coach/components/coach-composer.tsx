import { COACH_MESSAGE_MAX_CHARS } from '@fitness/api';
import { IconButton, Stack, TextField } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface CoachComposerProps {
  onSend: (text: string) => void;
  isSending: boolean;
  /** Without signal the draft can be typed but not sent. */
  isOffline?: boolean;
  error?: string | undefined;
}

/** Message field and send button, pinned in the thumb zone. Keeps the draft if sending fails. */
export function CoachComposer({ onSend, isSending, isOffline = false, error }: CoachComposerProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const canSend = draft.trim().length > 0 && !isSending && !isOffline;
  const send = () => {
    if (!canSend) return;
    onSend(draft);
    setDraft('');
  };
  return (
    <Stack direction="row" gap="sm" align="end">
      <Stack grow>
        <TextField
          label={t('coach.inputLabel')}
          isLabelHidden
          placeholder={t('coach.placeholder')}
          value={draft}
          onChangeText={setDraft}
          error={error}
          multiline
          numberOfLines={1}
          maxLength={COACH_MESSAGE_MAX_CHARS}
          returnKeyType="send"
          onSubmitEditing={send}
          testID="coach-input"
        />
      </Stack>
      <IconButton
        icon="send"
        accessibilityLabel={t('coach.send')}
        onPress={send}
        isDisabled={!canSend}
        isPrimary
      />
    </Stack>
  );
}
