import { router } from 'expo-router';
import { useState } from 'react';
import { DayLead } from '@/components/daily/parts';
import { sortPeriods } from '@/lib/cycle';
import { addDays, type ISODate, MONTHS, parts } from '@/lib/dates';
import { describeLog, hasLog, useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { Button, Moment, pick, Row, Rows, Screen, Section, TextLink, Title, TopBar, useSheet } from '@/ui';

const RECENT = 6;
const PAGE = 30;
const monthName = (d: ISODate, today: ISODate) => `${MONTHS[parts(d).m - 1]}${parts(d).y === parts(today).y ? '' : ` ${parts(d).y}`}`;

/** C16. The last few days, her last period, then everything older when she asks for it. */
export default function History() {
  const c = useCycle();
  const { logs, periods } = useApp();
  const { open } = useSheet();
  const [older, setOlder] = useState(0);
  const { today } = c;
  const logged = Object.keys(logs).filter((d) => d <= today && hasLog(logs[d])).sort().reverse();
  const addDay = () => pick({ type: 'date', value: addDays(today, -1), max: today, label: 'Add a day', onChange: (d) => router.push(`/day?date=${d}`) });

  if (!logged.length && !periods.length) {
    return <Screen foot={<Button onPress={() => open('log')}>Log today</Button>}><TopBar back="/track" /><Moment pic="v-stages-2" title="No logs yet">Each day you log shows up here.</Moment></Screen>;
  }
  const last = sortPeriods(periods).filter((p) => p.start <= today).at(-1);
  const inLast = (d: ISODate) => !!last && c.mark(d) === 'period' && d >= last.start;
  const recent: ISODate[] = [];
  for (let d = hasLog(logs[today]) ? today : addDays(today, -1); recent.length < RECENT && !(last && d >= last.start && inLast(d)); d = addDays(d, -1)) recent.push(d);
  const period: ISODate[] = [];
  if (last) for (let d = last.start; d <= today && inLast(d); d = addDays(d, 1)) period.unshift(d);
  const shown = new Set([...recent, ...period]);
  const rest = logged.filter((d) => !shown.has(d));
  const visible = rest.slice(0, older);
  const months = [...new Set(visible.map((d) => d.slice(0, 7)))].map((m) => visible.filter((d) => d.startsWith(m)));

  const row = (d: ISODate) => {
    const [title, sub] = describeLog(logs[d], c.mark(d) === 'period');
    return <Row key={d} lead={<DayLead date={d} />} title={title} sub={sub} href={`/day?date=${d}`} />;
  };
  return (
    <Screen tab="Track">
      <TopBar back="/track" right={<TextLink onPress={addDay}>Add a day</TextLink>} />
      <Title sub="Tap any day to change it.">History</Title>
      {recent.length > 0 && <Section title={monthName(recent[0], today)}><Rows>{recent.map(row)}</Rows></Section>}
      {period.length > 0 && <Section title={c.onPeriod ? 'This period' : 'Last period'}><Rows>{period.map(row)}</Rows></Section>}
      {months.map((days) => <Section key={days[0]} title={`${monthName(days[0], today)}${days[0].slice(0, 7) === recent[0]?.slice(0, 7) ? ', earlier' : ''}`}><Rows>{days.map(row)}</Rows></Section>)}
      {rest.length > older && <Button kind="second" onPress={() => setOlder(older + PAGE)}>Show earlier days</Button>}
    </Screen>
  );
}
