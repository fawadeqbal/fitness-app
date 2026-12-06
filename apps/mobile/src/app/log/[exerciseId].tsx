import { useLocalSearchParams } from 'expo-router';

import { LogExerciseScreen } from '@/features/log';

export default function LogExerciseRoute() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  return <LogExerciseScreen exerciseId={exerciseId} />;
}
