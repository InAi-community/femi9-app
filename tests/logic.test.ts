import { describe, expect, it } from 'vitest';
import { FLOWS, QUESTIONS } from '@/data/questions';
import { ageLabel, vaccineList } from '@/lib/baby';
import { cycleInfo, dayKind, nextLine, ringKinds, teenCountdown } from '@/lib/cycle';
import { addDays, addMonths, diffDays, fmtDuration, minutesBetween, monthsBetween, yearsBetween } from '@/lib/dates';
import { checkStage } from '@/lib/menopause';
import { dueFromLastPeriod, isHighBP, pregnancyInfo } from '@/lib/pregnancy';
import { babyWeightQuestion, commentError, dobError, dueDateError, formatPhone, isTeen, isUrgent, parentPhoneError, phoneError } from '@/lib/validate';
import type { Baby, Period } from '@/state/types';

/** Periods that started `lengths` days apart, the last one on `last`. */
const history = (last: string, lengths: number[]): Period[] => {
  const starts = [last];
  for (const n of lengths) starts.unshift(addDays(starts[0], -n));
  return starts.map((start) => ({ start, end: addDays(start, 4) }));
};
const today = '2026-12-23';

describe('dates', () => {
  it('handles month ends, leap years and midnight', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(diffDays('2026-12-31', '2027-01-01')).toBe(1);
    expect(monthsBetween('2026-05-20', '2026-12-19')).toBe(6);
    expect(yearsBetween('2008-12-24', today)).toBe(17);
    expect(minutesBetween('23:30', '01:00')).toBe(90);
    expect(fmtDuration(110)).toContain('1 hour');
  });
});

describe('cycle', () => {
  const steady = cycleInfo({ today, periods: history('2026-12-11', [28, 28, 28]) });
  it('counts the first day of the period as day 1, and ovulation 14 days before the next period', () => {
    expect(steady.day).toBe(13);
    expect(steady.next).toBe('2027-01-08');
    expect(steady.ovulation).toBe('2026-12-25');
    expect([steady.fertileFrom, steady.fertileTo]).toEqual(['2026-12-20', '2026-12-26']);
    expect(nextLine(steady)).toBe('Ovulation likely in 2 days');
    expect(ringKinds(steady).filter((k) => k === 'fertile' || k === 'ovulation')).toHaveLength(7);
  });
  it('waits for 3 finished cycles, unless she is planning and gave her length', () => {
    const periods = history('2026-12-11', [28, 28]);
    expect(cycleInfo({ today, periods }).showFertile).toBe(false);
    expect(cycleInfo({ today, periods, trustAnswer: true, answeredLength: 28 }).showFertile).toBe(true);
    expect(cycleInfo({ today, periods, trustAnswer: true, answeredLength: 40 }).showFertile).toBe(false);
  });
  it('hides fertile days for irregular cycles, hormones and teens', () => {
    const varied = cycleInfo({ today, periods: history('2026-12-11', [24, 35, 28]) });
    expect(varied.showFertile).toBe(false);
    expect([varied.nextFrom, varied.nextTo]).toEqual([addDays('2026-12-11', 24), addDays('2026-12-11', 35)]);
    const periods = history('2026-12-11', [28, 28, 28]);
    expect(cycleInfo({ today, periods, hormonal: true }).ovulation).toBeNull();
    const teen = cycleInfo({ today, periods, teen: true });
    expect(teen.ovulation).toBeNull();
    expect(ringKinds(teen, true)).not.toContain('fertile');
    expect(ringKinds({ ...teen, day: 1200 }, true)).toHaveLength(45);
    for (let i = -30; i < 40; i++) expect(['fertile', 'ovulation']).not.toContain(dayKind(teen, periods, addDays(today, i)));
    expect(teenCountdown(teen)).toMatchObject({ from: 14, to: 17 });
  });
  it('counts days late from the end of the range', () => {
    expect(cycleInfo({ today: '2027-01-15', periods: history('2026-12-11', [28, 28, 28]) }).daysLate).toBe(7);
  });
  it('is safe with nothing logged', () => expect(cycleInfo({ today, periods: [] })).toMatchObject({ hasData: false, showFertile: false, daysLate: 0 }));
});

