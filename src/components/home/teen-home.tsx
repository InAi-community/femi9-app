import { useMemo } from 'react';
import { LIMITS } from '@/data/limits';
import { TIPS } from '@/data/content';
import { READY_ITEMS } from '@/data/lists';
import { ringKinds, teenCountdown } from '@/lib/cycle';
import { plural } from '@/lib/dates';
import { toggleReady } from '@/state/actions';
import { useAge, useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { Button, Card, CheckRow, CycleRing, DayArc, Key, Moonglow, RingWords, Row, Rows, Screen, Section, T, useSheet } from '@/ui';
import { Big, Greeting, TipCard } from './shared';

/** D1 and D2. No Ask, no Shop, no fertile days, no ovulation, and never a pregnancy test. */
export function TeenHome() {
  const c = useCycle();
  const age = useAge();
  const asked = useApp((s) => 'suggest-adult' in s.answers);
  const grown = age >= LIMITS.age.adult && !asked && <Rows><Row title="You’re 18 now" sub="See what changes" href="/suggest/adult" /></Rows>;
  const ring = useMemo(() => ringKinds(c, true), [c]);
  const ready = useApp((s) => s.ready);
  const { open } = useSheet();
  const t = teenCountdown(c);
  if (c.onPeriod && c.hasData) {
    return (
      <Screen look="hm" tab="Home" under={<Moonglow />}>
        <Greeting /><DayArc today={c.today} mark={c.mark} />
        <CycleRing kinds={ring} day={c.day} label={`Period day ${c.day}`}><RingWords top="Period day" big={c.day} strong="You’re doing fine" /></CycleRing>
        <Key items={[['period', 'Period'], ['today', 'Today']]} />
        <Button onPress={() => open('period-end')}>My period ended</Button>
        <TipCard tip={TIPS.period} />
        <Rows><Row title="Log flow and problems" onPress={() => open('log')} /></Rows>
        {grown}
      </Screen>
    );
  }
  const late = t.to === 0;
  // The checklist shows from 3 days before the first possible day.
  const soon = t.from <= 3;
  return (
    <Screen look="hm" tab="Home" under={<Moonglow />}>
      <Greeting /><DayArc today={c.today} mark={c.mark} />
      {c.hasData ? <>
        <CycleRing kinds={ring} day={c.day} label={`Today is day ${c.day}. The next period may start between ${t.long}`}>
          <RingWords top="Your period may start" big={late ? 'any day' : t.from === t.to ? t.to : `${t.from} to ${t.to}`} bigStyle={{ fontSize: late ? 44 : 60, lineHeight: 62, letterSpacing: -1.8, marginTop: 8, marginBottom: 6 }}
            strong={late ? 'It’s okay if it’s late' : `${t.to === 1 ? 'day' : 'days'} from now`} />
        </CycleRing>
        <Key items={[['period', 'Period'], ['periodLikely', 'May start'], ['today', 'Today']]} />
      </> : <Big line="Tap the button on the first day of your period.">Tell us when it starts</Big>}
      <Button icon="plus" onPress={() => open('period-start')}>My period started</Button>
      {grown}
      {soon && c.hasData && (
        <Section title="Get ready">
          <Rows>{READY_ITEMS.map((x) => <CheckRow key={x} on={ready.includes(x)} onChange={() => toggleReady(x)}>{x}</CheckRow>)}</Rows>
        </Section>
      )}
      <Section title="Good to know">
        <Card><T v="sectionTitle">Dates can move around</T><T style={{ marginTop: 8 }}>In the first few years, cycles often come early or late. That’s why we show a few days, not one.</T></Card>
      </Section>
      {c.daysLate > 45 && <Rows><Row title="When to see a doctor" sub={`It has been ${plural(c.day, 'day')}. Show a parent this page`} href="/doctor" /></Rows>}
    </Screen>
  );
}
