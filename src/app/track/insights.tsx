import { useState } from 'react';
import { View } from 'react-native';
import { TrackTabs } from '@/components/daily/parts';
import { pillsOf, whenItHappens } from '@/components/daily/patterns';
import { LIMITS } from '@/data/limits';
import { fmtDayMonth, fmtShort, plural } from '@/lib/dates';
import { toggleHiddenCycle } from '@/state/actions';
import { topSymptoms, useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { color } from '@/styles/tokens';
import { Button, Fine, Key, Moment, Option, Row, Rows, Screen, Section, Sheet, showToast, Stat, T, Title, useFrameUi, useSheet } from '@/ui';

const NEED = LIMITS.cyclesForInsights;
const PILL = { p: { backgroundColor: color.period }, f: { backgroundColor: color.fertile, borderWidth: 1, borderColor: color.amber }, '': { backgroundColor: color.violetSoft } };

/** C14 and C15, the teen version, and "1 of 3 cycles logged". */
export default function Insights() {
  const c = useCycle();
  const { logs, periods, stage } = useApp();
  const { name, open } = useSheet();
  const teen = stage === 'teen';
  const hidden = periods.filter((p) => p.hidden).length;
  const most = topSymptoms(logs).slice(0, teen ? 2 : 3);

  if (!c.known) {
    const n = c.cycles.length;
    return (
      <><Screen tab="Track">
        <TrackTabs on="Insights" />
        <Moment pic="v-orb" title={`${n} of ${NEED} cycles logged`} extra={
          <View style={{ flexDirection: 'row', gap: 6, width: 220, marginTop: 26 }}>
            {Array.from({ length: NEED }, (_, i) => <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i < n ? color.violet : 'rgba(106,72,184,0.2)' }} />)}
          </View>
        }>After {NEED}, you’ll see your averages and what you log most.</Moment>
        {hidden > 0 && <Rows><Row title="Show a hidden cycle" sub={`${plural(hidden, 'cycle')} left out of your averages`} onPress={() => open('hide')} /></Rows>}
      </Screen>
      {name === 'hide' && <HideSheet />}</>
    );
  }
  const shown = c.cycles.slice(0, 4);
  const often = most.length > 0 && (
    <Section title="You log these most">
      <Rows>{most.map(([x, n]) => <Row key={x} title={x} sub={whenItHappens(logs, periods, x)} value={plural(n, 'day')} />)}</Rows>
    </Section>
  );
  if (teen) {
    const recent = [...periods].sort((a, b) => b.start.localeCompare(a.start)).slice(0, 3);
    return (
      <Screen tab="Track">
        <TrackTabs on="Insights" />
        <Title apart sub="Dates can move around at your age. That’s common." style={{ marginTop: 4 }}>{`Your last ${recent.length} periods`}</Title>
        <View style={{ flexDirection: 'row', gap: 44 }}><Stat value={`${c.shortest} to ${c.longest}`}>days between periods</Stat><Stat value={plural(c.periodLength, 'day')}>average period</Stat></View>
        <Section title="Your periods">
          <Rows>{recent.map((p) => <Row key={p.start} title={fmtDayMonth(p.start)} value={p.end ? plural(c.cycles.find((x) => x.start === p.start)?.periodLength ?? c.periodLength, 'day') : 'Now'} />)}</Rows>
        </Section>
        {often}
      </Screen>
    );
  }
  return (
    <>
      <Screen tab="Track">
        <TrackTabs on="Insights" />
        <Title apart style={{ marginTop: 4 }}>{`Your cycle ${c.steady ? 'is steady' : 'varies'}: ${c.shortest} to ${c.longest} days`}</Title>
        <View style={{ flexDirection: 'row', gap: 44 }}><Stat value={plural(c.length, 'day')}>average cycle</Stat><Stat value={plural(c.periodLength, 'day')}>average period</Stat></View>
        <Section title={`Your last ${shown.length} cycles`}>
          <View style={{ gap: 24, marginBottom: 22 }}>
            {shown.map((x) => (
              <View key={x.start} accessible accessibilityLabel={`From ${fmtDayMonth(x.start)}, ${x.length} days, period ${x.periodLength} days`} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="small" c="ink3">{`From ${fmtShort(x.start)}`}</T><T v="small" w={600}>{plural(x.length, 'day')}</T></View>
                <View style={{ flexDirection: 'row', gap: x.length > 40 ? 2 : 4 }}>{pillsOf(x, c.showFertile, LIMITS).map((k, i) => <View key={i} style={[{ flex: 1, height: 20, borderRadius: 5 }, PILL[k]]} />)}</View>
              </View>
            ))}
          </View>
          <Key left items={c.showFertile ? [['period', 'Period'], ['fertile', 'Fertile, likely']] : [['period', 'Period']]} />
        </Section>
        {often}
        <Rows>
          <Row title="Hide an unusual cycle" sub="Illness, travel or stress can change your average" onPress={() => open('hide')} />
        </Rows>
      </Screen>
      {name === 'hide' && <HideSheet />}
    </>
  );
}

/** C15. A hidden cycle is listed too, so she can bring it back. */
function HideSheet() {
  const c = useCycle();
  const periods = useApp((s) => s.periods);
  const { close } = useSheet();
  const [pick, setPick] = useState<string | null>(useFrameUi()('cycle', null));
  const sorted = [...periods].sort((a, b) => a.start.localeCompare(b.start));
  const hidden = sorted.flatMap((p, i) => (p.hidden && sorted[i + 1] ? [{ start: p.start, hidden: true }] : []));
  const list = [...c.cycles.slice(0, 3).map((x) => ({ start: x.start, hidden: false, length: x.length })), ...hidden.map((h) => ({ ...h, length: 0 }))];
  const back = list.find((x) => x.start === pick)?.hidden;
  const save = () => {
    if (!pick) return showToast({ text: 'Pick a cycle first.', icon: 'alert' });
    toggleHiddenCycle(pick);
    close();
    showToast({ text: back ? 'Counted in your averages again' : 'Left out of your averages', action: 'Undo', onAction: () => toggleHiddenCycle(pick) });
  };
  return (
    <Sheet title="Hide which cycle?" actions={<Button off={!pick} onPress={save}>{back ? 'Show this cycle' : 'Hide this cycle'}</Button>}>
      <View style={{ gap: 14 }}>{list.map((x) => <Option key={x.start} label={`From ${fmtDayMonth(x.start)}`} hint={x.hidden ? 'Hidden now' : plural(x.length, 'day')} on={pick === x.start} onPress={() => setPick(x.start)} />)}</View>
      <Fine>It stays in your history. We just leave it out of your averages.</Fine>
    </Sheet>
  );
}
