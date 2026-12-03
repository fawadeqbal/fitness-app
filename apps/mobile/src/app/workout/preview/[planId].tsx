import { useLocalSearchParams } from 'expo-router';

import { WorkoutPreviewScreen } from '@/features/plan';

export default function WorkoutPreviewRoute() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  return <WorkoutPreviewScreen planId={planId} />;
}
