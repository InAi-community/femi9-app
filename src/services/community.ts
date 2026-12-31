import { Share } from 'react-native';
import { POSTS, STORIES } from '@/data/content';
import { pretend } from './mock';

export const community = {
  /** TODO(backend): posts for her stage and language, 10 at a time, pinned first. */
  feed: () => pretend({ posts: POSTS, stories: STORIES }),
  /** TODO(backend): send, then the team's reply arrives by push. Repeat the word checks on the server. */
  send: (postId: string, text: string) => pretend({ ok: true as const, postId, text }),
  /** TODO(backend) */
  remove: (postId: string) => pretend({ ok: true as const, postId }, 300),
  /** TODO(backend): counts only, never names. */
  like: (postId: string, on: boolean) => pretend({ postId, on }, 150),
};

/** The phone's own share sheet: post title and app link, nothing about her. */
export async function shareLink(title: string): Promise<boolean> {
  // TODO(client): app store links
  try { await Share.share({ title, message: `${title}\nhttps://femi9.in` }); return true; } catch { return false; }
}
