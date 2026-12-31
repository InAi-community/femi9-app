import { View } from 'react-native';
import { LIMITS } from '@/data/limits';
import { addDays, diffDays, fmtFull, fmtRange, fmtShort, parts, plural } from '@/lib/dates';
import { useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { Button, DayArc, Fine, Moonglow, Row, Rows, Screen, T, useSheet } from '@/ui';
import { color } from '@/styles/tokens';
import { Greeting } from './shared';

/** D8 */
export function PlanningHome() {
  const c = useCycle();
  const tests = useApp((s) => s.tests);
  const { open } = useSheet();
  const late = c.daysLate >= LIMITS.lateDays && !c.onPeriod;
  const inWindow = c.phase === 'fertile' && c.fertileFrom && c.fertileTo;
  const window = c.fertileFrom ? Array.from({ length: LIMITS.fertileBefore + LIMITS.fertileAfter + 1 }, (_, i) => addDays(c.fertileFrom!, i)) : [];
  const todaysTest = tests.find((t) => t.kind === 'ovulation' && t.date === c.today);
  const toWindow = c.fertileFrom ? diffDays(c.today, c.fertileFrom) : 0;

  let head = 'Your cycle';
  let hero = c.hasData ? `Day ${c.day}` : 'When was your last period?';
  let line = 'We show fertile days once your cycle looks regular. Keep logging each period.';
  if (late) [head, hero, line] = ['Your period is', `${plural(c.daysLate, 'day')} late`, 'A home test can tell you now. Stress, travel and illness can move it too.'];
  else if (c.onPeriod) [head, hero, line] = ['Your period', `Day ${c.day}`, c.fertileFrom ? `Your next fertile days are likely ${fmtRange(c.fertileFrom, c.fertileTo!)}.` : line];
  else if (inWindow) [head, hero, line] = ['Fertile window', `Fertile day\n${diffDays(c.fertileFrom!, c.today) + 1} of ${window.length}`, `Ovulation likely around ${fmtFull(c.ovulation!)}.`];
  else if (c.fertileFrom && toWindow > 0) [head, hero, line] = ['Fertile window', `Starts in ${plural(toWindow, 'day')}`, `Ovulation likely around ${fmtFull(c.ovulation!)}.`];
  else if (c.fertileFrom) [head, hero, line] = ['Before your period', c.daysToNext > 0 ? `Period in ${plural(c.daysToNext, 'day')}` : 'Period due now', 'You can take a pregnancy test once your period is late.'];

  return (
    <Screen tab="Home" under={<Moonglow />}>
      <Greeting /><DayArc today={c.today} mark={c.mark} />
      <View><T v="rowTitle">{head}</T><T v="hero" accessibilityRole="header" style={{ marginTop: 8, maxWidth: 300 }}>{hero}</T></View>
      {!late && !!window.length && !c.onPeriod && (
        <View accessible accessibilityLabel={`Fertile days ${fmtRange(window[0], window.at(-1)!)}`} style={{ flexDirection: 'row', gap: 8 }}>
          {window.map((d) => {
            const now = d === c.today;
            const ov = !now && d === c.ovulation;
            return (
              <View key={d} style={{ flex: 1 }}>
                <View style={[{ height: 44, borderRadius: 14, marginBottom: 8 }, now ? { backgroundColor: color.sun, boxShadow: '0px 0px 0px 4px rgba(253,184,23,0.25)' }
                  : { backgroundColor: ov ? '#fff' : color.fertile, borderColor: color.amber, borderWidth: ov ? 2.5 : 1.6, borderStyle: ov ? 'solid' : 'dashed' }]} />
                <T center w={now ? 700 : 500} c={now ? 'ink' : 'ink3'} style={{ fontSize: 14, lineHeight: 19.6 }}>{parts(d).d}</T>
              </View>
            );
          })}
        </View>
      )}
      <T style={{ marginTop: -12 }}>{line}</T>
      {late || !c.hasData ? (
        <View style={{ gap: 12 }}>
          <Button onPress={() => open('period-start')}>{c.hasData ? 'My period started' : 'Add my last period'}</Button>
          {late && <Button kind="second" onPress={() => open('pregnancy-test')}>I took a test</Button>}
        </View>
      ) : c.onPeriod ? <Button onPress={() => open('period-end')}>My period ended</Button>
        : <Button onPress={() => open('ovulation-test')}>Log ovulation test</Button>}
      <Rows>
        {todaysTest && <Row title="Today’s test" value={todaysTest.result} />}
        <Row title="Log symptoms" onPress={() => open('log')} />
        {c.hasData && !late && <Row title="Next period" sub={c.daysToNext > 0 ? `Around, in ${plural(c.daysToNext, 'day')}` : 'Around now'} big value={fmtShort(c.next)} />}
        {!c.onPeriod && !late && c.hasData && c.daysToNext <= 5 && <Row title="My period started" onPress={() => open('period-start')} />}
      </Rows>
      <Fine>These dates are estimates. This is not a birth control method.</Fine>
    </Screen>
  );
}
