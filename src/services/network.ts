import * as Network from 'expo-network';
import { useSyncExternalStore } from 'react';

let online = true;
const waiting = new Set<() => void>();
const set = (s: Network.NetworkState) => {
  const next = s.isConnected !== false && s.isInternetReachable !== false;
  if (next !== online) { online = next; waiting.forEach((f) => f()); }
};
Network.getNetworkStateAsync().then(set).catch(() => { /* assume online */ });
Network.addNetworkStateListener(set);

export const isOnline = () => online;
const listen = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f); }; };
export const useNetwork = () => useSyncExternalStore(listen, isOnline, () => true);
