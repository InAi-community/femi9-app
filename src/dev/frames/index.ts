import type { AppState } from '@/state/types';
import { PERSONAS } from '../personas';
import { COMMUNITY_FRAMES } from './community';
import { DAILY_FRAMES } from './daily';
import { ERROR_FRAMES } from './errors';
import { SIGNUP_FRAMES } from './signup';
import { STAGE_FRAMES } from './stages';
import type { Frames } from './types';

/** Every frame on the board by its code (A1 to F33). Open one with ?frame=C8, or see /screens. */
export const FRAMES: Frames = { ...SIGNUP_FRAMES, ...DAILY_FRAMES, ...STAGE_FRAMES, ...COMMUNITY_FRAMES, ...ERROR_FRAMES };

/** Opening ?frame=C8 replaces what is on screen with sample data, so release builds leave it out. */
export const FRAMES_ON = __DEV__ || !!process.env.EXPO_PUBLIC_FRAMES;

// scripts/compare.py reads the list from the page.
if (FRAMES_ON) Object.assign(globalThis, { FEMI9_FRAMES: FRAMES });

export function seedFor(code: string): AppState {
  const f = FRAMES[code];
  const s = PERSONAS[f.who]();
  return { ...s, ...(typeof f.state === 'function' ? f.state(s) : f.state) };
}
export const frameHref = (code: string) => {
  const { path } = FRAMES[code];
  return `${path}${path.includes('?') ? '&' : '?'}frame=${code}`;
};
