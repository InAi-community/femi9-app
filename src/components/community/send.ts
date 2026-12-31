import { OfflineError } from '@/services/mock';
import { community } from '@/services/community';
import { stamp, update } from '@/state/store';
import type { ChatMessage } from '@/state/types';
import { showToast } from '@/ui';

const THANKS = 'Thank you! Our team has your message and will reply soon.';

/** Sends a comment or a reply. False when it didn't go: her words are still in the box. */
export async function sendComment(post: string, text: string): Promise<boolean> {
  try { await community.send(post, text); } catch (e) {
    showToast({ text: e instanceof OfflineError ? 'You’re offline. Your words are still here.' : 'We couldn’t send that. Try again.', icon: 'wifi', up: true });
    return false;
  }
  update((s) => {
    const before = s.chats[post] ?? [];
    const mine: ChatMessage[] = [{ from: 'me', text, at: stamp() }];
    // The automatic reply comes once, after the first message.
    if (!before.length) mine.push({ from: 'auto', text: THANKS, at: stamp() });
    return { chats: { ...s.chats, [post]: [...before, ...mine] } };
  });
  showToast({ text: 'Sent to the Femi9 team', up: true });
  return true;
}
