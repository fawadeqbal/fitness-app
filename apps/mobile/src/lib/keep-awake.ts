import { useKeepAwake } from 'expo-keep-awake';

const PLAYER_TAG = 'workout-player';

/** Keeps the screen on during a workout (rulebook: fitness UX). */
export const useKeepScreenAwake = () => useKeepAwake(PLAYER_TAG);
