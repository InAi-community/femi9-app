import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, CheckRow, CodeBoxes, ErrorLine, Fine, Rows, Screen, Title, TopBar, useFrameUi } from '@/ui';
import { useCode } from '@/components/use-code';
import { stamp, update, useApp } from '@/state/store';

/** Her parent confirms on this phone. This stands in for the consent page for under-18s. */
export default function ParentCode() {
  const { profile, consent } = useApp();
  const [guardian, setGuardian] = useState(useFrameUi()('guardian', false));
  const [tried, setTried] = useState(false);
  const c = useCode(profile.parentPhone, () => {
    const at = stamp();
    // TODO(backend): record the parent's consent on the server, with the number that confirmed it.
    update({ signedIn: true, stage: 'teen', consent: { ...consent, logs: true, terms: true, offers: false, at, parentAt: at } });
    router.push('/questions/teen-last');
  }, () => router.replace('/teen/locked?who=parent'));
  const go = () => { setTried(true); if (guardian) c.verify(); };
  return (
    <Screen foot={<><Button off={!guardian || c.code.length < 6} busy={c.busy && 'Checking'} onPress={c.expired ? c.resend : go}>{c.expired ? 'Send a new code' : 'I confirm as parent'}</Button>{c.error && !c.expired && <Button kind="text" onPress={c.resend}>Send a new code</Button>}</>}>
      <TopBar back="/teen/parent" />
      <Title sub={`${profile.name} wants to use Femi9 to track her period. Enter the code we sent you.`}>For her parent or guardian</Title>
      <CodeBoxes value={c.code} onChange={c.type} error={c.error} />
      <View>
        <Rows><CheckRow soft on={guardian} onChange={setGuardian}>I am her parent or legal guardian</CheckRow></Rows>
        {tried && !guardian && <ErrorLine>Please tick this to go on.</ErrorLine>}
      </View>
      <Fine>Under 18s see no ads and no AI chat, and cannot comment in Community. You can withdraw consent at any time.</Fine>
    </Screen>
  );
}
