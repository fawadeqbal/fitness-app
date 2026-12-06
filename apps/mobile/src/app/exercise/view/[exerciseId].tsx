import { useLocalSearchParams } from 'expo-router';

import { ExerciseViewerScreen } from '@/features/library';

export default function ExerciseViewerRoute() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  return <ExerciseViewerScreen exerciseId={exerciseId} />;
}
