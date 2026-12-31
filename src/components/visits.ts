import { addDays, diffDays, fmtFull, fmtShort, type ISODate } from '@/lib/dates';

/** TODO(backend, client): there is no screen to add a check-up yet. One sample visit stands in, always tomorrow. */
export function nextVisits(today: ISODate) {
  const date = addDays(today, 1);
  return [{ name: 'Check-up', date, short: fmtShort(date), when: `${diffDays(today, date) === 1 ? 'Tomorrow' : fmtFull(date)}, 10 am` }];
}
