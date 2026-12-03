import { useLocalSearchParams } from 'expo-router';

import { PlayerScreen } from '@/features/workout-player';

export default function WorkoutRoute() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  return <PlayerScreen planId={planId} />;
}
