import { useLocalSearchParams } from 'expo-router';

import { AddExerciseScreen } from '@/features/planner';

export default function AddExerciseRoute() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  return <AddExerciseScreen exerciseId={exerciseId} />;
}
