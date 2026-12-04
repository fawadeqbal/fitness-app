import { Redirect } from 'expo-router';

import { CoachScreen } from '@/features/coach';
import { FEATURES } from '@/lib/feature-flags';

/** Off until the coach's Edge Function is live (EXPO_PUBLIC_FEATURE_COACH=on). */
export default function CoachTab() {
  return FEATURES.isCoachOn ? <CoachScreen /> : <Redirect href="/" />;
}
