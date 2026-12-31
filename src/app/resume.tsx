import { Button, Moment, resetTo, Screen } from '@/ui';
import { FLOWS } from '@/data/questions';
import { plural } from '@/lib/dates';
import { useApp } from '@/state/store';

export default function Resume() {
  const { quiz, profile, stage } = useApp();
  const list = quiz ? FLOWS[quiz.stage] : [];
  const left = quiz ? list.length - list.indexOf(quiz.question) : 0;
  return (
    <Screen foot={<><Button href={quiz ? `/questions/${quiz.question}` : '/home'}>Carry on</Button><Button kind="text" onPress={() => resetTo(stage ? '/home' : '/stage')}>{stage ? 'Skip to Home' : 'Choose another stage'}</Button></>}>
      <Moment pic="v-moon" title={`Welcome back, ${profile.name}`}>You had {plural(left, 'question')} left. Your answers are saved.</Moment>
    </Screen>
  );
}
