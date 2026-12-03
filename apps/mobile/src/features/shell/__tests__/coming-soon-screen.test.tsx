import { screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { ComingSoonScreen } from '../screens/coming-soon-screen';

it.each([
  ['train', 'Explore muscles, programs and the exercise library here soon.'],
  ['coach', 'Max, your coach, is getting ready to chat.'],
] as const)(
  'the %s tab says what is coming instead of showing a blank screen',
  async (area, body) => {
    await renderWithApp(<ComingSoonScreen area={area} />);
    expect(screen.getByRole('header', { name: 'Coming soon' })).toBeOnTheScreen();
    expect(screen.getByText(body)).toBeOnTheScreen();
  },
);
