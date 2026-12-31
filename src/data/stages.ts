import type { StageId } from '@/state/types';

export const STAGES: Record<StageId, { name: string; hint: string; image: string; site: 'femi9.in' | 'lumi9.com' }> = {
  teen: { name: 'Teen Care', hint: 'Under 18', image: 'v-stages-1', site: 'femi9.in' },
  wellness: { name: 'Women’s Wellness', hint: 'Periods, 18 to 45', image: 'v-stages-2', site: 'femi9.in' },
  planning: { name: 'Planning for Pregnancy', hint: 'Trying for a baby', image: 'v-stages-3', site: 'femi9.in' },
  pregnancy: { name: 'Pregnancy Care', hint: 'I am pregnant', image: 'v-stages-4', site: 'femi9.in' },
  motherhood: { name: 'Motherhood and Baby', hint: 'Baby 0 to 3, and you', image: 'v-stages-5', site: 'lumi9.com' },
  menopause: { name: 'Menopause Care', hint: '40 and up', image: 'v-stages-6', site: 'femi9.in' },
};
/** Under-18s go to Teen Care by themselves, so adults never see it as a choice. */
export const ADULT_STAGES: StageId[] = ['wellness', 'planning', 'pregnancy', 'motherhood', 'menopause'];

/** TODO(client): the exact shop and diaper size links. */
export const LINKS = { /** Sent with a shared post. TODO(client): the app store link. */ app: 'https://femi9.in', femi9: 'https://femi9.in', lumi9: 'https://lumi9.com', diaperSize: 'https://lumi9.com' };
