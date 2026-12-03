import { mealTypeForHour, type MealType } from '@fitness/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Card, Stack, Text, TextField } from '@fitness/ui';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { now } from '@/lib/clock';
import { localHour } from '@/lib/day';

const MAX_KCAL = 5000;
const MAX_NAME = 120;

const schema = z.object({
  name: z.string().trim().min(1).max(MAX_NAME),
  kcal: z.coerce.number<string>().int().min(1).max(MAX_KCAL),
});

interface QuickEntryFormProps {
  onAdd: (entry: { name: string; kcal: number; mealType: MealType }) => void;
}

/** For foods not in the list: a name and calories are enough. */
export function QuickEntryForm({ onAdd }: QuickEntryFormProps) {
  const { t } = useTranslation();
  const form = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', kcal: '' },
  });
  const submit = form.handleSubmit((values) => {
    onAdd({ ...values, mealType: mealTypeForHour(localHour(now())) });
    form.reset();
  });
  return (
    <Card variant="outlined">
      <Text variant="title" accessibilityRole="header">
        {t('eat.log.quickTitle')}
      </Text>
      <Stack gap="md">
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label={t('eat.log.quickName')}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              maxLength={MAX_NAME}
              error={fieldState.error ? t('eat.log.nameError') : undefined}
            />
          )}
        />
        <Controller
          control={form.control}
          name="kcal"
          render={({ field, fieldState }) => (
            <TextField
              label={t('eat.log.quickKcal')}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              keyboardType="number-pad"
              error={fieldState.error ? t('eat.log.kcalError') : undefined}
            />
          )}
        />
        <Button label={t('eat.log.quickAdd')} variant="secondary" onPress={() => void submit()} />
      </Stack>
    </Card>
  );
}
