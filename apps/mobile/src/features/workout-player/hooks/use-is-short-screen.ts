import { useWindowDimensions } from 'react-native';

/**
 * Below this window height (dp) the player leaves out the body figure, so the steppers, rest
 * ring and thumb-zone buttons all fit without scrolling (small and older phones).
 */
export const SHORT_SCREEN_DP = 720;

export const isShortScreen = (heightDp: number): boolean => heightDp < SHORT_SCREEN_DP;

export const useIsShortScreen = (): boolean => isShortScreen(useWindowDimensions().height);
