import type { ReactNode } from 'react';
import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { fontFamily, textStyles, type AppTheme, type TextVariant } from '../tokens';

export type TextTone = keyof AppTheme['color']['text'] | 'brand' | 'danger' | 'success' | 'move';

export interface TextProps extends Pick<
  NativeTextProps,
  | 'accessibilityLabel'
  | 'accessibilityRole'
  | 'accessibilityLiveRegion'
  | 'numberOfLines'
  | 'testID'
> {
  variant?: TextVariant;
  tone?: TextTone;
  align?: 'start' | 'center' | 'end';
  children: ReactNode;
}

/** React Native mirrors left/right under RTL, so these behave as start/end. */
const ALIGN = { start: 'left', center: 'center', end: 'right' } as const;

/**
 * The only way feature code renders text. Picks the font, size and line height from the type
 * scale, caps font scaling per variant (body reaches 200%), and swaps to Nastaliq with a taller
 * line box in right-to-left Urdu. Numbers stay in Inter with tabular figures.
 */
export function Text({
  variant = 'body',
  tone = 'primary',
  align = 'start',
  children,
  ...rest
}: TextProps) {
  return (
    <NativeText
      {...rest}
      maxFontSizeMultiplier={textStyles[variant].maxScale}
      style={styles.text(variant, tone, align)}
    >
      {children}
    </NativeText>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  text: (variant: TextVariant, tone: TextTone, align: NonNullable<TextProps['align']>) => {
    const token = theme.font.text[variant];
    const urdu = theme.font.scripts.ur;
    const useUrdu = rt.rtl && !token.isTabular;
    const isBold = token.fontFamily !== 'textRegular';
    const family = useUrdu ? (isBold ? urdu.bold : urdu.regular) : token.fontFamily;
    return {
      // Read from the token module, not the theme: fonts do not change with the theme, and Unistyles'
      // web CSS-variable output drops theme-sourced font families.
      fontFamily: fontFamily[family],
      fontSize: token.fontSize,
      lineHeight: useUrdu ? token.lineHeight * urdu.lineHeightScale : token.lineHeight,
      letterSpacing: useUrdu ? urdu.letterSpacing : token.letterSpacing,
      ...(token.isTabular ? { fontVariant: ['tabular-nums'] as const } : {}),
      color: toneColor(theme, tone),
      textAlign: ALIGN[align],
    };
  },
}));

function toneColor(theme: AppTheme, tone: TextTone): string {
  switch (tone) {
    case 'brand':
      return theme.color.text.link;
    case 'danger':
      return theme.color.status.danger;
    case 'success':
      return theme.color.status.success;
    case 'move':
      return theme.color.accent.onMoveSoft;
    default:
      return theme.color.text[tone];
  }
}
