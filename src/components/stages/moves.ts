import { router } from 'expo-router';
import { FLOWS } from '@/data/questions';
import { get, update } from '@/state/store';
import type { StageId } from '@/state/types';
import { resetTo } from '@/ui';

/** A mother who comes back already has her baby here, so there is nothing to ask. */
export const needsQuestions = (to: StageId) => !(to === 'motherhood' && get().babies.length > 0);

/** Her stage changes only after the last question, so stopping halfway changes nothing. */
export function moveTo(to: StageId) {
  if (needsQuestions(to)) return router.push(`/questions/${FLOWS[to][0]}`);
  update({ stage: to, quiz: null });
  resetTo('/home');
}
