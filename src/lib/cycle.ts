import { LIMITS } from '@/data/limits';
import type { Period } from '@/state/types';
import { addDays, diffDays, fmtRange, fmtRangeLong, type ISODate, plural } from './dates';

export type Phase = 'period' | 'after' | 'fertile' | 'before';
/** What to draw on one day: in the ring, the day row and the calendar. */
export type DayKind = 'period' | 'periodLikely' | 'after' | 'fertile' | 'ovulation' | 'before' | 'plain';

export const PHASE_NAME: Record<Phase, string> = {
  period: 'Period',
  after: 'After period',
  fertile: 'Fertile days',
  before: 'Before period',
};
/** The doctor's word is used once, in Track. */
export const PHASE_DOCTOR: Record<Phase, string> = {
  period: 'the menstrual phase',
  after: 'the follicular phase',
  fertile: 'the follicular phase',
  before: 'the luteal phase',
};

export interface CycleInput {
  today: ISODate;
  periods: Period[];
  /** What she answered at sign-up. null means "I'm not sure". */
  answeredLength?: number | null;
  answeredPeriodLength?: number | null;
  hormonal?: boolean;
  teen?: boolean;
  /** Planning trusts her own answer until 3 cycles are logged. Women's Wellness waits. */
  trustAnswer?: boolean;
}

export interface CycleInfo {
  today: ISODate;
  hasData: boolean;
  start: ISODate;
  /** Day 1 is the first day of the period. */
  day: number;
  length: number;
  periodLength: number;
  /** Finished cycles, newest first. */
  cycles: { start: ISODate; length: number; periodLength: number }[];
  shortest: number;
  longest: number;
  /** Enough logged cycles to know if she is steady. */
  known: boolean;
  steady: boolean;
  /** Fertile days and ovulation may be shown. */
  showFertile: boolean;
  next: ISODate;
  nextFrom: ISODate;
  nextTo: ISODate;
  daysToNext: number;
  daysLate: number;
  ovulation: ISODate | null;
  fertileFrom: ISODate | null;
  fertileTo: ISODate | null;
  phase: Phase;
  onPeriod: boolean;
}

const average = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
export const sortPeriods = (p: Period[]) => [...p].sort((a, b) => a.start.localeCompare(b.start));

export function cycleInfo(input: CycleInput): CycleInfo {
  const { today, teen } = input;
  const periods = sortPeriods(input.periods).filter((p) => p.start <= today);
  const lastPeriod = periods.at(-1);
  const start = lastPeriod?.start ?? today;

  const lengthOf = (p: Period) => (p.end ? diffDays(p.start, p.end) + 1 : null);
  const cycles = periods
    .slice(0, -1)
    .map((p, i) => ({
      start: p.start,
      length: diffDays(p.start, periods[i + 1].start),
      periodLength: lengthOf(p) ?? LIMITS.period.default,
      hidden: p.hidden,
    }))
    .filter((c) => !c.hidden)
    .map(({ start: s, length, periodLength }) => ({ start: s, length, periodLength }))
    .reverse();

  const recent = cycles.slice(0, 6).map((c) => c.length);
  const known = cycles.length >= LIMITS.cyclesForInsights;
  const length = known ? average(recent) : (input.answeredLength ?? (recent.length ? average(recent) : LIMITS.cycle.default));
  const bleeds = periods.map(lengthOf).filter((n): n is number => n !== null);
  const periodLength = known && bleeds.length ? average(bleeds) : (input.answeredPeriodLength ?? LIMITS.period.default);

  const shortest = recent.length ? Math.min(...recent) : length;
  const longest = recent.length ? Math.max(...recent) : length;
  const usual = (n: number) => n >= LIMITS.cycle.usualMin && n <= LIMITS.cycle.usualMax;
  const steady = known && longest - shortest <= LIMITS.steadySpread && usual(shortest) && usual(longest);
  const trusted = !known && !!input.trustAnswer && input.answeredLength != null && usual(input.answeredLength);
  // PRD: only for regular cycles without hormonal birth control, and never for teens.
  const showFertile = !!lastPeriod && !teen && !input.hormonal && (steady || trusted);

  const next = addDays(start, length);
  const nextFrom = teen
    ? addDays(next, -LIMITS.teenRange.before)
    : known && !steady ? addDays(start, shortest) : next;
  const nextTo = teen ? addDays(next, LIMITS.teenRange.after) : known && !steady ? addDays(start, longest) : next;

  const day = diffDays(start, today) + 1;
  const ovulation = showFertile ? addDays(next, -LIMITS.lutealDays) : null;
  const fertileFrom = ovulation && addDays(ovulation, -LIMITS.fertileBefore);
  const fertileTo = ovulation && addDays(ovulation, LIMITS.fertileAfter);
  const onPeriod = !!lastPeriod && (lastPeriod.end ? today <= lastPeriod.end : day <= LIMITS.period.max);

  let phase: Phase = 'after';
  if (onPeriod) phase = 'period';
  else if (fertileFrom && fertileTo && today >= fertileFrom && today <= fertileTo) phase = 'fertile';
  else if (day > length - LIMITS.lutealDays) phase = 'before';

  return {
    today, hasData: !!lastPeriod, start, day, length, periodLength, cycles, shortest, longest, known, steady, showFertile,
    next, nextFrom, nextTo,
    daysToNext: diffDays(today, next),
    daysLate: Math.max(0, diffDays(nextTo, today)),
    ovulation, fertileFrom, fertileTo, phase, onPeriod,
  };
}

