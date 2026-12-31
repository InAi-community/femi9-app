import type { Frames } from './types';

/** Page codes D. */
export const STAGE_FRAMES: Frames = {
  D1: { title: 'Teen Care: home', ref: '21-teen-home', path: '/home', who: 'meera' },
  D8: { title: 'Planning for Pregnancy: home', ref: '22-planning-home', path: '/home', who: 'divya' },
  D14: { title: 'Pregnancy Care: home', ref: '24-pregnancy-home', path: '/home', who: 'meena' },
  D27: { title: 'Motherhood and Baby: home', ref: '28-baby-home', path: '/home', who: 'kavya' },
  D44: { title: 'Menopause Care: check-in', ref: '32-menopause', path: '/home', who: 'lakshmi',
    state: (s) => ({ logs: { ...s.logs, '2026-12-23': { symptoms: ['Hot flashes', 'Poor sleep'], affect: 'Somewhat' } } }) },
};
