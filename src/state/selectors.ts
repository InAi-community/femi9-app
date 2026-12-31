import { useMemo } from 'react';
import { cycleInfo, dayKind } from '@/lib/cycle';
import { addDays, type ISODate, yearsBetween } from '@/lib/dates';
import { pregnancyInfo } from '@/lib/pregnancy';
import type { AppState, DayLog } from './types';
import { useApp, useToday } from './store';

/** Everything the cycle screens need, worked out from her logs. */
export function useCycle() {
  const today = useToday();
  const { periods, answers, stage } = useApp();
  return useMemo(() => {
    const key = stage === 'teen' ? 'teen-cycle' : stage === 'planning' ? 'plan-cycle' : 'cycle-length';
    const len = answers[key];
    const bleed = answers[stage === 'teen' ? 'teen-length' : 'period-length'];
    const c = cycleInfo({
      today, periods, teen: stage === 'teen', trustAnswer: stage === 'planning',
      answeredLength: typeof len === 'number' ? len : null,
      answeredPeriodLength: typeof bleed === 'number' ? bleed : null,
      // TODO(client): the PRD hides ovulation for women on hormonal birth control, but no question
      // asks about it yet. Add one to data/questions.ts with the id "hormonal" and this works.
      hormonal: answers.hormonal === 'Yes',
    });
    return { ...c, mark: (d: ISODate) => dayKind(c, periods, d) };
  }, [today, periods, answers, stage]);
}

export function usePregnancy() {
  const today = useToday();
  const due = useApp((s) => s.pregnancy?.due);
  return due ? pregnancyInfo(due, today) : null;
}
export const useBaby = () => useApp((s) => s.babies.find((b) => b.id === s.babyId) ?? s.babies[0] ?? null);
export const useAge = () => {
  const today = useToday();
  const dob = useApp((s) => s.profile.dob);
  return dob ? yearsBetween(dob, today) : 30;
};

export const hasLog = (l?: DayLog) => !!l && Object.values(l).some((v) => (Array.isArray(v) ? v.length > 0 : v != null && v !== ''));
/** Was each of the last 7 days logged? Oldest first, today last. */
export const lastSeven = (s: Pick<AppState, 'logs'>, today: ISODate) =>
  Array.from({ length: 7 }, (_, i) => hasLog(s.logs[addDays(today, i - 6)]));

/** How often each symptom was logged since a date, most first. */
export function topSymptoms(logs: AppState['logs'], since?: ISODate) {
  const n: Record<string, number> = {};
  for (const [d, l] of Object.entries(logs)) if (!since || d >= since) for (const x of l.symptoms ?? []) n[x] = (n[x] ?? 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1]);
}
/** "Good" and "Tired" become two short lines for a history row. */
export function describeLog(l: DayLog | undefined, period: boolean): [title: string, sub: string] {
  if (!hasLog(l)) return ['Nothing logged', 'Add it now'];
  const flow = l!.flow && l!.flow !== 'None' ? `${l!.flow} flow` : '';
  const feel = l!.symptoms?.length ? l!.symptoms.join(', ') : '';
  if (period || flow) {
    const rest = [feel, l!.mood && !['Great', 'Good'].includes(l!.mood) ? (feel ? l!.mood.toLowerCase() : l!.mood) : ''].filter(Boolean).join(', ');
    return [flow || 'No flow', rest];
  }
  return [l!.mood ?? feel, l!.mood ? feel || 'No symptoms' : ''];
}