/** The ring stays readable up to this many dots. A longer wait keeps today on the last one. */
const RING_DAYS = 45;

/** One entry for each day of this cycle, for the ring. */
export function ringKinds(c: CycleInfo, teen = false): DayKind[] {
  const total = teen ? diffDays(c.start, c.nextTo) + 1 : c.length;
  return Array.from({ length: Math.max(total, Math.min(c.day, RING_DAYS)) }, (_, i) => {
    const date = addDays(c.start, i);
    if (i < c.periodLength) return 'period';
    if (teen) return date >= c.nextFrom && date <= c.nextTo ? 'periodLikely' : 'plain';
    if (!c.fertileFrom || !c.fertileTo) return 'plain';
    if (date === c.ovulation) return 'ovulation';
    if (date < c.fertileFrom) return 'after';
    return date <= c.fertileTo ? 'fertile' : 'before';
  });
}

/** The mark for any date, past or coming, in the day row and the calendar. */
export function dayKind(c: CycleInfo, periods: Period[], date: ISODate): DayKind | null {
  for (const p of periods) {
    const end = p.end ?? (p.start === c.start && c.onPeriod ? c.today : addDays(p.start, c.periodLength - 1));
    if (date >= p.start && date <= end) return 'period';
  }
  if (!c.hasData) return null;
  if (c.onPeriod && date > c.today && date < addDays(c.start, c.periodLength)) return 'periodLikely';
  if (date === c.ovulation) return 'ovulation';
  if (c.fertileFrom && c.fertileTo && date >= c.fertileFrom && date <= c.fertileTo) return 'fertile';
  return null;
}

/** Periods in a row that haven't come, counted from the days late. */
export const missedPeriods = (c: CycleInfo) => (c.hasData && c.daysLate > 0 ? Math.floor(c.daysLate / c.length) + 1 : 0);

/** The line in the middle of the ring: what comes next. */
export function nextLine(c: CycleInfo): string {
  const inDays = (n: number) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);
  if (c.daysLate > 0) return `Period was due ${plural(c.daysLate, 'day')} ago`;
  if (c.known && !c.steady) return `Next period between ${fmtRange(c.nextFrom, c.nextTo, 'and')}`;
  if (c.phase === 'fertile' && c.ovulation) {
    const n = diffDays(c.today, c.ovulation);
    return n >= 0 ? `Ovulation likely ${inDays(n)}` : 'Ovulation was likely yesterday';
  }
  if (c.fertileFrom && c.today < c.fertileFrom) return `Fertile days likely ${inDays(diffDays(c.today, c.fertileFrom))}`;
  return `Period likely ${inDays(c.daysToNext)}`;
}

/** "3 to 6" days from now, for the teen ring. */
export function teenCountdown(c: CycleInfo) {
  const from = Math.max(0, diffDays(c.today, c.nextFrom));
  const to = Math.max(0, diffDays(c.today, c.nextTo));
  return { from, to, dates: fmtRange(c.nextFrom, c.nextTo), long: fmtRangeLong(c.nextFrom, c.nextTo) };
}
