import { Text } from '@fitness/ui';
import { act, screen } from '@testing-library/react-native';

import { useSession, type AuthRepository, type AuthUser } from '@/features/auth';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { useRepositories, type Repositories } from '../repositories';

const ALI: AuthUser = { id: testUuid(1), email: 'ali@example.com' };
const SARA: AuthUser = { id: testUuid(2), email: 'sara@example.com' };

function RepositoryOwner({ owners }: { owners: Map<Repositories, string> }) {
  const repositories = useRepositories();
  return <Text>{`data of ${owners.get(repositories) ?? 'nobody'}`}</Text>;
}

/** Mirrors the root layout: signed-in screens only mount while someone is signed in. */
function Probe({ owners }: { owners: Map<Repositories, string> }) {
  const session = useSession();
  return session.status === 'signed_in' ? (
    <RepositoryOwner owners={owners} />
  ) : (
    <Text>signed out</Text>
  );
}

describe('per-user data scope', () => {
  it("gives each account its own repositories, so one person's log never shows under another", async () => {
    let notify: (user: AuthUser | null) => void = () => undefined;
    const auth: AuthRepository = {
      requiresSignIn: true,
      getUser: async () => ALI,
      onChange: (listener) => {
        notify = listener;
        return () => undefined;
      },
      sendCode: async () => undefined,
      verifyCode: async () => ALI,
      startAsGuest: jest.fn(async () => Promise.reject(new Error('not used'))),
      signOut: async () => undefined,
    };
    const owners = new Map<Repositories, string>();
    const createRepositories = jest.fn((userId: string) => {
      const repositories = createTestRepositories();
      owners.set(repositories, userId);
      return repositories;
    });

    await renderWithApp(<Probe owners={owners} />, undefined, { auth, createRepositories });
    expect(await screen.findByText(`data of ${ALI.id}`)).toBeOnTheScreen();

    await act(async () => notify(null));
    expect(screen.getByText('signed out')).toBeOnTheScreen();

    await act(async () => notify(SARA));
    expect(screen.getByText(`data of ${SARA.id}`)).toBeOnTheScreen();
    expect(createRepositories.mock.calls.map(([userId]) => userId)).toEqual([ALI.id, SARA.id]);
  });
});
