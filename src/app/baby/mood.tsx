import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { savedToast } from '@/components/sheets/after-save';
import { saveAnswer } from '@/state/actions';
import { useToday } from '@/state/store';
import { color } from '@/styles/tokens';
import { Button, goUp, Options, Screen, T, Title, TopBar, useFrameUi } from '@/ui';

/** TODO(medical): only the first question is on the board. Femi9's doctor picks the final three, and when to say "talk to someone". */
const ASK = ['felt low', 'enjoyed things less than usual', 'felt very worried or tense'];
const OFTEN = ['Most days', 'Nearly every day'];

/** D41: for weeks 2 and 6, and any time from Your recovery. */
export default function MoodCheck() {
  const today = useToday();
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>(useFrameUi()('mood', [null, null, null]));
  const value = answers[at];
  const next = (v: string | null) => {
    const all = answers.map((a, i) => (i === at ? v : a));
    setAnswers(all);
    if (at + 1 < ASK.length) return setAt(at + 1);
    saveAnswer('mood-check', { date: today, ...Object.fromEntries(all.map((a, i) => [String(i + 1), a ?? 'Prefer not to say'])) });
    if (all.some((a) => a && OFTEN.includes(a))) return router.replace('/baby/mood-low');
    goUp('/baby/recovery');
    savedToast({ text: 'Saved. Thank you for checking in.' });
  };
  return (
    <Screen look="qs" foot={<><Button off={!value} onPress={() => value && next(value)}>Next</Button><Button kind="text" onPress={() => next(null)}>Prefer not to say</Button></>}>
      <TopBar back={at ? () => setAt(at - 1) : '/baby/recovery'} middle={
        <View accessible accessibilityLabel={`Question ${at + 1} of ${ASK.length}`} style={{ flex: 1, flexDirection: 'row', gap: 6, marginLeft: 8, marginRight: 18 }}>
          {ASK.map((a, i) => <View key={a} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= at ? color.violet : 'rgba(106,72,184,0.2)' }} />)}
        </View>
      } right={<T w={600} c="ink3" style={{ fontSize: 15, lineHeight: 21, minWidth: 44, textAlign: 'right' }}>{`${at + 1} of ${ASK.length}`}</T>} />
      <Title sub="Your answer stays private.">{`In the last two weeks, how often have you ${ASK[at]}?`}</Title>
      <Options options={['Not at all', 'Some days', ...OFTEN]} value={value} onChange={(v) => setAnswers(answers.map((a, i) => (i === at ? v : a)))} />
    </Screen>
  );
}
