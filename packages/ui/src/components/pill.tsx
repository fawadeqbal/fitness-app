import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text, type TextTone } from '../primitives/text';
import type { AppTheme } from '../tokens';

export type PillTone =
  | 'neutral'
  | 'surface'
  | 'brand'
  | 'move'
  | 'eat'
  | 'drink'
  | 'xp'
  | 'success'
  | 'warning'
  | 'danger';

export interface PillProps {
  tone?: PillTone;
  icon?: IconName;
  children: ReactNode;
}

const FOREGROUND: Readonly<Record<PillTone, TextTone & IconTone>> = {
  neutral: 'secondary',
  surface: 'secondary',
  brand: 'onBrandSoft',
  move: 'onMoveSoft',
  eat: 'onEatSoft',
  drink: 'onDrinkSoft',
  xp: 'onXpSoft',
  success: 'onEatSoft',
  warning: 'onXpSoft',
  danger: 'danger',
};

const background = (theme: AppTheme, tone: PillTone): string =>
  ({
    neutral: theme.color.bg.sunken,
    surface: theme.color.bg.surface,
    brand: theme.color.brand.soft,
    move: theme.color.accent.moveSoft,
    eat: theme.color.accent.eatSoft,
    drink: theme.color.accent.drinkSoft,
    xp: theme.color.accent.xpSoft,
    success: theme.color.status.successSoft,
    warning: theme.color.status.warningSoft,
    danger: theme.color.status.dangerSoft,
  })[tone];

/** Read-only label with a tone (streak, level, status). The words carry the meaning, never the colour alone. */
export function Pill({ tone = 'neutral', icon, children }: PillProps) {
  return (
    <View style={styles.pill(tone)}>
      {icon ? <Icon name={icon} size="sm" tone={FOREGROUND[tone]} isFilled /> : null}
      <Text variant="pill" tone={FOREGROUND[tone]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  pill: (tone: PillTone) => ({
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.space.xs,
    height: theme.size.control.pill,
    paddingHorizontal: theme.space.sm + theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: background(theme, tone),
  }),
}));
