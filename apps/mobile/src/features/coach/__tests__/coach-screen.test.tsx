import { appError } from '@fitness/core';
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen } from '@testing-library/react-native';

import { TodayScreen } from '@/features/today';
import { createMemoryStore } from '@/lib/key-value-store';
import { createFakePro, proPlanWith } from '@/test-utils/fake-pro';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { createLocalCoachRepository } from '../api/local-coach-repository';
import type { CoachRepository } from '../api/coach-repository';
import { CoachScreen } from '../screens/coach-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const localCoach = () =>
  createLocalCoachRepository({
    store: createMemoryStore(),
    clock: Date.now,
    newId: () => globalThis.crypto.randomUUID(),
  });

describe('Coach', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('keeps the chat readable offline, explains why, and waits to send', async () => {
    await act(async () => onlineManager.setOnline(false));
    await renderWithApp(<CoachScreen />);
    expect(await screen.findByText(/You're offline. Your chat is saved here/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'That was too hard' })).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Message Max'), 'Hello');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await act(async () => onlineManager.setOnline(true));
    expect(screen.queryByText(/You're offline/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
  });

  it('starts with an inviting empty state and quick replies', async () => {
    await renderWithApp(<CoachScreen />);
    expect(await screen.findByRole('header', { name: 'Ask Max anything' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'That was too hard' })).toBeOnTheScreen();
  });

  it('answers a quick reply and lets the person accept, then undo, a plan change', async () => {
    await renderWithApp(<CoachScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'That was too hard' }));
    expect(await screen.findByLabelText('You: That was too hard')).toBeOnTheScreen();
    expect(await screen.findByText(/one set less on each exercise/)).toBeOnTheScreen();
    expect(screen.getByText('One set less on every exercise')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Use this change' }));
    expect(await screen.findByText('Added to your plan')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('button', { name: 'Use this change' })).toBeOnTheScreen();
  });

  it('types a message and shows safety notes instead of advice for chest pain', async () => {
    await renderWithApp(<CoachScreen />);
    await fireEvent.changeText(
      await screen.findByLabelText('Message Max'),
      'I get chest pain when I run',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText(/get medical help now/)).toBeOnTheScreen();
    expect(screen.queryByText('Use this change')).toBeNull();
    expect(screen.getByLabelText('Message Max').props.value).toBe('');
  });

  it('explains a failed send kindly and removes the unsent bubble', async () => {
    const coach: CoachRepository = {
      ...localCoach(),
      send: jest.fn(async () => {
        throw new Error('offline');
      }),
    };
    await renderWithApp(<CoachScreen />, createTestRepositories({ coach }));
    await fireEvent.press(await screen.findByRole('button', { name: 'I only have 15 minutes' }));
    expect(await screen.findByText(/Your message didn't send/)).toBeOnTheScreen();
    expect(screen.queryByLabelText('You: I only have 15 minutes')).toBeNull();
  });

  it('points Free people to Pro when the daily replies run out', async () => {
    const coach: CoachRepository = {
      ...localCoach(),
      send: jest.fn(async () => Promise.reject(appError('quota'))),
    };
    await renderWithApp(<CoachScreen />, createTestRepositories({ coach, pro: createFakePro() }));
    await fireEvent.press(await screen.findByRole('button', { name: 'I only have 15 minutes' }));
    expect(await screen.findByText(/That's today's 5 free replies/)).toBeOnTheScreen();
    expect(screen.queryByText(/You've reached today's limit/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'That was too hard' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'See Pro' }));
    expect(mockPush).toHaveBeenCalledWith('/pro');
  });

  it('tells Pro people the limit resets tomorrow, with nothing to buy', async () => {
    const coach: CoachRepository = {
      ...localCoach(),
      send: jest.fn(async () => Promise.reject(appError('quota'))),
    };
    const pro = createFakePro({ plan: proPlanWith() });
    await renderWithApp(<CoachScreen />, createTestRepositories({ coach, pro }));
    await fireEvent.press(await screen.findByRole('button', { name: 'I only have 15 minutes' }));
    expect(await screen.findByText(/You've reached today's limit/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'See Pro' })).toBeNull();
  });

  it('shows an error with retry when the chat cannot load', async () => {
    const working = localCoach();
    const listMessages = jest
      .fn<ReturnType<CoachRepository['listMessages']>, []>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementation(() => working.listMessages());
    const coach: CoachRepository = { ...working, listMessages };
    await renderWithApp(<CoachScreen />, createTestRepositories({ coach }));
    expect(await screen.findByText("We couldn't load your chat.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: 'Ask Max anything' })).toBeOnTheScreen();
  });
});

describe('Plan adaptation', () => {
  it("applies an accepted coach change to today's workout", async () => {
    const coach = localCoach();
    const reply = await coach.send({
      clientMessageId: globalThis.crypto.randomUUID(),
      message: 'I only have 15 min today',
      locale: 'en',
    });
    await coach.decide(reply.id, 'accepted');
    await renderWithApp(<TodayScreen />, createTestRepositories({ coach }));
    expect(await screen.findByText(/3 moves/)).toBeOnTheScreen();
  });
});
