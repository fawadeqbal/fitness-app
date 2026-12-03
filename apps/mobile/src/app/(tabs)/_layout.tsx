import { Icon, useNavigationColors, type IconName } from '@fitness/ui';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

const TABS = [
  { name: 'index', icon: 'today', label: 'tabs.today' },
  { name: 'train', icon: 'train', label: 'tabs.train' },
  { name: 'eat', icon: 'eat', label: 'tabs.eat' },
  { name: 'progress', icon: 'progress', label: 'tabs.progress' },
  { name: 'coach', icon: 'coach', label: 'tabs.coach' },
] as const satisfies ReadonlyArray<{ name: string; icon: IconName; label: string }>;

export default function TabsLayout() {
  const { t } = useTranslation();
  const colors = useNavigationColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.active,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.label),
            tabBarIcon: ({ focused }) => (
              <Icon name={tab.icon} tone={focused ? 'brand' : 'tertiary'} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
