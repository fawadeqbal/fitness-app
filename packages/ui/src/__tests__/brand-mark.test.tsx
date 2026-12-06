import { render, screen } from '@testing-library/react-native';

import { BrandMark } from '../brand/brand-mark';
import { BRAND_MARK_PATH } from '../brand/brand-mark-path';

describe('BrandMark', () => {
  it('draws the mark as one labelled image', async () => {
    await render(<BrandMark size={200} accessibilityLabel="Fitness logo" />);
    expect(screen.getByRole('image', { name: 'Fitness logo' })).toBeOnTheScreen();
  });

  it('is hidden from screen readers without a label', async () => {
    await render(<BrandMark size={64} />);
    expect(screen.queryByRole('image')).toBeNull();
  });

  it('is one closed outline: the top and bottom halves of the disc', () => {
    expect(BRAND_MARK_PATH.startsWith('M')).toBe(true);
    expect(BRAND_MARK_PATH.match(/Z/g)).toHaveLength(2);
  });
});
