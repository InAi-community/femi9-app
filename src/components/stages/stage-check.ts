import { checkStage } from '@/lib/menopause';
import { useAge } from '@/state/selectors';
import { useApp } from '@/state/store';

/** The stage result, from the answers she gave. Used on the result page and in Track. */
export function useStageCheck() {
  const a = useApp((s) => s.answers);
  const age = useAge();
  const one = (id: string) => (typeof a[id] === 'string' ? a[id] : undefined);
  const changes = a['meno-changes'];
  return checkStage({ age, lastPeriod: one('meno-last'), changes: Array.isArray(changes) ? changes : undefined, flashes: one('meno-flashes'), hormones: one('meno-hormones'), surgery: one('meno-surgery') });
}
