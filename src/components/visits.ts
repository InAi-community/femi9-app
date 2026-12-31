import { addDays, diffDays, fmtFull, fmtShort, type ISODate } from '@/lib/dates';
import { get } from '@/state/store';

/** TODO(backend, client): there is no screen to add a check-up yet. Only the sample women have one, always tomorrow: a real woman must never see a visit nobody booked. */
export function nextVisits(today: ISODate) {
  if (!get().demo) return [];
  const date = addDays(today, 1);
  return [{ name: 'Check-up', date, short: fmtShort(date), when: `${diffDays(today, date) === 1 ? 'Tomorrow' : fmtFull(date)}, 10 am` }];
}
