import type { ReactNode } from 'react';
import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { fontFamily, textStyles, type AppTheme, type TextVariant } from '../tokens';
import { scriptOverrides } from '../tokens/typography';

export type TextTone =
  | keyof AppTheme['color']['text']
  | 'brand'
  | 'danger'
  | 'onDanger'
  | 'success'
  | 'warning'
  | 'move'
  | 'eat'
  | 'drink'
  | 'onBrandSoft'
  | 'onMoveSoft'
  | 'onEatSoft'
  | 'onDrinkSoft'
  | 'onXpSoft'
  /** On the fixed violet of the logo and launch splash. */
  | 'onBrandField'
  /** Violet on the white button inside a spotlight card. */
  | 'spotlight';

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
  /**
   * One line that shrinks to fit its box (down to `FIT_MIN_SCALE`) instead of being cut off:
   * big numbers in tiles and rings on narrow phones or with large system fonts.
   */
  isFit?: boolean;
  children: ReactNode;
}

/** The smallest a fitted line may shrink to, as a share of its token size. */
export const FIT_MIN_SCALE = 0.6;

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
  isFit = false,
  children,
  ...rest
}: TextProps) {
  const { rt } = useUnistyles();
  return (
    <NativeText
      {...rest}
      {...(isFit
        ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: FIT_MIN_SCALE }
        : {})}
      maxFontSizeMultiplier={textStyles[variant].maxScale}
      // The font family goes inline: Unistyles' web output drops fontFamily from its classes.
      style={[styles.text(variant, tone, align), { fontFamily: familyFor(variant, rt.rtl) }]}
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
    return {
      fontSize: token.fontSize,
      lineHeight: useUrdu ? token.lineHeight * urdu.lineHeightScale : token.lineHeight,
      letterSpacing: useUrdu ? urdu.letterSpacing : token.letterSpacing,
      ...(token.isTabular ? { fontVariant: ['tabular-nums'] as const } : {}),
      color: toneColor(theme, tone),
      textAlign: ALIGN[align],
    };
  },
}));

/** Read from the token module, not the theme: fonts do not change with the theme. */
function familyFor(variant: TextVariant, isRtl: boolean): string {
  const token = textStyles[variant];
  if (!isRtl || token.isTabular) return fontFamily[token.fontFamily];
  const urdu = scriptOverrides.ur;
  return fontFamily[token.fontFamily === 'textRegular' ? urdu.regular : urdu.bold];
}

function toneColor(theme: AppTheme, tone: TextTone): string {
  switch (tone) {
    case 'brand':
      return theme.color.text.link;
    case 'danger':
      return theme.color.status.danger;
    case 'success':
      return theme.color.status.success;
    case 'onDanger':
      return theme.color.status.onDanger;
    case 'warning':
      return theme.color.status.warning;
    case 'move':
      return theme.color.accent.move;
    case 'onMoveSoft':
      return theme.color.accent.onMoveSoft;
    case 'eat':
      return theme.color.accent.eat;
    case 'drink':
      return theme.color.accent.drink;
    case 'onBrandSoft':
      return theme.color.brand.onSoft;
    case 'onBrandField':
      return theme.color.brandMark.onField;
    case 'spotlight':
      return theme.color.spotlight.solid;
    case 'onEatSoft':
      return theme.color.accent.onEatSoft;
    case 'onDrinkSoft':
      return theme.color.accent.onDrinkSoft;
    case 'onXpSoft':
      return theme.color.accent.onXpSoft;
    default:
      return theme.color.text[tone];
  }
}
