import { screen, waitFor, within } from '@testing-library/react';

import { createFakeServices, makeChallenge } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { ChallengesScreen } from '../index';

describe('ChallengesScreen', () => {
  it('lists challenges with their goal, dates and status', async () => {
    const draft = makeChallenge({
      id: '30000000-0000-4000-8000-000000000002',
      title: { en: 'January sets', ur: '' },
      metric: 'sets',
      target: 500,
      startsOn: '2027-01-01',
      endsOn: '2027-01-31',
      isPublished: false,
    });
    renderWithServices(
      <ChallengesScreen />,
      createFakeServices({ challenges: [makeChallenge(), draft] }),
    );
    const table = await screen.findByRole('table', { name: 'Challenges' });
    expect(within(table).getByText('12 workouts')).toBeInTheDocument();
    expect(within(table).getByText('1 Dec – 31 Dec (31 days)')).toBeInTheDocument();
    expect(within(table).getByText('Live')).toBeInTheDocument();
    expect(within(table).getByText('500 sets')).toBeInTheDocument();
    expect(within(table).getByText('Draft')).toBeInTheDocument();
  });

  it('creates a challenge, refusing an end date before the start', async () => {
    const services = createFakeServices({ challenges: [] });
    const { user } = renderWithServices(<ChallengesScreen />, services);
    expect(await screen.findByText('No challenges yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New challenge' }));
    const drawer = await screen.findByRole('dialog', { name: 'New challenge' });

    await user.type(within(drawer).getByLabelText('Title (English)'), 'Ramadan moves');
    await user.selectOptions(within(drawer).getByLabelText('Count'), 'active_minutes');
    await user.clear(within(drawer).getByLabelText('Target'));
    await user.type(within(drawer).getByLabelText('Target'), '300');
    await user.clear(within(drawer).getByLabelText('Ends'));
    await user.type(within(drawer).getByLabelText('Ends'), '2026-12-01');
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    expect(
      await within(drawer).findByText('The end date must be on or after the start date'),
    ).toBeInTheDocument();

    await user.clear(within(drawer).getByLabelText('Ends'));
    await user.type(within(drawer).getByLabelText('Ends'), '2026-12-30');
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(services.challenges.create).toHaveBeenCalledWith({
        id: '30000000-0000-4000-8000-0000000000ff',
        title: { en: 'Ramadan moves', ur: '' },
        description: { en: '', ur: '' },
        metric: 'active_minutes',
        target: 300,
        startsOn: '2026-12-03',
        endsOn: '2026-12-30',
        isPublished: false,
      }),
    );
  });

  it('rejects a target that is not a whole number', async () => {
    const { user } = renderWithServices(
      <ChallengesScreen />,
      createFakeServices({ challenges: [] }),
    );
    await user.click(await screen.findByRole('button', { name: 'New challenge' }));
    const drawer = await screen.findByRole('dialog');
    await user.type(within(drawer).getByLabelText('Title (English)'), 'x');
    await user.clear(within(drawer).getByLabelText('Target'));
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    expect(
      await within(drawer).findByText('Enter a whole number from 1 to 100,000'),
    ).toBeInTheDocument();
  });

  it('deletes a challenge and restores it with undo', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<ChallengesScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Edit December 12' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }),
    );
    expect(await screen.findByText('December 12 was deleted')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(services.challenges.create).toHaveBeenCalledWith(makeChallenge()));
  });

  it('puts a failed delete back in the list and says why', async () => {
    const services = createFakeServices();
    services.challenges.remove.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'network',
      messageKey: 'errors.network',
    });
    const { user } = renderWithServices(<ChallengesScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Edit December 12' }));
    const drawer = await screen.findByRole('dialog');
    await user.click(within(drawer).getByRole('button', { name: 'Delete' }));
    expect(await within(drawer).findByText(/Could not reach the server/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit December 12' })).toBeInTheDocument();
  });
});
