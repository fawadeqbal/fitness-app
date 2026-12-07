import type { ProGift } from '@fitness/api';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { useServices } from '@/providers/services';
import { Button, Muted, useToast } from '@/ui';

import { usePlanText } from '../hooks/use-plan-text';
import { useSetGiftEnded } from '../hooks/use-subscriptions';
import { isGiftLive } from '../plan-lines';
import styles from './billing.module.css';

/** Gifts given by staff, latest first. A running or queued gift can be ended, with undo. */
export function PlanGifts({ gifts }: { gifts: readonly ProGift[] }) {
  const { t } = useTranslation();
  const { clock } = useServices();
  const text = usePlanText();
  const toast = useToast();
  const setEnded = useSetGiftEnded();
  const nowMs = clock();

  const endGift = (gift: ProGift) =>
    setEnded.mutate(
      { giftId: gift.id, isEnded: true },
      {
        onSuccess: () =>
          toast({
            message: t('personPlan.giftEndedToast'),
            onUndo: () => setEnded.mutate({ giftId: gift.id, isEnded: false }),
          }),
      },
    );

  return (
    <div className={styles.group}>
      <h4 className={styles.groupTitle}>{t('personPlan.gifts')}</h4>
      {setEnded.error ? (
        <p role="alert" className={styles.error}>
          {t(asMessageKey(setEnded.error.messageKey))}
        </p>
      ) : null}
      {gifts.length === 0 ? (
        <Muted>{t('personPlan.noGifts')}</Muted>
      ) : (
        <ul className={styles.items}>
          {gifts.map((gift) => {
            const dates = { start: text.date(gift.startsAt), end: text.date(gift.endsAt) };
            return (
              <li key={gift.id} className={styles.item}>
                <div className={styles.itemTop}>
                  <span>{t('personPlan.giftDates', dates)}</span>
                  {isGiftLive(gift, nowMs) ? (
                    <Button
                      variant="ghost"
                      aria-label={t('personPlan.endGiftLabel', dates)}
                      onClick={() => endGift(gift)}
                      disabled={setEnded.isPending}
                    >
                      {t('personPlan.endGift')}
                    </Button>
                  ) : null}
                </div>
                <p className={styles.line}>{gift.reason}</p>
                {gift.grantedByEmail === null ? null : (
                  <p className={styles.line}>
                    {t('personPlan.giftBy', { email: gift.grantedByEmail })}
                  </p>
                )}
                {gift.endedEarlyAt === null ? null : (
                  <p className={styles.line}>
                    {t('personPlan.giftEndedEarly', { date: text.date(gift.endedEarlyAt) })}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
