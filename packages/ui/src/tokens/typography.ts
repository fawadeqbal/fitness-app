/**
 * Type scale. Feature code picks a named style (`variant="title"`), never a size.
 *
 * Fonts (loaded with expo-font in the app shell):
 * - Display: Plus Jakarta Sans (friendly, rounded geometric) for display, headline, title.
 * - Text: Inter for body, labels and all numbers (tabular figures, so timers do not jitter).
 * - Urdu: Noto Nastaliq Urdu. Nastaliq needs a taller line box, so `scriptOverrides.ur`
 *   scales line height; layouts must use start/end, never left/right.
 */
export const fontFamily = {
  displayBold: 'PlusJakartaSans-Bold',
  displayExtraBold: 'PlusJakartaSans-ExtraBold',
  textRegular: 'Inter-Regular',
  textMedium: 'Inter-Medium',
  textSemiBold: 'Inter-SemiBold',
  textBold: 'Inter-Bold',
  urduRegular: 'NotoNastaliqUrdu-Regular',
  urduBold: 'NotoNastaliqUrdu-Bold',
} as const;

export type FontFamilyToken = keyof typeof fontFamily;

export interface TextStyleToken {
  fontFamily: FontFamilyToken;
  /** dp, at 100% system font scale. */
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  /** Cap passed to `maxFontSizeMultiplier`. Body text must reach 2x (WCAG 1.4.4). */
  maxScale: number;
  isTabular: boolean;
}

const style = (
  fontFamilyKey: FontFamilyToken,
  fontSize: number,
  lineHeight: number,
  options: Partial<Pick<TextStyleToken, 'letterSpacing' | 'maxScale' | 'isTabular'>> = {},
): TextStyleToken => ({
  fontFamily: fontFamilyKey,
  fontSize,
  lineHeight,
  letterSpacing: options.letterSpacing ?? 0,
  maxScale: options.maxScale ?? 2,
  isTabular: options.isTabular ?? false,
});

export const textStyles = {
  display: style('displayExtraBold', 32, 40, { letterSpacing: -0.5, maxScale: 1.5 }),
  /** Big friendly hello on full-screen moments (onboarding welcome). */
  displaySoft: style('displayBold', 32, 40, { maxScale: 1.5 }),
  /** Tab screen titles. */
  headline: style('displayBold', 28, 35, { letterSpacing: -0.25, maxScale: 1.75 }),
  /** One-question-per-screen flow titles (onboarding steps). */
  stepTitle: style('displayBold', 26, 32, { maxScale: 1.75 }),
  /** Hero card titles (today's workout). */
  titleLarge: style('displayBold', 24, 32, { letterSpacing: -0.25 }),
  /** Card and section titles. */
  title: style('displayBold', 18, 28),
  /** Choice tile titles (goal picker). */
  tileTitle: style('displayBold', 17, 22),
  bodyLarge: style('textRegular', 18, 26),
  bodyLargeStrong: style('textSemiBold', 18, 26),
  body: style('textRegular', 16, 24),
  bodyMedium: style('textMedium', 16, 24),
  bodyStrong: style('textSemiBold', 16, 24),
  /** List rows and secondary copy. */
  callout: style('textRegular', 15, 22),
  calloutStrong: style('textSemiBold', 15, 22),
  label: style('textMedium', 14, 20),
  labelStrong: style('textSemiBold', 14, 20),
  caption: style('textMedium', 12, 16),
  captionStrong: style('textSemiBold', 12, 16),
  /** Notes under a tile title. */
  footnote: style('textRegular', 13, 18),
  /** Small bold tile labels (equipment). */
  footnoteStrong: style('textSemiBold', 13, 18),
  /** Tone pills and tags. */
  pill: style('textSemiBold', 13, 18),
  /** The one hero number on a card (calories left). */
  numericHero: style('displayExtraBold', 40, 44, {
    letterSpacing: -0.5,
    maxScale: 1.5,
    isTabular: true,
  }),
  /** A live value beside its control (slider readouts). */
  numericDisplay: style('displayExtraBold', 24, 30, { maxScale: 1.5, isTabular: true }),
  /** Inline stats beside a ring or in a list. */
  numericS: style('textBold', 15, 22, { isTabular: true }),
  /** Inline stats: reps, kg, kcal. */
  numericM: style('textBold', 24, 28, { isTabular: true }),
  /** Workout player weight and reps (rulebook: 32 pt or more). */
  numericL: style('textBold', 40, 44, { letterSpacing: -0.5, maxScale: 1.5, isTabular: true }),
  /** Rest timer and countdown, readable at arm's length. Already huge, so it scales less. */
  numericXL: style('textBold', 72, 76, { letterSpacing: -1.5, maxScale: 1.25, isTabular: true }),
} as const;

export type TextVariant = keyof typeof textStyles;

/** Per-script adjustments applied by the `Text` primitive from the active locale. */
export const scriptOverrides = {
  ur: {
    regular: 'urduRegular',
    bold: 'urduBold',
    /** Nastaliq ascenders and descenders clip at Latin line heights. */
    lineHeightScale: 1.6,
    letterSpacing: 0,
  },
} as const satisfies Record<
  string,
  {
    regular: FontFamilyToken;
    bold: FontFamilyToken;
    lineHeightScale: number;
    letterSpacing: number;
  }
>;
