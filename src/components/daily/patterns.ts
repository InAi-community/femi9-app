import type { CycleInfo } from '@/lib/cycle';
import { addMonths, diffDays, type ISODate, makeISO, parts } from '@/lib/dates';
import type { AppState, Period } from '@/state/types';

/** Enough days before we say when something tends to happen. */
const ENOUGH = 5;

/** "Mostly on days 1 and 2": said only when more than half of the logged days agree. */
export function whenItHappens(logs: AppState['logs'], periods: Period[], symptom: string): string | undefined {
  const days = Object.keys(logs).filter((d) => logs[d].symptoms?.includes(symptom));
  if (days.length < ENOUGH) return undefined;
  const near = (test: (gap: number) => boolean) => days.filter((d) => periods.some((p) => test(diffDays(p.start, d)))).length / days.length > 0.5;
  if (near((gap) => gap === 0 || gap === 1)) return 'Mostly on days 1 and 2';
  if (near((gap) => gap >= -7 && gap < 0)) return 'Mostly in the week before your period';
  return undefined;
}

/** What to draw for each day of a finished cycle. Fertile days are counted back from its end, as in lib/cycle. */
export function pillsOf(cycle: CycleInfo['cycles'][number], fertile: boolean, limits: { lutealDays: number; fertileBefore: number; fertileAfter: number }): ('p' | 'f' | '')[] {
  const ovulation = cycle.length - limits.lutealDays;
  return Array.from({ length: cycle.length }, (_, i) => (i < cycle.periodLength ? 'p' : fertile && i >= ovulation - limits.fertileBefore && i <= ovulation + limits.fertileAfter ? 'f' : ''));
}

/** "3 months" is this month and the two before it. */
export function summaryStart(today: ISODate, months: number): ISODate {
  const { y, m } = parts(addMonths(today, 1 - months));
  return makeISO(y, m, 1);
}
