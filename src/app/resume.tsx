import { Button, Moment, resetTo, Screen } from '@/ui';
import { FLOWS } from '@/data/questions';
import { plural } from '@/lib/dates';
import { update, useApp } from '@/state/store';

export default function Resume() {
  const { quiz, profile, stage } = useApp();
  const list = quiz ? FLOWS[quiz.stage] : [];
  const left = quiz ? list.length - list.indexOf(quiz.question) : 0;
  // Skipping is an answer: without this the page came back every time the app opened.
  const skip = () => { update({ quiz: null }); resetTo(stage ? '/home' : '/stage'); };
  return (
    <Screen foot={<><Button href={quiz ? `/questions/${quiz.question}` : '/home'}>Carry on</Button><Button kind="text" onPress={skip}>{stage ? 'Skip to Home' : 'Choose another stage'}</Button></>}>
      <Moment pic="v-moon" title={`Welcome back, ${profile.name}`}>You had {plural(left, 'question')} left. Your answers are saved.</Moment>
    </Screen>
  );
}
