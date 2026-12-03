import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { RingTone } from './progress-ring';

export interface ProgressBarProps {
  /** 0 to 1; values outside are clamped. */
  progress: number;
  tone?: RingTone;
  /** 6, 8 or 10 dp. */
  thickness?: 'sm' | 'md' | 'lg';
  /** The numbers in words, e.g. "Protein 80 of 128 grams". */
  accessibilityLabel: string;
}

const PERCENT = 100;
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** Linear progress. Always shown next to the numbers as text (never colour alone). */
export function ProgressBar({
  progress,
  tone = 'brand',
  thickness = 'md',
  accessibilityLabel,
}: ProgressBarProps) {
  const value = clamp01(progress);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: PERCENT, now: Math.round(value * PERCENT) }}
      style={styles.track(thickness)}
    >
      <View style={styles.fill(tone, value)} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  track: (thickness: NonNullable<ProgressBarProps['thickness']>) => ({
    height: theme.size.progressBar[thickness],
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.sunken,
    overflow: 'hidden',
  }),
  fill: (tone: RingTone, value: number) => ({
    height: '100%',
    width: `${value * PERCENT}%`,
    borderRadius: theme.radius.full,
    backgroundColor:
      tone === 'brand'
        ? theme.color.brand.solid
        : tone === 'success'
          ? theme.color.status.success
          : theme.color.accent[tone],
  }),
}));
