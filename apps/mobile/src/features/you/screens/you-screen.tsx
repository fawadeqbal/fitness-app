import { isPlanRenewing } from '@fitness/core';
import { Dialog, ErrorState, MetricGrid, MetricTile, Screen, Skeleton, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuthRepository, useSession } from '@/features/auth';
import { OfflineNotice } from '@/features/offline';
import { useTrainingProfile } from '@/features/plan';
import { PlanRow, useEntitlements } from '@/features/pro';
import { useActivitySummary } from '@/features/progress';
import { useIsOnline } from '@/lib/query-network';

import { AccountSection } from '../components/account-section';
import { AppSection } from '../components/app-section';
import { ProfileCard } from '../components/profile-card';
import {
  PrivacySection,
  RemindersHealthSection,
  TrainingSection,
} from '../components/settings-sections';
import { StreakCard } from '../components/streak-card';
import { useDeleteAccount } from '../hooks/use-account-actions';

/**
 * You, top to bottom: who you are (level, streak), your plan, then settings grouped as Training,
 * Reminders and health, App, Privacy and data, and Account last. Only the stats wait on loading;
 * every setting works at once.
 */
export function YouScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const session = useSession();
  const { requiresSignIn } = useAuthRepository();
  const summary = useActivitySummary();
  const profile = useTrainingProfile();
  const deleteAccount = useDeleteAccount();
  const plan = useEntitlements();
  const isOnline = useIsOnline();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const email = session.status === 'signed_in' ? session.user.email : null;
  const isGuest = session.status === 'signed_in' && session.user.isGuest === true;
  const name = profile.data?.displayName ?? email ?? t('account.deviceOnly');
  // Only server work (sign out, delete) waits for signal.
  const hasServer = isOnline || !requiresSignIn;

  return (
    <Screen title={t('you.title')} onBack={router.back} backLabel={t('common.back')}>
      <OfflineNotice message={t('offline.account')} />
      {summary.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={6} /> : null}
      {summary.isError ? (
        <ErrorState
          message={t('progress.loadError')}
          retryLabel={t('common.retry')}
          onRetry={summary.refetch}
        />
      ) : null}
      {!summary.isPending && !summary.isError ? (
        <>
          <ProfileCard name={name} level={summary.level} isPro={plan.isPro} />
          <MetricGrid>
            <MetricTile
              icon="train"
              tone="brand"
              label={t('you.statWorkouts')}
              value={summary.workouts.toLocaleString(i18n.language)}
              caption={t('you.statAllTime')}
              testID="you-workouts"
            />
            <MetricTile
              icon="calendar"
              tone="move"
              label={t('you.statDays')}
              value={summary.dayStreak.days.toLocaleString(i18n.language)}
              caption={t('you.statDaysCaption')}
              testID="you-days"
            />
          </MetricGrid>
          <StreakCard
            streak={summary.streak}
            weeks={summary.streakWeeks}
            dayStreak={summary.dayStreak}
            plannedPerWeek={summary.plannedPerWeek}
          />
        </>
      ) : null}
      <PlanRow />
      <TrainingSection />
      <RemindersHealthSection />
      <AppSection />
      <PrivacySection />
      <AccountSection
        email={email}
        isGuest={isGuest}
        isOnline={hasServer}
        onDelete={() => setIsConfirmingDelete(true)}
      />
      {deleteAccount.isError ? (
        <Text variant="label" tone="danger" accessibilityRole="alert">
          {t('you.deleteError')}
        </Text>
      ) : null}
      {deleteAccount.data === 'cancel_in_store' ? (
        <Text variant="label" tone="danger" accessibilityRole="alert">
          {t('pro.delete.inStore')}
        </Text>
      ) : null}
      <Dialog
        isOpen={isConfirmingDelete}
        title={t('you.deleteTitle')}
        body={t(isPlanRenewing(plan) ? 'pro.delete.bodyWithPlan' : 'you.deleteBody')}
        cancel={{ label: t('you.deleteKeep'), onPress: () => setIsConfirmingDelete(false) }}
        confirm={{
          label: t('you.deleteConfirm'),
          isDestructive: true,
          onPress: () => {
            setIsConfirmingDelete(false);
            deleteAccount.mutate();
          },
        }}
      />
    </Screen>
  );
}
