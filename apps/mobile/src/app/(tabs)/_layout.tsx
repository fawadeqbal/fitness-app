import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { MAIN_TABS, MainTabBar } from '@/features/shell';

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <MainTabBar state={state} navigateToTab={navigateToTab} />
      )}
    >
      {MAIN_TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.label) }} />
      ))}
    </Tabs>
  );
}
