/**
 * TODO(content): SAMPLE vaccine schedule and milestones. Femi9 supplies the final lists, and the
 * Super admin edits them in the admin panel.
 */
export const VACCINES: { id: string; name: string; at: string; weeks?: number; months?: number; after?: string; gapDays?: number }[] = [
  { id: 'birth', name: 'Birth vaccines', at: 'At birth', weeks: 0 },
  { id: 'w6', name: '6 week vaccines', at: 'At 6 weeks', weeks: 6 },
  { id: 'w10', name: '10 week vaccines', at: 'At 10 weeks', weeks: 10 },
  { id: 'w14', name: '14 week vaccines', at: 'At 14 weeks', weeks: 14 },
  { id: 'flu1', name: 'Flu, first dose', at: 'At 6 months', months: 6 },
  { id: 'flu2', name: 'Flu, second dose', at: '4 weeks after the first', after: 'flu1', gapDays: 28 },
  { id: 'mr1', name: 'Measles and rubella, first dose', at: 'At 9 months', months: 9 },
];

export const MILESTONES: { from: number; to: number; items: string[] }[] = [
  { from: 0, to: 3, items: ['Looks at your face', 'Lifts the head on the tummy', 'Smiles back at you', 'Turns to a sound'] },
  { from: 4, to: 8, items: ['Rolls over both ways', 'Laughs out loud', 'Reaches for toys', 'Sits with a little help', 'Turns to their name'] },
  { from: 9, to: 14, items: ['Crawls or shuffles', 'Pulls up to stand', 'Picks up small things', 'Waves bye-bye', 'Says a word or two'] },
  { from: 15, to: 36, items: ['Walks alone', 'Points to ask for things', 'Follows a simple request', 'Puts two words together', 'Kicks a ball'] },
];
