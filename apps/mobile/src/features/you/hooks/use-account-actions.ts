import { useMutation } from '@tanstack/react-query';

import { useSignOut } from '@/features/auth';
import { shareText } from '@/lib/share';
import { useRepositories } from '@/providers/repositories';

const ALL_TIME = 0;
const JSON_INDENT = 2;

/** Everything this person logged, as one JSON document (rulebook: data export). */
export function useExportData() {
  const repositories = useRepositories();
  return useMutation({
    mutationFn: async (title: string) => {
      const [
        profile,
        sessions,
        sets,
        meals,
        water,
        weights,
        goals,
        checkIns,
        planned,
        challengeJoins,
        serverCopy,
      ] = await Promise.all([
        repositories.trainingProfiles.list(),
        repositories.workoutLog.listSessionsSince(ALL_TIME),
        repositories.workoutLog.listSetsSince(ALL_TIME),
        repositories.meals.list(),
        repositories.water.list(),
        repositories.weights.list(),
        repositories.goals.list(),
        repositories.checkIns.list(),
        repositories.plannedEntries.list(),
        repositories.challengeJoins.list(),
        repositories.account.exportServerCopy(),
      ]);
      // The server keeps the whole coach chat; the phone only keeps the latest messages.
      const coachMessages = serverCopy?.coachMessages ?? (await repositories.coach.listMessages());
      const document = {
        exportedAt: new Date().toISOString(),
        units: { weight: 'kg', height: 'cm', water: 'ml', energy: 'kcal' },
        account: serverCopy?.profile ?? null,
        profile: profile[0] ?? null,
        goals: goals[0] ?? null,
        workouts: sessions.map((session) => ({
          ...session,
          sets: sets.filter((set) => set.sessionId === session.id),
        })),
        meals,
        water,
        weights,
        checkIns,
        planned,
        challengeJoins,
        coachMessages,
      };
      await shareText(title, JSON.stringify(document, null, JSON_INDENT));
    },
  });
}

/** Deletes the account on the server, erases this phone's copy, then signs out. */
export function useDeleteAccount() {
  const { account, eraseDeviceData } = useRepositories();
  const signOut = useSignOut();
  return useMutation({
    mutationFn: async () => {
      await account.deleteAccount();
      eraseDeviceData();
      await signOut.mutateAsync();
    },
  });
}
