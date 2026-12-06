import { useLocalSearchParams } from 'expo-router';

import { WorkoutEditorScreen } from '@/features/planner';

export default function PlannedWorkoutRoute() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  return <WorkoutEditorScreen entryId={entryId} />;
}
