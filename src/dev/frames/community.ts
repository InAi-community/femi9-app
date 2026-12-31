import type { AppState, ChatMessage } from '@/state/types';
import type { Frames } from './types';

const chat = '/community/chat/breakfast';
const asked = (used: number, messages: AppState['ask']['messages']): Partial<AppState> => ({ ask: { day: '2026-12-23', used, messages } });
const urgent: ChatMessage[] = [
  { from: 'me', text: 'I have very heavy bleeding and feel faint', at: '2026-12-23T09:40:00' },
  { from: 'auto', text: 'Thank you! Our team has your message and will reply soon.', at: '2026-12-23T09:40:01' },
];
const locked = (s: AppState): Partial<AppState> => ({ settings: { ...s.settings, lock: true } });

/** Page codes E. */
export const COMMUNITY_FRAMES: Frames = {
  E1: { title: 'Community', ref: '34-community', path: '/community', who: 'priya' },
  E2: { title: 'Story', ref: '35-story', path: '/community/story/sleep', who: 'priya' },
  E3: { title: 'Post with pictures', ref: 'post-carousel', path: '/community/post/fibre', who: 'priya', ui: { slide: 1 } },
  E4: { title: 'Post with a video', ref: 'post-video', path: '/community/post/stretch', who: 'priya' },
  E5: { title: 'Share a post', ref: 'share-sheet', path: '/community?sheet=share&post=private', who: 'priya' },
  E6: { title: 'Your comment is private', ref: 'comment-consent', path: '/community?sheet=comment-consent&post=breakfast', who: 'priya' },
  E7: { title: 'New comment', ref: 'comment-new', path: '/community/comment/breakfast', who: 'priya', ui: { text: 'Can I have ragi every day?' } },
  E8: { title: 'Comment sent', ref: 'comment-sent', path: chat, who: 'priya', ui: { toast: { text: 'Sent to the Femi9 team', up: true } } },
  E9: { title: 'Private chat with the team', ref: '36-private-chat', path: chat, who: 'priya' },
  E10: { title: 'Two replies sent', ref: 'comment-limit', path: chat, who: 'priya', ui: { sent: 2 } },
  E11: { title: 'Urgent comment', ref: 'comment-urgent', path: chat, who: 'priya', state: { chats: { breakfast: urgent } } },
  E12: { title: 'Delete a comment', ref: 'comment-delete', path: `${chat}?sheet=delete`, who: 'priya' },
  E13: { title: 'About AI chat', ref: 'ask-intro', path: '/ask', who: 'priya', state: (s) => ({ ...asked(0, []), consent: { ...s.consent, ask: false } }) },
  E14: { title: 'Ask, first time', ref: 'ask-empty', path: '/ask', who: 'priya', state: asked(0, []) },
  E15: { title: 'Ask, writing', ref: 'ask-typing', path: '/ask', who: 'priya', state: asked(1, [{ from: 'me', text: 'What helps with cramps at work?' }]), ui: { busy: true } },
  E16: { title: 'Ask', ref: '37-ask', path: '/ask', who: 'priya' },
  E17: {
    title: 'Ask, urgent', ref: 'ask-warning', path: '/ask', who: 'priya',
    state: asked(4, [{ from: 'me', text: 'I’m pregnant and my head hurts badly. I see spots.' }, { from: 'ai', urgent: true, text: 'A bad headache with spots in your vision can be serious in pregnancy. Don’t wait.' }]),
  },
  E18: { title: 'Ask, today’s limit', ref: 'ask-limit', path: '/ask', who: 'priya', state: (s) => asked(10, s.ask.messages) },
  E19: { title: 'Delete all chats', ref: 'ask-delete', path: '/ask?sheet=delete-chats', who: 'priya' },
  E20: { title: 'Profile', ref: '38-profile', path: '/profile', who: 'priya' },
  E21: { title: 'My details', ref: 'details', path: '/profile/details', who: 'priya' },
  E22: { title: 'Language', ref: 'language-set', path: '/profile/language', who: 'priya' },
  E23: { title: 'Notifications', ref: '39-notification-settings', path: '/profile/notifications', who: 'priya' },
  E24: { title: 'Daily tip time', ref: 'tip-time', path: '/profile/notifications?sheet=tip-time', who: 'priya' },
  E25: { title: 'Quiet hours', ref: 'quiet', path: '/profile/notifications?sheet=quiet', who: 'priya' },
  E26: { title: 'Privacy and security', ref: '40-privacy', path: '/profile/privacy', who: 'priya', state: locked },
  E27: { title: 'Choose a PIN', ref: 'pin-set', path: '/profile/pin', who: 'priya', ui: { pin: '12' } },
  E28: { title: 'Unlock', ref: 'unlock', path: '/unlock', who: 'priya', state: locked },
  E29: { title: 'Download my information', ref: 'download', path: '/profile/download', who: 'priya' },
  E30: { title: 'File is ready', ref: 'download-ready', path: '/profile/privacy', who: 'priya', state: locked, ui: { toast: { text: 'Your file is ready', action: 'Open' } } },
  E31: { title: 'Withdraw consent', ref: 'withdraw', path: '/profile/withdraw', who: 'priya' },
  E32: { title: 'Delete my account', ref: 'delete-1', path: '/profile/delete', who: 'priya' },
  E33: { title: 'Delete for good', ref: 'delete-2', path: '/profile/delete?sheet=confirm', who: 'priya' },
  E34: { title: 'Account closed', ref: 'goodbye', path: '/goodbye?name=Priya', who: 'priya' },
  E35: { title: 'Help and contact', ref: 'help', path: '/help', who: 'priya' },
  E36: { title: 'Log out', ref: 'logout', path: '/profile?sheet=logout', who: 'priya' },
  E37: { title: 'Type the PIN again', ref: 'pin-again', path: '/profile/pin', who: 'priya', ui: { first: '1234', pin: '1' } },
};
