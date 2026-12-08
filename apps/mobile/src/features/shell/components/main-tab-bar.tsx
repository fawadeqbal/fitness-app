import { TabBar, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { ActiveWorkoutDock } from '@/features/workout-player';
import { isTabShown } from '@/lib/feature-flags';

export const MAIN_TABS = [
  { name: 'index', icon: 'today', label: 'tabs.today' },
  { name: 'train', icon: 'train', label: 'tabs.train' },
  { name: 'body', icon: 'body', label: 'tabs.body' },
  { name: 'eat', icon: 'eat', label: 'tabs.eat' },
  { name: 'progress', icon: 'progress', label: 'tabs.progress' },
  { name: 'coach', icon: 'coach', label: 'tabs.coach' },
] as const satisfies ReadonlyArray<{ name: string; icon: IconName; label: string }>;

interface MainTabBarProps {
  state: { index: number; routes: ReadonlyArray<{ key: string; name: string }> };
  navigateToTab: (routeKey: string) => void;
}

/** The floating tab bar card, with the running workout as a row on top when there is one. */
export function MainTabBar({ state, navigateToTab }: MainTabBarProps) {
  const { t } = useTranslation();
  return (
    <TabBar
      accessibilityLabel={t('tabs.label')}
      accessory={<ActiveWorkoutDock />}
      items={state.routes.flatMap((route, index) => {
        const tab = MAIN_TABS.find((candidate) => candidate.name === route.name) ?? MAIN_TABS[0];
        if (!isTabShown(route.name)) return [];
        const onPress = () => navigateToTab(route.key);
        const isActive = state.index === index;
        return [
          {
            key: route.key,
            label: t(tab.label),
            icon: tab.icon,
            isActive,
            onPress,
            testID: `tab-${tab.name}`,
          },
        ];
      })}
    />
  );
}
