/**
 * Calendar maths. Every day in the app is a plain `YYYY-MM-DD` string in the user's own
 * time zone, so a log never moves to another day when she travels.
 * Display formats follow the style guide page "Numbers, dates and units".
 */
export type ISODate = string;

const DAY_MS = 86_400_000;
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const pad = (n: number) => String(n).padStart(2, '0');
const utc = (iso: ISODate) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (ms: number): ISODate => new Date(ms).toISOString().slice(0, 10);

export const toISO = (d: Date): ISODate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const makeISO = (y: number, month1: number, d: number): ISODate => `${y}-${pad(month1)}-${pad(d)}`;
export const addDays = (iso: ISODate, n: number): ISODate => fromUtc(utc(iso) + n * DAY_MS);
/** Whole days from `a` to `b`. Negative when b is earlier. */
export const diffDays = (a: ISODate, b: ISODate) => Math.round((utc(b) - utc(a)) / DAY_MS);
export const parts = (iso: ISODate) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
};
export const daysInMonth = (y: number, month1: number) => new Date(Date.UTC(y, month1, 0)).getUTCDate();
export const weekday = (iso: ISODate) => new Date(utc(iso)).getUTCDay();

export function addMonths(iso: ISODate, n: number): ISODate {
  const { y, m, d } = parts(iso);
  const index = y * 12 + (m - 1) + n;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return makeISO(year, month, Math.min(d, daysInMonth(year, month)));
}

/** Completed calendar months between two dates. */
export function monthsBetween(a: ISODate, b: ISODate) {
  const p = parts(a);
  const q = parts(b);
  return (q.y - p.y) * 12 + (q.m - p.m) - (q.d < p.d ? 1 : 0);
}
export const yearsBetween = (a: ISODate, b: ISODate) => Math.floor(monthsBetween(a, b) / 12);

/** Wednesday, 23 December */
export const fmtFull = (iso: ISODate) => `${WEEKDAYS[weekday(iso)]}, ${fmtDayMonth(iso)}`;
/** 23 December */
export const fmtDayMonth = (iso: ISODate) => `${parts(iso).d} ${MONTHS[parts(iso).m - 1]}`;
/** 8 Jan */
export const fmtShort = (iso: ISODate) => `${parts(iso).d} ${MONTHS[parts(iso).m - 1].slice(0, 3)}`;
/** 18 December 2026 */
export const fmtLong = (iso: ISODate) => `${fmtDayMonth(iso)} ${parts(iso).y}`;
export const fmtWeekdayShort = (iso: ISODate) => WEEKDAYS[weekday(iso)].slice(0, 3);

/** "26 to 29 Dec", or "30 Dec to 2 Jan" when the month changes. */
export function fmtRange(a: ISODate, b: ISODate, joiner = 'to') {
  return parts(a).m === parts(b).m
    ? `${parts(a).d} ${joiner} ${fmtShort(b)}`
    : `${fmtShort(a)} ${joiner} ${fmtShort(b)}`;
}
/** "26 and 29 December" */
export function fmtRangeLong(a: ISODate, b: ISODate, joiner = 'and') {
  return parts(a).m === parts(b).m
    ? `${parts(a).d} ${joiner} ${fmtDayMonth(b)}`
    : `${fmtDayMonth(a)} ${joiner} ${fmtDayMonth(b)}`;
}

/** "9:41 am" from a Date or an "HH:MM" string. */
export function fmtTime(t: Date | string) {
  const [h, m] = typeof t === 'string' ? t.split(':').map(Number) : [t.getHours(), t.getMinutes()];
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`;
}
export const toHM = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Minutes from one "HH:MM" to another, across midnight if needed. */
export function minutesBetween(from: string, to: string) {
  const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  return (mins(to) - mins(from) + 1440) % 1440;
}
/** "1 hour 35 minutes" */
export function fmtDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const out = [h && plural(h, 'hour'), (m || !h) && plural(m, 'minute')].filter(Boolean);
  return out.join(' ');
}
/** "3 h 10 min", for the right side of a row */
export function fmtDurationShort(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(' ');
}
/** Contraction timer: 0:38 */
export const fmtTimer = (sec: number) => `${Math.floor(sec / 60)}:${pad(sec % 60)}`;

/** "Today, 9:23 am", "Yesterday, 9:10 pm", "Monday, 9:05 pm", then "3 December, 9:05 pm" */
export function fmtMoment(at: string, today: ISODate) {
  const day = at.slice(0, 10);
  const n = diffDays(day, today);
  const name = n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? WEEKDAYS[weekday(day)] : fmtDayMonth(day);
  return `${name}, ${fmtTime(at.slice(11, 16))}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${fmtCount(n)} ${n === 1 ? one : many}`;
/** 1,240 and 1,24,000: Indian commas. */
export const fmtCount = (n: number) => n.toLocaleString('en-IN');
