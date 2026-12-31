export const SYMPTOMS_SHORT = ['Cramps', 'Bloating', 'Headache', 'Acne', 'Tired'];
export const SYMPTOMS_ALL = ['Cramps', 'Bloating', 'Headache', 'Acne', 'Tired', 'Back pain', 'Sore breasts', 'Nausea', 'Dizzy', 'Poor sleep', 'Cravings', 'Low mood', 'White discharge', 'Other'];
export const SYMPTOMS_TEEN = ['Cramps', 'Headache', 'Tired', 'Low mood', 'Other'];
export const SYMPTOMS_PREGNANCY = ['Heartburn', 'Back pain', 'Swelling', 'Tired'];
export const SYMPTOMS_PREGNANCY_ALL = [...SYMPTOMS_PREGNANCY, 'Nausea', 'Headache', 'Leg cramps', 'Poor sleep', 'Constipation', 'Other'];
/** From Femi9's menopause research document. */
export const MENOPAUSE_DAILY = ['Hot flashes', 'Night sweats', 'Poor sleep', 'Mood changes', 'Tiredness', 'Trouble focusing', 'Joint or muscle aches'];
export const MENOPAUSE_MORE = ['Headache', 'Fast heartbeat', 'Dry skin', 'Vaginal dryness', 'Bladder changes', 'Low desire', 'Anxious', 'Low mood', 'Forgetful', 'Weight changes', 'Hair changes', 'Other'];
export const MOODS = ['Great', 'Good', 'Okay', 'Low', 'Awful'] as const;
export const FLOWS4 = ['None', 'Light', 'Medium', 'Heavy'] as const;
export const READY_ITEMS = ['Two pads in my school bag', 'Spare underwear', 'A water bottle'];

/** The tip shown after a log, by symptom. TODO(content): full set from the content team. */
export const LOG_TIPS: Record<string, { title: string; text: string; article: string }> = {
  Tired: { title: 'Tired today?', text: 'Try a short walk before noon and an earlier night. Both can lift energy a little.', article: 'iron' },
  Cramps: { title: 'Cramps today?', text: 'A warm water bottle on your belly and slow stretches can ease them.', article: 'cramps' },
  'Poor sleep': { title: 'Slept badly?', text: 'Dim the lights and put the phone away 30 minutes before bed tonight.', article: 'sleep' },
};
