import type { Frames } from './types';

/** Page codes C. */
export const DAILY_FRAMES: Frames = {
  C1: { title: 'Home', ref: '13-home', path: '/home', who: 'priya' },
  C6: { title: 'Log today', ref: '14-log-today', path: '/home?sheet=log', who: 'priya', ui: { log: { flow: 'None', symptoms: ['Tired'], mood: 'Good' } } },
  C10: { title: 'Period started', ref: 'period-start', path: '/home?sheet=period-start', who: 'priya' },
};
