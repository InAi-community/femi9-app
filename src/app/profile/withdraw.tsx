import { closeAccount } from '@/components/profile/close-account';
import { Bullets, Button, Screen, Title, TopBar } from '@/ui';

/** E31. TODO(legal): the number of days. */
export default function Withdraw() {
  return (
    <Screen look="calm" foot={<><Button kind="second" href="/profile/download">Download my data first</Button><Button kind="danger" onPress={closeAccount}>Withdraw and close</Button></>}>
      <TopBar back="/profile/privacy" />
      <Title sub="We need it to run your trackers, so your account will close.">Withdraw your consent?</Title>
      <Bullets items={['Your trackers and reminders stop today', 'Your data is deleted within [X] days', 'You can come back and start again any time']} />
    </Screen>
  );
}
