import { useMemo } from 'react';
import { View } from 'react-native';
import { TIPS } from '@/data/content';
import { LIMITS } from '@/data/limits';
import { nextLine, PHASE_NAME, ringKinds } from '@/lib/cycle';
import { fmtRange, fmtShort, plural } from '@/lib/dates';
import { useFirstLoad } from '@/lib/use-first-load';
import { useAge, useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { Button, CycleRing, DayArc, Key, Moonglow, RingWords, Row, Rows, Screen, T, useSheet } from '@/ui';
import { HomeSkeleton } from '../loading';
import { Big, CheckedIn, Greeting, StageArticles, TipCard } from './shared';

/** C1 to C5. One screen, five states, chosen from her logs. */
export function WellnessHome() {
  const c = useCycle();
  const { open } = useSheet();
  const ring = useMemo(() => ringKinds(c), [c]);
  const age = useAge();
  const asked = useApp((s) => 'suggest-menopause' in s.answers);
  const missed = c.hasData && c.daysLate > 0 ? Math.floor(c.daysLate / c.length) + 1 : 0;
  const hint = age >= LIMITS.menopauseHint.age && missed >= LIMITS.menopauseHint.missed && !asked;
  if (useFirstLoad()) return <HomeSkeleton />;
  const days = <DayArc today={c.today} mark={c.mark} />;
  const inDays = c.daysToNext === 1 ? 'tomorrow' : `in ${plural(c.daysToNext, 'day')}`;

  if (!c.hasData) {
    return (
      <Screen look="hm" tab="Home" under={<Moonglow />}>
        <Greeting />{days}
        <Big line="Add it and we can show your cycle here.">When was your last period?</Big>
        <Button style={{ marginTop: 12 }} onPress={() => open('period-start')}>Add my last period</Button>
        <Button kind="second" icon="plus" onPress={() => open('log')}>Log today</Button>
        <TipCard tip={TIPS.iron} />
      </Screen>
    );
  }
  if (c.daysLate >= LIMITS.lateDays && !c.onPeriod) {
    return (
      <Screen look="hm" tab="Home" under={<Moonglow />}>
        <Greeting />{days}
        <T center v="rowTitle" style={{ marginTop: 14, marginBottom: -28 }}>Your period is</T>
        <Big style={{ fontSize: 64, lineHeight: 72 }} line="Stress, travel and illness can all move it. If you could be pregnant, a home test can tell you now.">{`${plural(c.daysLate, 'day')} late`}</Big>
        <View style={{ marginTop: 10, gap: 12 }}>
          <Button onPress={() => open('period-start')}>My period started</Button>
          <Button kind="second" onPress={() => open('pregnancy-test')}>I took a test</Button>
        </View>
        <Rows>
          {hint && <Row title="Your periods are changing" sub="Menopause Care may fit you better" href="/suggest/menopause" />}
          <Row title="When to see a doctor" sub="Signs worth checking" href="/doctor" />
        </Rows>
        <CheckedIn />
      </Screen>
    );
  }
  if (c.onPeriod) {
    const left = c.periodLength - c.day;
    return (
      <Screen look="hm" tab="Home" under={<Moonglow />}>
        <Greeting />{days}
        <CycleRing kinds={ring} day={c.day} label={`Period day ${c.day} of about ${c.periodLength}`}>
          <RingWords top="Period day" big={c.day} strong="Take it slow today" line={left > 0 ? `Usually ${plural(left, 'day')} left` : 'It usually ends around now'} />
        </CycleRing>
        <PhaseKey fertile={c.showFertile} />
        <Button onPress={() => open('period-end')}>My period ended</Button>
        <TipCard tip={TIPS.period} />
        <Rows><Row title="Log flow and symptoms" onPress={() => open('log')} /></Rows>
      </Screen>
    );
  }
  // Until 3 cycles are logged we say it is a first estimate. If they vary, she sees a range.
  const varies = c.known && !c.steady;
  const [name, line] = c.showFertile ? [PHASE_NAME[c.phase], nextLine(c)]
    : varies ? ['Your cycle varies', nextLine(c)] : c.daysLate ? ['A little late', nextLine(c)] : ['First estimate', 'Log today to make it your own'];
  return (
    <Screen look="hm" tab="Home" under={<Moonglow />}>
      <Greeting />{days}
      <CycleRing kinds={ring} day={c.day} label={`${c.length} day cycle, today is day ${c.day}`}><RingWords top="Day" big={c.day} strong={name} line={line} /></CycleRing>
      <PhaseKey fertile={c.showFertile} />
      <Button icon="plus" onPress={() => open('log')}>Log today</Button>
      <TipCard tip={TIPS.iron} />
      {c.known && <>
        <Rows><Row title="Next period" sub={c.daysLate ? 'It can move a few days' : varies ? 'Your dates vary, so this is a range' : `Around, ${inDays}`} big={varies ? 'sm' : true} value={varies ? fmtRange(c.nextFrom, c.nextTo) : fmtShort(c.next)} /></Rows>
        <CheckedIn />
        <StageArticles />
      </>}
    </Screen>
  );
}
const PhaseKey = ({ fertile }: { fertile: boolean }) => fertile
  ? <Key items={[['period', 'Period'], ['after', 'After period'], ['fertile', 'Fertile'], ['before', 'Before period']]} />
  : <Key items={[['period', 'Period'], ['today', 'Today']]} />;
