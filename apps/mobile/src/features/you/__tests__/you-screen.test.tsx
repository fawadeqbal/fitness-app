import { appError } from '@fitness/core';
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { useSession, useSessionStore, type AuthRepository, type AuthUser } from '@/features/auth';
import type { DeleteAccountResult } from '@/lib/account';
import { createFakePro, proPlanWith } from '@/test-utils/fake-pro';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { AccountSection } from '../components/account-section';
import { ExportScreen } from '../screens/export-screen';
import { YouScreen } from '../screens/you-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
const mockShare = jest.fn<Promise<void>, [string, string]>(async () => undefined);
jest.mock('@/lib/share', () => ({
  shareText: (title: string, message: string) => mockShare(title, message),
}));

const USER: AuthUser = { id: testUuid(7), email: 'sara@example.com' };

function fakeAuth(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    requiresSignIn: true,
    getUser: jest.fn(async () => USER),
    onChange: jest.fn(() => () => undefined),
    sendCode: jest.fn(async () => undefined),
    verifyCode: jest.fn(async () => USER),
    startAsGuest: jest.fn(async () => Promise.reject(new Error('not used'))),
    signOut: jest.fn(async () => undefined),
    ...overrides,
  };
}

/** Signed-in screens only render once the session is restored, as behind the navigator. */
function SignedInYou() {
  return useSession().status === 'signed_in' ? <YouScreen /> : null;
}

beforeEach(() => {
  mockPush.mockClear();
  mockShare.mockClear();
});

