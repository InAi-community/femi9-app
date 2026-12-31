import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { LIMITS } from '@/data/limits';
import { plural } from '@/lib/dates';
import { device } from '@/services/device';
import { setSettings } from '@/state/actions';
import { get, useApp } from '@/state/store';
import { Button, Logo, PinPad, resetTo, Screen, showToast, Title, useFrameUi } from '@/ui';

const wrong = (tries: number) => `Wrong PIN. ${plural(LIMITS.pinTries - tries, 'try', 'tries')} left.`;
/** Stays while the app is open, so leaving the page doesn't give new tries. TODO(backend): keep it across restarts. */
let failed = 0;

/** E28. Shown each time she comes back, when App lock is on. */
export default function Unlock() {
  const shown = useFrameUi()('tries', failed);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(shown ? wrong(shown) : '');
  const asked = useRef(false);

  const enter = () => { failed = 0; useApp.setState({ unlocked: true }); const s = get(); resetTo(s.quiz ? '/resume' : s.stage ? '/home' : '/stage'); };
  const finger = async (byHand: boolean) => {
    if (await device.biometrics()) enter();
    else if (byHand) showToast({ text: 'Type your PIN instead.', icon: 'finger' });
  };
  /** Signing in again proves it is her. The old PIN goes, and her logs stay. */
  const forgot = () => {
    failed = 0;
    setSettings({ lock: false, pinHash: null });
    useApp.setState({ signedIn: false, unlocked: false });
    resetTo('/sign-in');
  };
  const check = async (typed: string) => {
    if ((await device.hashPin(typed)) === get().settings.pinHash) return enter();
    failed++;
    setPin('');
    if (failed < LIMITS.pinTries) return setError(wrong(failed));
    forgot();
    showToast({ text: 'Too many tries. Please sign in again.', icon: 'lock' });
  };
  // The phone's own fingerprint or face question comes up by itself, once.
  useEffect(() => {
    if (asked.current || get().demo || !get().settings.lock) return;
    asked.current = true;
    finger(false);
  });
  return (
    <Screen look="calm">
      <Logo height={52} style={{ alignSelf: 'center', marginTop: 66 }} />
      <Title apart center>Welcome back</Title>
      <PinPad value={pin} onChange={(v) => { setPin(v); setError(''); }} onDone={check} error={error} onFingerprint={() => finger(true)} padStyle={{ marginTop: error ? -6 : 23 }} />
      <View style={{ marginTop: -10 }}><Button kind="text" onPress={forgot}>Forgot PIN?</Button></View>
    </Screen>
  );
}
