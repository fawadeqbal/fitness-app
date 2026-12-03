import {
  EXPERIENCE_LEVELS,
  OWNED_EQUIPMENT,
  TRAINING_PLACES,
  type OwnedEquipment,
} from '@fitness/core';
import { ChoiceTile, Segmented, Stack, Text, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { toggleEquipment, type Answers } from '../model/answers';

const KIT_ICON: Readonly<Record<OwnedEquipment, IconName>> = {
  none: 'body',
  dumbbells: 'train',
  bands: 'repeat',
  pullUpBar: 'tune',
  bench: 'scale',
  gym: 'dashboard',
};
const KIT_PER_ROW = 3;

interface ExperienceStepProps {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}

export function ExperienceStep({ answers, onChange }: ExperienceStepProps) {
  const { t } = useTranslation();
  const rows: OwnedEquipment[][] = [];
  for (let index = 0; index < OWNED_EQUIPMENT.length; index += KIT_PER_ROW) {
    rows.push(OWNED_EQUIPMENT.slice(index, index + KIT_PER_ROW));
  }
  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Text variant="bodyStrong">{t('onboarding.experience.level')}</Text>
        <Segmented
          label={t('onboarding.experience.level')}
          options={EXPERIENCE_LEVELS.map((level) => ({
            value: level,
            label: t(`onboarding.experience.levels.${level}`),
          }))}
          value={answers.experience}
          onChange={(experience) => onChange({ experience })}
        />
      </Stack>
      <Stack gap="sm">
        <Text variant="bodyStrong">{t('onboarding.experience.place')}</Text>
        <Segmented
          label={t('onboarding.experience.place')}
          options={TRAINING_PLACES.map((place) => ({
            value: place,
            label: t(`onboarding.experience.places.${place}`),
          }))}
          value={answers.place}
          onChange={(place) => onChange({ place })}
        />
      </Stack>
      <Stack gap="sm">
        <Text variant="bodyStrong">{t('onboarding.experience.equipment')}</Text>
        {rows.map((row) => (
          <Stack key={row.join()} direction="row" gap="sm">
            {row.map((kit) => (
              <Stack key={kit} grow>
                <ChoiceTile
                  title={t(`onboarding.experience.kit.${kit}`)}
                  icon={KIT_ICON[kit]}
                  role="checkbox"
                  layout="compact"
                  isSelected={answers.equipment.includes(kit)}
                  onPress={() => onChange({ equipment: toggleEquipment(answers.equipment, kit) })}
                  testID={`kit-${kit}`}
                />
              </Stack>
            ))}
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
