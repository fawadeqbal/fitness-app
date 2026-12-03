import { renderHook } from '@testing-library/react-native';

import { lightTheme } from '../tokens';
import { useNavigationColors } from '../navigation-colors';

it('maps navigator colours to semantic tokens', async () => {
  const { result } = await renderHook(() => useNavigationColors());
  expect(result.current.active).toBe(lightTheme.color.brand.solid);
  expect(result.current.background).toBe(lightTheme.color.bg.surface);
});
