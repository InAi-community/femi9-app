import { useLocalSearchParams } from 'expo-router';
import { Button, goUp, Moment, Screen, TopBar } from '@/ui';
import { LIMITS } from '@/data/limits';

/** After too many wrong codes, hers or her parent's: back to the page where that number is typed. */
export default function TeenLocked() {
  const back = useLocalSearchParams().who === 'parent' ? '/teen/parent' : '/teen/number';
  return (
    <Screen foot={<Button onPress={() => goUp(back)}>Use another number</Button>}>
      <TopBar back={back} />
      <Moment pic="v-moon" title="Let’s take a short break">Too many tries. You can ask for a new code in {LIMITS.otp.lockMinutes} minutes.</Moment>
    </Screen>
  );
}
