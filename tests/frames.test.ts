import { expect, it } from 'vitest';
import { SIGNUP_FRAMES } from '@/dev/frames/signup';
import { DAILY_FRAMES } from '@/dev/frames/daily';
import { STAGE_FRAMES } from '@/dev/frames/stages';
import { COMMUNITY_FRAMES } from '@/dev/frames/community';
import { ERROR_FRAMES } from '@/dev/frames/errors';

it('has every drawing on the board once', () => {
  const all = [SIGNUP_FRAMES, DAILY_FRAMES, STAGE_FRAMES, COMMUNITY_FRAMES, ERROR_FRAMES].flatMap((f) => Object.entries(f));
  expect(new Set(all.map(([code]) => code)).size).toBe(211);
  expect(new Set(all.map(([, f]) => f.ref)).size).toBe(211);
});
