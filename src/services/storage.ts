import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppState } from '@/state/types';

/**
 * TODO(backend): on-phone copy only. Real accounts need an encrypted database in India, with this
 * as the offline cache. AsyncStorage is not encrypted: fine for a demo, not for launch.
 * See docs/HANDOFF.md, "Saving her data".
 */
const KEY = 'femi9.v1';
let next: string | null = null;
let writing: Promise<void> | null = null;

async function write() {
  while (next !== null) {
    const text = next;
    next = null;
    try { await AsyncStorage.setItem(KEY, text); storage.ok = true; } catch { storage.ok = false; }
  }
  writing = null;
}

export const storage = {
  /** False when the last save failed, for "We couldn’t save that". Wait for flush() first. */
  ok: true,
  async load(): Promise<Partial<AppState>> {
    try { return JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}'); } catch { return {}; }
  },
  /** Saves the newest state. Quick changes in a row are written once. */
  save(data: AppState) {
    next = JSON.stringify(data);
    writing ??= write();
  },
  flush: async () => { await writing; },
  async clear() {
    next = null;
    await writing;
    await AsyncStorage.removeItem(KEY).catch(() => { /* nothing saved */ });
  },
};
