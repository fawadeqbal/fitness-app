import { useLocalSearchParams } from 'expo-router';

import { FinishScreen } from '@/features/workout-player';

export default function FinishRoute() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  return <FinishScreen sessionId={sessionId} />;
}
