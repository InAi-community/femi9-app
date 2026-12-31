/**
 * Articles, tips, posts and stories.
 * TODO(backend): all of this comes from the admin panel (English, Tamil, Hindi, doctor's name, review date).
 */
import type { StageId } from '@/state/types';

export interface Article {
  id: string; title: string; topic: 'Food' | 'Movement' | 'Feelings' | 'Your body'; minutes: number;
  image: string; kind: string; stages?: StageId[]; audio?: string;
  body: { heading?: string; text: string }[];
}
const doctor = { heading: 'When to see a doctor', text: 'Go if it gets worse, or if it stops you from working, studying or sleeping.' };

export const ARTICLES: Article[] = [
  {
    id: 'iron', title: 'Eating for iron after your period', topic: 'Food', minutes: 3, image: 'food', kind: 'Article, 3 min',
    body: [
      { text: 'You lose some iron with every period. Food can help you build it back through the month.' },
      { heading: 'Easy things to add', text: 'Ragi porridge at breakfast. A few dates in the afternoon. Spinach or drumstick leaves with dinner.' },
      { heading: 'Help it absorb', text: 'Squeeze lemon over your greens. Keep tea and coffee for an hour after the meal.' },
      { heading: 'When to see a doctor', text: 'Go if you feel breathless or dizzy, or if you are tired all month.' },
    ],
  },
  { id: 'phases', title: 'What each cycle phase can feel like', topic: 'Your body', minutes: 4, image: 'v-moon', kind: 'Article, 4 min', body: [{ text: 'Energy, sleep and mood can move with your cycle. Many people feel lighter after their period, and slower in the week before the next one.' }, { heading: 'Watch your own pattern', text: 'Log for three cycles. Your own pattern tells you more than any average.' }, doctor] },
  { id: 'cramps', title: 'Cramps at work: small things that help', topic: 'Movement', minutes: 3, image: 'v-welcome', kind: 'Article, 3 min', body: [{ text: 'Warmth, a short walk and loose clothes can all ease cramps a little.' }, { heading: 'At your desk', text: 'Stand up every hour. Lean forward and breathe out slowly, ten times.' }, doctor] },
  { id: 'sleep', title: 'Sleep in the week before your period', topic: 'Feelings', minutes: 5, image: 'v-moon', kind: 'Article, 5 min', body: [{ text: 'Sleep often gets lighter in the days before a period.' }, { heading: 'Try this tonight', text: 'Keep the room cool. Put the phone down 30 minutes before bed.' }, doctor] },
  { id: 'heavy', title: 'When a heavy period needs a doctor', topic: 'Your body', minutes: 2, image: 'v-orb', kind: 'Article, 2 min', body: [{ text: 'If you soak a pad in an hour, for two hours or more, please see a doctor soon.' }, doctor] },
];
export const article = (id: string) => ARTICLES.find((a) => a.id === id) ?? ARTICLES[0];

/** The food card on each Home. It is the daily tip: Save and Not useful are inside it. */
export const TIPS = {
  iron: { id: 'tip-iron', title: 'Ragi, dates and spinach', sub: 'Tops up iron after your period', kind: 'Food tip', article: 'iron' },
  period: { id: 'tip-period', title: 'Warm ragi with dates', sub: 'Gentle, and rich in iron', kind: 'Food tip', article: 'iron' },
  pregnancy: { id: 'tip-preg', title: 'Spinach, dates and lemon', sub: 'Folate and iron for this week', kind: 'Food tip', article: 'iron' },
  stretch: { id: 'tip-stretch', title: 'A 5 minute stretch for cramps', sub: '', kind: 'Movement tip', article: 'cramps' },
} as const;
/** Anything that can sit in Saved. */
export const SAVEABLE: { id: string; title: string; kind: string; article: string }[] = [
  ...Object.values(TIPS),
  ...ARTICLES.map((a) => ({ id: a.id, title: a.title, kind: a.kind, article: a.id })),
];

export interface Post {
  id: string; type: 'text' | 'image' | 'carousel' | 'video'; title: string; text?: string; likes: number; comments: number; shares: number;
  image?: string; reviewed?: boolean; pinned?: boolean; seconds?: number; sub?: string; slides?: { image: string; text: string }[];
}
export const POSTS: Post[] = [
  { id: 'private', type: 'text', pinned: true, title: 'Your questions are private here. Only you and our team can see what you write.', likes: 24, comments: 18, shares: 9 },
  { id: 'breakfast', type: 'image', title: 'Three iron-rich breakfasts under 15 minutes', image: 'food', reviewed: true, likes: 86, comments: 12, shares: 31 },
  {
    id: 'fibre', type: 'carousel', title: '5 fruits with plenty of fibre', sub: '5 pictures', likes: 142, comments: 21, shares: 48,
    slides: [
      { image: 'food', text: 'dates. Two or three make a good snack.' }, { image: 'papaya', text: 'papaya. Eat it ripe, after a meal.' },
      { image: 'food', text: 'guava, with the skin on.' }, { image: 'food', text: 'pear, washed and unpeeled.' }, { image: 'food', text: 'orange, whole and not as juice.' },
    ],
  },
  { id: 'stretch', type: 'video', title: 'A 45 second stretch for cramps', sub: 'Video', image: 'v-welcome', seconds: 45, likes: 210, comments: 34, shares: 77 },
];
export const TEEN_POST: Post = { id: 'teen-breakfast', type: 'image', title: 'Three iron-rich breakfasts before school', text: 'Ragi porridge, poha with peanuts, or dates and a banana.', image: 'food', likes: 86, comments: 0, shares: 31 };

export const STORIES = [
  { id: 'food', label: 'Food', image: 'papaya', title: 'A bowl of papaya after lunch', text: 'Sweet, soft and full of fibre.', article: 'iron' },
  { id: 'sleep', label: 'Sleep', image: 'v-stages-6', title: 'Put the phone down 30 minutes before bed', text: 'Dim the lights and let your mind slow down.', article: 'sleep' },
  { id: 'cycle', label: 'Cycle', image: 'v-stages-2', title: 'Your cycle has its own rhythm', text: 'Three logged cycles are enough to see it.', article: 'phases' },
  { id: 'calm', label: 'Calm', image: 'v-stages-3', title: 'Breathe out longer than you breathe in', text: 'Four seconds in, six seconds out.', article: 'sleep', seen: true },
  { id: 'baby', label: 'Baby', image: 'v-stages-5', title: 'Talk to your baby while you cook', text: 'Every word counts, in any language.', article: 'phases', seen: true },
];

/** "When to see a doctor", one card per stage. TODO(medical): the doctor confirms every line. */
export const DOCTOR_SIGNS = [
  'You soak a pad in an hour, for two hours or more', 'Your period lasts longer than 7 days', 'Pain stops you from working, studying or sleeping',
  'You bleed between periods or after sex', 'Your period has stopped for 3 months and you’re not pregnant',
];
export const DOCTOR_SIGNS_TEEN = [
  'You soak a pad in an hour, for two hours or more', 'Your period lasts longer than 7 days', 'Pain stops you from going to school or sleeping',
  'You bleed between periods', 'Your period has stopped for 3 months',
];
export const DANGER_SIGNS = [
  'You are bleeding, or your water breaks', 'You have a bad headache or blurred vision', 'Your baby is moving less than usual',
  'You have strong pain in your belly', 'You have a fever that won’t come down',
];
