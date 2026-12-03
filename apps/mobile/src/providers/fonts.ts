import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  NotoNastaliqUrdu_400Regular,
  NotoNastaliqUrdu_700Bold,
} from '@expo-google-fonts/noto-nastaliq-urdu';
import {
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { fontFamily } from '@fitness/ui';
import { useFonts } from 'expo-font';

/** Loads the three families under the names the type tokens use. True once ready (or failed). */
export function useAppFonts(): boolean {
  const [isLoaded, error] = useFonts({
    [fontFamily.displayBold]: PlusJakartaSans_700Bold,
    [fontFamily.displayExtraBold]: PlusJakartaSans_800ExtraBold,
    [fontFamily.textRegular]: Inter_400Regular,
    [fontFamily.textMedium]: Inter_500Medium,
    [fontFamily.textSemiBold]: Inter_600SemiBold,
    [fontFamily.textBold]: Inter_700Bold,
    [fontFamily.urduRegular]: NotoNastaliqUrdu_400Regular,
    [fontFamily.urduBold]: NotoNastaliqUrdu_700Bold,
  });
  // A font failure falls back to system fonts rather than blocking the app.
  return isLoaded || error !== null;
}
