import NetInfo from '@react-native-community/netinfo';

/** Calls back with true/false as connectivity changes. Returns an unsubscribe function. */
export function subscribeToConnectivity(onChange: (isOnline: boolean) => void): () => void {
  return NetInfo.addEventListener((state) => {
    onChange(state.isConnected === true && state.isInternetReachable !== false);
  });
}
