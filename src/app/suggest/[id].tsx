import { Redirect, useLocalSearchParams } from 'expo-router';
import { moveTo } from '@/components/stages/moves';
import { MomentPage } from '@/components/stages/parts';
import { moveLabel, SUGGESTIONS } from '@/components/stages/suggestions';
import { saveAnswer } from '@/state/actions';
import { useAge, useBaby, useCycle } from '@/state/selectors';
import { update, useApp, useToday } from '@/state/store';
import { LIMITS } from '@/data/limits';
import { Button, resetTo } from '@/ui';

/** D55 to D58, and what she sees when a doctor hasn't confirmed her pregnancy yet. */
export default function Suggest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, stage } = useApp();
  const today = useToday();
  const baby = useBaby();
  const age = useAge();
  const c = useCycle();
  // A teen only ever sees the birthday one, and only once she is 18.
  if (stage === 'teen' && (id !== 'adult' || age < LIMITS.age.adult)) return <Redirect href="/home" />;
  if (id === 'doctor') {
    const leave = () => { update({ quiz: null }); resetTo(stage ? '/home' : '/stage'); };
    return (
      <MomentPage pic="v-stages-4" back={true} title="See a doctor first" text="A doctor can confirm it and check that all is well. Come back when you know, and we’ll set up Pregnancy Care."
        foot={<Button onPress={leave}>{stage ? 'Back to Home' : 'Choose another stage'}</Button>} />
    );
  }
  const make = SUGGESTIONS[id];
  if (!make) return <Redirect href="/home" />;
  const s = make({ name: profile.name, baby: baby?.name ?? 'Your baby', missed: c.hasData && c.daysLate > 0 ? Math.floor(c.daysLate / c.length) + 1 : 0 });
  const no = () => { saveAnswer(`suggest-${id}`, today); resetTo('/home'); };
  return <MomentPage pic={s.pic} back="/home" title={s.title} text={s.text} foot={<><Button onPress={() => moveTo(s.to)}>{moveLabel(s)}</Button><Button kind="text" onPress={no}>Not now</Button></>} />;
}
