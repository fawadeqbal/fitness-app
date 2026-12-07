import type { Food, Locale } from '@fitness/core';
import { ErrorState, ListGroup, ListRow, SearchField, Skeleton, Stack, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useFoodSearch } from '../hooks/use-nutrition';

interface FoodPickerProps {
  locale: Locale;
  onPick: (food: Food) => void;
}

/** Search the food list; tapping a food picks it. */
export function FoodPicker({ locale, onPick }: FoodPickerProps) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const results = useFoodSearch(query, locale);
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  return (
    <Stack gap="sm">
      <SearchField
        label={t('eat.log.search')}
        placeholder={t('eat.log.searchHelper')}
        value={query}
        onChangeText={setQuery}
      />
      {results.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={3} /> : null}
      {results.data?.length === 0 ? (
        <Text variant="body" tone="secondary">
          {t('eat.log.noResults', { query })}
        </Text>
      ) : null}
      {results.data && results.data.length > 0 ? (
        <ListGroup>
          {results.data.map((food) => (
            <ListRow
              key={food.id}
              isFlat
              title={food.name[locale]}
              subtitle={t('eat.log.perServing', {
                kcal: format((food.per100g.kcal * food.servingG) / 100),
                grams: format(food.servingG),
              })}
              icon="eat"
              iconBadge="eat"
              isIconFilled
              onPress={() => onPick(food)}
            />
          ))}
        </ListGroup>
      ) : null}
      {results.isError ? (
        <ErrorState
          message={t('errors.unknown')}
          retryLabel={t('common.retry')}
          onRetry={() => void results.refetch()}
        />
      ) : null}
    </Stack>
  );
}
