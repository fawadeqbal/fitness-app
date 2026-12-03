import { RootNavigator } from '@/features/shell';
import { AppProviders } from '@/providers/app-providers';
import { useAppFonts } from '@/providers/fonts';

export default function RootLayout() {
  const isReady = useAppFonts();
  if (!isReady) return null;
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
