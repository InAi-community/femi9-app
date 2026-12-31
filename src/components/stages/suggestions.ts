import { STAGES } from '@/data/stages';
import { plural } from '@/lib/dates';
import type { StageId } from '@/state/types';
import type { ImageName } from '@/ui';

export interface Suggestion { pic: ImageName; title: string; text: string; to: StageId }
interface Facts { name: string; baby: string; missed: number }

/** The app only suggests a move. She always confirms. */
export const SUGGESTIONS: Record<string, (f: Facts) => Suggestion> = {
  adult: ({ name }) => ({ pic: 'v-stages-2', title: `Happy birthday, ${name}`, text: 'You can move to Women’s Wellness now. It shows your cycle phases, and tips for your routine.', to: 'wellness' }),
  planning: () => ({ pic: 'v-stages-3', title: 'Planning a pregnancy?', text: 'We can show your fertile days and help you log tests.', to: 'planning' }),
  'after-3': ({ baby }) => ({ pic: 'v-stages-2', title: `${baby} is 3`, text: `Baby tracking ends here. ${baby}’s history stays with you. What would you like to follow next?`, to: 'wellness' }),
  menopause: ({ missed }) => ({
    pic: 'v-stages-6', title: 'Your cycles are changing', to: 'menopause',
    text: `${missed > 0 ? `You’ve missed ${plural(missed, 'period')}.` : 'Your periods have changed lately.'} Menopause Care can help you follow what’s happening.`,
  }),
};
export const moveLabel = (s: Suggestion) => `Move to ${STAGES[s.to].name}`;
