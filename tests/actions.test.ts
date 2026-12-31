import { beforeEach, describe, expect, it, vi } from 'vitest';
import { finishQuestions, saveDay, startPeriod } from '@/state/actions';
import { EMPTY, get, today, useApp } from '@/state/store';
import { addDays } from '@/lib/dates';

vi.mock('@/services/storage', () => ({ storage: {} }));

const now = '2026-12-23';
beforeEach(() => useApp.setState({ ...EMPTY, clock: `${now}T09:00:00`, loadedAt: Date.now() }));

describe('saving a day', () => {
  it('starts a period when bleeding has no period near it, and Undo takes both back', () => {
    const undo = saveDay(today(), { flow: 'Medium' });
    expect(get().periods).toEqual([{ start: now }]);
    undo();
    expect(get().periods).toEqual([]);
    expect(get().logs).toEqual({});
  });
  it('follows the same rule in the middle of a cycle, for today and for past days', () => {
    useApp.setState({ periods: [{ start: addDays(now, -14), end: addDays(now, -10) }] });
    saveDay(now, { flow: 'Light' });
    saveDay(addDays(now, -3), { flow: 'Light' });
    expect(get().periods).toHaveLength(1);
    saveDay(addDays(now, 1), { flow: 'Light' });
    expect(get().periods).toHaveLength(2);
  });
  it('does not start one for "None"', () => { saveDay(now, { flow: 'None', mood: 'Good' }); expect(get().periods).toEqual([]); });
});

describe('periods and the stage questions', () => {
  it('keeps the end she logged when the same start is entered again', () => {
    const own = { start: addDays(now, -9), end: addDays(now, -7) };
    useApp.setState({ periods: [own], answers: { 'plan-last': own.start } });
    startPeriod(own.start);
    finishQuestions('planning');
    expect(get()).toMatchObject({ periods: [own], stage: 'planning' });
  });
  it('gives the usual end to the answered period only, not to a newer one', () => {
    const newer = { start: addDays(now, -3) };
    useApp.setState({ periods: [newer], answers: { 'last-period': addDays(now, -40) } });
    finishQuestions('wellness');
    expect(get().periods).toEqual([{ start: addDays(now, -40), end: addDays(now, -36) }, newer]);
  });
});
