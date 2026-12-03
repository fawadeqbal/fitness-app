import { useLocalSearchParams } from 'expo-router';

import { ExerciseScreen } from '@/features/library';

export default function ExerciseRoute() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  return <ExerciseScreen exerciseId={exerciseId} />;
}
