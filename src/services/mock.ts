import { isOnline } from './network';

/** Stand-in for the network: waits a moment, and fails when the phone is offline. */
export class OfflineError extends Error {}
export async function pretend<T>(result: T, ms = 500): Promise<T> {
  await new Promise((r) => setTimeout(r, ms));
  if (!isOnline()) throw new OfflineError('offline');
  return result;
}
