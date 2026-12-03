import { useLocalSearchParams } from 'expo-router';

import { OnboardingScreen } from '@/features/onboarding';

export default function OnboardingRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  return <OnboardingScreen mode={mode === 'edit' ? 'edit' : 'create'} />;
}
