/** Sample women from the mockups, with the data that makes each screen look as drawn. Demo only. */
import { FLOWS } from '@/data/questions';
import { addDays } from '@/lib/dates';
import { vaccineList } from '@/lib/baby';
import { EMPTY } from '@/state/store';
import type { AppState, Baby, DayLog, Period } from '@/state/types';

export type PersonaId = 'new' | 'priya' | 'meera' | 'divya' | 'meena' | 'kavya' | 'lakshmi';
/** The moment the mockups were drawn for. */
export const CLOCK = '2026-12-23T09:41:00';

const consent = { logs: true, terms: true, offers: true, at: '2026-08-21T09:00:00', parentAt: null, comment: true, ask: true };
const settings = { ...EMPTY.settings, phonePermission: 'granted' as const, community: false };
const base = (p: Partial<AppState>): AppState => structuredClone({ ...EMPTY, clock: CLOCK, signedIn: true, consent, settings, ...p });
const profile = (name: string, dob: string) => ({ ...EMPTY.profile, name, dob });
const period = (start: string, days: number): Period => ({ start, end: addDays(start, days - 1) });

const priyaPeriods = ['2026-08-21', '2026-09-18', '2026-10-17', '2026-11-13', '2026-12-11'].map((s) => period(s, 5));
function priyaLogs() {
  const logs: Record<string, DayLog> = {
    '2026-12-22': { flow: 'None', mood: 'Good', symptoms: ['Tired'] }, '2026-12-21': { mood: 'Good' }, '2026-12-20': { mood: 'Okay', symptoms: ['Bloating'] },
    '2026-12-19': { mood: 'Good' }, '2026-12-17': { mood: 'Great' },
    '2026-12-15': { flow: 'Light', mood: 'Okay' }, '2026-12-14': { flow: 'Light', symptoms: ['Tired'] }, '2026-12-13': { flow: 'Medium', symptoms: ['Cramps'], mood: 'Okay' },
    '2026-12-12': { flow: 'Heavy', symptoms: ['Cramps'], mood: 'Low' }, '2026-12-11': { flow: 'Medium', symptoms: ['Cramps', 'Tired'] },
    '2026-12-10': { symptoms: ['Tired'] }, '2026-12-09': { symptoms: ['Tired', 'Bloating'] }, '2026-12-08': { symptoms: ['Tired'] }, '2026-12-07': { symptoms: ['Tired'] },
    '2026-11-14': { flow: 'Heavy', symptoms: ['Cramps'] }, '2026-11-13': { flow: 'Medium', symptoms: ['Cramps'] }, '2026-11-11': { symptoms: ['Tired', 'Bloating'] }, '2026-11-10': { symptoms: ['Tired'] },
    '2026-10-18': { flow: 'Heavy', symptoms: ['Cramps'] }, '2026-10-17': { flow: 'Medium', symptoms: ['Cramps'] }, '2026-10-15': { symptoms: ['Bloating'] },
  };
  for (let d = '2026-08-21'; Object.keys(logs).length < 61; d = addDays(d, 1)) logs[d] ??= { mood: 'Good' };
  return logs;
}
const checkedIn = (symptoms: Record<string, string[]>): Record<string, DayLog> =>
  Object.fromEntries(Object.entries(symptoms).map(([d, x]) => [d, { symptoms: x, affect: 'Somewhat' }]));

function aadhya(): Baby {
  const b: Baby = {
    id: 'aadhya', name: 'Aadhya', dob: '2026-05-20', chart: 'girl', weeksEarly: 0, vaccines: {},
    milestones: ['Rolls over both ways', 'Laughs out loud', 'Reaches for toys'],
    growth: [
      { date: '2026-05-20', weight: 3.1, length: 49, head: 33.8 }, { date: '2026-07-05', weight: 4.5, length: 55.2, head: 37.2 }, { date: '2026-08-04', weight: 5.3, length: 58.6, head: 38.9 },
      { date: '2026-09-04', weight: 6, length: 61.3, head: 40.2 }, { date: '2026-10-19', weight: 6.7, length: 64.2, head: 41.6 }, { date: '2026-12-01', weight: 7.3, length: 66.4, head: 42.5 },
    ],
  };
  for (const id of ['birth', 'w6', 'w10', 'w14']) b.vaccines[id] = vaccineList(b, '2026-12-23').find((v) => v.id === id)!.due;
  b.vaccines.flu1 = '2026-11-28';
  return b;
}
const arjun: Baby = { id: 'arjun', name: 'Arjun', dob: '2024-03-10', chart: 'boy', growth: [], vaccines: {}, milestones: [] };

