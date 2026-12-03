import { appError } from '@fitness/core';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import type { AuthRepository, AuthUser } from '../api/auth-repository';
import { AccountScreen } from '../screens/account-screen';
import { SignInScreen } from '../screens/sign-in-screen';
import { useSessionStore } from '../store/session-store';

const USER: AuthUser = { id: testUuid(7), email: 'sara@example.com' };
const GOOD_CODE = '123456';

function fakeAuth(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    requiresSignIn: true,
    getUser: jest.fn(async () => null),
    onChange: jest.fn(() => () => undefined),
    sendCode: jest.fn(async () => undefined),
    verifyCode: jest.fn(async (_email: string, code: string) => {
      if (code !== GOOD_CODE) throw appError('auth');
      return USER;
    }),
    signOut: jest.fn(async () => undefined),
    ...overrides,
  };
}

describe('sign in with an email code', () => {
  it('validates the email, sends a code, rejects a wrong code, then signs in', async () => {
    const auth = fakeAuth();
    await renderWithApp(<SignInScreen />, undefined, { auth });

    await fireEvent.changeText(screen.getByLabelText('Email'), 'not-an-email');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));
    expect(
      await screen.findByText('⚠ Please enter an email like name@example.com.'),
    ).toBeOnTheScreen();
    expect(auth.sendCode).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Email'), '  Sara@Example.com ');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));
    expect(await screen.findByRole('header', { name: 'Check your email' })).toBeOnTheScreen();
    expect(auth.sendCode).toHaveBeenCalledWith('sara@example.com');
    expect(screen.getByText('We sent a 6-digit code to sara@example.com.')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '12');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('⚠ Enter all 6 digits of the code.')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '000000');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(
      await screen.findByText("That code didn't work. Check it, or ask for a new one."),
    ).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('6-digit code'), GOOD_CODE);
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() =>
      expect(useSessionStore.getState().session).toEqual({ status: 'signed_in', user: USER }),
    );
  });

  it('can resend the code or go back to change the email', async () => {
    const auth = fakeAuth();
    await renderWithApp(<SignInScreen />, undefined, { auth });
    await fireEvent.changeText(screen.getByLabelText('Email'), 'sara@example.com');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Send a new code' }));
    expect(await screen.findByText('New code sent.')).toBeOnTheScreen();
    expect(auth.sendCode).toHaveBeenCalledTimes(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Use a different email' }));
    expect(screen.getByRole('header', { name: 'Welcome' })).toBeOnTheScreen();
  });

  it('explains, kindly, when the code cannot be sent', async () => {
    const auth = fakeAuth({
      sendCode: jest.fn(async () => {
        throw appError('network');
      }),
    });
    await renderWithApp(<SignInScreen />, undefined, { auth });
    await fireEvent.changeText(screen.getByLabelText('Email'), 'sara@example.com');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));
    expect(
      await screen.findByText('No connection right now. We saved your work and will retry.'),
    ).toBeOnTheScreen();
  });

  it('restores a stored session on start and follows sign-out', async () => {
    let notify: (user: AuthUser | null) => void = () => undefined;
    const auth = fakeAuth({
      getUser: jest.fn(async () => USER),
      onChange: jest.fn((listener: (user: AuthUser | null) => void) => {
        notify = listener;
        return () => undefined;
      }),
    });
    await renderWithApp(<AccountScreen />, undefined, { auth });
    expect(await screen.findByText('sara@example.com')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() =>
      expect(useSessionStore.getState().session).toEqual({ status: 'signed_out' }),
    );
    expect(auth.signOut).toHaveBeenCalled();
    await act(async () => notify(USER));
    await waitFor(() => expect(useSessionStore.getState().session.status).toBe('signed_in'));
  });
});

describe('account screen in prototype mode', () => {
  it('says the data is device-only and offers no sign-out', async () => {
    await renderWithApp(<AccountScreen />);
    expect(screen.getByText('This device only (no account yet)')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
  });
});
