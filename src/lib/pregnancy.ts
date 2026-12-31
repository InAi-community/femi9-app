import { LIMITS } from '@/data/limits';
import { addDays, diffDays, type ISODate, plural } from './dates';

/** Last period + 280 days. A scan or doctor's date replaces it. */
export const dueFromLastPeriod = (lastPeriod: ISODate) => addDays(lastPeriod, LIMITS.pregnancyDays);

export function pregnancyInfo(due: ISODate, today: ISODate) {
  const daysToGo = diffDays(today, due);
  const daysIn = Math.max(0, LIMITS.pregnancyDays - daysToGo);
  const week = Math.floor(daysIn / 7);
  const day = daysIn % 7;
  return {
    due, daysToGo, week, day,
    /** 22 weeks, 4 days */
    label: `${plural(week, 'week')}, ${plural(day, 'day')}`,
    /** Trimester in everyday words. */
    months: week < 14 ? 'Months 1 to 3' : week < 28 ? 'Months 4 to 6' : 'Months 7 to 9',
    askMovement: week >= LIMITS.movementCheckFromWeek,
  };
}

export const isHighBP = (upper?: number, lower?: number) =>
  (upper ?? 0) >= LIMITS.bloodPressureHigh.upper || (lower ?? 0) >= LIMITS.bloodPressureHigh.lower;
