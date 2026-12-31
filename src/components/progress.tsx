import { View } from 'react-native';
import { Steps, T, TopBar } from '@/ui';

/** Top of a page that asks one question at a time: Back, the bars, "2 of 5". */
export const QuestionBar = ({ n, of, back }: { n: number; of: number; back: string | (() => void) }) => (
  <TopBar back={back} middle={
    <View accessible accessibilityLabel={`Question ${n} of ${of}`} style={{ flex: 1, flexDirection: 'row', gap: 6, marginLeft: 8, marginRight: 18 }}><Steps n={n} of={of} /></View>
  } right={<T w={600} c="ink3" style={{ fontSize: 15, lineHeight: 21, minWidth: 44, textAlign: 'right' }}>{`${n} of ${of}`}</T>} />
);
