import { device } from '@/services/device';
import { get, wipe } from '@/state/store';
import { resetTo } from '@/ui';

let closing = false;

/** Goes to the goodbye page first: her data is cleared there, so no page is left showing without it. */
export function closeAccount() {
  closing = true;
  resetTo(`/goodbye?name=${encodeURIComponent(get().profile.name)}`);
}
/** Clears this phone, only when she has just confirmed it. A link to /goodbye does nothing. */
export async function finishClosing() {
  if (!closing) return;
  closing = false;
  if (get().demo) return;
  // TODO(backend): ask the server to delete everything, and tell her by email when it is done.
  device.clearPdfs();
  await wipe();
}
