import type { StageId } from '@/state/types';
import { LIMITS } from './limits';

export interface Choice { label: string; hint?: string; /** Opens a date picker when picked. */ date?: string }
export interface Question {
  title: string;
  help?: string;
  kind: 'one' | 'many' | 'number' | 'date' | 'babyBirth' | 'babySize' | 'dueDate';
  choices?: Choice[];
  /** Picking this clears the others. */
  none?: string;
  unit?: string;
  note?: string;
  range?: { min: number; max: number; default: number };
  /** The one way out, under Next. */
  skip: string;
  /** Answer label -> ids in another list. */
  map?: Record<string, string[]>;
}

const c = (...labels: (string | Choice)[]): Choice[] => labels.map((l) => (typeof l === 'string' ? { label: l } : l));
const UNSURE = 'I’m not sure';
const PRIVATE = 'Prefer not to say';

/**
 * Each stage's questions, in order. To add, remove or reorder a question, change these lists:
 * the progress bar, Back, Next and resume all follow.
 * TODO(backend): PRD lets the Super admin edit these, so they move to the server later.
 */
export const FLOWS: Record<StageId, string[]> = {
  teen: ['teen-last', 'teen-cycle', 'teen-length', 'teen-flow', 'teen-problems'],
  wellness: ['your-day', 'last-period', 'cycle-length', 'period-length', 'diet', 'goals'],
  planning: ['plan-last', 'plan-cycle', 'plan-time', 'plan-health'],
  pregnancy: ['preg-confirm', 'preg-date', 'preg-first', 'preg-health', 'preg-babies'],
  motherhood: [
    'baby-birth', 'baby-chart', 'baby-early', 'baby-size', 'baby-vaccines',
    'mum-delivery', 'mum-feeding', 'mum-periods', 'mum-health', 'mum-plans',
  ],
  menopause: ['meno-last', 'meno-changes', 'meno-flashes', 'meno-hormones', 'meno-surgery'],
};
/** Motherhood counts the baby's questions and hers apart: "1 of 5" twice. */
export function progressOf(stage: StageId, id: string) {
  const all = FLOWS[stage];
  const group = stage === 'motherhood' ? all.filter((x) => x.startsWith(id.split('-')[0])) : all;
  return { n: group.indexOf(id) + 1, of: group.length };
}

