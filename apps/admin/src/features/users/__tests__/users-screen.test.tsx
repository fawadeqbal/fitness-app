import { screen, waitFor, within } from '@testing-library/react';

import { ADMIN, createFakeServices, makeUser } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { UsersScreen } from '../index';

const bilal = makeUser({
  id: '00000000-0000-4000-8000-00000000000b',
  email: 'bilal@example.test',
  displayName: null,
  isAdmin: true,
});

describe('UsersScreen', () => {
  it('lists users with their status and searches by email', async () => {
    const services = createFakeServices({ users: [makeUser(), bilal] });
    const { user } = renderWithServices(<UsersScreen />, services);

    const table = await screen.findByRole('table', { name: 'Users' });
    expect(within(table).getByText('Ayesha')).toBeInTheDocument();
    expect(within(table).getByText('No name yet')).toBeInTheDocument();
    expect(within(table).getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('1–2 of 2')).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search by email or name' }), 'nobody');
    expect(await screen.findByText('No one matches "nobody"')).toBeInTheDocument();
    expect(services.users.list).toHaveBeenLastCalledWith({
      search: 'nobody',
      page: 0,
      pageSize: 25,
    });
  });

  it('lists a guest who has no email yet', async () => {
    const guest = makeUser({ id: '00000000-0000-4000-8000-00000000000c', email: null });
    const { user } = renderWithServices(
      <UsersScreen />,
      createFakeServices({ users: [makeUser(), guest] }),
    );
    const table = await screen.findByRole('table', { name: 'Users' });
    expect(within(table).getByText('Guest (no email yet)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open Guest (no email yet)' }));
    expect(await screen.findByRole('dialog', { name: 'Ayesha' })).toBeInTheDocument();
  });

  it('shows the empty state before anyone signs up', async () => {
    renderWithServices(<UsersScreen />, createFakeServices({ users: [] }));
    expect(await screen.findByText('No users yet')).toBeInTheDocument();
  });

  it('suspends a user with a reason, and undoes it from the toast', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<UsersScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Open ayesha@example.test' }));
    const drawer = await screen.findByRole('dialog', { name: 'Ayesha' });

    await user.type(within(drawer).getByLabelText('Reason (only admins see this)'), 'spam');
    await user.click(within(drawer).getByRole('button', { name: 'Suspend' }));
    await waitFor(() =>
      expect(services.users.setSuspended).toHaveBeenCalledWith(makeUser().id, true, 'spam'),
    );
    expect(await screen.findByText('ayesha@example.test is suspended')).toBeInTheDocument();
    expect(
      await within(drawer).findByRole('button', { name: 'Lift suspension' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.users.setSuspended).toHaveBeenLastCalledWith(makeUser().id, false, ''),
    );
  });

  it('grants admin access', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<UsersScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Open ayesha@example.test' }));
    await user.click(await screen.findByRole('button', { name: 'Make admin' }));
    await waitFor(() => expect(services.users.setAdmin).toHaveBeenCalledWith(makeUser().id, true));
    expect(await screen.findByText('ayesha@example.test is now an admin')).toBeInTheDocument();
  });

  it('deletes an account only after the email is typed to confirm', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<UsersScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Open ayesha@example.test' }));
    await user.click(await screen.findByRole('button', { name: 'Delete account' }));

    const dialog = await screen.findByRole('alertdialog', { name: 'Delete ayesha@example.test?' });
    const confirm = within(dialog).getByRole('button', { name: 'Delete account' });
    expect(confirm).toBeDisabled();
    await user.type(within(dialog).getByLabelText('Email address'), 'AYESHA@example.test');
    await user.click(confirm);

    await waitFor(() => expect(services.users.remove).toHaveBeenCalledWith(makeUser().id));
    expect(await screen.findByText('ayesha@example.test was deleted')).toBeInTheDocument();
    expect(await screen.findByText('No users yet')).toBeInTheDocument();
  });

  it('never lets an admin change or delete their own account', async () => {
    const self = makeUser({ id: ADMIN.id, email: ADMIN.email ?? '', isAdmin: true });
    const { user } = renderWithServices(<UsersScreen />, createFakeServices({ users: [self] }));
    await user.click(await screen.findByRole('button', { name: `Open ${self.email}` }));
    const drawer = await screen.findByRole('dialog');
    expect(within(drawer).getByText(/This is you/)).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Remove admin' })).toBeDisabled();
    expect(within(drawer).getByRole('button', { name: 'Suspend' })).toBeDisabled();
    expect(within(drawer).getByRole('button', { name: 'Delete account' })).toBeDisabled();
  });

  it("shows the person's Pro plan, where staff can gift Pro", async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<UsersScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Open ayesha@example.test' }));
    const drawer = await screen.findByRole('dialog', { name: 'Ayesha' });
    const plan = await within(drawer).findByRole('region', { name: 'Pro plan' });
    expect(await within(plan).findByText('Has Pro')).toBeInTheDocument();
    expect(within(plan).getByRole('button', { name: 'Gift Pro' })).toBeInTheDocument();
    expect(services.subscriptions.personPlan).toHaveBeenCalledWith(makeUser().id);
  });

  it('explains that a renewing plan has to be cancelled before deleting', async () => {
    const services = createFakeServices();
    services.users.remove.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'validation',
      messageKey: 'errors.renewing',
    });
    const { user } = renderWithServices(<UsersScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Open ayesha@example.test' }));
    await user.click(await screen.findByRole('button', { name: 'Delete account' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete ayesha@example.test?' });
    await user.type(within(dialog).getByLabelText('Email address'), 'ayesha@example.test');
    await user.click(within(dialog).getByRole('button', { name: 'Delete account' }));
    expect(
      await screen.findByText(
        'This person has a Pro plan that still renews. Cancel it in the payment provider first, then try again.',
      ),
    ).toBeInTheDocument();
  });

  it('shows a server refusal in the drawer', async () => {
    const services = createFakeServices();
    services.users.setAdmin.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'auth',
      messageKey: 'errors.forbidden',
    });
    const { user } = renderWithServices(<UsersScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Open ayesha@example.test' }));
    await user.click(await screen.findByRole('button', { name: 'Make admin' }));
    expect(
      await screen.findByText('Your account does not have admin access for this.'),
    ).toBeInTheDocument();
  });
});
