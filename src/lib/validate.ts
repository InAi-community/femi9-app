/** Form checks. Each returns the exact line to show under the field, or null when it is fine. */
import { LIMITS } from '@/data/limits';
import { WHO } from '@/data/who';
import type { ChartSex } from '@/state/types';
import { addDays, addMonths, diffDays, type ISODate, parts, plural, yearsBetween } from './dates';

const digits = (s: string) => s.replace(/\D/g, '');
/** 10 digits, without +91. */
export const localPhone = (s: string) => {
  const d = digits(s);
  return (d.length > 10 && d.startsWith('91') ? d.slice(2) : d).slice(0, 10);
};
/** +91 98765 43210, while she types */
export const formatPhone = (s: string) => {
  const d = localPhone(s);
  return d ? `+91 ${d.slice(0, 5)}${d.length > 5 ? ` ${d.slice(5)}` : ''}` : '';
};
/** +91 98••• ••210 */
export const maskPhone = (s: string) => {
  const d = localPhone(s);
  return `+91 ${d.slice(0, 2)}••• ••${d.slice(-3)}`;
};

export function phoneError(s: string): string | null {
  const d = localPhone(s);
  if (!d) return 'Please add a mobile number.';
  if (d.length < 10) return `This number is ${plural(10 - d.length, 'digit')} short.`;
  return /^[6-9]/.test(d) ? null : 'Mobile numbers start with 6, 7, 8 or 9.';
}
export function parentPhoneError(parent: string, own: string) {
  if (localPhone(parent).length === 10 && localPhone(parent) === localPhone(own))
    return 'This is your own number. We need theirs.';
  return phoneError(parent);
}

export const isTeen = (dob: ISODate, today: ISODate) => yearsBetween(dob, today) < LIMITS.age.adult;
export function dobError(dob: ISODate, today: ISODate): string | null {
  if (dob > today) return 'This date is in the future.';
  return yearsBetween(dob, today) < LIMITS.age.youngest
    ? `You need to be ${LIMITS.age.youngest} or older to use Femi9.` : null;
}

/** 23-12-2026 or 2026-12-23. She may write when her period came, and 8 digits would look like a phone number. */
const DATE = /\b(?:(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])[-/.](?:19|20)\d\d|(?:19|20)\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))\b/g;
const HAS_PHONE = /(?:\+?\d[\s\-.]*){8,}/;
const HAS_LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|org|net|co|io)\b)/i;
export function commentError(text: string): string | null {
  const over = text.length - LIMITS.comment.max;
  if (over > 0) return `${plural(over, 'letter')} too many.`;
  if (HAS_PHONE.test(text.replace(DATE, 'date'))) return 'Please take out the phone number. Links and numbers can’t be sent.';
  if (HAS_LINK.test(text)) return 'Please take out the link. Links and numbers can’t be sent.';
  return null;
}

/**
 * Urgent words (PRD: severe pain, heavy bleeding, fainting, self-harm).
 * "A faint line" is a home test, not fainting.
 * TODO(backend, medical): the server repeats this check, in Tamil and Hindi too.
 */
export const isUrgent = (t: string) =>
  /(severe|unbearable|terrible|very bad) (pain|headache)|heavy bleeding|bleeding (a lot|heavily)|faint(?!\s+(\w+\s+)?lines?\b)|passed? out|chest pain|can.?t breathe|head hurts badly|see(ing)? spots|blurred vision|kill myself|suicid|hurt(ing)? myself|end my life|self.?harm/i.test(t);
export const isSelfHarm = (t: string) => /kill myself|suicid|hurt(ing)? myself|end my life|self.?harm/i.test(t);

/** Due date on a scan report. */
export function dueDateError(due: ISODate, today: ISODate): string | null {
  if (due < today) {
    const nextYear = addMonths(due, 12);
    const plausible = nextYear >= today && diffDays(today, nextYear) <= LIMITS.pregnancyDays;
    return `This date has passed.${plausible ? ` Did you mean ${parts(nextYear).y}?` : ''}`;
  }
  return due > addDays(today, LIMITS.pregnancyDays) ? 'This date is more than 9 months away.' : null;
}

/** The app asks, it never blocks a real reading. */
export function babyWeightQuestion(kg: number, months: number, sex: ChartSex) {
  const [low, , high] = WHO[sex].weight[Math.min(36, Math.max(0, Math.round(months)))];
  if (kg >= low * 0.6 && kg <= high * 1.6) return null;
  const guess = [kg / 10, kg * 10, kg / 1000].find((g) => g >= low * 0.8 && g <= high * 1.2);
  const say = `That looks ${kg > high ? 'high' : 'low'} for ${plural(Math.floor(months), 'month')}.`;
  return { text: guess ? `${say} Did you mean ${+guess.toFixed(1)}?` : `${say} Please check it.`, guess: guess ? +guess.toFixed(1) : null };
}
export const numberIn = (s: string, min: number, max: number) => {
  const n = Number(s);
  return s.trim() !== '' && Number.isFinite(n) && n >= min && n <= max;
};
