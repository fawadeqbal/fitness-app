import { Button, ShareCard, Stack, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { shareText } from '@/lib/share';

interface SharePanelProps {
  week: number;
  title: string;
  subtitle?: string | undefined;
  facts: readonly { icon: IconName; label: string }[];
  onClose: () => void;
}

/** The brag card and the system share sheet. Sharing is text only: no photos or health data leave. */
export function SharePanel({ week, title, subtitle, facts, onClose }: SharePanelProps) {
  const { t } = useTranslation();
  const onShare = () =>
    void shareText(
      t('share.title'),
      t('share.message', {
        title,
        subtitle: subtitle ?? '',
        summary: facts.map((fact) => fact.label).join(' · '),
      }),
    );
  return (
    <Stack gap="sm" testID="share-panel">
      <ShareCard
        eyebrow={t('share.eyebrow', { week })}
        title={title}
        subtitle={subtitle}
        facts={facts}
      />
      <Stack direction="row" gap="sm">
        <Stack grow>
          <Button label={t('share.close')} variant="secondary" onPress={onClose} />
        </Stack>
        <Stack grow>
          <Button label={t('share.share')} leadingIcon="send" onPress={onShare} />
        </Stack>
      </Stack>
    </Stack>
  );
}
