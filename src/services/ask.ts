import { isSelfHarm, isUrgent } from '@/lib/validate';
import type { AskMessage } from '@/state/types';
import { pretend } from './mock';

const ANSWERS: [RegExp, Omit<AskMessage, 'from'>][] = [
  [/tired/i, { text: 'Yes, many people do. Hormone levels drop in the days before a period, and sleep can get lighter.\n\nRegular sleep, water and iron-rich food may help.', seeDoctor: 'you stay tired after your period ends, or it gets in the way of your day.' }],
  [/cramp/i, { text: 'Warmth on your belly, a short walk and slow breathing can all help a little.', seeDoctor: 'the pain stops you from working or sleeping.' }],
  [/water/i, { text: 'Around 8 to 10 glasses a day suits most adults. Drink more when it is hot.' }],
];

/**
 * TODO(backend): call the AI from the server, never from the phone: the key, the rulebook, her stage
 * (not her name or number) and the 10 a day limit all live there. Chats stay in India.
 * The urgent check runs first and on the phone, so it works even when the AI doesn't.
 */
export async function askQuestion(question: string): Promise<AskMessage> {
  if (isSelfHarm(question)) return { from: 'ai', urgent: true, text: 'You don’t have to carry this alone. Please call now, or ask someone near you to stay with you.' };
  if (isUrgent(question)) return { from: 'ai', urgent: true, text: 'What you describe can be serious. Don’t wait.' };
  await pretend(null, 1400);
  const found = ANSWERS.find(([re]) => re.test(question))?.[1];
  return { from: 'ai', ...(found ?? { text: 'This is a sample answer. The real AI chat is connected in the backend phase.' }) };
}
