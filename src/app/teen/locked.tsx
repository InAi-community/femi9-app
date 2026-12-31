import { Button, Moment, Screen, TopBar } from '@/ui';
import { LIMITS } from '@/data/limits';

export default function TeenLocked() {
  return (
    <Screen foot={<Button href="/teen/number">Use another number</Button>}>
      <TopBar back="/teen/number" />
      <Moment pic="v-moon" title="Let’s take a short break">Too many tries. You can ask for a new code in {LIMITS.otp.lockMinutes} minutes.</Moment>
    </Screen>
  );
}
