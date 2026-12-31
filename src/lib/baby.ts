import { LIMITS } from '@/data/limits';
import { VACCINES } from '@/data/baby';
import type { Baby, GrowthMeasure } from '@/state/types';
import { addDays, addMonths, diffDays, type ISODate, monthsBetween, plural } from './dates';

export const babyWeeks = (dob: ISODate, today: ISODate) => Math.floor(diffDays(dob, today) / 7);
export const babyMonths = monthsBetween;

/** Weeks until 3 months, then months, then years. */
export function ageLabel(dob: ISODate, today: ISODate) {
  const months = monthsBetween(dob, today);
  if (months < 3) return plural(Math.max(0, babyWeeks(dob, today)), 'week');
  if (months < 24) return plural(months, 'month');
  const rest = months % 12;
  return plural(Math.floor(months / 12), 'year') + (rest ? `, ${plural(rest, 'month')}` : '');
}

/** Age in months for the growth chart. Early babies use corrected age until 2 years. */
export function chartMonths(baby: Baby, date: ISODate) {
  const real = diffDays(baby.dob, date) / 30.4375;
  const corrected = real - ((baby.weeksEarly ?? 0) * 7) / 30.4375;
  return Math.max(0, real < LIMITS.correctedAgeUntilMonths ? corrected : real);
}

/** Her newest measurement, or the newest one that has this number. */
export const lastGrowth = (baby: Baby, measure?: GrowthMeasure) =>
  baby.growth.filter((g) => !measure || g[measure] != null).sort((a, b) => a.date.localeCompare(b.date)).at(-1);

export interface VaccineItem {
  id: string;
  name: string;
  at: string;
  due: ISODate;
  given?: ISODate;
  status: 'given' | 'overdue' | 'soon' | 'later';
  daysLate: number;
}

export function vaccineList(baby: Baby, today: ISODate): VaccineItem[] {
  return VACCINES.map((v) => {
    const base = v.after ? baby.vaccines[v.after] : undefined;
    const due = v.after
      ? addDays(base ?? dueDate(baby.dob, VACCINES.find((x) => x.id === v.after)!), v.gapDays ?? 28)
      : dueDate(baby.dob, v);
    const given = baby.vaccines[v.id];
    const left = diffDays(today, due);
    return {
      id: v.id, name: v.name, at: v.at, due, given, daysLate: Math.max(0, -left),
      status: given ? 'given' : left < 0 ? 'overdue' : left <= 30 ? 'soon' : 'later',
    };
  });
}
const dueDate = (dob: ISODate, v: { weeks?: number; months?: number }) =>
  v.months ? addMonths(dob, v.months) : addDays(dob, (v.weeks ?? 0) * 7);
