import { COACH_STYLES, isPlanRenewing, type CoachStyle } from '@fitness/core';
import { SUPPORTED_LOCALES, type Locale } from '@fitness/i18n';
import {
  Dialog,
  ErrorState,
  ListGroup,
  ListRow,
  Screen,
  SectionHeader,
  Segmented,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuthRepository, useSession } from '@/features/auth';
import { OfflineNotice } from '@/features/offline';
import { useSaveTrainingProfile, useTrainingProfile } from '@/features/plan';
import { PlanRow, useEntitlements } from '@/features/pro';
import { useActivitySummary } from '@/features/progress';
import { saveLocale } from '@/lib/locale-preference';

import { AccountSection } from '../components/account-section';
import { LevelCard } from '../components/level-card';
import { StreakCard } from '../components/streak-card';
import { useDeleteAccount, useExportData } from '../hooks/use-account-actions';

/** You: level and avatar, streak, coach style, settings, and your data (export, delete). */
export function YouScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const session = useSession();
  const { requiresSignIn } = useAuthRepository();
  const summary = useActivitySummary();
  const profile = useTrainingProfile();
  const saveProfile = useSaveTrainingProfile();
  const exportData = useExportData();
  const deleteAccount = useDeleteAccount();
  const plan = useEntitlements();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const email = session.status === 'signed_in' ? session.user.email : null;
  const isGuest = session.status === 'signed_in' && session.user.isGuest === true;
  const name = profile.data?.displayName ?? email ?? t('account.deviceOnly');

  const setCoachStyle = (coachStyle: CoachStyle) =>
    profile.data && saveProfile.mutate({ ...profile.data, coachStyle });
  const setLanguage = (locale: Locale) => {
    saveLocale(locale);
    void i18n.changeLanguage(locale);
  };

  return (
    <Screen title={t('you.title')} onBack={router.back} backLabel={t('common.back')}>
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
          <LevelCard name={name} level={summary.level} />
          <StreakCard
            streak={summary.streak}
            weeks={summary.streakWeeks}
            dayStreak={summary.dayStreak}
            plannedPerWeek={summary.plannedPerWeek}
          />
        </>
      ) : null}
      <ListGroup>
        <PlanRow />
        <ListRow
          isFlat
          icon="challenge"
          title={t('you.challenges')}
          onPress={() => router.push('/challenges')}
        />
      </ListGroup>
      {profile.data ? (
        <Stack gap="xs">
          <SectionHeader title={t('you.coachStyle')} />
          <Segmented
            label={t('you.coachStyle')}
            options={COACH_STYLES.map((style) => ({
              value: style,
              label: t(`you.coachStyles.${style}`),
            }))}
            value={profile.data.coachStyle}
            onChange={setCoachStyle}
          />
        </Stack>
      ) : null}
      <Stack gap="xs">
        <SectionHeader title={t('you.settings')} />
        <ListGroup>
          <ListRow
            isFlat
            icon="edit"
            title={t('you.editPlan')}
            {...(profile.data
              ? {
                  value: t('you.editPlanValue', {
                    days: profile.data.trainingDays.length,
                    minutes: profile.data.sessionMinutes,
                  }),
                }
              : {})}
            onPress={() => router.push({ pathname: '/onboarding', params: { mode: 'edit' } })}
          />
          <ListRow
            isFlat
            icon="gym"
            title={t('gymLibrary.kit.label')}
            onPress={() => router.push('/gym-kit')}
          />
          <ListRow
            isFlat
            icon="goal"
            title={t('account.goals')}
            onPress={() => router.push('/eat/goals')}
          />
          <ListRow
            isFlat
            icon="reminder"
            title={t('account.reminders')}
            onPress={() => router.push('/reminders')}
          />
        </ListGroup>
        <Segmented
          label={t('you.language')}
          options={SUPPORTED_LOCALES.map((locale) => ({
            value: locale,
            label: t(`you.languages.${locale}`),
          }))}
          value={i18n.language as Locale}
          onChange={setLanguage}
        />
      </Stack>
      <Stack gap="xs">
        <SectionHeader title={t('you.privacy')} />
        <ListGroup>
          <ListRow
            isFlat
            icon="shield"
            title={t('legal.privacy.open')}
            onPress={() => router.push('/privacy')}
          />
          <ListRow
            isFlat
            icon="info"
            title={t('legal.licences.open')}
            onPress={() => router.push('/licences')}
          />
          <ListRow
            isFlat
            icon="download"
            title={t('you.export')}
            {...(exportData.isPending ? { value: t('you.exportPreparing') } : {})}
            onPress={() => !exportData.isPending && exportData.mutate(t('you.exportTitle'))}
          />
          {requiresSignIn ? (
            <ListRow
              isFlat
              isDestructive
              icon="delete"
              title={t('you.delete')}
              onPress={() => setIsConfirmingDelete(true)}
            />
          ) : null}
        </ListGroup>
        <OfflineNotice message={t('offline.account')} />
        {exportData.isError ? (
          <Text variant="label" tone="danger" accessibilityRole="alert">
            {t('you.exportError')}
          </Text>
        ) : null}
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
      </Stack>
      <AccountSection email={email} isGuest={isGuest} />
      <Dialog
        isOpen={isConfirmingDelete}
        title={t('you.deleteTitle')}
        body={t(isPlanRenewing(plan) ? 'pro.delete.bodyWithPlan' : 'you.deleteBody')}
        cancel={{ label: t('you.deleteKeep'), onPress: () => setIsConfirmingDelete(false) }}
        confirm={{
          label: t('you.deleteConfirm'),
          onPress: () => {
            setIsConfirmingDelete(false);
            deleteAccount.mutate();
          },
        }}
      />
    </Screen>
  );
}
