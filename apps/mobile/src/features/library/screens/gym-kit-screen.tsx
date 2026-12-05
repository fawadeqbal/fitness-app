import { GYM_KIT_CHOICES, type KitItem, type TrainingProfile } from '@fitness/core';
import { Button, EmptyState, ErrorState, Screen, Skeleton, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSaveTrainingProfile, useTrainingProfile } from '@/features/plan';

import { GymKitPicker } from '../components/gym-kit-picker';

/** Settings: tick what the gym has, so the library only shows moves the person can do there. */
export function GymKitScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useTrainingProfile();
  return (
    <Screen title={t('gymLibrary.kit.label')} onBack={router.back} backLabel={t('common.back')}>
      {profile.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {profile.isError ? (
        <ErrorState
          message={t('gymLibrary.kit.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void profile.refetch()}
        />
      ) : null}
      {profile.isSuccess && profile.data === null ? (
        <EmptyState
          icon="gym"
          title={t('gymLibrary.kit.noProfileTitle')}
          body={t('gymLibrary.kit.noProfileBody')}
          action={{
            label: t('gymLibrary.kit.noProfileAction'),
            onPress: () => router.push('/onboarding'),
          }}
        />
      ) : null}
      {profile.data ? <GymKitForm profile={profile.data} onSaved={router.back} /> : null}
    </Screen>
  );
}

function GymKitForm({ profile, onSaved }: { profile: TrainingProfile; onSaved: () => void }) {
  const { t } = useTranslation();
  const save = useSaveTrainingProfile();
  const [gymKit, setGymKit] = useState<KitItem[]>([...(profile.gymKit ?? GYM_KIT_CHOICES)]);
  return (
    <>
      <Text variant="title" accessibilityRole="header">
        {t('gymLibrary.kit.title')}
      </Text>
      <Text variant="callout" tone="tertiary">
        {t('gymLibrary.kit.hint')}
      </Text>
      <GymKitPicker value={gymKit} onChange={setGymKit} />
      {save.isError ? (
        <Text variant="label" tone="danger" accessibilityRole="alert">
          {t('gymLibrary.kit.saveError')}
        </Text>
      ) : null}
      <Button
        label={t('gymLibrary.kit.save')}
        isLoading={save.isPending}
        onPress={() => save.mutate({ ...profile, gymKit }, { onSuccess: onSaved })}
      />
    </>
  );
}
