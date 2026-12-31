import type { Lang } from '@/state/types';
/**
 * TODO(content): the choice is saved and set on the page, but the words are English only for now.
 * See docs/HANDOFF.md, "Tamil and Hindi".
 */
export const LANGUAGES: { id: Lang; own: string; english: string }[] = [
  { id: 'en', own: 'English', english: '' }, { id: 'ta', own: 'தமிழ்', english: 'Tamil' }, { id: 'hi', own: 'हिन्दी', english: 'Hindi' },
];
