import { isOnline } from '@/services/network';
import { storage } from '@/services/storage';
import { showToast } from '@/ui/toast';

/** What she sees after any save: saved, saved offline, or could not save. */
export async function savedToast(options: { undo?: () => void; retry?: () => void; text?: string } = {}) {
  await storage.flush();
  if (!storage.ok) showToast({ text: 'We couldn’t save that. Your entry is still here.', icon: 'alert', action: 'Try again', onAction: options.retry });
  else if (!isOnline()) showToast({ text: 'Saved on your phone. We’ll send it when you’re online.', icon: 'wifi' });
  else showToast({ text: options.text ?? 'Saved for today', action: options.undo && 'Undo', onAction: options.undo });
}