export const PERSONAS: Record<PersonaId, () => AppState> = {
  /** Halfway through sign-up. */
  new: () => ({ ...structuredClone(EMPTY), clock: CLOCK }),
  priya: () => base({
    profile: profile('Priya', '1997-03-14'), stage: 'wellness', periods: priyaPeriods, logs: priyaLogs(), saved: ['tip-iron', 'sleep', 'tip-stretch'],
    answers: { 'your-day': 'Working woman', 'last-period': '2026-12-11', 'cycle-length': 28, 'period-length': 5, diet: 'Vegetarian', goals: ['Know when my period is due', 'Understand my symptoms'] },
    ask: { day: '2026-12-23', used: 3, messages: [
      { from: 'me', text: 'Is it normal to feel tired before my period?' },
      { from: 'ai', text: 'Yes, many people do. Hormone levels drop in the days before a period, and sleep can get lighter.\n\nRegular sleep, water and iron-rich food may help.', seeDoctor: 'you stay tired after your period ends, or it gets in the way of your day.' },
    ] },
    chats: { breakfast: [
      { from: 'me', text: 'Can I have ragi every day?', at: '2026-12-21T18:20:00' }, { from: 'auto', text: 'Thank you! Our team has your message and will reply soon.', at: '2026-12-21T18:20:01' },
      { from: 'team', text: 'For most people, yes. One bowl a day is a good start. If you have kidney stones or a thyroid condition, check with your doctor first.', at: '2026-12-22T16:10:00' },
    ] },
  }),
  /** 14 years old */
  meera: () => base({
    profile: { ...profile('Meera', '2012-03-14'), phone: '9876543210', parentName: 'Lakshmi', parentPhone: '9840012345' }, stage: 'teen',
    consent: { ...consent, offers: false, comment: false, ask: false, parentAt: '2026-09-11T18:00:00' },
    periods: [period('2026-09-11', 5), period('2026-10-06', 4), period('2026-11-05', 5), period('2026-12-01', 5)], ready: ['Two pads in my school bag'],
    logs: {
      '2026-12-01': { flow: 'Medium', symptoms: ['Cramps'] }, '2026-12-02': { flow: 'Medium', symptoms: ['Cramps'] }, '2026-11-05': { symptoms: ['Cramps', 'Tired'] }, '2026-11-06': { symptoms: ['Cramps', 'Tired'] },
      '2026-10-06': { symptoms: ['Cramps', 'Tired'] },
    },
    answers: { 'teen-last': '2026-12-01', 'teen-cycle': 27, 'teen-length': 5, 'teen-flow': 'Medium', 'teen-problems': ['Cramps'] },
  }),
  divya: () => base({
    profile: profile('Divya', '1995-07-02'), stage: 'planning', periods: [period('2026-12-12', 5)],
    answers: { 'plan-last': '2026-12-12', 'plan-cycle': 28, 'plan-time': 'Less than 6 months', 'plan-health': ['None of these'] },
  }),
  /** 22 weeks, 4 days */
  meena: () => base({
    profile: profile('Meena', '1996-02-11'), stage: 'pregnancy', pregnancy: { due: '2027-04-24', source: 'doctor' },
    vitals: [{ at: '2026-12-16T10:00:00', weight: 61.4, upper: 112, lower: 74, symptoms: [] }],
    kicks: [
      { at: '2026-12-20T21:30:00', minutes: 19, count: 10 }, { at: '2026-12-21T21:05:00', minutes: 21, count: 10 },
      { at: '2026-12-22T21:10:00', minutes: 24, count: 10 }, { at: '2026-12-23T09:23:00', minutes: 18, count: 10 },
    ],
    contractions: [{ at: '2026-12-23T09:14:00', seconds: 42 }, { at: '2026-12-23T09:23:00', seconds: 40 }, { at: '2026-12-23T09:31:00', seconds: 45 }],
    answers: { 'preg-confirm': 'Yes', 'preg-date': { choice: 'doctor', date: '2027-04-24' }, 'preg-first': 'Yes', 'preg-health': ['None of these'], 'preg-babies': 'One' },
  }),
  kavya: () => base({
    profile: profile('Kavya', '1994-11-05'), stage: 'motherhood', babies: [aadhya(), arjun], babyId: 'aadhya',
    babyLogs: [
      { babyId: 'aadhya', kind: 'sleep', date: '2026-12-23', time: '02:00', minutes: 110 }, { babyId: 'aadhya', kind: 'sleep', date: '2026-12-23', time: '06:30', minutes: 80 },
      ...['02:10', '06:00', '09:30'].map((time) => ({ babyId: 'aadhya', kind: 'feed' as const, date: '2026-12-23', time, type: 'Bottle', amount: 120 })),
      ...['02:15', '05:50', '07:55', '09:10'].map((time) => ({ babyId: 'aadhya', kind: 'diaper' as const, date: '2026-12-23', time, type: 'Wet' })),
    ],
    answers: { 'mum-delivery': 'C-section', 'mum-feeding': 'Both', 'mum-periods': 'Not yet', 'mum-health': ['Poor sleep'], 'mum-plans': 'Not now' },
  }),
  /** 47 years old */
  lakshmi: () => base({
    profile: profile('Lakshmi', '1979-06-18'), stage: 'menopause',
    logs: {
      ...checkedIn({
        '2026-12-01': ['Hot flashes', 'Poor sleep'], '2026-12-02': ['Hot flashes'], '2026-12-03': ['Hot flashes', 'Poor sleep'], '2026-12-05': ['Hot flashes', 'Poor sleep'], '2026-12-07': ['Hot flashes', 'Poor sleep'],
        '2026-12-09': ['Hot flashes'], '2026-12-11': ['Hot flashes', 'Poor sleep'], '2026-12-17': ['Hot flashes', 'Poor sleep'], '2026-12-19': ['Hot flashes', 'Poor sleep'], '2026-12-20': ['Hot flashes'],
        '2026-12-21': ['Poor sleep'], '2026-12-22': ['Hot flashes'],
      }),
      '2026-12-04': { bleeding: 'Spotting' },
    },
    answers: { 'meno-last': 'In the last 3 months', 'meno-changes': ['Further apart'], 'meno-flashes': 'Sometimes', 'meno-hormones': 'No', 'meno-surgery': 'No' },
  }),
};

/** A woman who has answered every question before `question`, for the sign-up frames. */
export function answering(id: PersonaId, question: string, answer?: AppState['answers'][string]): Partial<AppState> {
  const s = PERSONAS[id]();
  const stage = (Object.keys(FLOWS) as (keyof typeof FLOWS)[]).find((k) => FLOWS[k].includes(question))!;
  return { answers: { ...s.answers, ...(answer !== undefined ? { [question]: answer } : {}) }, quiz: { stage, question } };
}
/** Move a persona's clock, for "period is late" and the like. */
export const at = (iso: string) => ({ clock: iso });
