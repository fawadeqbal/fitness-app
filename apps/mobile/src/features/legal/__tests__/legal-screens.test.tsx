import { FREE_BODY_MODEL } from '@fitness/body3d';
import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { LicencesScreen } from '../screens/licences-screen';
import { PrivacyScreen } from '../screens/privacy-screen';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
const mockOpenLink = jest.fn();
jest.mock('@/lib/open-link', () => ({ openLink: (url: string) => mockOpenLink(url) }));

describe('privacy', () => {
  it('explains what we keep, the AI coach, and where export and delete live', async () => {
    await renderWithApp(<PrivacyScreen />);
    expect(screen.getByRole('header', { name: 'What we keep' })).toBeOnTheScreen();
    expect(screen.getByText(/asks Claude \(by Anthropic\)/)).toBeOnTheScreen();
    expect(screen.getByText(/Export my data gives you everything/)).toBeOnTheScreen();
  });
});

describe('licences', () => {
  it('credits the 3D body from the model itself and links its licence', async () => {
    await renderWithApp(<LicencesScreen />);
    await fireEvent.press(screen.getByText(FREE_BODY_MODEL.credit));
    expect(mockOpenLink).toHaveBeenCalledWith('https://creativecommons.org/licenses/by-sa/4.0/');
    expect(screen.getByText('SIL Open Font License 1.1')).toBeOnTheScreen();
  });
});
