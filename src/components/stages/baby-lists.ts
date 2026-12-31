import { MILESTONES } from '@/data/baby';
import { WHO } from '@/data/who';
import { babyMonths, chartMonths, vaccineList } from '@/lib/baby';
import type { ISODate } from '@/lib/dates';
import type { Baby, GrowthMeasure } from '@/state/types';

export const MEASURES = { Weight: ['weight', 'kg'], Length: ['length', 'cm'], Head: ['head', 'cm'] } as const satisfies Record<string, readonly [GrowthMeasure, string]>;
export type MeasureName = keyof typeof MEASURES;

/** The milestones for the baby's age. */
export function milestonesFor(b: Baby, today: ISODate) {
  const m = babyMonths(b.dob, today);
  return (MILESTONES.find((x) => m >= x.from && m <= x.to) ?? MILESTONES.at(-1)!).items;
}
export function vaccineGroups(b: Baby, today: ISODate) {
  const all = vaccineList(b, today);
  return {
    late: all.filter((v) => v.status === 'overdue'), soon: all.filter((v) => v.status === 'soon'), later: all.filter((v) => v.status === 'later'),
    given: all.filter((v) => v.status === 'given').sort((x, y) => y.given!.localeCompare(x.given!)),
  };
}
const bandAt = (b: Baby, k: GrowthMeasure, date: ISODate) => WHO[b.chart][k][Math.min(36, Math.round(chartMonths(b, date)))];
export function insideRange(b: Baby, k: GrowthMeasure, date: ISODate, value: number) {
  const [low, , high] = bandAt(b, k, date);
  return value >= low && value <= high;
}
/** Catches slips of the finger, such as 672 for 67.2. Weight has its own question (babyWeightQuestion). */
export function looksWrong(b: Baby, k: GrowthMeasure, date: ISODate, text: string) {
  if (!text) return null;
  const n = Number(text);
  if (!(n > 0)) return 'Numbers only, like 67.2';
  const [low, , high] = bandAt(b, k, date);
  return n < low * 0.6 || n > high * 1.4 ? 'Please check this number.' : null;
}
