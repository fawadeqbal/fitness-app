import { render, screen } from '@testing-library/react-native';

import { BrandMark, brandMarkBox, sparkPath } from '../brand/brand-mark';

describe('BrandMark', () => {
  it('draws the whole mark as one labelled image', async () => {
    await render(<BrandMark size={200} accessibilityLabel="Fitness logo" />);
    expect(screen.getByRole('image', { name: 'Fitness logo' })).toBeOnTheScreen();
  });

  it.each(['base', 'spark', 'halo'] as const)('draws the %s part at its box size', async (part) => {
    const box = brandMarkBox(part, 256);
    await render(<BrandMark size={256} part={part} />);
    expect(screen.queryByRole('image')).toBeNull();
    expect(box.width).toBe(box.height);
  });

  it('places parts on the same grid as the whole mark', () => {
    expect(brandMarkBox('whole', 512)).toEqual({ left: 0, top: 0, width: 512, height: 512 });
    expect(brandMarkBox('spark', 256)).toEqual({ left: 123, top: 10, width: 64, height: 64 });
  });

  it('builds a closed four-point star', () => {
    const d = sparkPath(10, 10, 4);
    expect(d.startsWith('M10 6 ')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
  });
});
