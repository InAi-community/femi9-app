import { useLocalSearchParams } from 'expo-router';
import { Platform } from 'react-native';
import { STATUS, STATUS_PIC, type StatusId, STORE } from '@/components/errors/status';
import { MomentPage } from '@/components/stages/parts';
import { Button, follow, resetTo } from '@/ui';

/** F15 to F18. TODO(backend): the server's answer decides when each one opens. */
export default function Status() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const key = (id in STATUS ? id : 'server') as StatusId;
  const s = STATUS[key];
  const go = () => {
    if (key === 'update') return follow(Platform.OS === 'ios' ? STORE.ios : STORE.android);
    resetTo(key === 'session' ? '/sign-in' : '/');
  };
  return <MomentPage pic={STATUS_PIC} title={s.title} text={s.text} foot={<><Button onPress={go}>{s.button}</Button>{s.help && <Button kind="text" href="/help">Contact us</Button>}</>} />;
}
