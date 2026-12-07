import { appError, OPEN_PLAN } from '@fitness/core';
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import {
  CHECKOUT_URL,
  createFakePro,
  FREE_PLAN,
  MANAGE_URL,
  PLAN_NOW,
  PLAN_SETTINGS,
  proPlanWith,
} from '@/test-utils/fake-pro';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import type { ProRepository } from '../api/pro-repository';
import { PlanScreen } from '../screens/plan-screen';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('@/lib/clock', () => ({ MS_PER_SEC: 1000, now: () => mockNow }));
const mockNow = Date.parse('2026-12-07T09:00:00Z');
const mockOpen = jest.fn<Promise<void>, [string]>(async () => undefined);
jest.mock('@/lib/browser', () => ({ openInBrowser: (url: string) => mockOpen(url) }));
let mockReturn: () => void = () => undefined;
jest.mock('@/lib/app-foreground', () => ({
  onAppForeground: (listener: () => void) => {
    mockReturn = listener;
    return () => undefined;
  },
}));

const DAY = 86_400_000;
const longDate = (at: number) =>
  new Date(at).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' });

const renderPlan = (pro: ProRepository) =>
  renderWithApp(<PlanScreen />, createTestRepositories({ pro }));

beforeEach(() => mockOpen.mockClear());

describe('Your plan: the offer', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('keeps payments from starting offline and says why', async () => {
    onlineManager.setOnline(false);
    await renderPlan(createFakePro());
    expect(await screen.findByText(/Plans and payments need signal/)).toBeOnTheScreen();
    expect(await screen.findByRole('button', { name: 'Start 7-day free trial' })).toBeDisabled();
  });

  it('leads with the trial and yearly plan, and opens the payment page for the chosen plan', async () => {
    const pro = createFakePro();
    await renderPlan(pro);
    expect(
      await screen.findByRole('header', { name: 'Try Pro free for 7 days' }),
    ).toBeOnTheScreen();
    expect(screen.getByText('Your coach, up to 50 replies a day')).toBeOnTheScreen();
    expect(
      screen.getByText('All your progress history (Free shows the last 90 days)'),
    ).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Yearly' })).toBeChecked();
    expect(screen.getByText('Best value')).toBeOnTheScreen();
    expect(screen.getByText(/^PKR\s3,999 a year$/)).toBeOnTheScreen();
    expect(screen.getByText(/^PKR\s333 a month, save 33%$/)).toBeOnTheScreen();
    const trialEnd = longDate(mockNow + 7 * DAY);
    expect(
      screen.getByText(new RegExp(`^Free until ${trialEnd}, then PKR\\s3,999 a year`)),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'Monthly' }));
    expect(screen.getByText(/^PKR\s499 a month$/)).toBeOnTheScreen();
    expect(screen.getByText('Cancel any month')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Start 7-day free trial' }));
    await waitFor(() => expect(mockOpen).toHaveBeenCalledWith(CHECKOUT_URL));
    expect(pro.checkoutUrl).toHaveBeenCalledWith({
      planId: 'pro_monthly',
      provider: 'stripe',
      locale: 'en',
    });
    expect(
      await screen.findByText('Finished paying? Your plan shows here in a moment.'),
    ).toBeOnTheScreen();
    // The sync engine may already have refreshed the plan once on start; checking again reads it once more.
    const readsBefore = jest.mocked(pro.myPlan).mock.calls.length;
    await fireEvent.press(screen.getByRole('button', { name: 'Check again' }));
    await waitFor(() => expect(pro.myPlan).toHaveBeenCalledTimes(readsBefore + 1));
  });

  it('sells without a trial to someone who subscribed before', async () => {
    await renderPlan(createFakePro({ plan: { ...FREE_PLAN, isTrialEligible: false } }));
    expect(await screen.findByRole('header', { name: 'Get Pro' })).toBeOnTheScreen();
    expect(screen.getByText(/^PKR\s3,999 a year, renewing until you cancel/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Continue to payment' })).toBeOnTheScreen();
  });

  it('says so kindly when payments are not available, and opens nothing', async () => {
    const pro = createFakePro({
      checkoutUrl: jest.fn(async () => {
        throw appError('unknown', undefined, 'pro.errors.unavailable');
      }),
    });
    await renderPlan(pro);
    await fireEvent.press(await screen.findByRole('button', { name: 'Start 7-day free trial' }));
    expect(
      await screen.findByText("Payments aren't available right now. Please try again later."),
    ).toBeOnTheScreen();
    expect(mockOpen).not.toHaveBeenCalled();
  });

  it('waits for prices before selling anything', async () => {
    const pro = createFakePro({
      offer: jest.fn(async () => ({ prices: [], settings: PLAN_SETTINGS })),
    });
    await renderPlan(pro);
    expect(
      await screen.findByText("Pro isn't on sale just yet. Check back soon."),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /free trial/ })).toBeNull();
  });
});