export const QUESTIONS: Record<string, Question> = {
  /* Women's Wellness */
  'your-day': { title: 'What best describes your day?', help: 'We use this to pick tips that fit your routine.', kind: 'one', choices: c('College student', 'Working woman', 'Homemaker'), skip: PRIVATE },
  'last-period': { title: 'When did your last period start?', help: 'A rough date is fine.', kind: 'date', skip: UNSURE },
  'cycle-length': { title: 'How long is your cycle, usually?', help: 'From the first day of one period to the day before the next.', kind: 'number', unit: 'days', note: 'Most cycles are 21 to 35 days.', range: LIMITS.cycle, skip: UNSURE },
  'period-length': { title: 'How many days does your period last?', kind: 'number', unit: 'days', note: 'Most last 2 to 7 days.', range: LIMITS.period, skip: UNSURE },
  diet: { title: 'What do you eat?', help: 'We match food tips to this.', kind: 'one', choices: c('Vegetarian', 'Eggs too', 'Non-vegetarian', 'Vegan'), skip: PRIVATE },
  goals: { title: 'What would help you most?', help: 'Pick as many as you like.', kind: 'many', choices: c('Know when my period is due', 'Understand my symptoms', 'Feel better day to day', 'Plan a pregnancy'), skip: UNSURE },

  /* Teen Care: nothing about pregnancy, fertile days or products */
  'teen-last': { title: 'When did your last period start?', help: 'A rough date is fine.', kind: 'date', skip: UNSURE },
  'teen-cycle': { title: 'How many days between your periods?', help: 'It’s okay if it changes. That’s common at your age.', kind: 'number', unit: 'days', range: LIMITS.cycle, skip: UNSURE },
  'teen-length': { title: 'How many days does it last?', kind: 'number', unit: 'days', range: LIMITS.period, skip: UNSURE },
  'teen-flow': { title: 'How heavy is it on most days?', help: 'You can skip this one.', kind: 'one', choices: c({ label: 'Light', hint: 'A pad lasts most of the day' }, { label: 'Medium', hint: 'I change every 4 to 6 hours' }, { label: 'Heavy', hint: 'I change more often than that' }), skip: PRIVATE },
  'teen-problems': { title: 'Does anything bother you?', help: 'Pick any, or none.', kind: 'many', choices: c('Cramps', 'Headache', 'Feeling low', 'Missing school', 'Nothing really'), none: 'Nothing really', skip: PRIVATE },

  /* Planning for Pregnancy */
  'plan-last': { title: 'When did your last period start?', help: 'A rough date is fine.', kind: 'date', skip: UNSURE },
  'plan-cycle': { title: 'How long is your cycle, usually?', help: 'We only show a fertile window if your cycle is regular.', kind: 'number', unit: 'days', range: LIMITS.cycle, skip: UNSURE },
  'plan-time': { title: 'How long have you been trying?', kind: 'one', choices: c('Just starting', 'Less than 6 months', '6 to 12 months', 'More than a year'), skip: PRIVATE },
  'plan-health': { title: 'Do you have any of these?', help: 'Pick any, or none.', kind: 'many', choices: c('PCOS', 'Thyroid', 'Endometriosis', 'Diabetes', 'None of these'), none: 'None of these', skip: PRIVATE },

  /* Pregnancy Care: never asks or shows the baby's sex */
  'preg-confirm': { title: 'Has a doctor confirmed your pregnancy?', kind: 'one', choices: c('Yes', 'Not yet'), skip: PRIVATE },
  'preg-date': { title: 'Do you have a due date?', help: 'Your doctor’s date is the best one to use.', kind: 'dueDate', skip: UNSURE },
  'preg-first': { title: 'Is this your first pregnancy?', kind: 'one', choices: c('Yes', 'No'), skip: PRIVATE },
  'preg-health': { title: 'Do you have any of these?', help: 'Pick any, or none.', kind: 'many', choices: c('High blood pressure', 'Diabetes', 'Thyroid', { label: 'Anaemia', hint: 'Low iron' }, 'None of these'), none: 'None of these', skip: PRIVATE },
  'preg-babies': { title: 'How many babies?', kind: 'one', choices: c('One', 'Twins'), skip: UNSURE },

  /* Motherhood: the baby */
  'baby-birth': { title: 'Tell us about your baby', kind: 'babyBirth', skip: 'I’ll do this later' },
  'baby-chart': { title: 'Which growth chart should we use?', help: 'The WHO has one for girls and one for boys. We ask only for this.', kind: 'one', choices: c('Girl', 'Boy'), skip: PRIVATE },
  'baby-early': { title: 'Was your baby born early?', help: 'Early means before 37 weeks. We adjust growth until age 2.', kind: 'one', choices: c('No', 'Yes'), skip: UNSURE },
  'baby-size': { title: 'How big was your baby at birth?', help: 'It’s on the discharge summary. Leave out what you don’t have.', kind: 'babySize', skip: 'Add this later' },
  'baby-vaccines': {
    title: 'Which vaccines are done?', help: 'Check the vaccine card.', kind: 'many',
    choices: c('At birth', '6 weeks', '10 weeks', '14 weeks', 'Flu, first dose'), skip: UNSURE,
    map: { 'At birth': ['birth'], '6 weeks': ['w6'], '10 weeks': ['w10'], '14 weeks': ['w14'], 'Flu, first dose': ['flu1'] },
  },
  /* Motherhood: her own recovery */
  'mum-delivery': { title: 'How was your baby born?', kind: 'one', choices: c('Normal delivery', { label: 'C-section', hint: 'By operation' }), skip: PRIVATE },
  'mum-feeding': { title: 'How are you feeding your baby?', kind: 'one', choices: c('Breast milk', 'Formula', 'Both', 'Solids too'), skip: PRIVATE },
  'mum-periods': { title: 'Have your periods come back?', kind: 'one', choices: c('Not yet', 'Yes'), skip: UNSURE },
  'mum-health': { title: 'Is anything troubling you?', help: 'Pick any, or none.', kind: 'many', choices: c('Pain', 'Bleeding', 'Low mood', 'Poor sleep', 'None of these'), none: 'None of these', skip: PRIVATE },
  'mum-plans': { title: 'Are you thinking about another baby?', kind: 'one', choices: c('Not now', 'In a year or two', 'Soon'), skip: PRIVATE },

  /* Menopause Care */
  'meno-last': { title: 'When was your last period?', kind: 'one', choices: c('In the last 3 months', '3 to 12 months ago', 'More than a year ago'), skip: UNSURE },
  'meno-changes': { title: 'Have your periods changed lately?', help: 'Pick any that fit.', kind: 'many', choices: c('Closer together', 'Further apart', 'Heavier', 'Lighter', 'No change'), none: 'No change', skip: UNSURE },
  'meno-flashes': { title: 'Do you get hot flashes or night sweats?', kind: 'one', choices: c('Often', 'Sometimes', 'No'), skip: UNSURE },
  'meno-hormones': { title: 'Do you take hormones?', help: 'Such as birth control pills or hormone therapy.', kind: 'one', choices: c('No', 'Yes'), skip: UNSURE },
  'meno-surgery': { title: 'Have you had your womb or ovaries removed?', kind: 'one', choices: c('No', 'Womb only', 'Ovaries, or both'), skip: PRIVATE },
};
