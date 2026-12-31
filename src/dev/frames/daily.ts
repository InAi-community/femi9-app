import type { AppState } from '@/state/types';
import type { Frames } from './types';

const ended = (start: string, end: string) => ({ start, end });
/** Priya's next period has begun: 9 January is day 2. */
const onPeriod = (s: AppState): Partial<AppState> => ({ clock: '2027-01-09T09:41:00', periods: [...s.periods, { start: '2027-01-08' }] });
const day = { flow: 'Medium', symptoms: ['Cramps'], mood: 'Good' };

/** Page codes C. */
export const DAILY_FRAMES: Frames = {
  C1: { title: 'Home', ref: '13-home', path: '/home', who: 'priya' },
  C2: { title: 'Home, first week', ref: 'home-first', path: '/home', who: 'priya', state: (s) => ({ periods: s.periods.slice(-1), logs: {} }) },
  C3: { title: 'Home, on her period', ref: 'home-period', path: '/home', who: 'priya', state: onPeriod },
  C4: {
    title: 'Home, period late', ref: 'home-late', path: '/home', who: 'priya',
    state: { clock: '2027-01-15T09:41:00', logs: Object.fromEntries(['09', '10', '12', '13', '14'].map((d) => [`2027-01-${d}`, { mood: 'Good' as const }])) },
  },
  C5: {
    title: 'Home, cycle varies', ref: 'home-irregular', path: '/home', who: 'priya',
    state: { periods: [ended('2026-09-16', '2026-09-20'), ended('2026-10-14', '2026-10-18'), ended('2026-11-17', '2026-11-21'), ended('2026-12-11', '2026-12-15')] },
  },
  C6: { title: 'Log today', ref: '14-log-today', path: '/home?sheet=log', who: 'priya', ui: { log: { flow: 'None', symptoms: ['Tired'], mood: 'Good' } } },
  C7: { title: 'All symptoms', ref: 'log-symptoms', path: '/home?sheet=symptoms', who: 'priya', ui: { log: { symptoms: ['Tired', 'Back pain'] } } },
  C8: { title: 'Saved for today', ref: 'log-saved', path: '/home', who: 'priya', ui: { toast: { text: 'Saved for today', action: 'Undo' } } },
  C9: { title: 'Tip after a log', ref: 'log-tip', path: '/home?sheet=log-tip&for=Tired', who: 'priya' },
  C10: { title: 'Period started', ref: 'period-start', path: '/home?sheet=period-start', who: 'priya' },
  C11: { title: 'Period ended', ref: 'period-end', path: '/home?sheet=period-end', who: 'priya', state: onPeriod },
  C12: { title: 'Track, today', ref: '15-track-today', path: '/track', who: 'priya' },
  C13: { title: 'Calendar', ref: '16-calendar', path: '/track/calendar', who: 'priya' },
  C14: { title: 'Insights', ref: '17-insights', path: '/track/insights', who: 'priya' },
  C15: { title: 'Hide an unusual cycle', ref: 'hide-cycle', path: '/track/insights?sheet=hide', who: 'priya', ui: { cycle: '2026-09-18' } },
  C16: { title: 'History', ref: '18-history', path: '/history', who: 'priya' },
  C17: { title: 'Change a day', ref: 'edit-day', path: '/day?date=2026-12-13', who: 'priya', ui: { log: day } },
  // Drawn over History. In the app it opens where she tapped Delete, so "Keep it" loses nothing.
  C18: { title: 'Delete a log', ref: 'delete-log', path: '/day?date=2026-12-13&sheet=delete', who: 'priya', ui: { log: day } },
  C19: { title: 'Activity summary', ref: '19-activity-summary', path: '/summary', who: 'priya' },
  C20: { title: 'Summary is ready', ref: 'pdf-preview', path: '/summary/preview', who: 'priya' },
  C21: { title: 'Article', ref: '20-article', path: '/articles/iron', who: 'priya' },
  C22: { title: 'All articles', ref: 'articles', path: '/articles', who: 'priya' },
  C23: { title: 'Saved', ref: 'saved', path: '/saved', who: 'priya' },
  C24: { title: 'When to see a doctor', ref: 'doctor', path: '/doctor', who: 'priya' },
  C25: { title: 'Leaving for the website', ref: 'leaving', path: '/home?sheet=leaving', who: 'priya' },
  C26: { title: 'Lock screen messages', ref: 'lock-screen', path: '/lock-screen', who: 'priya' },
};
