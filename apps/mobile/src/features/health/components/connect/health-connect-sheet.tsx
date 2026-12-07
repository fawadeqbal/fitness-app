import { HEALTH_CATEGORIES } from '@fitness/core';
import { BottomSheet, Button } from '@fitness/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { HealthConnectFlow } from '../../hooks/use-health-connect-flow';
import { CategoryRow, PromiseNote, ShareRow } from './category-rows';

interface SheetContent {
  title: string;
  subtitle: string;
  body?: ReactNode;
  primary: { label: string; onPress: () => void; isLoading?: boolean };
  secondary?: { label: string; onPress: () => void; variant: 'ghost' | 'secondary' };
}

/** Picks the words and the two actions for where the flow is. */
function useSheetContent(flow: HealthConnectFlow, onDone: () => void): SheetContent {
  const { t } = useTranslation();
  const notNow = {
    label: t('health.connect.notNow'),
    onPress: flow.close,
    variant: 'ghost',
  } as const;
  if (flow.view.step === 'consent') {
    return {
      title: t('health.connect.sheetTitle'),
      subtitle: t('health.connect.sheetBody'),
      body: (
        <>
          {HEALTH_CATEGORIES.map((category) => (
            <CategoryRow key={category} category={category} />
          ))}
          <PromiseNote />
        </>
      ),
      primary: { label: t('health.connect.continue'), onPress: flow.ask, isLoading: flow.isAsking },
      secondary: notNow,
    };
  }
  const { outcome } = flow.view;
  if (outcome.kind === 'connected') {
    return {
      title: t('health.connect.connectedTitle'),
      subtitle: t('health.connect.connectedBody', {
        shared: outcome.shared,
        total: outcome.total,
      }),
      body: outcome.categories.map((share) => <ShareRow key={share.category} share={share} />),
      primary: { label: t('health.connect.done'), onPress: onDone },
      ...(outcome.shared < outcome.total
        ? {
            secondary: {
              label: t('health.connect.shareMore'),
              onPress: flow.ask,
              variant: 'ghost',
            },
          }
        : {}),
    };
  }
  if (outcome.kind === 'nothingShared') {
    return {
      title: t('health.connect.noneTitle'),
      subtitle: t('health.connect.noneBody'),
      primary: { label: t('health.connect.done'), onPress: flow.close },
      secondary: {
        label: t('health.connect.openSettings'),
        onPress: flow.openSettings,
        variant: 'secondary',
      },
    };
  }
  return {
    title: t('health.connect.errorTitle'),
    subtitle: t('health.connect.errorBody'),
    primary: { label: t('health.connect.tryAgain'), onPress: flow.ask, isLoading: flow.isAsking },
    secondary: notNow,
  };
}

interface HealthConnectSheetProps {
  flow: HealthConnectFlow;
  /** After "Done" on a connection: Onboarding moves on; Today and Progress just close. */
  onConnected?: () => void;
}

/**
 * Consent first, then the result: connected (by category), nothing shared, or couldn't open.
 * The same sheet on every entry point; only where Done lands changes.
 */
export function HealthConnectSheet({ flow, onConnected }: HealthConnectSheetProps) {
  const { t } = useTranslation();
  const done = () => {
    flow.close();
    onConnected?.();
  };
  const content = useSheetContent(flow, done);
  return (
    <BottomSheet
      isOpen={flow.isOpen}
      title={content.title}
      subtitle={content.subtitle}
      closeLabel={t('common.close')}
      onClose={flow.close}
      footer={
        <>
          <Button
            label={content.primary.label}
            size="lg"
            onPress={content.primary.onPress}
            isLoading={content.primary.isLoading ?? false}
          />
          {content.secondary ? (
            <Button
              label={content.secondary.label}
              variant={content.secondary.variant}
              size={content.secondary.variant === 'secondary' ? 'lg' : 'md'}
              isLoading={content.secondary.onPress === flow.ask && flow.isAsking}
              onPress={content.secondary.onPress}
            />
          ) : null}
        </>
      }
      testID="health-connect-sheet"
    >
      {content.body}
    </BottomSheet>
  );
}
