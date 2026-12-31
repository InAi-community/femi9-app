import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { buildSummary, summaryHtml } from '@/components/daily/summary';
import { device } from '@/services/device';
import { useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { color } from '@/styles/tokens';
import { Button, goUp, Logo, Screen, showToast, Stat, T, Title, TopBar } from '@/ui';

/** C20: the page as it will print. */
export default function SummaryPreview() {
  const { months = '3', show = 'cycle-symptoms' } = useLocalSearchParams<{ months?: string; show?: string }>();
  const c = useCycle();
  const d = buildSummary(useApp(), c, c.today, { months: Number(months) || 3, cycle: show.includes('cycle'), symptoms: show.includes('symptoms'), mood: show.includes('mood') });
  const [busy, setBusy] = useState(false);
  const run = async (job: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try { if ((await job()) === true) showToast('Saved on your phone'); } catch { goUp('/summary?failed=1'); }
    setBusy(false);
  };
  const small = { fontSize: 13.5, lineHeight: 19 };
  return (
    <Screen foot={<><Button icon="share" busy={busy && 'One moment'} onPress={() => run(() => device.sharePdf(summaryHtml(d)))}>Share</Button><Button kind="text" onPress={() => run(() => device.savePdf(summaryHtml(d), 'Femi9 activity summary'))}>Save on my phone</Button></>}>
      <TopBar back="/summary" />
      <Title>Your summary is ready</Title>
      <View style={{ backgroundColor: '#fff', borderRadius: 12, boxShadow: `0px 20px 40px -18px rgba(74,44,140,0.5), 0px 0px 0px 1px ${color.sky}`, paddingVertical: 24, paddingHorizontal: 22 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Logo height={30} /><T style={small}>{d.range}</T></View>
        <T w={600} style={{ fontSize: 19, lineHeight: 25, marginTop: 18, marginBottom: 4 }}>{`Activity summary, ${d.name}`}</T>
        <T style={small}>{`Made by ${d.name} from her own logs. Not a medical report.`}</T>
        {d.stats.length > 0 && <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>{d.stats.map(([v, l]) => <View key={l} style={{ flex: 1 }}><Stat value={v}>{l}</Stat></View>)}</View>}
        <View style={{ marginTop: 18 }}>
          {d.rows.length
            ? d.rows.map(([l, v]) => <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: color.sky, paddingVertical: 8 }}><T style={small}>{l}</T><T w={700} style={small}>{v}</T></View>)
            : <T style={small}>Nothing else logged in this time.</T>}
        </View>
      </View>
    </Screen>
  );
}
