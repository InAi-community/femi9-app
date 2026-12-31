import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, CodeBoxes, Fine, ReadField, Screen, T, Title, TopBar } from '@/ui';
import { useCode } from '@/components/use-code';
import { plural } from '@/lib/dates';
import { maskPhone } from '@/lib/validate';
import { useApp } from '@/state/store';

export default function TeenCode() {
  const phone = useApp((s) => s.profile.phone);
  const c = useCode(phone, () => router.push('/name'), () => router.replace('/teen/locked'));
  return (
    <Screen foot={c.expired
      ? <Button onPress={c.resend}>Send a new code</Button>
      : <><Button busy={c.busy && 'Checking'} off={c.code.length < 6} onPress={c.verify}>Verify</Button>{c.wait === 0 && <Button kind="text" onPress={c.resend}>Send a new code</Button>}</>}>
      <TopBar back="/teen/number" />
      <Title sub="We sent a 6 digit code to your phone.">Let’s check your number</Title>
      <View style={{ gap: 24 }}>
        <ReadField label="Mobile number">{maskPhone(phone)}</ReadField>
        <View><T w={600} style={{ fontSize: 15, lineHeight: 21, marginBottom: 8 }}>Code</T><CodeBoxes value={c.code} onChange={c.type} error={c.error} /></View>
      </View>
      {c.wait > 0 && !c.error && <Fine>Didn’t get it? You can ask for a new code in {plural(c.wait, 'second')}.</Fine>}
    </Screen>
  );
}
