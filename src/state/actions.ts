/** Everything that changes her data. Screens call these and never write to the store directly. */
import { LIMITS } from '@/data/limits';
import { QUESTIONS } from '@/data/questions';
import { vaccineList } from '@/lib/baby';
import { addDays, diffDays, type ISODate } from '@/lib/dates';
import { sortPeriods } from '@/lib/cycle';
import { dueFromLastPeriod } from '@/lib/pregnancy';
import { get, stamp, today, update } from './store';
import type { Answer, Baby, BabyLog, DayLog, StageId } from './types';

/* ---- logs ---- */
export function saveLog(date: ISODate, patch: DayLog) {
  update((s) => ({ logs: { ...s.logs, [date]: { ...s.logs[date], ...patch } } }));
}
export function deleteLog(date: ISODate) {
  update((s) => ({ logs: Object.fromEntries(Object.entries(s.logs).filter(([d]) => d !== date)) }));
}
/**
 * Saves a day from Log today or a past day. Bleeding with no period near it is a period we didn't know of, so it starts one.
 * Returns the way back, for Undo.
 */
export function saveDay(date: ISODate, log: DayLog) {
  const { logs, periods } = get();
  saveLog(date, log);
  if (log.flow && log.flow !== 'None' && !periods.some((p) => Math.abs(diffDays(p.start, date)) < LIMITS.cycle.min)) startPeriod(date);
  return () => { restoreLog(date, logs[date]); update({ periods }); };
}
export function restoreLog(date: ISODate, before: DayLog | undefined) {
  if (before) update((s) => ({ logs: { ...s.logs, [date]: before } }));
  else deleteLog(date);
}

/* ---- periods ---- */
export function startPeriod(start: ISODate) {
  update((s) => {
    // Already there: keep it as it is, with the end she logged.
    if (s.periods.some((p) => p.start === start)) return {};
    // The same period entered twice (within 10 days) moves the date, it doesn't add another.
    const others = s.periods.filter((p) => Math.abs(diffDays(p.start, start)) > 10);
    return { periods: sortPeriods([...others, { start }]) };
  });
}
export function endPeriod(end: ISODate) {
  update((s) => {
    const list = sortPeriods(s.periods);
    const last = list.pop();
    return last ? { periods: [...list, { ...last, end: end < last.start ? last.start : end }] } : {};
  });
}
export function toggleHiddenCycle(start: ISODate) {
  update((s) => ({ periods: s.periods.map((p) => (p.start === start ? { ...p, hidden: !p.hidden } : p)) }));
}

/* ---- stage questions ---- */
export function saveAnswer(id: string, value: Answer) {
  update((s) => ({ answers: { ...s.answers, [id]: value } }));
}

const text = (id: string) => {
  const a = get().answers[id];
  return typeof a === 'string' ? a : undefined;
};
const num = (id: string) => {
  const a = get().answers[id];
  return typeof a === 'number' ? a : undefined;
};

/** After the last question: turn the answers into data the trackers use, and open the stage. */
export function finishQuestions(stage: StageId) {
  const s = get();
  const ids = { teen: ['teen-last', 'teen-length'], wellness: ['last-period', 'period-length'], planning: ['plan-last', ''] } as const;
  if (stage === 'teen' || stage === 'wellness' || stage === 'planning') {
    const last = text(ids[stage][0]);
    if (last) {
      startPeriod(last);
      // Only this period gets the usual end, and never over one she logged herself.
      const end = addDays(last, (num(ids[stage][1]) ?? LIMITS.period.default) - 1);
      if (end < today()) update((x) => ({ periods: x.periods.map((p) => (p.start === last && !p.end ? { ...p, end } : p)) }));
    }
  }
  if (stage === 'pregnancy') {
    const a = s.answers['preg-date'];
    const own = a && typeof a === 'object' && !Array.isArray(a) ? a : null;
    const last = sortPeriods(s.periods).at(-1)?.start;
    if (own?.choice === 'doctor' && own.date) update({ pregnancy: { due: own.date, source: 'doctor' } });
    else if (own?.date) update({ pregnancy: { due: dueFromLastPeriod(own.date), source: 'period' } });
    else if (last) update({ pregnancy: { due: dueFromLastPeriod(last), source: 'period' } });
  }
  if (stage === 'motherhood') addBabyFromAnswers();
  update({ stage, quiz: null });
}

function addBabyFromAnswers() {
  const { answers } = get();
  const birth = (answers['baby-birth'] ?? {}) as Record<string, string>;
  if (!birth.dob) return;
  const size = (answers['baby-size'] ?? {}) as Record<string, string>;
  const done = Array.isArray(answers['baby-vaccines']) ? answers['baby-vaccines'] : [];
  const number = (v?: string) => (v ? Number(v) || undefined : undefined);
  const vaccineIds: Record<string, string[]> = QUESTIONS['baby-vaccines'].map ?? {};
  const baby: Baby = {
    id: `b${Date.now()}`,
    name: birth.name || 'Baby',
    dob: birth.dob,
    chart: answers['baby-chart'] === 'Boy' ? 'boy' : 'girl',
    // TODO(client): the question asks if, not how early. 4 weeks stands in until there is a second question.
    weeksEarly: answers['baby-early'] === 'Yes' ? 4 : 0,
    growth: size.weight || size.length || size.head
      ? [{ date: birth.dob, weight: number(size.weight), length: number(size.length), head: number(size.head) }] : [],
    vaccines: {},
    milestones: [],
  };
  // She only ticks what is done, so the day it was due stands in for the day it was given.
  for (const id of done.flatMap((d) => vaccineIds[d] ?? [])) {
    const due = vaccineList(baby, today()).find((v) => v.id === id)?.due;
    if (due) baby.vaccines[id] = due;
  }
  update((s) => ({
    babies: [...s.babies, baby],
    babyId: baby.id,
    // Baby answers are per child, so the next one starts clean.
    answers: Object.fromEntries(Object.entries(s.answers).filter(([k]) => !k.startsWith('baby-'))),
  }));
}

/* ---- baby ---- */
export function updateBaby(id: string, change: (b: Baby) => Partial<Baby>) {
  update((s) => ({ babies: s.babies.map((b) => (b.id === id ? { ...b, ...change(b) } : b)) }));
}
export const logBaby = (log: Omit<BabyLog, 'babyId'>) =>
  update((s) => (s.babyId ? { babyLogs: [...s.babyLogs, { ...log, babyId: s.babyId }] } : {}));

/* ---- lists ---- */
const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
export const toggleSaved = (id: string) => update((s) => ({ saved: flip(s.saved, id) }));
export const toggleLiked = (id: string) => update((s) => ({ liked: flip(s.liked, id) }));
export const toggleNotUseful = (id: string) => update((s) => ({ notUseful: flip(s.notUseful, id) }));
export const toggleReady = (id: string) => update((s) => ({ ready: flip(s.ready, id) }));

/* ---- settings and consent ---- */
export const setSettings = (p: Partial<ReturnType<typeof get>['settings']>) =>
  update((s) => ({ settings: { ...s.settings, ...p } }));
export const setProfile = (p: Partial<ReturnType<typeof get>['profile']>) =>
  update((s) => ({ profile: { ...s.profile, ...p } }));
export const giveConsent = (p: Partial<ReturnType<typeof get>['consent']>) =>
  update((s) => ({ consent: { ...s.consent, ...p, at: s.consent.at ?? stamp() } }));