describe('You', () => {
  it('shows level, streak weeks and settings in prototype mode, with no sign-out or delete', async () => {
    await renderWithApp(<YouScreen />);
    expect(await screen.findByText(/^Level 1 · /)).toBeOnTheScreen();
    expect(screen.getByText('0-week streak')).toBeOnTheScreen();
    expect(screen.getByLabelText('Workouts, 0, All time')).toBeOnTheScreen();
    expect(screen.getByLabelText('Days in a row, 0, Training days')).toBeOnTheScreen();
    expect(screen.getByLabelText(/This week: 0 of 3 sessions, not kept/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Delete account/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Your plan/ })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /^Download my data/ }));
    expect(mockPush).toHaveBeenCalledWith('/export');
    await fireEvent.press(screen.getByRole('button', { name: /Edit your plan/ }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/onboarding', params: { mode: 'edit' } });
  });

  it('points a Free person to Pro once the paywall is on', async () => {
    await renderWithApp(<YouScreen />, createTestRepositories({ pro: createFakePro() }));
    // Free gets a kind pointer to Pro instead of a plan row.
    expect(await screen.findByText(/The core app stays free/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'See Pro' }));
    expect(mockPush).toHaveBeenCalledWith('/pro');
  });

  it('exports everything logged as one JSON document', async () => {
    const repositories = createTestRepositories();
    await repositories.weights.save({ id: testUuid(1), measuredAt: Date.now(), weightKg: 72.5 });
    await renderWithApp(<ExportScreen />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Prepare my file' }));
    await waitFor(() => expect(mockShare).toHaveBeenCalledTimes(1));
    const [title, message] = mockShare.mock.calls[0] ?? [];
    expect(title).toBe('My fitness data');
    expect(JSON.parse(message ?? '{}')).toMatchObject({
      weights: [{ weightKg: 72.5 }],
      workouts: [],
      units: { weight: 'kg' },
      // Nothing lives on a server in this mode, so there is no plan to export.
      plan: null,
    });
  });

  it('adds the server-only profile, the whole coach chat and the Pro plan when signed in', async () => {
    const plan = {
      subscriptions: [{ planId: 'pro_yearly', state: 'active', willRenew: true }],
      gifts: [{ startsAt: '2026-11-01T00:00:00Z', endsAt: '2026-12-01T00:00:00Z' }],
    };
    const repositories = createTestRepositories({
      account: {
        deleteAccount: jest.fn(async () => 'deleted' as const),
        exportServerCopy: async () => ({
          profile: { display_name: 'Sara' },
          coachMessages: [{ role: 'user', content: 'Hi coach' }],
          plan,
        }),
      },
    });
    await renderWithApp(<ExportScreen />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Prepare my file' }));
    await waitFor(() => expect(mockShare).toHaveBeenCalledTimes(1));
    expect(JSON.parse(mockShare.mock.calls[0]?.[1] ?? '{}')).toMatchObject({
      account: { display_name: 'Sara' },
      coachMessages: [{ content: 'Hi coach' }],
      challengeJoins: [],
      plan,
    });
  });

  it('deletes the account only after confirming, then signs out', async () => {
    const auth = fakeAuth();
    const deleteAccount = jest.fn(async () => 'deleted' as const);
    const eraseDeviceData = jest.fn();
    const repositories = createTestRepositories({
      account: { deleteAccount, exportServerCopy: async () => null },
      eraseDeviceData,
    });
    await renderWithApp(<SignedInYou />, repositories, { auth });
    await fireEvent.press(await screen.findByRole('button', { name: /^Delete account/ }));
    expect(screen.getByText('Delete your account?')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Keep my account' }));
    expect(deleteAccount).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: /^Delete account/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Delete everything' }));
    await waitFor(() => expect(auth.signOut).toHaveBeenCalled());
    expect(deleteAccount).toHaveBeenCalledTimes(1);
    expect(eraseDeviceData).toHaveBeenCalledTimes(1);
  });

  it('keeps the person signed in and says so when deleting fails', async () => {
    const auth = fakeAuth();
    const repositories = createTestRepositories({
      account: {
        deleteAccount: jest.fn(async () => Promise.reject(appError('network'))),
        exportServerCopy: async () => null,
      },
    });
    await renderWithApp(<SignedInYou />, repositories, { auth });
    await fireEvent.press(await screen.findByRole('button', { name: /^Delete account/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Delete everything' }));
    expect(
      await screen.findByText(
        "We couldn't delete your account. Check your connection and try again.",
      ),
    ).toBeOnTheScreen();
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});

describe('deleting with a Pro plan', () => {
  it('says the plan stops, stops it, then deletes', async () => {
    const auth = fakeAuth();
    const deleteAccount = jest
      .fn<Promise<DeleteAccountResult>, []>()
      .mockResolvedValueOnce('plan_renews')
      .mockResolvedValueOnce('deleted');
    const pro = createFakePro({ plan: proPlanWith() });
    const eraseDeviceData = jest.fn();
    const repositories = createTestRepositories({
      account: { deleteAccount, exportServerCopy: async () => null },
      pro,
      eraseDeviceData,
    });
    await renderWithApp(<SignedInYou />, repositories, { auth });
    await screen.findByRole('button', { name: 'Your plan, Active' });
    expect(screen.getByText('Pro')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Delete account/ }));
    expect(screen.getByText(/stops your Pro plan so it never charges you again/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Delete everything' }));
    await waitFor(() => expect(auth.signOut).toHaveBeenCalled());
    expect(pro.cancelForDeletion).toHaveBeenCalledTimes(1);
    expect(deleteAccount).toHaveBeenCalledTimes(2);
    expect(eraseDeviceData).toHaveBeenCalledTimes(1);
  });

  it('keeps the account when the plan can only be cancelled in a store, and says where', async () => {
    const auth = fakeAuth();
    const deleteAccount = jest.fn(async (): Promise<DeleteAccountResult> => 'plan_renews');
    const pro = createFakePro({
      plan: proPlanWith({ provider: 'google_play' }),
      cancelForDeletion: jest.fn(async () => 'cancel_in_store' as const),
    });
    const eraseDeviceData = jest.fn();
    await renderWithApp(
      <SignedInYou />,
      createTestRepositories({
        account: { deleteAccount, exportServerCopy: async () => null },
        pro,
        eraseDeviceData,
      }),
      { auth },
    );
    await fireEvent.press(await screen.findByRole('button', { name: /^Delete account/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Delete everything' }));
    expect(await screen.findByText(/can only be cancelled there/)).toBeOnTheScreen();
    expect(deleteAccount).toHaveBeenCalledTimes(1);
    expect(auth.signOut).not.toHaveBeenCalled();
    // The account is still there, so so is this phone's copy of it.
    expect(eraseDeviceData).not.toHaveBeenCalled();
  });
});

describe('account section', () => {
  it('restores a stored session on start and follows sign-out', async () => {
    let notify: (user: AuthUser | null) => void = () => undefined;
    const auth = fakeAuth({
      onChange: jest.fn((listener: (user: AuthUser | null) => void) => {
        notify = listener;
        return () => undefined;
      }),
    });
    await renderWithApp(
      <AccountSection email="sara@example.com" isGuest={false} isOnline onDelete={jest.fn()} />,
      undefined,
      {
        auth,
      },
    );
    expect(await screen.findByText('sara@example.com')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() =>
      expect(useSessionStore.getState().session).toEqual({ status: 'signed_out' }),
    );
    expect(auth.signOut).toHaveBeenCalled();
    await act(async () => notify(USER));
    await waitFor(() => expect(useSessionStore.getState().session.status).toBe('signed_in'));
  });

  it('never offers a guest a sign-out that would lose their progress', async () => {
    const auth = fakeAuth();
    await renderWithApp(
      <AccountSection email={null} isGuest isOnline onDelete={jest.fn()} />,
      undefined,
      { auth },
    );
    expect(await screen.findByText('Guest (no email yet)')).toBeOnTheScreen();
    expect(screen.getByText(/add an email later/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
  });
});

describe('offline', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('keeps sign out and delete visible but disabled, saying why', async () => {
    onlineManager.setOnline(false);
    const auth = fakeAuth();
    await renderWithApp(<SignedInYou />, createTestRepositories(), { auth });
    expect(await screen.findByRole('button', { name: 'Sign out needs internet' })).toBeDisabled();
    expect(screen.getByLabelText(/^Delete account, Needs internet/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^Delete account/ })).toBeNull();
  });
});

describe('Download my data', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('says the file is ready after sharing it', async () => {
    await renderWithApp(<ExportScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Prepare my file' }));
    expect(await screen.findByText(/Your file is ready/)).toBeOnTheScreen();
  });

  it('waits for signal when the copy lives on the server', async () => {
    onlineManager.setOnline(false);
    await renderWithApp(<SignedInYouExport />, createTestRepositories(), { auth: fakeAuth() });
    expect(await screen.findByRole('button', { name: 'Prepare my file' })).toBeDisabled();
  });
});

function SignedInYouExport() {
  return useSession().status === 'signed_in' ? <ExportScreen /> : null;
}
