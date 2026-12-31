import { Redirect, useLocalSearchParams } from 'expo-router';
import { QuestionScreen } from '@/components/question-screen';
import { LIMITS } from '@/data/limits';
import { FLOWS, QUESTIONS } from '@/data/questions';
import { useAge } from '@/state/selectors';
import { useApp } from '@/state/store';

export default function Question() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const teen = useApp((s) => s.stage === 'teen');
  const age = useAge();
  // A teen only gets her own questions, and Women's Wellness once she is 18. The last answer of a set changes the stage.
  const open = !teen || FLOWS.teen.includes(id) || (age >= LIMITS.age.adult && FLOWS.wellness.includes(id));
  return QUESTIONS[id] && open ? <QuestionScreen key={id} id={id} /> : <Redirect href="/home" />;
}
