import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { TrackTabs } from '@/components/daily/parts';
import { addDays, fmtRange, fmtShort, type ISODate, plural } from '@/lib/dates';
import { useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { color } from '@/styles/tokens';
import { Fine, Key, MonthGrid, MonthHead, monthOf, Row, Rows, Screen, showToast, useSheet } from '@/ui';

/** C13, D5 for a teen and D10 for planning: one page, her data. */
export default function Calendar() {
  const c = useCycle();
  const stage = useApp((s) => s.stage);
  const { open } = useSheet();
  const [month, setMonth] = useState(monthOf(c.today));
  const teen = stage === 'teen';
  const full = !teen && stage !== 'planning';
  // The next period, so that turning to next month shows something. Teens and women whose dates vary get the range below instead.
  const mark = (d: ISODate) => c.mark(d) ?? (c.showFertile && d > c.today && d >= c.next && d < addDays(c.next, c.periodLength) ? 'periodLikely' as const : null);
  const pick = (d: ISODate) => {
    if (d === c.today) open('log');
    else if (d < c.today) router.push(`/day?date=${d}`);
    else showToast({ text: 'You can log this day when it comes.', icon: 'cal' });
  };
  const inDays = c.daysToNext === 1 ? 'tomorrow' : `in ${plural(c.daysToNext, 'day')}`;
  return (
    <Screen tab="Track">
      <TrackTabs on="Calendar" />
      <View style={full && { marginTop: -2 }}><MonthHead large={full} month={month} onChange={setMonth} /><MonthGrid month={month} today={c.today} mark={mark} onPick={pick} /></View>
      {c.showFertile
        ? <Key grid items={[[full ? { backgroundColor: '#F2C2BA', borderWidth: 1.5, borderColor: color.period } : 'period', 'Period'], [{ backgroundColor: color.fertile, borderWidth: 1.6, borderColor: color.amber, borderStyle: full ? 'dashed' : 'solid' }, 'Fertile, likely'], ['today', 'Today'], ['ovulation', 'Ovulation, likely']]} />
        : <Key wrap items={[['period', 'Period'], ['today', 'Today']]} />}
      {teen && c.hasData && <Rows><Row title="Next period may start" sub="Dates can move around at your age" big="sm" value={fmtRange(c.nextFrom, c.nextTo)} /></Rows>}
      {full && c.hasData && (
        <Rows>
          {c.known && <Row title={c.steady ? 'Your cycle is steady' : 'Your cycle varies'} sub={`${c.shortest} to ${c.longest} days, over your last ${Math.min(6, c.cycles.length)} cycles`} href="/track/insights" />}
          <Row title="Next period" sub={c.daysLate ? `Was due ${plural(c.daysLate, 'day')} ago` : c.known && !c.steady ? 'Your dates vary, so this is a range' : `Around, ${inDays}`}
            big={c.known && !c.steady ? 'sm' : true} value={c.known && !c.steady ? fmtRange(c.nextFrom, c.nextTo) : fmtShort(c.next)} />
        </Rows>
      )}
      {stage === 'planning' && c.showFertile && <Fine>These dates are estimates. This is not a birth control method.</Fine>}
    </Screen>
  );
}
