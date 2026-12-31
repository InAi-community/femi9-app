import Constants from 'expo-constants';
import { PHONE } from '@/data/limits';
import { Fine, follow, Row, Rows, Screen, showToast, Title, TopBar } from '@/ui';

/** TODO(client, legal): the two addresses. Until then a tap says so. */
const EMAIL = { support: '[SUPPORT EMAIL]', privacy: '[GRIEVANCE OFFICER EMAIL]' };
const write = (to: string) => (to.includes('@') ? follow(`mailto:${to}`) : showToast({ text: 'This address is coming soon.', icon: 'mail' }));

/** E35 */
export default function Help() {
  return (
    <Screen>
      <TopBar back />
      <Title>Help and contact</Title>
      <Rows>
        <Row icon="mail" title="Write to us" sub={EMAIL.support} onPress={() => write(EMAIL.support)} />
        <Row icon="lock" title="Privacy team" sub={EMAIL.privacy} onPress={() => write(EMAIL.privacy)} />
        <Row icon="doc" title="Terms" href="/legal?doc=terms" />
        <Row icon="doc" title="Privacy Policy" href="/legal" />
        {!!process.env.EXPO_PUBLIC_TEST_BUILD && <Row icon="sliders" title="All screens" sub="Test build only" href="/screens" />}
      </Rows>
      <Fine>{`For a health emergency, call ${PHONE.emergency} or go to the nearest hospital.`}</Fine>
      <Fine>{`Version ${(Constants.expoConfig?.version ?? '1.0').replace(/\.0$/, '')}`}</Fine>
    </Screen>
  );
}