describe('Your plan: what you have', () => {
  it('shows an active plan, its renewal date and a way to manage it', async () => {
    const periodEnd = PLAN_NOW + 365 * DAY;
    const pro = createFakePro({
      plan: proPlanWith({ planId: 'pro_yearly', periodEndsAt: periodEnd }),
    });
    await renderPlan(pro);
    expect(await screen.findByRole('header', { name: 'Pro · Yearly' })).toBeOnTheScreen();
    expect(screen.getByText('Active')).toBeOnTheScreen();
    expect(screen.getByText(`Renews on ${longDate(periodEnd)}.`)).toBeOnTheScreen();
    expect(screen.queryByText(/Try Pro/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Manage plan' }));
    await waitFor(() => expect(mockOpen).toHaveBeenCalledWith(MANAGE_URL));
    expect(pro.manageUrl).toHaveBeenCalledWith('en');
    expect(pro.offer).not.toHaveBeenCalled();
  });

  it('asks to fix a failed renewal while Pro stays on, and shows a switch at renewal', async () => {
    const graceEnd = PLAN_NOW + 5 * DAY;
    const nextChange = PLAN_NOW + 30 * DAY;
    const plan = proPlanWith({
      planId: 'pro_yearly',
      state: 'grace',
      graceEndsAt: graceEnd,
      nextPlanId: 'pro_monthly',
      nextChangeAt: nextChange,
    });
    await renderPlan(createFakePro({ plan }));
    expect(await screen.findByText('Payment issue')).toBeOnTheScreen();
    expect(
      screen.getByText(new RegExp(`Pro stays on until ${longDate(graceEnd)}`)),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(`Switches to Pro · Monthly on ${longDate(nextChange)}.`),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Update payment' })).toBeOnTheScreen();
  });

  it('shows a gift with nothing to buy or manage', async () => {
    const giftEnd = PLAN_NOW + 30 * DAY;
    const pro = createFakePro({ plan: { ...FREE_PLAN, isPro: true, giftEndsAt: giftEnd } });
    await renderPlan(pro);
    expect(await screen.findByText(`A gift of Pro until ${longDate(giftEnd)}.`)).toBeOnTheScreen();
    expect(screen.getByText('Gift')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /Manage plan|free trial/ })).toBeNull();
  });

  it('says everything is free while the paywall is off', async () => {
    const pro = createFakePro({ plan: OPEN_PLAN });
    await renderPlan(pro);
    expect(await screen.findByText('Everything is free right now')).toBeOnTheScreen();
    expect(pro.offer).not.toHaveBeenCalled();
  });

  it('offers a retry when the plan cannot load, and reads it again on coming back', async () => {
    const pro = createFakePro();
    jest.mocked(pro.myPlan).mockRejectedValueOnce(appError('network'));
    await renderPlan(pro);
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('header', { name: 'Try Pro free for 7 days' }),
    ).toBeOnTheScreen();
    await act(async () => mockReturn());
    await waitFor(() => expect(pro.myPlan).toHaveBeenCalledTimes(3));
  });
});
