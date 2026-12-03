import { screen, waitFor } from '@testing-library/react';

import { ADMIN, createFakeServices } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

const Panel = () => <p>Secret panel</p>;

describe('AdminGate', () => {
  it('asks a signed-out visitor to sign in, then signs them in with an email code', async () => {
    const services = createFakeServices({ user: null });
    const { user } = renderWithServices(<Panel />, services);

    expect(await screen.findByRole('heading', { name: 'Sign in to admin' })).toBeInTheDocument();
    expect(screen.queryByText('Secret panel')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(services.auth.sendCode).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Work email'), ' Admin@Example.test ');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    expect(await screen.findByText('Sent to admin@example.test')).toBeInTheDocument();
    expect(services.auth.sendCode).toHaveBeenCalledWith('admin@example.test');

    await user.type(screen.getByLabelText('6-digit code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Secret panel')).toBeInTheDocument();
    expect(services.auth.verifyCode).toHaveBeenCalledWith('admin@example.test', '123456');
  });

  it('shows a kind error when the code is wrong', async () => {
    const services = createFakeServices({ user: null });
    services.auth.verifyCode.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'auth',
      messageKey: 'errors.auth',
    });
    const { user } = renderWithServices(<Panel />, services);
    await user.type(await screen.findByLabelText('Work email'), 'admin@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    await user.type(await screen.findByLabelText('6-digit code'), '000000');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That code did not work');
  });

  it('turns away a signed-in user who is not an admin, and lets them sign out', async () => {
    const services = createFakeServices({ isAdmin: false });
    const { user } = renderWithServices(<Panel />, services);
    expect(
      await screen.findByRole('heading', { name: 'This account is not an admin' }),
    ).toBeInTheDocument();
    expect(screen.getByText(new RegExp(ADMIN.email ?? ''))).toBeInTheDocument();
    expect(screen.queryByText('Secret panel')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(services.auth.signOut).toHaveBeenCalled());
    expect(await screen.findByRole('heading', { name: 'Sign in to admin' })).toBeInTheDocument();
  });

  it('offers a retry when the admin check fails', async () => {
    const services = createFakeServices();
    services.auth.isAdmin.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'network',
      messageKey: 'errors.network',
    });
    const { user } = renderWithServices(<Panel />, services);
    expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Secret panel')).toBeInTheDocument();
  });
});
