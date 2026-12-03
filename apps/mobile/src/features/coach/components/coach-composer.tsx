import { COACH_MESSAGE_MAX_CHARS } from '@fitness/api';
import { Button, Stack, TextField } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface CoachComposerProps {
  onSend: (text: string) => void;
  isSending: boolean;
  error?: string | undefined;
}

/** Message field and send button, pinned in the thumb zone. Keeps the draft if sending fails. */
export function CoachComposer({ onSend, isSending, error }: CoachComposerProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const canSend = draft.trim().length > 0 && !isSending;
  const send = () => {
    if (!canSend) return;
    onSend(draft);
    setDraft('');
  };
  return (
    <Stack gap="sm">
      <TextField
        label={t('coach.inputLabel')}
        value={draft}
        onChangeText={setDraft}
        error={error}
        multiline
        maxLength={COACH_MESSAGE_MAX_CHARS}
        returnKeyType="send"
        onSubmitEditing={send}
        testID="coach-input"
      />
      <Button
        label={t('coach.send')}
        onPress={send}
        isDisabled={!canSend}
        isLoading={isSending}
        size="lg"
      />
    </Stack>
  );
}