describe('pregnancy', () => {
  it('is 280 days from the last period', () => {
    expect(dueFromLastPeriod('2026-07-18')).toBe('2027-04-24');
    expect(pregnancyInfo('2027-04-24', today)).toMatchObject({ label: '22 weeks, 4 days', months: 'Months 4 to 6', daysToGo: 122, askMovement: false });
    expect(pregnancyInfo(addDays(today, 84), today).askMovement).toBe(true);
  });
  it('warns at 140 or 90', () => { expect(isHighBP(140, 80)).toBe(true); expect(isHighBP(120, 90)).toBe(true); expect(isHighBP(139, 89)).toBe(false); });
  it('checks scan dates', () => {
    expect(dueDateError('2027-04-24', today)).toBeNull();
    expect(dueDateError('2026-04-24', today)).toBe('This date has passed. Did you mean 2027?');
    expect(dueDateError('2028-01-01', today)).toMatch(/more than 9 months/);
  });
});

describe('baby', () => {
  const baby: Baby = { id: 'a', name: 'A', dob: '2026-05-20', chart: 'girl', growth: [], vaccines: {}, milestones: [] };
  it('says age in weeks, then months, then years', () => {
    expect(ageLabel(baby.dob, '2026-06-10')).toBe('3 weeks');
    expect(ageLabel(baby.dob, today)).toBe('7 months');
    expect(ageLabel('2024-04-01', today)).toBe('2 years, 8 months');
  });
  it('knows which vaccines are late', () => {
    const list = vaccineList(baby, today);
    expect(list[0].status).toBe('overdue');
    expect(vaccineList({ ...baby, vaccines: { [list[0].id]: '2026-05-21' } }, today)[0].status).toBe('given');
  });
  it('asks about a slipped decimal point, never blocks', () => {
    expect(babyWeightQuestion(7.6, 7, 'girl')).toBeNull();
    expect(babyWeightQuestion(76, 7, 'girl')?.guess).toBe(7.6);
  });
});

describe('menopause check', () => {
  it('gives the three results', () => {
    expect(checkStage({ age: 51, lastPeriod: 'More than a year ago' }).result).toBe('reached');
    expect(checkStage({ age: 47, changes: ['Further apart'], hormones: 'No' }).result).toBe('close');
    expect(checkStage({ age: 51, lastPeriod: 'More than a year ago', hormones: 'Yes' }).result).toBe('unclear');
    expect(checkStage({ age: 35, lastPeriod: 'More than a year ago' }).result).toBe('unclear');
  });
});

describe('forms', () => {
  it('sends 11 to 17 to the teen flow', () => {
    expect(isTeen('2008-12-24', today)).toBe(true);
    expect(isTeen('2008-12-23', today)).toBe(false);
    expect(dobError('2015-12-24', today)).toMatch(/11 or older/);
    expect(dobError('2015-12-23', today)).toBeNull();
  });
  it('checks phone numbers', () => {
    expect(formatPhone('919876543210')).toBe('+91 98765 43210');
    expect(phoneError('98765432')).toBe('This number is 2 digits short.');
    expect(phoneError('1234567890')).toMatch(/start with/);
    expect(parentPhoneError('+91 98765 43210', '9876543210')).toMatch(/your own number/);
  });
  it('stops numbers and links in comments, and catches urgent words', () => {
    expect(commentError('Call me on 98765 43210')).toMatch(/phone number/);
    expect(commentError('see www.example.com')).toMatch(/link/);
    expect(commentError('Thank you, that helped')).toBeNull();
    expect(isUrgent('I have heavy bleeding')).toBe(true);
    expect(isUrgent('Is it normal to feel tired?')).toBe(false);
    for (const t of ['I feel faint', 'I fainted today', 'She is fainting']) expect(isUrgent(t)).toBe(true);
    for (const t of ['My test has a faint line', 'What does a faint second line mean?']) expect(isUrgent(t)).toBe(false);
  });
  it('lets her write a date, but not a number dressed as one', () => {
    for (const t of ['It came on 23-12-2026', 'It came on 2026-12-23', 'From 1/12/2026 to 05/12/2026']) expect(commentError(t)).toBeNull();
    for (const t of ['98-76-543210', '9876-54-3210', '23-12-2026 98765 43210']) expect(commentError(t)).toMatch(/phone number/);
  });
});

it('every question in every flow exists', () => {
  for (const [stage, ids] of Object.entries(FLOWS)) for (const id of ids) expect(QUESTIONS[id], `${stage}: ${id}`).toBeDefined();
});
