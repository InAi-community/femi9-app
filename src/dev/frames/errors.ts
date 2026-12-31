import type { Frames } from './types';

const TEEN = { name: 'Meera', phone: '9876543210', parentName: 'Lakshmi', dob: '2012-03-14' };
const LONG = 'I have been having ragi porridge each morning for about three weeks now, and I wanted to ask whether it is okay to carry on with it through the whole month, and also ';

/** Page codes F. Many sit on someone else's page: `ui` puts that page in the state that is drawn. */
export const ERROR_FRAMES: Frames = {
  F1: { title: 'Birth date: too young or in the future', ref: 'err-dob', path: '/birthday', who: 'new', state: (s) => ({ profile: { ...s.profile, dob: '2018-03-14' } }) },
  F2: { title: 'Sign-in didn’t work', ref: 'err-signin', path: '/sign-in', who: 'new', ui: { failed: true } },
  F3: { title: 'Wrong phone number', ref: 'err-phone', path: '/teen/number', who: 'new', ui: { phone: '98765432' } },
  F4: { title: 'Wrong code', ref: 'err-code', path: '/teen/code', who: 'new', state: (s) => ({ profile: { ...s.profile, ...TEEN } }), ui: { code: '482913', codeError: 'That code doesn’t match. You have 2 tries left.' } },
  F5: { title: 'Code expired', ref: 'err-expired', path: '/teen/code', who: 'new', state: (s) => ({ profile: { ...s.profile, ...TEEN } }), ui: { code: '482913', expired: true, codeError: 'This code has expired. Codes last 10 minutes.' } },
  F6: { title: 'Too many tries', ref: 'err-tries', path: '/teen/locked', who: 'new' },
  F7: { title: 'Parent’s number is the same as hers', ref: 'err-parent', path: '/teen/parent', who: 'new', state: (s) => ({ profile: { ...s.profile, ...TEEN, parentPhone: TEEN.phone } }) },
  F8: { title: 'Needed ticks are missing', ref: 'err-consent', path: '/consent', who: 'new', ui: { error: true } },
  F9: { title: 'Home, loading', ref: 'load-home', path: '/home', who: 'priya', ui: { loading: true } },
  F10: { title: 'Community, loading', ref: 'load-feed', path: '/community', who: 'priya', ui: { loading: true } },
  F11: { title: 'Offline, with saved data', ref: 'off-home', path: '/home', who: 'priya', ui: { offline: true } },
  F12: { title: 'Offline, nothing to show', ref: 'off-full', path: '/community', who: 'priya', ui: { offline: true } },
  F13: { title: 'Log saved offline', ref: 'save-offline', path: '/home', who: 'priya', ui: { toast: { text: 'Saved on your phone. We’ll send it when you’re online.', icon: 'wifi' } } },
  F14: { title: 'Log could not be saved', ref: 'save-fail', path: '/home', who: 'priya', ui: { toast: { text: 'We couldn’t save that. Your entry is still here.', icon: 'alert', action: 'Try again' } } },
  F15: { title: 'Something went wrong', ref: 'err-server', path: '/status/server', who: 'priya' },
  F16: { title: 'Planned maintenance', ref: 'err-maint', path: '/status/maintenance', who: 'priya' },
  F17: { title: 'App update needed', ref: 'err-update', path: '/status/update', who: 'priya' },
  F18: { title: 'Signed out for safety', ref: 'err-session', path: '/status/session', who: 'priya' },
  F19: { title: 'Ask could not answer', ref: 'err-ask', path: '/ask', who: 'priya', state: (s) => ({ ask: { ...s.ask, used: 1, messages: [{ from: 'me', text: 'What helps with cramps at work?' }] } }), ui: { failed: true } },
  F20: { title: 'PDF could not be made', ref: 'err-pdf', path: '/summary', who: 'priya', ui: { full: true } },
  F21: { title: 'History, no logs yet', ref: 'no-history', path: '/history', who: 'priya', state: { logs: {}, periods: [] } },
  F22: { title: 'Insights, not enough cycles', ref: 'no-insights', path: '/track/insights', who: 'priya', state: (s) => ({ periods: s.periods.slice(-2) }) },
  F23: { title: 'Saved, empty', ref: 'no-saved', path: '/saved', who: 'priya', state: { saved: [] } },
  F24: { title: 'Community, no posts yet', ref: 'no-posts', path: '/community', who: 'priya', ui: { empty: true } },
  F25: { title: 'Kick history, empty', ref: 'no-kicks', path: '/pregnancy/kick-history', who: 'meena', state: { kicks: [] } },
  F26: { title: 'Growth, no entries', ref: 'no-growth', path: '/baby/growth', who: 'kavya', state: (s) => ({ babies: s.babies.map((b) => ({ ...b, growth: [] })) }) },
  F27: { title: 'Story has ended', ref: 'story-gone', path: '/community/story/gone', who: 'priya' },
  F28: { title: 'A number that looks wrong', ref: 'err-scan', path: '/pregnancy/scan', who: 'meena', ui: { date: '2026-12-18', due: '2026-04-24' } },
  F29: { title: 'A weight that looks wrong', ref: 'err-growth', path: '/baby/growth-add', who: 'kavya', ui: { weight: '76', length: '67.2', asked: true } },
  F30: { title: 'Comment has a phone number', ref: 'err-comment', path: '/community/comment/breakfast', who: 'priya', ui: { text: 'Please call me on 98765 43210' } },
  F31: { title: 'Comment is too long', ref: 'err-long', path: '/community/comment/breakfast', who: 'priya', ui: { text: LONG.padEnd(512, 'and more ') } },
  F32: { title: 'Wrong PIN', ref: 'err-pin', path: '/unlock', who: 'priya', ui: { tries: 1 } },
  F33: { title: 'Notifications are off on the phone', ref: 'err-notif', path: '/profile/notifications', who: 'priya', state: (s) => ({ settings: { ...s.settings, phonePermission: 'denied' } }) },
};
