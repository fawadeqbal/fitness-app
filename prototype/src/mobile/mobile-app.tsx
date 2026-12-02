import { ToastHost } from '../ui/toast';
import { Onboarding } from './onboarding/flow';
import { CoachScreen } from './screens/coach';
import { EatScreen } from './screens/eat';
import { ExerciseScreen, WorkoutPreview } from './screens/exercise';
import { FinishScreen } from './screens/finish';
import { LogMealScreen } from './screens/log-meal';
import { PlayerScreen } from './screens/player';
import { ProfileScreen } from './screens/profile';
import { ProgressScreen } from './screens/progress';
import { TodayScreen } from './screens/today';
import { TrainScreen } from './screens/train';
import { StatusBar, TabBar } from './shell';
import { useApp, type Route, type Tab } from './store';

const TAB_SCREENS: Record<Tab, () => React.JSX.Element> = {
  today: TodayScreen,
  train: TrainScreen,
  eat: EatScreen,
  progress: ProgressScreen,
  coach: CoachScreen,
};

function RouteView({ r }: { r: Route }) {
  switch (r.name) {
    case 'exercise':
      return <ExerciseScreen id={r.id} />;
    case 'player':
      return <PlayerScreen starter={r.starter} />;
    case 'finish':
      return <FinishScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'logMeal':
      return <LogMealScreen />;
    case 'workout':
      return <WorkoutPreview />;
  }
}

/** The phone app: onboarding first, then five tabs with a stack of pushed screens on top. */
export function MobileApp() {
  const { s } = useApp();
  const Screen = TAB_SCREENS[s.tab];
  const top = s.stack[s.stack.length - 1];
  return (
    <ToastHost>
      <div className="relative flex h-full flex-col overflow-hidden bg-canvas text-ink">
        <StatusBar />
        {s.stage === 'onboarding' ? (
          <div className="min-h-0 flex-1">
            <Onboarding />
          </div>
        ) : (
          <>
            <div className="relative min-h-0 flex-1">
              <div key={s.tab} className="h-full animate-fade">
                <Screen />
              </div>
            </div>
            <TabBar />
          </>
        )}
        {top ? (
          <div className="absolute inset-0 z-30" key={`${s.stack.length}-${top.name}`}>
            <RouteView r={top} />
          </div>
        ) : null}
      </div>
    </ToastHost>
  );
}
