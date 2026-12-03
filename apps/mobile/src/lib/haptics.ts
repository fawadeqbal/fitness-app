import * as Haptics from 'expo-haptics';

import { reportError } from './report-error';

/** Haptics confirm actions so the user does not have to look mid-set. They stay on under Reduce Motion. */
export const haptics = {
  setLogged: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(reportError);
  },
  tap: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(reportError);
  },
};
