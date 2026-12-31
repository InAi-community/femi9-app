import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { finishClosing } from '@/components/profile/close-account';
import { Button, Moment, resetTo, Screen } from '@/ui';

/** E34 */
export default function Goodbye() {
  const { name } = useLocalSearchParams<{ name?: string }>();
  useEffect(() => { finishClosing(); }, []);
  return (
    <Screen foot={<Button onPress={() => resetTo('/welcome')}>Done</Button>}>
      <Moment pic="v-moon" title="Your account is closed">{`Your data is being deleted. Take care${name ? `, ${name}` : ''}.`}</Moment>
    </Screen>
  );
}
