import { TabBar, type IconName } from '@fitness/ui';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { isTabShown } from '@/lib/feature-flags';

const TABS = [
  { name: 'index', icon: 'today', label: 'tabs.today' },
  { name: 'train', icon: 'train', label: 'tabs.train' },
  { name: 'eat', icon: 'eat', label: 'tabs.eat' },
  { name: 'progress', icon: 'progress', label: 'tabs.progress' },
  { name: 'coach', icon: 'coach', label: 'tabs.coach' },
] as const satisfies ReadonlyArray<{ name: string; icon: IconName; label: string }>;

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar
          accessibilityLabel={t('tabs.label')}
          items={state.routes.flatMap((route, index) => {
            const tab = TABS.find((candidate) => candidate.name === route.name) ?? TABS[0];
            if (!isTabShown(route.name)) return [];
            const onPress = () => navigateToTab(route.key);
            const isActive = state.index === index;
            return [{ key: route.key, label: t(tab.label), icon: tab.icon, isActive, onPress }];
          })}
        />
      )}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.label) }} />
      ))}
    </Tabs>
  );
}
