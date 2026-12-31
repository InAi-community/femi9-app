import { useState } from 'react';
import { View } from 'react-native';
import { device } from '@/services/device';
import { setSettings } from '@/state/actions';
import { useApp } from '@/state/store';
import { Button, goUp, PinPad, Screen, showToast, Title, TopBar, useFrameUi } from '@/ui';

/** E27 and E37: choose a PIN, then type it again. Both steps move on by themselves after the fourth digit. */
export default function Pin() {
  const ui = useFrameUi();
  const [first, setFirst] = useState(ui('first', ''));
  const [pin, setPin] = useState(ui('pin', ''));
  const [error, setError] = useState('');
  const again = !!first;
  const done = async (typed: string) => {
    if (!again) { setFirst(typed); setPin(''); return; }
    if (typed !== first) { setFirst(''); setPin(''); setError('The two didn’t match. Choose your PIN again.'); return; }
    setSettings({ lock: true, pinHash: await device.hashPin(typed) });
    useApp.setState({ unlocked: true });
    goUp('/profile/privacy');
    showToast({ text: 'App lock is on', icon: 'lock' });
  };
  const back = () => { if (again) { setFirst(''); setPin(''); } else goUp('/profile/privacy'); };
  return (
    <Screen look="calm">
      <TopBar back={back} />
      <Title center sub={again ? 'So we know you’ll remember it.' : 'You’ll type it each time you open Femi9.'}>{again ? 'Type it once more' : 'Choose a 4 digit PIN'}</Title>
      <PinPad value={pin} onChange={(v) => { setPin(v); setError(''); }} onDone={done} error={error} padStyle={{ marginTop: error ? 45 : 74 }} />
      <View style={{ marginTop: -10 }}><Button kind="text" onPress={() => (pin.length === 4 ? done(pin) : setError('Type 4 numbers.'))}>{again ? 'Done' : 'Next: type it again'}</Button></View>
    </Screen>
  );
}
