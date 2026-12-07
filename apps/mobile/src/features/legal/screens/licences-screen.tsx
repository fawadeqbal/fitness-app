import { FREE_BODY_MODEL } from '@fitness/body3d';
import { ListGroup, ListRow, Screen, SectionHeader, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { openLink } from '@/lib/open-link';

const CC_BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
const OFL_1_1 = 'https://openfontlicense.org/open-font-license-official-text/';

/**
 * Credits for what the app is built from. The 3D body's credit comes from the model itself, so
 * a new body brings its own credit line (CC BY-SA requires it wherever the body appears).
 */
export function LicencesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Screen title={t('legal.licences.title')} onBack={router.back} backLabel={t('common.back')}>
      <Text variant="body" tone="secondary">
        {t('legal.licences.intro')}
      </Text>
      <Stack gap="xs">
        <SectionHeader title={t('legal.licences.body')} />
        <ListGroup>
          <ListRow
            isFlat
            icon="body"
            title={FREE_BODY_MODEL.credit}
            subtitle={t('legal.licences.bodyNote')}
            accessibilityHint={t('legal.licences.openLicence')}
            onPress={() => openLink(CC_BY_SA_4)}
          />
        </ListGroup>
      </Stack>
      <Stack gap="xs">
        <SectionHeader title={t('legal.licences.fonts')} />
        <ListGroup>
          <ListRow
            isFlat
            icon="edit"
            title={t('legal.licences.fontsList')}
            subtitle={t('legal.licences.fontsNote')}
            accessibilityHint={t('legal.licences.openLicence')}
            onPress={() => openLink(OFL_1_1)}
          />
        </ListGroup>
      </Stack>
      <Stack gap="xs">
        <SectionHeader title={t('legal.licences.software')} />
        <ListGroup>
          <ListRow
            isFlat
            icon="library"
            title={t('legal.licences.softwareList')}
            subtitle={t('legal.licences.softwareNote')}
          />
        </ListGroup>
      </Stack>
    </Screen>
  );
}
