import { View } from 'react-native';
import { TrackTabs } from '@/components/daily/parts';
import { StageTrack } from '@/components/stages/track';
import { PHASE_DOCTOR, PHASE_NAME, nextLine, teenCountdown } from '@/lib/cycle';
import { addDays, plural } from '@/lib/dates';
import { hasLog, useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import type { DayLog } from '@/state/types';
import { Button, DayStrip, Row, Rows, Screen, Section, TextLink, Title, useSheet } from '@/ui';

const LogRows = ({ log, teen }: { log?: DayLog; teen: boolean }) => (
  <Rows>
    <Row title="Flow" value={log?.flow ?? 'Not logged'} />
    <Row title={teen ? 'Problems' : 'Symptoms'} value={log?.symptoms?.length ? log.symptoms.length > 2 ? plural(log.symptoms.length, 'symptom') : log.symptoms.join(', ') : hasLog(log) ? 'None' : 'Not logged'} />
    {!teen && <Row title="Mood" value={log?.mood ?? 'Not logged'} />}
  </Rows>
);

/** C12 and D7. */
export default function Track() {
  const stage = useApp((s) => s.stage);
  if (stage === 'pregnancy' || stage === 'motherhood' || stage === 'menopause') return <StageTrack stage={stage} />;
  return stage === 'teen' ? <TeenToday /> : <Today />;
}

const More = () => (
  <Rows>
    <Row icon="doc" title="Activity summary" sub="A PDF you can keep or share" href="/summary" />
    <Row icon="heart" title="When to see a doctor" sub="Signs worth checking" href="/doctor" />
  </Rows>
);

function Today() {
  const c = useCycle();
  const { open } = useSheet();
  const logs = useApp((s) => s.logs);
  const title = !c.hasData ? 'When was your last period?' : c.onPeriod ? `Day ${c.day} of your period` : c.showFertile ? `Day ${c.day}, ${PHASE_NAME[c.phase].toLowerCase()}` : `Day ${c.day}`;
  const next = `${nextLine(c).replace(/^Fertile days likely/, 'Fertile days are likely').replace(/^(Ovulation|Period) likely/, '$1 is likely')}.`;
  const line = !c.hasData ? 'Add it and we can show your cycle here.' : `${next}${c.showFertile || c.onPeriod ? ` Doctors call this part ${PHASE_DOCTOR[c.phase]}.` : ''}`;
  return (
    <Screen tab="Track">
      <TrackTabs on="Today" />
      <DayStrip today={c.today} mark={c.mark} before={2} after={11} />
      <Title apart sub={line}>{title}</Title>
      <View style={{ gap: 12 }}>
        <Button icon="plus" onPress={() => open('log')}>Log today</Button>
        {c.onPeriod
          ? <Button kind="second" onPress={() => open('period-end')}>My period ended</Button>
          : <Button kind="second" onPress={() => open('period-start')}>{c.hasData ? 'My period started' : 'Add my last period'}</Button>}
      </View>
      <Section title="Logged yesterday" right={<TextLink href="/history">History</TextLink>}><LogRows teen={false} log={logs[addDays(c.today, -1)]} /></Section>
      <More />
    </Screen>
  );
}

/** Under 18: the next period as a range, and nothing about fertile days. */
function TeenToday() {
  const c = useCycle();
  const { open } = useSheet();
  const logs = useApp((s) => s.logs);
  const last = Object.keys(logs).filter((d) => d < c.today && hasLog(logs[d])).sort().at(-1);
  const t = teenCountdown(c);
  const title = !c.hasData ? 'When was your last period?' : c.onPeriod ? `Day ${c.day} of your period` : t.to === 0 ? 'Your period may start any day now' : `Your period may start in ${t.from} to ${t.to} days`;
  const line = !c.hasData ? 'Add it and we can show your dates here.' : c.onPeriod ? 'Rest when you need to.' : t.to === 0 ? 'Dates can move around at your age. That’s common.' : `Between ${t.long}.`;
  return (
    <Screen tab="Track">
      <TrackTabs on="Today" />
      <Title apart sub={line} style={{ marginTop: 4 }}>{title}</Title>
      {c.onPeriod
        ? <Button onPress={() => open('period-end')}>My period ended</Button>
        : <Button onPress={() => open('period-start')}>{c.hasData ? 'My period started' : 'Add my last period'}</Button>}
      <Section title="Logged last time" right={<TextLink href="/history">History</TextLink>}><LogRows teen log={last ? logs[last] : undefined} /></Section>
      <More />
    </Screen>
  );
}
