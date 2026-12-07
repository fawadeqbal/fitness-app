import { onlineManager } from '@tanstack/react-query';
import { act, screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { OfflineNotice } from '../components/offline-notice';

describe('OfflineNotice', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('shows only without signal, and goes away when the signal returns', async () => {
    onlineManager.setOnline(false);
    await renderWithApp(<OfflineNotice message="You're offline." />);
    expect(await screen.findByLabelText("You're offline.")).toBeOnTheScreen();
    await act(async () => onlineManager.setOnline(true));
    expect(screen.queryByLabelText("You're offline.")).toBeNull();
  });
});
