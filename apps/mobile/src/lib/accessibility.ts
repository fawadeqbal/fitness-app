import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

type Setting = 'screenReaderChanged' | 'reduceMotionChanged';

const READERS: Readonly<Record<Setting, () => Promise<boolean>>> = {
  screenReaderChanged: () => AccessibilityInfo.isScreenReaderEnabled(),
  reduceMotionChanged: () => AccessibilityInfo.isReduceMotionEnabled(),
};

/** Follows one system accessibility setting while the app runs. */
function useAccessibilitySetting(setting: Setting): boolean {
  const [isEnabled, setEnabled] = useState(false);
  useEffect(() => {
    let isMounted = true;
    void READERS[setting]().then((value) => {
      if (isMounted) setEnabled(value);
    });
    const subscription = AccessibilityInfo.addEventListener(setting, setEnabled);
    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, [setting]);
  return isEnabled;
}

/** Whether TalkBack / VoiceOver is on. */
export const useScreenReaderEnabled = () => useAccessibilitySetting('screenReaderChanged');

/** Whether the person asked the system to reduce motion. */
export const useReduceMotionEnabled = () => useAccessibilitySetting('reduceMotionChanged');
