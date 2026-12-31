import { Redirect, useLocalSearchParams } from 'expo-router';
import { QuestionScreen } from '@/components/question-screen';
import { QUESTIONS } from '@/data/questions';

export default function Question() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return QUESTIONS[id] ? <QuestionScreen key={id} id={id} /> : <Redirect href="/home" />;
}
