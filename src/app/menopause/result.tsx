import { View } from 'react-native';
import { useStageCheck } from '@/components/stages/stage-check';
import { color } from '@/styles/tokens';
import { Button, Fine, Lead, Pic, resetTo, Screen, Section, T, TopBar } from '@/ui';

/** D49 to D51: close to menopause, reached it, or not clear. */
export default function StageResult() {
  const r = useStageCheck();
  return (
    <Screen foot={<><Button onPress={() => resetTo('/home')}>Done</Button><Button kind="text" href="/questions/meno-last">Check my stage again</Button></>}>
      <TopBar back="/home" />
      <Pic name="v-stages-6" style={{ width: 88, height: 88, alignSelf: 'center', marginTop: -24, marginBottom: -16 }} />
      <View>
        <T c="ink3" style={{ fontSize: 17, lineHeight: 24 }}>From your answers</T>
        <T v="result" accessibilityRole="header" style={{ marginTop: 6 }}>{r.title}</T>
        {r.lead && <Lead>{r.lead}</Lead>}
      </View>
      {!!r.why.length && <>
        <Section title="Why we think so"><View>{r.why.map((w, i) => <T key={w} v="rowTitle" style={{ paddingVertical: 15, borderTopWidth: i ? 1 : 0, borderTopColor: color.sky }}>{w}</T>)}</View></Section>
        <Fine>This is an estimate, not a diagnosis. Your doctor can tell you more.</Fine>
      </>}
    </Screen>
  );
}
